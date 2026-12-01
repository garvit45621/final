import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import sosRoutes from './routes/sos.js';
import incidentRoutes from './routes/incidents.js';
import darkspotRoutes from './routes/darkspots.js';
import poshRoutes from './routes/posh.js';
import analyticsRoutes from './routes/analytics.js';
import communityRoutes from './routes/community.js';
import agnesRoutes from './routes/agnes.js';
import whatsappRoutes from './routes/whatsapp.js';
import { initBaileysIfLinked } from './services/whatsappBaileysService.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Initialize Database
initDatabase();
initBaileysIfLinked();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/darkspots', darkspotRoutes);
app.use('/api/posh', poshRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/agnes', agnesRoutes);
app.use('/api/whatsapp', whatsappRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Suraksha Campus Safety REST API Server',
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`[SERVER] Suraksha REST API Backend running on http://localhost:${PORT}`);
});
