import express from 'express';
import db from '../db.js';
import twilio from 'twilio';

const router = express.Router();

function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (accountSid && authToken && accountSid.startsWith('AC')) {
    try {
      return twilio(accountSid, authToken);
    } catch (e) {
      console.warn('[TWILIO AUTH WARN]', e.message);
    }
  }
  return null;
}

// POST /api/auth/login - User Login & Parent Notification Alert
router.post('/login', async (req, res) => {
  const { role, passkey, id, name } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role);
  const loggedInUser = {
    id: id || (user ? user.id : `${role.toUpperCase()}-DEMO-01`),
    name: name || (user ? user.name : `${role.charAt(0).toUpperCase() + role.slice(1)} Authorized User`),
    role: role,
  };

  const recipientPhone = process.env.EMERGENCY_RECIPIENT_PHONE || '';
  let smsStatus = 'SKIPPED (Missing Twilio config)';
  let whatsappStatus = 'SKIPPED (Missing Twilio config)';

  // Send Twilio Login Alert Notification to Parent Phone if configured
  const client = getTwilioClient();
  const fromPhone = process.env.TWILIO_PHONE_NUMBER;
  const fromWhatsApp = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';

  if (client && recipientPhone) {
    const timeStr = new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    // 1. Send Twilio SMS Notification
    if (fromPhone) {
      try {
        const smsBody = `Sent from your Twilio trial account - SURAKSHA LOGIN ALERT: ${loggedInUser.name} (${loggedInUser.id}) has logged into the Suraksha Safety Portal at ${timeStr}.`;
        const smsResult = await client.messages.create({
          body: smsBody,
          from: fromPhone,
          to: recipientPhone,
        });
        smsStatus = `SENT (SID: ${smsResult.sid})`;
        console.log('[TWILIO LOGIN SMS SUCCESS]', smsResult.sid);
      } catch (smsErr) {
        smsStatus = `FAILED: ${smsErr.message}`;
        console.error('[TWILIO LOGIN SMS ERROR]', smsErr.message);
      }
    }

    // 2. Send Twilio WhatsApp Notification
    try {
      const waFrom = fromWhatsApp.startsWith('whatsapp:') ? fromWhatsApp : `whatsapp:${fromWhatsApp}`;
      const waTo = recipientPhone.startsWith('whatsapp:') ? recipientPhone : `whatsapp:${recipientPhone}`;
      const waBody = `🔔 SURAKSHA PORTAL LOGIN NOTIFICATION 🔔\nStudent: ${loggedInUser.name} (${loggedInUser.id})\nRole Portal: ${loggedInUser.role.toUpperCase()}\nLogin Timestamp: ${timeStr}\nStatus: Active Session Authorized`;

      const waResult = await client.messages.create({
        body: waBody,
        from: waFrom,
        to: waTo,
      });
      whatsappStatus = `SENT (SID: ${waResult.sid})`;
      console.log('[TWILIO LOGIN WHATSAPP SUCCESS]', waResult.sid);
    } catch (waErr) {
      whatsappStatus = `FAILED: ${waErr.message}`;
      console.error('[TWILIO LOGIN WHATSAPP ERROR]', waErr.message);
    }
  }

  return res.json({
    success: true,
    user: loggedInUser,
    token: `token-${loggedInUser.id}-${Date.now()}`,
    parentNotification: {
      recipient: recipientPhone,
      sms: smsStatus,
      whatsapp: whatsappStatus,
    },
  });
});

// GET /api/auth/verify
router.get('/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'No authorization header provided' });
  }
  return res.json({ valid: true, status: 'Authenticated' });
});

export default router;
