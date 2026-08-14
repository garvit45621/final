import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET /api/posh/cases - List confidential POSH cases
router.get('/cases', (req, res) => {
  try {
    const cases = db.prepare('SELECT * FROM posh_cases ORDER BY created_at DESC').all();
    return res.json({ success: true, cases });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/posh/cases - Register POSH inquiry
router.post('/cases', (req, res) => {
  const { category, confidential_level, encrypted_notes } = req.body;
  const id = `POSH-${Date.now().toString().slice(-4)}`;
  const case_code = `POSH-ACT-2026-${id}`;

  try {
    const stmt = db.prepare(`
      INSERT INTO posh_cases (id, case_code, category, status, mandate_days_left, confidential_level, encrypted_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      case_code,
      category || 'Statutory Workplace Inquiry',
      'Active Inquiry',
      90,
      confidential_level || 'Strict Committee Confidential',
      encrypted_notes || 'AES-256 encrypted inquiry ledger record.'
    );

    return res.status(201).json({
      success: true,
      poshCase: {
        id,
        case_code,
        category,
        status: 'Active Inquiry',
        mandate_days_left: 90,
        confidential_level,
        encrypted_notes,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
