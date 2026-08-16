import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/sos/active - List active SOS distress alerts
router.get('/active', (req, res) => {
  try {
    const alerts = db.prepare('SELECT * FROM sos_alerts ORDER BY created_at DESC').all();
    return res.json({ success: true, alerts });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/trigger - Trigger 1-Touch SOS Distress
router.post('/trigger', (req, res) => {
  const { user_id, user_name, latitude, longitude, location_name } = req.body;

  const id = `SOS-${Date.now()}`;
  const alertRecord = {
    id,
    user_id: user_id || 'SURAKSHA-2026-8941',
    user_name: user_name || 'Aanya Sharma',
    latitude: latitude || 13.1332,
    longitude: longitude || 77.5670,
    location_name: location_name || 'Campus Yelahanka Gate 2',
    status: 'ACTIVE_DISPATCH',
    assigned_unit: 'Officer Vikram S. (QRT Alpha)',
    eta_seconds: 90,
  };

  try {
    const stmt = db.prepare(`
      INSERT INTO sos_alerts (id, user_id, user_name, latitude, longitude, location_name, status, assigned_unit, eta_seconds)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      alertRecord.id,
      alertRecord.user_id,
      alertRecord.user_name,
      alertRecord.latitude,
      alertRecord.longitude,
      alertRecord.location_name,
      alertRecord.status,
      alertRecord.assigned_unit,
      alertRecord.eta_seconds
    );

    return res.status(201).json({ success: true, sosAlert: alertRecord });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/sos/:id/cancel - Cancel SOS signal (false alarm)
router.post('/:id/cancel', (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare('UPDATE sos_alerts SET status = ? WHERE id = ?');
    stmt.run('CANCELLED', id);
    return res.json({ success: true, message: `SOS ${id} cancelled.` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
