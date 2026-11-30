import express from 'express';
import db from '../db.js';
import {
  generateAgnesRescuePlan,
  runBaselineDispatch,
  compareAgnesWithBaseline,
  runStandardBenchmarkSuite,
  classifyAcousticDistressTelemetry,
  generateSafeWalkEscortPlan,
  triagePoshIncidentWithAgnes,
  askAgnesSafetyCopilot,
  CAMPUS_WAYPOINTS,
  DEFAULT_QRT_UNITS,
} from '../services/agnesService.js';

const router = express.Router();

// Helper to fetch live darkspots from DB if none provided
function getLiveDarkSpots() {
  try {
    return db.prepare('SELECT * FROM dark_spots').all();
  } catch (e) {
    return [];
  }
}

// GET /api/agnes/status - Agnes AI status & capability telemetry
router.get('/status', (req, res) => {
  const apiKey = process.env.AGNES_API_KEY || '';
  const maskedKey = apiKey.length > 8 ? `${apiKey.slice(0, 7)}...${apiKey.slice(-4)}` : 'Not Configured';

  return res.json({
    success: true,
    platform: 'Agnes AI Physical AI Engine',
    track: 'Track 03: Science, Engineering & Physical AI (Open Challenge)',
    base_url: process.env.AGNES_BASE_URL || 'https://apihub.agnes-ai.com/v1',
    model: process.env.AGNES_MODEL || 'agnes-3.0-pro',
    api_key_configured: Boolean(apiKey && apiKey !== 'your-agnes-api-key-here'),
    masked_key: maskedKey,
    campus_waypoints_count: CAMPUS_WAYPOINTS.length,
    default_units_count: DEFAULT_QRT_UNITS.length,
    features: [
      'Multi-Constraint Physical Spatial Optimization',
      'Lumen-Aware Dynamic Darkspot Avoidance',
      'Cryptographic Telemetry & Traceability Hashing',
      'Reproducible Greedy Euclidean Baseline Benchmark',
      'Student Safe Corridor Evacuation Routing',
    ],
  });
});

// POST /api/agnes/rescue-plan - Synthesize Agnes AI Tactical Rescue Plan
router.post('/rescue-plan', async (req, res) => {
  try {
    const { incident, darkSpots, qrtUnits } = req.body;
    const targetIncident = incident || {
      id: `SOS-${Date.now().toString().slice(-4)}`,
      location_name: 'Campus Yelahanka Gate 2',
      latitude: 13.1332,
      longitude: 77.5670,
      severity: 'critical',
    };

    const effectiveDarkSpots = (darkSpots && darkSpots.length > 0) ? darkSpots : getLiveDarkSpots();
    const effectiveUnits = (qrtUnits && qrtUnits.length > 0) ? qrtUnits : DEFAULT_QRT_UNITS;

    const plan = await generateAgnesRescuePlan(targetIncident, effectiveDarkSpots, effectiveUnits);
    return res.json({ success: true, plan });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/agnes/compare-baseline - Compare Agnes AI vs. Baseline side-by-side
router.post('/compare-baseline', async (req, res) => {
  try {
    const { incident, darkSpots, qrtUnits } = req.body;
    const targetIncident = incident || {
      id: `SOS-${Date.now().toString().slice(-4)}`,
      location_name: 'Campus Cafeteria Rear Corridor',
      latitude: 13.1328,
      longitude: 77.5658,
      severity: 'critical',
    };

    const effectiveDarkSpots = (darkSpots && darkSpots.length > 0) ? darkSpots : getLiveDarkSpots();
    const effectiveUnits = (qrtUnits && qrtUnits.length > 0) ? qrtUnits : DEFAULT_QRT_UNITS;

    const comparison = await compareAgnesWithBaseline(targetIncident, effectiveDarkSpots, effectiveUnits);
    return res.json({ success: true, comparison });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/agnes/benchmarks - Run standard reproducible benchmark suite across 5 scenarios
router.get('/benchmarks', async (req, res) => {
  try {
    const benchmarkData = await runStandardBenchmarkSuite();
    return res.json({ success: true, benchmark: benchmarkData });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/agnes/waypoints - Retrieve static illuminated campus topology
router.get('/waypoints', (req, res) => {
  return res.json({ success: true, waypoints: CAMPUS_WAYPOINTS, qrtUnits: DEFAULT_QRT_UNITS });
});

// POST /api/agnes/acoustic-triage - Classify acoustic distress signature & auto-escalate SOS
router.post('/acoustic-triage', async (req, res) => {
  try {
    const {
      sos_id,
      audioTranscript,
      soundEventDescription,
      decibelSpike,
      frequencyProfile,
      durationSeconds,
    } = req.body;

    const triageResult = await classifyAcousticDistressTelemetry({
      audioTranscript: audioTranscript || '',
      soundEventDescription: soundEventDescription || 'Live acoustic stream',
      decibelSpike: decibelSpike !== undefined ? Number(decibelSpike) : 52,
      frequencyProfile: frequencyProfile || 'ambient_sensor',
      durationSeconds: durationSeconds ? Number(durationSeconds) : 3,
    });

    // If auto-escalated and an active SOS ID exists, escalate in SQLite database
    if (triageResult.auto_escalated && sos_id) {
      try {
        const stmt = db.prepare(
          "UPDATE sos_alerts SET status = 'CODE_RED_CRITICAL_ACOUSTIC_ESCALATED', assigned_unit = 'Officer Vikram S. (QRT Alpha DUAL-PINCER)' WHERE id = ?"
        );
        stmt.run(sos_id);
      } catch (dbErr) {
        console.warn('[DB SOS ESCALATE ERROR]', dbErr.message);
      }
    }

    return res.json({ success: true, triage: triageResult });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/agnes/safewalk-plan - Compute safest illuminated Night Escort path avoiding darkspots
router.post('/safewalk-plan', async (req, res) => {
  try {
    const { origin, destination } = req.body;
    const plan = await generateSafeWalkEscortPlan(origin, destination, getLiveDarkSpots());
    return res.json({ success: true, plan });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/agnes/posh-triage - Run DPDP PII Redaction & POSH Act 2013 Statutory Triage
router.post('/posh-triage', async (req, res) => {
  try {
    const { description, category, location, witnesses } = req.body;
    const triage = await triagePoshIncidentWithAgnes({ description, category, location, witnesses });
    return res.json({ success: true, triage });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/agnes/copilot - Grounded Campus Safety Q&A ("Ask Agnes")
router.post('/copilot', async (req, res) => {
  try {
    const { question, userRole } = req.body;
    const reply = await askAgnesSafetyCopilot({ question, userRole, darkSpots: getLiveDarkSpots() });
    return res.json({ success: true, reply });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
