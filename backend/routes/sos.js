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

    // --- TWILIO SMS & WHATSAPP DISPATCH ---
    const client = getTwilioClient();
    const fromPhone = process.env.TWILIO_PHONE_NUMBER;
    const fromWhatsApp = process.env.TWILIO_WHATSAPP_NUMBER;
    const recipientPhone = '+918079041997';

    let smsStatus = 'SKIPPED (Missing credentials or phone number)';
    let whatsappStatus = 'SKIPPED (Missing credentials or whatsapp number)';

    if (client) {
      // 1. Dispatch SMS
      if (fromPhone) {
        try {
          const smsBody = `Sent from your Twilio trial account - SURAKSHA EMERGENCY SOS: Student ${alertRecord.user_name} (${alertRecord.user_id}) distress alert at ${alertRecord.location_name}. Help Dispatched From: ${alertRecord.help_origin_location}. Live Map: https://maps.google.com/?q=${alertRecord.latitude},${alertRecord.longitude}`;
          const smsResult = await client.messages.create({
            body: smsBody,
            from: fromPhone,
            to: recipientPhone,
          });
          smsStatus = `SENT (SID: ${smsResult.sid})`;
          console.log('[TWILIO SMS SUCCESS]', smsResult.sid);
        } catch (smsErr) {
          smsStatus = `FAILED: ${smsErr.message}`;
          console.error('[TWILIO SMS ERROR]', smsErr.message);
        }
      }

      // 2. Dispatch WhatsApp (Require TWILIO_WHATSAPP_NUMBER in production; Sandbox fallback in dev)
      const isProduction = process.env.NODE_ENV === 'production';
      const waSender = fromWhatsApp || (!isProduction ? 'whatsapp:+14155238886' : null);

      if (waSender) {
        try {
          const waFrom = waSender.startsWith('whatsapp:') ? waSender : `whatsapp:${waSender}`;
          const waTo = recipientPhone.startsWith('whatsapp:') ? recipientPhone : `whatsapp:${recipientPhone}`;
          const waBody = `🚨 SURAKSHA EMERGENCY SOS DISTRESS ALERT 🚨\nStudent: ${alertRecord.user_name} (${alertRecord.user_id})\nDistress Location: ${alertRecord.location_name}\nHelp Dispatched From: ${alertRecord.help_origin_location}\nTransit: ${alertRecord.transit_distance}\nGPS Map: https://maps.google.com/?q=${alertRecord.latitude},${alertRecord.longitude}\nStatus: QRT Alpha Unit En Route (ETA 90s)`;
          
          const waResult = await client.messages.create({
            body: waBody,
            from: waFrom,
            to: waTo,
          });
          whatsappStatus = `SENT (SID: ${waResult.sid})`;
          console.log('[TWILIO WHATSAPP SUCCESS]', waResult.sid);
        } catch (waErr) {
          if (waErr.code === 21654 || waErr.message?.includes('ContentSid Required')) {
            whatsappStatus = `FAILED: Twilio WhatsApp Sandbox Opt-In Required for ${recipientPhone}. Please send 'join <sandbox-keyword>' to +14155238886 from WhatsApp.`;
          } else {
            whatsappStatus = `FAILED: ${waErr.message}`;
          }
          console.error('[TWILIO WHATSAPP ERROR]', waErr.message);
        }
      } else {
        whatsappStatus = 'SKIPPED (TWILIO_WHATSAPP_NUMBER required in production environment)';
        console.warn('[TWILIO WHATSAPP CONFIG]', whatsappStatus);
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
