import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const rootPdfPath = path.join(repoRoot, 'Suraksha_Platform_Tech_Stack_Specification.pdf');
const publicPdfPath = path.join(repoRoot, 'frontend', 'public', 'Suraksha_Platform_Tech_Stack_Specification.pdf');

const doc = new PDFDocument({
  margin: 40,
  size: 'A4',
  bufferPages: true,
  info: {
    Title: 'Suraksha Platform — Technology Stack & Architecture Specification',
    Author: 'Suraksha Platform Team',
    Subject: 'Full-Stack Architecture, Shake/Voice SOS, WhatsApp/SMS Gateways & Agnes Physical AI',
  },
});

const rootStream = fs.createWriteStream(rootPdfPath);
doc.pipe(rootStream);

// Color Palette
const PRIMARY = '#9E4733';   // Terracotta
const SECONDARY = '#2D2421'; // Espresso
const ACCENT = '#059669';    // Emerald Green
const MUTED = '#6B7280';
const BG_BANNER = '#F4ECE4'; // Warm Sand Banner
const BAR_BG = '#E7E0D8';

function ensureSpace(height = 55) {
  if (doc.y + height > 775) {
    doc.addPage();
    doc.y = 44;
  }
}

function drawSectionHeader(title) {
  ensureSpace(60);
  doc.moveDown(0.45);
  const startY = doc.y;
  doc.rect(40, startY, 515, 22).fill(BG_BANNER);
  doc.rect(40, startY, 4, 22).fill(PRIMARY);
  doc.fillColor(PRIMARY).fontSize(10).font('Helvetica-Bold').text(title.toUpperCase(), 50, startY + 6);
  doc.y = startY + 28;
}

function drawBullet(title, description) {
  ensureSpace(30);
  const currentY = doc.y;
  doc.fillColor(PRIMARY).fontSize(9.2).font('Helvetica-Bold').text(`• ${title}: `, 48, currentY, {
    continued: true,
    width: 500,
  });
  doc.fillColor(SECONDARY).font('Helvetica').text(description, {
    width: 500,
    lineGap: 1.5,
  });
  doc.moveDown(0.2);
}

function drawMetricComparisonBar(label, baselineVal, agnesVal, maxVal, baselineSuffix, agnesSuffix) {
  ensureSpace(44);
  const startY = doc.y;
  const barX = 185;
  const barW = 230;

  doc.fillColor(SECONDARY).font('Helvetica-Bold').fontSize(8.8).text(label, 48, startY + 6, { width: 130 });

  // Baseline bar
  const bWidth = Math.max(4, Math.round((baselineVal / maxVal) * barW));
  doc.rect(barX, startY, barW, 9).fill(BAR_BG);
  doc.rect(barX, startY, bWidth, 9).fill('#9CA3AF');
  doc.fillColor(MUTED).font('Helvetica').fontSize(8).text(
    `Baseline: ${baselineVal}${baselineSuffix}`,
    barX + barW + 10,
    startY + 1,
    { width: 130, lineBreak: false }
  );

  // Agnes AI bar
  const aWidth = Math.max(4, Math.round((agnesVal / maxVal) * barW));
  doc.rect(barX, startY + 13, barW, 9).fill(BAR_BG);
  doc.rect(barX, startY + 13, aWidth, 9).fill(ACCENT);
  doc.fillColor(ACCENT).font('Helvetica-Bold').fontSize(8).text(
    `Agnes AI: ${agnesVal}${agnesSuffix}`,
    barX + barW + 10,
    startY + 14,
    { width: 130, lineBreak: false }
  );

  doc.y = startY + 31;
}

// ----------------------------------------------------
// HEADER BANNER
// ----------------------------------------------------
doc.rect(0, 0, 595.28, 114).fill(SECONDARY);
doc.rect(0, 110, 595.28, 4).fill(PRIMARY);
doc.fillColor('#FFFFFF').fontSize(23).font('Helvetica-Bold').text('SURAKSHA PLATFORM', 40, 24);
doc
  .fontSize(11)
  .font('Helvetica-Bold')
  .fillColor('#EEDBCB')
  .text('Complete Technology Stack, Physical AI & Messaging Architecture Specification', 40, 53);
doc
  .fontSize(8.8)
  .fillColor('#D1D5DB')
  .font('Helvetica')
  .text(
    'POSH Act 2013 & DPDP Act 2023 Compliant • Agnes AI Track 03 • Updated December 2026 • Version 3.0.0',
    40,
    74
  );
doc
  .fontSize(8.2)
  .fillColor('#A8A29E')
  .text('Repository: https://github.com/garvit45621/final   •   Monorepo: React 19 + Vite 6 / Express 5 + SQLite WAL', 40, 91);

doc.y = 128;

// ----------------------------------------------------
// 1. EXECUTIVE SUMMARY & SYSTEM OVERVIEW
// ----------------------------------------------------
drawSectionHeader('1. Executive Overview & System Architecture');
doc.fillColor(SECONDARY).fontSize(9.2).font('Helvetica').text(
  'Suraksha is an enterprise-grade, multi-role campus safety and emergency response monorepo for higher-education campuses. It combines sub-second Panic, Voice, and 3x Shake SOS distress signaling, multi-gateway WhatsApp and SMS dispatching, Agnes AI lumen-aware Physical Rescue routing and acoustic threat triage, confidential POSH statutory inquiry management with DPDP PII redaction, and preventative dark-spot remediation.',
  48,
  doc.y,
  { width: 500, lineGap: 1.8 }
);
doc.moveDown(0.35);

// ----------------------------------------------------
// 2. FRONTEND TECHNOLOGY STACK
// ----------------------------------------------------
drawSectionHeader('2. Frontend Technology Stack');
drawBullet('Core Runtime & Language', 'React 19.0.0 with strict TypeScript 5.7.3 across all role portals, emergency modals, and sensor hooks');
drawBullet('Build Tooling', 'Vite 6.1.1 dev server (HMR, /api proxy to localhost:5005) and optimized Rollup/tsc production bundling');
drawBullet('Styling & Design System', 'Tailwind CSS 3.4.17 with clsx & tailwind-merge and Editorial Sand (#F4ECE4), Terracotta (#9E4733), Espresso (#2D2421), and Crimson (#DC2626) tokens');
drawBullet('Motion & Visual Effects', 'Framer Motion 12.4.10 powering 3D Tilt Cards, SOSLiquidTakeover full-screen transitions, Magnetic Buttons, and Canvas Confetti 1.9.4');
drawBullet('Icons & Procedural Canvas', 'Lucide React 0.475.0 vector icons + HTML5 Canvas 2D procedural AmbientMetaballs, CyberGridCanvas, and CampusSafetyMapCanvas');

// ----------------------------------------------------
// 3. HARDWARE SENSORS & BROWSER WEB APIS
// ----------------------------------------------------
drawSectionHeader('3. Hardware Sensors & Native Browser Web APIs');
drawBullet('3x Shake Motion SOS (DeviceMotion API)', 'Global ShakeSOSContext detects 3 distinct shakes in 1.8s via gravity-compensated accelerationIncludingGravity L1 delta + linear acceleration, iOS 13+ requestPermission() prompt handling, HTTPS secure-context validation, haptic vibrate pulse, and laptop Test 3x Shake simulator');
drawBullet('Hands-Free Voice SOS (Web Speech API)', 'Continuous SpeechRecognition / webkitSpeechRecognition matching multilingual distress keywords ("help", "suraksha", "sos", "emergency", "bachao", "madad", "police")');
drawBullet('Acoustic Telemetry (Web Audio API)', 'AudioContext & AnalyserNode RMS decibel monitoring auto-triggering Agnes Acoustic Threat Triage on sustained spikes (>= 84 dB)');
drawBullet('GPS Location & Transit Routing', 'Browser Geolocation API + OpenStreetMap Nominatim reverse geocoding + Haversine QRT responder ETA computation');

// ----------------------------------------------------
// 4. AGNES AI TRACK 03 PHYSICAL AI ENGINE
// ----------------------------------------------------
drawSectionHeader('4. Agnes AI Engine & Deterministic Resilience');
drawBullet('Gateway & Fallback Architecture', 'Backend integration (agnesService.js / agnes.js) targeting agnes-3.0-pro with deterministic physics and compliance fallbacks so SOS, SafeWalk, and POSH pipelines never stall offline');
drawBullet('Physical Rescue Optimization', 'Multi-constraint dispatch selecting optimal QRT units and Safe Haven Blue-Light stations while strictly avoiding low-lumen (< 30 Lux) darkspots with SHA-256 verification hashes');
drawBullet('Multi-Modal Acoustic Threat Triage', 'Classifies voice transcripts and decibel spikes into CODE_RED_CRITICAL / HIGH / ELEVATED / LOW tiers via POST /api/agnes/acoustic-triage, syncing above SOSLiquidTakeover and escalating SQLite alerts');
drawBullet('SafeWalk & POSH DPDP Compliance', 'Illuminated night-escort corridor planning (/api/agnes/safewalk-plan), zero-knowledge PII redaction (/api/agnes/posh-triage), and role-aware Ask Agnes Safety Copilot (/api/agnes/copilot)');

// ----------------------------------------------------
// 5. AGNES AI BENCHMARK VISUALIZATION (N = 5 SCENARIOS)
// ----------------------------------------------------
ensureSpace(195);
drawSectionHeader('5. Reproducible Agnes AI vs. Euclidean Baseline Benchmark (N = 5)');
drawParagraphSafe(
  doc,
  'Evaluated via npm run benchmark:agnes (backend/benchmark_agnes.js) across 5 emergency scenarios (2 ms execution, SHA256 suite hash verified):'
);
drawMetricComparisonBar('Mean Route Illumination', 43, 116, 130, ' lm', ' lm (+170%)');
drawMetricComparisonBar('Mean Safety Index Score', 43, 96, 100, '/100', '/100 (+53 pts)');
drawMetricComparisonBar('Total Darkspots Crossed', 4, 0, 5, ' hazards', ' hazards (-100%)');
drawMetricComparisonBar('Mean Response ETA', 27, 36, 50, ' sec', ' sec (+9s safe detour)');

// ----------------------------------------------------
// 6. MULTI-GATEWAY WHATSAPP & SMS DISPATCH
// ----------------------------------------------------
drawSectionHeader('6. Multi-Gateway WhatsApp & SMS Alerting');
drawBullet('Baileys Unlimited WhatsApp Gateway', '@whiskeysockets/baileys v7.0.0 with persistent SQLite auth (wa_auth_store), QR code linking (/api/whatsapp/qr, /api/whatsapp/setup), 8-character phone pairing (/api/whatsapp/pair), and auto opt-in subscribers');
drawBullet('Green API & Twilio SMS Failover', 'Parallel WhatsApp + Twilio SDK v6.1.0 SMS dispatch in POST /api/sos/trigger with E.164 (+91) normalization and 4-second SQLite unixepoch double-tap deduplication');
drawBullet('Manual Mobile Fallback Links', 'SOSLiquidTakeover surfaces live SMS & WhatsApp delivery state with 1-tap sms:+<phone> and wa.me client app deep links whenever server credentials or sandbox quotas block delivery');

// ----------------------------------------------------
// 7. MULTI-ROLE PORTAL ARCHITECTURE & i18n
// ----------------------------------------------------
drawSectionHeader('7. Multi-Role Portal Architecture & 7-Language i18n');
drawBullet('5 Institutional Roles', 'Student, QRT Security Officer, POSH ICC Chair, Estates Admin, and Super Admin via PortalGateway.tsx and RoleSimulatorBar.tsx');
drawBullet('Core UI Modules', 'StudentSafetyHub, IncidentReportWizard, InfrastructureSpotReporter, CommunityWatchFeed, SecurityDispatchDashboard, PoshCommitteePortal, SystemAdminPreventionEngine, SafetyAnalyticsHub, and PrivacyProtectionCenter');
drawBullet('Multi-Language Engine', 'LanguageContext supporting 7 Indian languages: English, Hindi, Kannada, Gujarati, Tamil, Marathi, and Bengali');

// ----------------------------------------------------
// 8. BACKEND, DATABASE SCHEMA & API ENDPOINTS
// ----------------------------------------------------
drawSectionHeader('8. Backend Engine, SQLite WAL Schema & REST APIs');
drawBullet('Backend Stack', 'Node.js ES Modules, Express 5.2.1, Better-SQLite3 13.0.3 (WAL mode), PDFKit 0.19.1, Pino 10.4.0, CORS 2.8.6, dotenv 17.4.2');
drawBullet('9 SQLite Tables (backend/db.js)', 'users, sos_alerts, incidents, dark_spots, posh_cases, safety_metrics, community_watch, wa_auth_store, and wa_subscribers');
drawBullet('SOS & WhatsApp Endpoints', 'POST /api/sos/trigger, GET /api/sos/active, POST /api/sos/:id/resolve, GET /api/whatsapp/status, POST /api/whatsapp/qr, POST /api/whatsapp/pair, POST /api/whatsapp/logout, GET /api/whatsapp/subscribers, GET /api/whatsapp/setup');
drawBullet('Agnes AI & Ops Endpoints', 'GET /api/agnes/status, POST /api/agnes/rescue-plan, POST /api/agnes/compare-baseline, GET /api/agnes/benchmarks, GET /api/agnes/waypoints, POST /api/agnes/acoustic-triage, POST /api/agnes/safewalk-plan, POST /api/agnes/posh-triage, POST /api/agnes/copilot, plus /api/auth, /api/incidents, /api/darkspots, /api/posh, /api/analytics, /api/community');

// ----------------------------------------------------
// 9. CLOUD DEPLOYMENT & SCRIPTS
// ----------------------------------------------------
drawSectionHeader('9. Scripts, Configuration & Cloud Deployment');
drawBullet('Monorepo Scripts', 'npm run install:all, npm run dev (concurrently frontend + backend), npm --prefix frontend run build (tsc && vite build), npm run benchmark:agnes');
drawBullet('Deployment Topology', 'Frontend hosted on Vercel (vercel.json proxies /api/* -> Render backend); Backend hosted on Render.com (https://suraksha-backend-bobz.onrender.com); Source control on GitHub (https://github.com/garvit45621/final)');

// Helper kept at bottom cleanly
function drawParagraphSafe(pdfDoc, text) {
  ensureSpace(35);
  pdfDoc.fillColor(SECONDARY).fontSize(9).font('Helvetica').text(text, 48, pdfDoc.y, { width: 500, lineGap: 1.5 });
  pdfDoc.moveDown(0.35);
}

// ----------------------------------------------------
// FOOTER (ALL PAGES)
// ----------------------------------------------------
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.fontSize(8).fillColor(MUTED).text(
    `Suraksha Campus Safety Platform • Technology Stack Specification v3.0 • Page ${i + 1} of ${range.count}`,
    40,
    788,
    { align: 'center', width: 515, lineBreak: false }
  );
}

doc.end();

await new Promise((resolve, reject) => {
  rootStream.on('finish', resolve);
  rootStream.on('error', reject);
});

fs.copyFileSync(rootPdfPath, publicPdfPath);
const stats = fs.statSync(rootPdfPath);
console.log(
  JSON.stringify({
    success: true,
    rootPdfPath,
    publicPdfPath,
    bytes: stats.size,
    pages: range.count,
  })
);
