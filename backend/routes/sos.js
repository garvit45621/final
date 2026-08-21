import express from 'express';
import db from '../db.js';
import twilio from 'twilio';

const router = express.Router();

// Helper to initialize Twilio client safely
function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (accountSid && authToken && accountSid.startsWith('AC')) {
    try {
      return twilio(accountSid, authToken);
    } catch (e) {
      console.warn('[TWILIO] Initialization warning:', e.message);
    }
  }
  return null;
}

// Helper for Green API WhatsApp Dispatch
async function sendGreenApiWhatsApp(messageBody, targetPhone) {
  const idInstance = process.env.GREENAPI_ID_INSTANCE;
  const apiTokenInstance = process.env.GREENAPI_API_TOKEN_INSTANCE;
  if (!idInstance || !apiTokenInstance) return null;

  const phoneClean = (targetPhone || process.env.GREENAPI_PHONE || '918079041997').replace(/[^0-9]/g, '');
  const url = `https://api.green-api.com/waInstance${idInstance}/sendMessage/${apiTokenInstance}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chatId: `${phoneClean}@c.us`,
        message: messageBody,
      }),
    });
    const data = await response.json();
    if (data && data.idMessage) {
      return { success: true, idMessage: data.idMessage };
    }
    return { success: false, error: JSON.stringify(data) };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// GET /api/sos/active - List active SOS distress alerts (Excludes RESOLVED and CANCELLED by default)
router.get('/active', (req, res) => {
  try {
    const showAll = req.query.all === 'true';
    const query = showAll
      ? 'SELECT * FROM sos_alerts ORDER BY created_at DESC LIMIT 50'
      : "SELECT * FROM sos_alerts WHERE status NOT IN ('RESOLVED', 'CANCELLED') ORDER BY created_at DESC LIMIT 30";
    const rawAlerts = db.prepare(query).all();
    const alerts = rawAlerts.map((alert) => {
      let isoCreated = alert.created_at;
      if (isoCreated && !isoCreated.endsWith('Z') && !isoCreated.includes('T') && !isoCreated.includes('+')) {
        isoCreated = isoCreated.replace(' ', 'T') + 'Z';
      }
      return {
        ...alert,
        created_at: isoCreated,
      };
    });
    return res.json({ success: true, alerts });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/trigger - Trigger 1-Touch SOS Distress Signal (Sends DB log + Twilio SMS & WhatsApp)
router.post('/trigger', async (req, res) => {
  const {
    user_id,
    user_name,
    latitude,
    longitude,
    location_name,
    target_phone,
    help_origin_location,
    help_origin_lat,
    help_origin_lng,
    transit_distance,
  } = req.body;

  const targetUserId = user_id || 'SURAKSHA-2026-8941';

  // Deduplicate triggers from the same user within the last 15 seconds
  try {
    const recent = db
      .prepare(
        "SELECT * FROM sos_alerts WHERE user_id = ? AND status = 'ACTIVE_DISPATCH' AND created_at >= datetime('now', '-15 seconds') ORDER BY created_at DESC LIMIT 1"
      )
      .get(targetUserId);

    if (recent) {
      return res.status(200).json({
        success: true,
        deduplicated: true,
        sosAlert: recent,
        message: 'Duplicate SOS trigger within 15s window merged.',
      });
    }
  } catch (dedupErr) {
    console.warn('[DB DEDUP CHECK]', dedupErr.message);
  }

  const nowIso = new Date().toISOString();
  const id = `SOS-${Date.now()}`;
  const alertRecord = {
    id,
    user_id: targetUserId,
    user_name: user_name || 'Aanya Sharma',
    latitude: latitude || 13.1332,
    longitude: longitude || 77.5670,
    location_name: location_name || 'Campus Yelahanka Gate 2',
    help_origin_location: help_origin_location || 'QRT Command Base #1 - Main Gate (13.1310° N, 77.5650° E)',
    help_origin_lat: help_origin_lat || 13.1310,
    help_origin_lng: help_origin_lng || 77.5650,
    transit_distance: transit_distance || '420m (ETA 90s)',
    status: 'ACTIVE_DISPATCH',
    assigned_unit: 'Officer Vikram S. (QRT Alpha)',
    eta_seconds: 90,
    created_at: nowIso,
  };

  try {
    const stmt = db.prepare(`
      INSERT INTO sos_alerts (id, user_id, user_name, latitude, longitude, location_name, help_origin_location, help_origin_lat, help_origin_lng, transit_distance, status, assigned_unit, eta_seconds, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      alertRecord.id,
      alertRecord.user_id,
      alertRecord.user_name,
      alertRecord.latitude,
      alertRecord.longitude,
      alertRecord.location_name,
      alertRecord.help_origin_location,
      alertRecord.help_origin_lat,
      alertRecord.help_origin_lng,
      alertRecord.transit_distance,
      alertRecord.status,
      alertRecord.assigned_unit,
      alertRecord.eta_seconds,
      alertRecord.created_at
    );

    // --- EMERGENCY DISPATCH (GREEN API WHATSAPP + TWILIO SMS) ---
    const recipientPhone = target_phone || process.env.GREENAPI_PHONE || process.env.EMERGENCY_RECIPIENT_PHONE || '+918079041997';
    const waBody = `🚨 *SURAKSHA EMERGENCY SOS DISTRESS ALERT* 🚨\n\n*Student:* ${alertRecord.user_name} (${alertRecord.user_id})\n*Distress Location:* ${alertRecord.location_name}\n*Help Dispatched From:* ${alertRecord.help_origin_location}\n*Transit Distance:* ${alertRecord.transit_distance}\n*GPS Live Map:* https://maps.google.com/?q=${alertRecord.latitude},${alertRecord.longitude}\n*Status:* QRT Alpha Unit En Route (ETA 90s)`;

    let whatsappStatus = 'SKIPPED (Missing Green API or Twilio credentials)';
    let smsStatus = 'SKIPPED (Missing Twilio credentials)';

    // 1. Primary: Dispatch WhatsApp via Green API
    const greenApiRes = await sendGreenApiWhatsApp(waBody, recipientPhone);
    if (greenApiRes && greenApiRes.success) {
      whatsappStatus = `SENT via Green API (ID: ${greenApiRes.idMessage})`;
      console.log('[GREEN API WHATSAPP SUCCESS]', greenApiRes.idMessage);
    } else if (greenApiRes && !greenApiRes.success) {
      console.warn('[GREEN API WHATSAPP WARNING]', greenApiRes.error);
    }

    // 2. Secondary: Dispatch Twilio SMS & fallback WhatsApp
    const client = getTwilioClient();
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;
    const fromWhatsApp = process.env.TWILIO_WHATSAPP_NUMBER;

    if (client) {
      if (fromPhone) {
        try {
          const smsBody = `SURAKSHA EMERGENCY SOS: Student ${alertRecord.user_name} (${alertRecord.user_id}) alert at ${alertRecord.location_name}. Help: ${alertRecord.help_origin_location}. Map: https://maps.google.com/?q=${alertRecord.latitude},${alertRecord.longitude}`;
          const smsResult = await client.messages.create({
            body: smsBody,
            from: fromPhone,
            to: recipientPhone.startsWith('+') ? recipientPhone : `+${recipientPhone}`,
          });
          smsStatus = `SENT (SID: ${smsResult.sid})`;
          console.log('[TWILIO SMS SUCCESS]', smsResult.sid);
        } catch (smsErr) {
          smsStatus = `FAILED: ${smsErr.message}`;
          console.error('[TWILIO SMS ERROR]', smsErr.message);
        }
      }

      if (!whatsappStatus.startsWith('SENT via Green API') && fromWhatsApp) {
        try {
          const waFrom = fromWhatsApp.startsWith('whatsapp:') ? fromWhatsApp : `whatsapp:${fromWhatsApp}`;
          const waTo = recipientPhone.startsWith('whatsapp:') ? recipientPhone : `whatsapp:${recipientPhone}`;
          const waResult = await client.messages.create({
            body: waBody,
            from: waFrom,
            to: waTo,
          });
          whatsappStatus = `SENT via Twilio (SID: ${waResult.sid})`;
          console.log('[TWILIO WHATSAPP SUCCESS]', waResult.sid);
        } catch (waErr) {
          whatsappStatus = `FAILED (Twilio): ${waErr.message}`;
          console.error('[TWILIO WHATSAPP ERROR]', waErr.message);
        }
      }
    }

    return res.status(201).json({
      success: true,
      sosAlert: alertRecord,
      dispatchAlerts: {
        sms: smsStatus,
        whatsapp: whatsappStatus,
        recipient: recipientPhone,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/clear-all - Purge all past test SOS alerts
router.post('/clear-all', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM sos_alerts');
    const info = stmt.run();
    return res.json({ success: true, message: `Cleared ${info.changes} SOS alerts.` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/:id/resolve - Mark SOS alert as resolved
router.post('/:id/resolve', (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare("UPDATE sos_alerts SET status = 'RESOLVED' WHERE id = ?");
    stmt.run(id);
    return res.json({ success: true, message: `SOS ${id} marked as RESOLVED.` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/:id/cancel - Cancel SOS signal (false alarm)
router.post('/:id/cancel', (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare("UPDATE sos_alerts SET status = 'CANCELLED' WHERE id = ?");
    stmt.run(id);
    return res.json({ success: true, message: `SOS ${id} cancelled.` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
