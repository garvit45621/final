import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/incidents - List all incidents
router.get('/', (req, res) => {
  try {
    const rawIncidents = db.prepare('SELECT * FROM incidents ORDER BY created_at DESC').all();
    const incidents = rawIncidents.map((inc) => ({
      ...inc,
      timeline: JSON.parse(inc.timeline || '[]'),
    }));
    return res.json({ success: true, incidents });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/incidents - File a new incident report
router.post('/', (req, res) => {
  const { category, location, description, anonymous } = req.body;

  const id = `CASE-${Date.now().toString().slice(-4)}`;
  const date_reported = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  const status = 'In Investigation';
  const status_step = 1;
  const sla_remaining = '24h 00m';
  const assigned_officer = 'Dispatch Lead QRT';
  const committee = category.includes('POSH') || category.includes('Harassment')
    ? 'ICC / POSH Statutory Committee'
    : 'Campus Safety & Transport Infra Committee';

  const timeline = [
    { title: 'Report Submitted', time: 'Just Now', done: true },
    { title: 'AI Risk Analyzed', time: 'Pending Review', done: false },
    { title: 'Under Review by Dispatch', time: 'Pending', done: false },
    { title: 'Assigned to Unit', time: 'Pending', done: false },
    { title: 'Resolution & Clearance', time: 'Pending', done: false },
  ];

  try {
    const stmt = db.prepare(`
      INSERT INTO incidents (id, category, location, description, date_reported, status, status_step, sla_remaining, assigned_officer, committee, timeline)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      category || 'General Safety Issue',
      location || 'Campus Main Grounds',
      description || 'User submitted report.',
      date_reported,
      status,
      status_step,
      sla_remaining,
      assigned_officer,
      committee,
      JSON.stringify(timeline)
    );

    return res.status(201).json({
      success: true,
      incident: {
        id,
        category,
        location,
        description,
        date_reported,
        status,
        status_step,
        sla_remaining,
        assigned_officer,
        committee,
        timeline,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
