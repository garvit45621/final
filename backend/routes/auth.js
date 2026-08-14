import express from 'express';
import db from '../db.js';

const router = express.Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { role, passkey, id } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role);

  if (user) {
    return res.json({
      success: true,
      user: {
        id: id || user.id,
        name: user.name,
        role: user.role,
      },
      token: `token-${user.id}-${Date.now()}`,
    });
  }

  // Fallback demo login response if role not found in seed
  return res.json({
    success: true,
    user: {
      id: id || `${role.toUpperCase()}-DEMO-01`,
      name: `${role.charAt(0).toUpperCase() + role.slice(1)} Authorized User`,
      role: role,
    },
    token: `token-demo-${Date.now()}`,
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
