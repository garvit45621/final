import makeWASocket, {
  BufferJSON,
  DisconnectReason,
  fetchLatestBaileysVersion,
  initAuthCreds,
  Browsers,
} from '@whiskeysockets/baileys';
import pino from 'pino';
import db from '../db.js';

const logger = pino({ level: 'silent' });

let activeSock = null;
let connectionStatus = 'disconnected'; // 'disconnected' | 'connecting' | 'qr_ready' | 'pairing_ready' | 'connected'
let currentPairingCode = null;
let currentQr = null;
let linkedSenderPhone = null;
let reconnectTimer = null;
let qrWaiters = [];
let latestOptIn = null;

// SQLite-backed Auth State for Baileys (replaces ephemeral multi-file auth state)
function useSQLiteAuthState() {
  const writeData = (id, data) => {
    const serialized = JSON.stringify(data, BufferJSON.replacer);
    db.prepare('INSERT OR REPLACE INTO wa_auth_store (id, data) VALUES (?, ?)').run(id, serialized);
  };

  const readData = (id) => {
    const row = db.prepare('SELECT data FROM wa_auth_store WHERE id = ?').get(id);
    if (!row) return null;
    return JSON.parse(row.data, BufferJSON.reviver);
  };

  const removeData = (id) => {
    db.prepare('DELETE FROM wa_auth_store WHERE id = ?').run(id);
  };

  let creds = readData('creds');
  if (!creds) {
    creds = initAuthCreds();
    writeData('creds', creds);
  }

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const result = {};
          for (const id of ids) {
            const val = readData(`${type}-${id}`);
            if (val) result[id] = val;
          }
          return result;
        },
        set: async (data) => {
          for (const category of Object.keys(data)) {
            for (const id of Object.keys(data[category] || {})) {
              const value = data[category][id];
              const keyId = `${category}-${id}`;
              if (value) writeData(keyId, value);
              else removeData(keyId);
            }
          }
        },
      },
    },
    saveCreds: () => writeData('creds', creds),
  };
}

function cleanIndianOrIntlPhone(phone) {
  let cleaned = (phone || '').replace(/[^0-9]/g, '');
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned;
}

async function createSocket({ usePairing = false, pairingPhone = '' } = {}) {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  if (activeSock) {
    try {
      activeSock.ev.removeAllListeners();
      activeSock.end(undefined);
    } catch (e) {}
    activeSock = null;
  }

  const { state, saveCreds } = useSQLiteAuthState();
  let version;
  try {
    const verRes = await fetchLatestBaileysVersion();
    version = verRes.version;
  } catch (e) {
    version = [2, 3000, 1015901307];
  }

  connectionStatus = 'connecting';
  currentPairingCode = null;
  currentQr = null;

  const sock = makeWASocket({
    version,
    logger,
    auth: state,
    browser: Browsers.macOS('Chrome'),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
  });

  activeSock = sock;
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      currentQr = qr;
      connectionStatus = 'qr_ready';
      while (qrWaiters.length > 0) {
        const resolve = qrWaiters.shift();
        resolve(qr);
      }
    }
    if (connection === 'open') {
      connectionStatus = 'connected';
      currentPairingCode = null;
      currentQr = null;
      const rawJid = sock.user?.id || '';
      linkedSenderPhone = rawJid.split(':')[0].split('@')[0] || linkedSenderPhone;
      console.log('[BAILEYS WHATSAPP] Unlimited Gateway Connected as:', linkedSenderPhone);
    } else if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.warn('[BAILEYS WHATSAPP] Connection closed, code:', statusCode, 'reconnect:', shouldReconnect);

      if (statusCode === DisconnectReason.loggedOut) {
        connectionStatus = 'disconnected';
        linkedSenderPhone = null;
        currentPairingCode = null;
        currentQr = null;
        db.prepare('DELETE FROM wa_auth_store').run();
      } else if (statusCode === DisconnectReason.restartRequired || (shouldReconnect && state.creds?.registered)) {
        connectionStatus = 'connecting';
        currentQr = null;
        reconnectTimer = setTimeout(() => {
          createSocket({ usePairing: false }).catch((err) =>
            console.warn('[BAILEYS RECONNECT]', err.message)
          );
        }, 500);
      } else {
        connectionStatus = currentQr ? 'qr_ready' : currentPairingCode ? 'pairing_ready' : 'disconnected';
      }
    }
  });

  // Listen for incoming Opt-In QR scans ("CONNECT SURAKSHA ...") and auto-subscribe student/guardian
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return;
    for (const msg of messages || []) {
      try {
        if (!msg.key || msg.key.fromMe) continue;
        const rawJid = msg.key.remoteJid || '';
        if (!rawJid || rawJid.endsWith('@g.us') || rawJid === 'status@broadcast') continue;

        const text =
          msg.message?.conversation ||
          msg.message?.extendedTextMessage?.text ||
          msg.message?.imageMessage?.caption ||
          '';

        if (!/suraksha|connect|start|join|sos/i.test(text)) continue;

        const resolvedJid = rawJid.endsWith('@lid') && msg.key.remoteJidAlt ? msg.key.remoteJidAlt : rawJid;
        const senderDigits = resolvedJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
        if (!senderDigits || senderDigits.length < 10) continue;

        // Parse optional name/ID from pre-filled QR text: "CONNECT SURAKSHA Name (ID)"
        const match = text.match(/SURAKSHA\s+(.+?)\s*\(([^)]+)\)/i);
        const studentName = match ? match[1].trim() : msg.pushName || 'Student';
        const studentId = match ? match[2].trim() : `STU-${senderDigits.slice(-4)}`;

        db.prepare(
          'INSERT OR REPLACE INTO wa_subscribers (phone, student_name, student_id, connected_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)'
        ).run(senderDigits, studentName, studentId);

        latestOptIn = {
          phone: senderDigits,
          studentName,
          studentId,
          timestamp: new Date().toISOString(),
        };

        await sock.sendMessage(rawJid, {
          text: `🛡️ *SURAKSHA CAMPUS SAFETY CONNECTED* 🛡️\n\nHello *${studentName}* (${studentId})!\nYour WhatsApp (*+${senderDigits}*) is now linked to Suraksha.\n\nWhenever Emergency SOS, Voice SOS (*"Help"*), or SafeWalk Escalation triggers, Suraksha will automatically send live GPS tracking and QRT rescue ETAs to this chat every time.\n\n*Status:* ACTIVE ✅`,
        });
      } catch (inErr) {
        console.warn('[BAILEYS OPT-IN LISTENER ERROR]', inErr.message);
      }
    }
  });

  if (usePairing && !state.creds.registered) {
    const cleanPhone = cleanIndianOrIntlPhone(pairingPhone);
    if (!cleanPhone || cleanPhone.length < 11) {
      throw new Error('Please enter a valid 10-digit WhatsApp number (with country code).');
    }

    // Wait briefly for WebSocket handshake before requesting pairing code
    await new Promise((resolve) => setTimeout(resolve, 1800));
    const code = await sock.requestPairingCode(cleanPhone);
    const formattedCode = code?.match(/.{1,4}/g)?.join('-') || code;
    currentPairingCode = formattedCode;
    connectionStatus = 'pairing_ready';
    linkedSenderPhone = cleanPhone;
    return formattedCode;
  }

  return null;
}

export function initBaileysIfLinked() {
  try {
    const row = db.prepare("SELECT data FROM wa_auth_store WHERE id = 'creds'").get();
    if (row) {
      const creds = JSON.parse(row.data, BufferJSON.reviver);
      if (creds && creds.registered) {
        console.log('[BAILEYS WHATSAPP] Found saved session, reconnecting unlimited gateway...');
        createSocket({ usePairing: false }).catch((err) =>
          console.warn('[BAILEYS BOOT CONNECT ERROR]', err.message)
        );
      }
    }
  } catch (err) {
    console.warn('[BAILEYS BOOT CHECK]', err.message);
  }
}

export async function requestPhonePairingCode(phone) {
  const cleanPhone = cleanIndianOrIntlPhone(phone);
  if (!cleanPhone || cleanPhone.length < 11) {
    return { success: false, error: 'Please enter a valid 10-digit mobile number to pair.' };
  }

  // Start clean pairing session
  db.prepare('DELETE FROM wa_auth_store').run();
  try {
    const code = await createSocket({ usePairing: true, pairingPhone: cleanPhone });
    return {
      success: true,
      pairingCode: code,
      phone: cleanPhone,
      instructions:
        'Open WhatsApp on your phone → Linked Devices → Link a Device → "Link with phone number instead" → Enter this 8-character code.',
    };
  } catch (err) {
    connectionStatus = 'disconnected';
    return { success: false, error: err.message || 'Failed to generate WhatsApp pairing code.' };
  }
}

export async function requestQrLinkSession() {
  db.prepare('DELETE FROM wa_auth_store').run();
  currentQr = null;
  currentPairingCode = null;
  linkedSenderPhone = null;

  try {
    const qrPromise = new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        qrWaiters = qrWaiters.filter((fn) => fn !== resolve);
        reject(new Error('Timed out waiting for WhatsApp QR code. Please try again.'));
      }, 8000);
      qrWaiters.push((qrVal) => {
        clearTimeout(timer);
        resolve(qrVal);
      });
    });

    createSocket({ usePairing: false }).catch((err) =>
      console.warn('[BAILEYS QR SOCKET ERROR]', err.message)
    );

    const qr = await qrPromise;
    return {
      success: true,
      qr,
      instructions: 'Open WhatsApp → Linked Devices → Link a Device → Scan this QR code.',
    };
  } catch (err) {
    connectionStatus = 'disconnected';
    return { success: false, error: err.message || 'Failed to generate WhatsApp QR code.' };
  }
}

export function getWhatsAppGatewayStatus() {
  return {
    provider: 'baileys_unlimited',
    connected: connectionStatus === 'connected',
    status: connectionStatus,
    senderPhone: linkedSenderPhone,
    pairingCode: currentPairingCode,
    qr: currentQr,
    latestOptIn,
    unlimited: true,
  };
}

export function getWhatsAppSubscribers() {
  try {
    return db.prepare('SELECT * FROM wa_subscribers ORDER BY connected_at DESC LIMIT 50').all();
  } catch (e) {
    return [];
  }
}

export function isBaileysConnected() {
  return connectionStatus === 'connected' && Boolean(activeSock);
}

export async function sendUnlimitedWhatsApp(targetPhone, messageText) {
  if (!isBaileysConnected()) {
    return { success: false, notConnected: true, error: 'Unlimited Baileys WhatsApp gateway is not linked yet.' };
  }
  const phoneClean = cleanIndianOrIntlPhone(targetPhone);
  if (!phoneClean || phoneClean.length < 11) {
    return { success: false, error: 'Invalid recipient WhatsApp number.' };
  }

  try {
    let targetJid = `${phoneClean}@s.whatsapp.net`;
    try {
      const [waCheck] = await activeSock.onWhatsApp(phoneClean);
      if (waCheck && waCheck.exists === false) {
        return { success: false, error: `The number +${phoneClean} is not registered on WhatsApp.` };
      }
      if (waCheck?.jid) {
        targetJid = waCheck.jid;
      }
    } catch (lookupErr) {
      console.warn('[BAILEYS ONWHATSAPP LOOKUP FALLBACK]', lookupErr.message);
    }

    const sent = await activeSock.sendMessage(targetJid, { text: messageText });
    return {
      success: true,
      idMessage: sent?.key?.id || `BAILEYS-${Date.now()}`,
      provider: 'baileys_unlimited',
      recipient: phoneClean,
    };
  } catch (err) {
    return { success: false, error: err.message || 'Baileys sendMessage failed.' };
  }
}

export async function logoutWhatsAppGateway() {
  try {
    if (activeSock) {
      await activeSock.logout().catch(() => {});
      activeSock.end(undefined);
    }
  } catch (e) {}
  activeSock = null;
  connectionStatus = 'disconnected';
  currentPairingCode = null;
  linkedSenderPhone = null;
  db.prepare('DELETE FROM wa_auth_store').run();
  return { success: true };
}
