import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/analytics/summary - Get live campus safety summary metrics
router.get('/summary', (req, res) => {
  try {
    const metric = db.prepare('SELECT * FROM safety_metrics ORDER BY updated_at DESC LIMIT 1').get();
    const activeSOSCount = db.prepare("SELECT COUNT(*) as count FROM sos_alerts WHERE status = 'ACTIVE_DISPATCH'").get();
    const activeIncidents = db.prepare("SELECT COUNT(*) as count FROM incidents WHERE status != 'Resolved'").get();

    return res.json({
      success: true,
      metrics: {
        campus_safety_index: metric ? metric.campus_index : 94,
        active_qrt_units: metric ? metric.active_qrt_units : 4,
        posh_compliance: metric ? metric.posh_compliance : 100,
        active_sos_alerts: activeSOSCount ? activeSOSCount.count : 0,
        active_incidents: activeIncidents ? activeIncidents.count : 1,
        avg_sla_minutes: 18,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
