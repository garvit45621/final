import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const rootPdfPath = path.join(process.cwd(), '..', 'Suraksha_Platform_Tech_Stack_Specification.pdf');
const backendPdfPath = path.join(process.cwd(), 'Suraksha_Platform_Tech_Stack_Specification.pdf');

const doc = new PDFDocument({ margin: 40, size: 'A4', bufferPages: true });

// Stream to root directory
const rootStream = fs.createWriteStream(rootPdfPath);
doc.pipe(rootStream);

// Color Palette
const PRIMARY = '#9E4733';   // Terracotta
const SECONDARY = '#2D2421'; // Espresso
const ACCENT = '#059669';    // Emerald Green
const BLUE_ACCENT = '#1D4ED8'; // Royal Blue
const INDIGO_ACCENT = '#4338CA'; // Royal Indigo
const BG_BANNER = '#F4ECE4'; // Warm Sand Banner
const TEXT_MUTED = '#6B7280';

// ----------------------------------------------------
// HEADER BANNER
// ----------------------------------------------------
doc.rect(0, 0, 595, 110).fill(SECONDARY);
doc.fillColor('#FFFFFF').fontSize(24).font('Helvetica-Bold').text('SURAKSHA PLATFORM', 40, 25);
doc.fontSize(11).font('Helvetica-Bold').fillColor('#EEDBCB').text('Complete Technology Stack & Architecture Specification (From Scratch)', 40, 55);
doc.fontSize(9).fillColor('#D1D5DB').font('Helvetica').text('Statutory Compliance: POSH Act 2013 & DPDP Act 2023 • Date: August 2026 • Version 2.0.0', 40, 75);

doc.y = 125;

function drawSectionHeader(title) {
  doc.moveDown(0.5);
  if (doc.y > 720) doc.addPage();
  const startY = doc.y;
  doc.rect(40, startY, 515, 22).fill(BG_BANNER);
  doc.fillColor(PRIMARY).fontSize(10).font('Helvetica-Bold').text(title.toUpperCase(), 48, startY + 6);
  doc.y = startY + 28;
}

function drawBullet(title, description) {
  if (doc.y > 740) doc.addPage();
  const currentY = doc.y;
  doc.fillColor(PRIMARY).fontSize(9.5).font('Helvetica-Bold').text(`• ${title}: `, 48, currentY, { continued: true });
  doc.fillColor(SECONDARY).font('Helvetica').text(description, { width: 490 });
  doc.moveDown(0.2);
}

// ----------------------------------------------------
// 1. EXECUTIVE SUMMARY & SYSTEM OVERVIEW
// ----------------------------------------------------
drawSectionHeader('1. Executive Overview & System Architecture');
doc.fillColor(SECONDARY).fontSize(9.5).font('Helvetica').text(
  'Suraksha is an enterprise-grade, multi-tenant campus safety and emergency distress platform engineered for higher education institutions. The system integrates instant 1-Touch & Hands-Free Voice SOS distress signaling, crowdsourced community hazard watch, tactical security unit dispatch, confidential statutory POSH harassment inquiry workflows, and automated infrastructure dark spot remediation.',
  48,
  doc.y,
  { width: 500 }
);
doc.moveDown(0.4);

// ----------------------------------------------------
// 2. FRONTEND TECHNOLOGY STACK
// ----------------------------------------------------
drawSectionHeader('2. Frontend Technology Stack');
drawBullet('Core Framework', 'React 19 with strict TypeScript for type-safe UI components and dynamic state management');
drawBullet('Build System & Bundler', 'Vite 6 delivering Lightning HMR (Hot Module Replacement) and optimized Rollup production builds');
drawBullet('Styling & Design System', 'Tailwind CSS v3.4 + Custom Editorial Sand (#F4ECE4), Terracotta (#9E4733), and Espresso (#2D2421) Tokens');
drawBullet('Motion & Animations', 'Framer Motion v12 powering 3D Tilt Cards, SOS Liquid Takeover transitions, and Magnetic Buttons');
drawBullet('Iconography Suite', 'Lucide React (lucide-react) for crisp, accessible vector interface icons');
drawBullet('Canvas Rendering', 'HTML5 Canvas 2D Context rendering procedural ambient metaballs and interactive campus safety heatmaps');

// ----------------------------------------------------
// 3. HARDWARE & NATIVE BROWSER WEB APIS
// ----------------------------------------------------
drawSectionHeader('3. Hardware & Native Browser Web APIs');
drawBullet('Hands-Free Voice SOS (Web Speech API)', 'Continuous Web Speech API (SpeechRecognition / webkitSpeechRecognition) listening for voice distress trigger phrases: "Help", "Suraksha", "Bachao", "Emergency"');
drawBullet('Microphone Visualizer (Web Audio API)', 'AudioContext and AnalyserNode processing live microphone decibel frequency levels for visual audio meters');
drawBullet('GPS Location Telemetry (Geolocation API)', 'High-accuracy browser Geolocation API broadcasting real-time lat/lng telemetry during active emergency dispatches');
drawBullet('Reverse Geocoding', 'OpenStreetMap Nominatim API integration converting raw GPS coordinates to readable campus landmarks');
drawBullet('WhatsApp Emergency Dispatch (Green API)', 'Direct client-side and server-side Green API integration instantly broadcasting WhatsApp emergency alerts with live Google Maps links to campus responders');

// ----------------------------------------------------
// 4. MULTI-ROLE PORTAL ARCHITECTURE
// ----------------------------------------------------
drawSectionHeader('4. Multi-Role Dedicated Portal Architecture');
drawBullet('Student & Public Safety Portal', 'Features 1-Touch SOS distress button, SafeWalk Guardian mode, Hands-Free Voice SOS listener, Community Watch Feed, Dark Spot Reporter, and Incident Report Wizard');
drawBullet('Security Tactical Officer Portal', 'Provides Tactical QRT Dispatch Desk, live emergency beacon frequency sync (446.075 MHz), QRT unit assignment, and crowdsourced hazard verification');
drawBullet('POSH & ICC Statutory Compliance Portal', 'Features POSH Statutory Act 2013 Inquiry workflows, anonymous harassment vulnerability trends, statutory advisory publishing studio, and 100% DPDP Act 2023 anonymized vault');
drawBullet('System Admin & Prevention Engine', 'Offers Facilities Infrastructure Work Order management (#WO-XXXX), vendor MTTR SLA tracking, emergency capital budget allocation, and 100 Lux illumination clearance sign-offs');

// ----------------------------------------------------
// 5. INTERNATIONALIZATION (i18n) ENGINE
// ----------------------------------------------------
drawSectionHeader('5. Multi-Language (i18n) Engine');
drawBullet('Supported Regional Languages', '7 Indian Regional Languages: English, Hindi (हिंदी), Kannada (ಕನ್ನಡ), Gujarati (ગુજરાતી), Tamil (தமிழ்), Marathi (मराठी), and Bengali (বাংলা)');
drawBullet('Context Implementation', 'Custom React LanguageContext supplying zero-latency language switching across all portal components');

// ----------------------------------------------------
// 6. BACKEND ARCHITECTURE & DATABASE ENGINE
// ----------------------------------------------------
drawSectionHeader('6. Backend Architecture & Database Engine');
drawBullet('Runtime Environment', 'Node.js (ES Modules)');
drawBullet('Web Application Framework', 'Express 5 (express) with CORS security middleware');
drawBullet('Database Engine', 'SQLite 3 via better-sqlite3 with Write-Ahead Logging (WAL mode) enabled for high-concurrency read/write operations');
drawBullet('Security & Middleware', 'dotenv environment variable isolation, input validation, and structured error handling');

// ----------------------------------------------------
// 7. DATABASE SCHEMA & RELATIONAL MODELS
// ----------------------------------------------------
drawSectionHeader('7. Database Schema & Relational Tables');
drawBullet('users Table', 'Stores authenticated user profiles, roles (student, officer, posh, admin, superadmin), and institutional IDs');
drawBullet('sos_alerts Table', 'Tracks active/resolved distress signals, GPS latitude/longitude, responder unit assignments, and ETA countdowns');
drawBullet('incidents Table', 'Stores filed safety cases, category classifications, SLA status, and encrypted investigator notes');
drawBullet('dark_spots Table', 'Tracks reported unlit pathways, CCTV blindspots, lumen measurements (Lux), and Estates clearance status');
drawBullet('community_watch Table', 'Stores crowdsourced hazard reports, student upvote counts, upvoted user arrays, and cross-portal action logs');

// ----------------------------------------------------
// 8. REST API ENDPOINTS SPECIFICATION
// ----------------------------------------------------
drawSectionHeader('8. REST API Endpoint Specifications');
drawBullet('POST /api/auth/login', 'Role-based user authentication & token generation');
drawBullet('POST /api/sos/trigger & GET /api/sos/active', 'Triggers WhatsApp/server SOS distress dispatch & fetches active QRT radar alerts');
drawBullet('POST /api/sos/:id/resolve', 'Marks active SOS alert as resolved by responding QRT unit');
drawBullet('POST /api/incidents & GET /api/incidents', 'Files new incident case & fetches confidential inquiry dockets');
drawBullet('POST /api/darkspots & PATCH /api/darkspots/:id/clear', 'Reports unlit infrastructure hazards & certifies 100 Lux illumination clearance');
drawBullet('GET /api/community/feed & POST /api/community/upvote', 'Fetches crowdsourced community feed & records student upvote endorsements (+1)');
drawBullet('POST /api/community/report & PATCH /api/community/:id/verify', 'Submits community hazard & updates cross-portal verification logs');
drawBullet('GET /api/analytics/summary', 'Retrieves Campus Safety Index (94/100) & statutory POSH metrics');

// ----------------------------------------------------
// 9. DEPLOYMENT & DEVOPS PIPELINE
// ----------------------------------------------------
drawSectionHeader('9. Cloud Deployment & DevOps Pipeline');
drawBullet('Monorepo Architecture', 'Separated clean directory structure: frontend/ (Vite/React) and backend/ (Express/SQLite)');
drawBullet('Frontend Hosting', 'Vercel (Production URL: https://final-five-dun-25.vercel.app)');
drawBullet('Backend API Hosting', 'Render.com (Production URL: https://suraksha-backend.onrender.com)');
drawBullet('Source Control', 'GitHub Repository (https://github.com/garvit45621/final)');

// ----------------------------------------------------
// FOOTER (ALL PAGES)
// ----------------------------------------------------
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.fontSize(8).fillColor(TEXT_MUTED).text(
    `Suraksha Campus Safety Platform • Technical Specification • Page ${i + 1} of ${range.count}`,
    40,
    810,
    { align: 'center' }
  );
}

doc.end();

rootStream.on('finish', () => {
  console.log('Suraksha Tech Stack PDF created successfully at:', rootPdfPath);
});
