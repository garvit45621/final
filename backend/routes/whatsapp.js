import express from 'express';
import {
  getWhatsAppGatewayStatus,
  requestPhonePairingCode,
  requestQrLinkSession,
  logoutWhatsAppGateway,
  getWhatsAppSubscribers,
} from '../services/whatsappBaileysService.js';

const router = express.Router();

// GET /api/whatsapp/status - Check unlimited free WhatsApp gateway connection state
router.get('/status', (req, res) => {
  return res.json({
    success: true,
    ...getWhatsAppGatewayStatus(),
  });
});

// GET /api/whatsapp/subscribers - List users auto-linked via QR scan
router.get('/subscribers', (req, res) => {
  const status = getWhatsAppGatewayStatus();
  return res.json({
    success: true,
    senderPhone: status.senderPhone,
    latestOptIn: status.latestOptIn,
    subscribers: getWhatsAppSubscribers(),
  });
});

// POST /api/whatsapp/qr - Generate live QR code to link unlimited WhatsApp sender
router.post('/qr', async (req, res) => {
  try {
    const result = await requestQrLinkSession();
    if (result.success) {
      return res.json(result);
    }
    return res.status(400).json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/whatsapp/pair - Link sender WhatsApp using 8-character phone pairing code (no QR)
router.post('/pair', async (req, res) => {
  try {
    const { phone } = req.body;
    const result = await requestPhonePairingCode(phone);
    if (result.success) {
      return res.json(result);
    }
    return res.status(400).json(result);
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/whatsapp/logout - Unlink sender WhatsApp session
router.post('/logout', async (req, res) => {
  const result = await logoutWhatsAppGateway();
  return res.json(result);
});

// GET /api/whatsapp/setup - Standalone backend setup page (hidden from student UI) to link Suraksha's sender number once
router.get('/setup', (req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Suraksha Official WhatsApp Setup</title>
  <style>
    body { font-family: -apple-system, sans-serif; background: #f8f6f2; color: #1f1b16; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; }
    .card { background: white; padding: 28px; border-radius: 20px; border: 1px solid #e5ded3; max-width: 420px; width: 100%; text-align: center; box-shadow: 0 12px 30px rgba(0,0,0,0.06); }
    button { background: #059669; color: white; border: none; padding: 10px 18px; border-radius: 12px; font-weight: bold; cursor: pointer; margin-top: 10px; }
    img { margin-top: 16px; border: 1px solid #d1fae5; border-radius: 12px; padding: 8px; }
    .status { font-size: 13px; margin-top: 12px; font-weight: 600; color: #065f46; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Suraksha Official WhatsApp Bot</h2>
    <p style="font-size:13px;color:#57534e;">Link a dedicated SIM/WhatsApp once to act as Suraksha's unlimited sender for all registered students.</p>
    <button onclick="startQr()">Generate Link QR</button>
    <div id="status" class="status">Checking status...</div>
    <div id="qrBox"></div>
  </div>
  <script>
    async function refresh() {
      const r = await fetch('/api/whatsapp/status').then(x => x.json());
      const st = document.getElementById('status');
      const box = document.getElementById('qrBox');
      if (r.connected) {
        st.textContent = 'Connected as +' + r.senderPhone + ' (Unlimited Sending Active)';
        box.innerHTML = '';
      } else if (r.qr) {
        st.textContent = 'Open WhatsApp -> Linked Devices -> Link a Device -> Scan QR';
        box.innerHTML = '<img src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=' + encodeURIComponent(r.qr) + '" />';
      } else {
        st.textContent = 'Not linked yet. Click Generate Link QR above.';
      }
    }
    async function startQr() {
      document.getElementById('status').textContent = 'Generating QR...';
      await fetch('/api/whatsapp/qr', { method: 'POST' });
      refresh();
    }
    refresh();
    setInterval(refresh, 3000);
  </script>
</body>
</html>`);
});

export default router;
