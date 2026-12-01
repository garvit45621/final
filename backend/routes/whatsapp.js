import express from 'express';
import {
  getWhatsAppGatewayStatus,
  requestPhonePairingCode,
  logoutWhatsAppGateway,
} from '../services/whatsappBaileysService.js';

const router = express.Router();

// GET /api/whatsapp/status - Check unlimited free WhatsApp gateway connection state
router.get('/status', (req, res) => {
  return res.json({
    success: true,
    ...getWhatsAppGatewayStatus(),
  });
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

export default router;
