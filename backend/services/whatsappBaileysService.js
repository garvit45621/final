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
let connectionStatus = 'disconnected'; // 'disconnected' | 'connecting' | 'pairing_ready' | 'connected'
let currentPairingCode = null;
let linkedSenderPhone = null;
let reconnectTimer = null;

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
    const { connection, lastDisconnect } = update;
    if (connection === 'open') {
      connectionStatus = 'connected';
      currentPairingCode = null;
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
        db.prepare('DELETE FROM wa_auth_store').run();
      } else if (shouldReconnect && state.creds?.registered) {
        connectionStatus = 'connecting';
        reconnectTimer = setTimeout(() => {
          createSocket({ usePairing: false }).catch((err) =>
            console.warn('[BAILEYS RECONNECT]', err.message)
          );
        }, 3000);
      } else {
        connectionStatus = currentPairingCode ? 'pairing_ready' : 'disconnected';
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

export function getWhatsAppGatewayStatus() {
  return {
    provider: 'baileys_unlimited',
    connected: connectionStatus === 'connected',
    status: connectionStatus,
    senderPhone: linkedSenderPhone,
    pairingCode: currentPairingCode,
    unlimited: true,
  };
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
    const jid = `${phoneClean}@s.whatsapp.net`;
    const sent = await activeSock.sendMessage(jid, { text: messageText });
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
