import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const pdfPath = path.join(process.cwd(), 'Suraksha_Platform_Tech_Stack_Specification.pdf');
const doc = new PDFDocument({ margin: 40, size: 'A4' });

doc.pipe(fs.createWriteStream(pdfPath));

// Color Palette
const PRIMARY = '#9E4733';   // Terracotta
const SECONDARY = '#2D2421'; // Espresso
const ACCENT = '#059669';    // Emerald
const BG_BANNER = '#EEDBCB'; // Warm Sand Banner
const TEXT_MUTED = '#6B7280';

// Header Banner
doc.rect(0, 0, 595, 110).fill(SECONDARY);
doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text('SURAKSHA', 40, 30);
doc.fontSize(11).font('Helvetica').text('Campus Safety & Protection Ecosystem — Technical Specification', 40, 58);
doc.fontSize(9).fillColor('#D1D5DB').text('Institution: Central Bengaluru Campus • Date: August 14, 2026 • Version 1.0.0', 40, 75);

// Reset y position below header
doc.y = 125;

function drawSectionHeader(title) {
  doc.moveDown(0.6);
  const startY = doc.y;
  doc.rect(40, startY, 515, 22).fill(BG_BANNER);
  doc.fillColor(PRIMARY).fontSize(10).font('Helvetica-Bold').text(title.toUpperCase(), 48, startY + 6);
  doc.y = startY + 28; // Ensure next text starts cleanly below the header banner!
}

function drawBullet(title, description) {
  const currentY = doc.y;
  doc.fillColor(PRIMARY).fontSize(9.5).font('Helvetica-Bold').text(`• ${title}: `, 48, currentY, { continued: true });
  doc.fillColor(SECONDARY).font('Helvetica').text(description, { width: 490 });
  doc.moveDown(0.25);
}

// 1. Executive Summary
drawSectionHeader('1. Executive Overview');
doc.fillColor(SECONDARY).fontSize(9.5).font('Helvetica').text(
  'Suraksha is a statutory-compliant (POSH Act 2013 & DPDP Act 2023) campus safety ecosystem featuring 1-Touch & Hands-Free Emergency SOS distress dispatch, confidential legal incident reporting, unlit dark spot clearance tracking, and real-time safety telemetry.',
  48,
  doc.y,
  { width: 500 }
);
doc.moveDown(0.4);

// 2. Frontend Technology Stack
drawSectionHeader('2. Frontend Architecture');
drawBullet('Core Framework', 'React 19 & TypeScript (Strict Type Safety)');
drawBullet('Build Tooling', 'Vite 6 (Hot Module Replacement & Production Bundling)');
drawBullet('Design & Styling', 'Tailwind CSS v3.4 + Custom Editorial Sand/Espresso Tokens + PostCSS');
drawBullet('Motion & UI', 'Framer Motion v12 (3D Tilt Cards, Magnetic Buttons, SOS Liquid Takeover)');
drawBullet('Iconography', 'Lucide React (lucide-react vector icon suite)');
drawBullet('Procedural Canvas', 'HTML5 Canvas Ambient Metaballs & Campus Safety Route Heatmap Canvas');

// 3. Native Browser Web APIs
drawSectionHeader('3. Native Browser Web APIs');
drawBullet('Speech Recognition API', 'Web Speech API (SpeechRecognition / webkitSpeechRecognition) powering Hands-Free Voice SOS triggers ("Help Suraksha", "Emergency", "Bachao", "Madad")');
drawBullet('Web Audio API', 'AudioContext & AnalyserNode providing real-time microphone decibel frequency visualizer');
drawBullet('Geolocation API', 'High-precision GPS coordinates telemetry during SOS distress broadcasts');

// 4. Multi-Language (i18n) Engine
drawSectionHeader('4. Multi-Language (i18n) Engine');
drawBullet('Supported Languages', 'English, Hindi, Kannada, Gujarati, Tamil, Marathi, Bengali (7 Regional Indian Languages)');
drawBullet('Implementation', 'Custom React LanguageContext with instant UI text interpolation and native script drop-downs');

// 5. Backend Architecture & Database Engine
drawSectionHeader('5. Backend Architecture & Database Engine');
drawBullet('Runtime Environment', 'Node.js (ES Modules)');
drawBullet('Web Framework', 'Express 5 (express)');
drawBullet('Database Engine', 'SQLite 3 via better-sqlite3 with WAL (Write-Ahead Logging) mode enabled');
drawBullet('Database Schema', 'Relational tables for users, sos_alerts, incidents, dark_spots, posh_cases, safety_metrics');

// 6. REST API Endpoints
drawSectionHeader('6. REST API Endpoint Specifications');
drawBullet('/api/auth/login', 'Role-based authentication & token validation');
drawBullet('/api/sos/trigger & /active', 'Instant SOS alert dispatch & active QRT radar stream');
drawBullet('/api/incidents', 'Confidential incident case creation & 6-stage SLA timeline tracker');
drawBullet('/api/darkspots', 'Unlit infrastructure hazard ticket creation & clearance');
drawBullet('/api/analytics/summary', 'Campus Safety Index (94/100) & statutory POSH metrics');

// 7. Cloud Deployment & Infrastructure
drawSectionHeader('7. Cloud Deployment & Infrastructure');
drawBullet('Architecture', 'Monorepo separated into isolated frontend/ and backend/ directories');
drawBullet('Frontend Host', 'Vercel (https://final-five-dun-25.vercel.app)');
drawBullet('Backend Host', 'Render.com (https://suraksha-backend.onrender.com)');
drawBullet('Repository', 'GitHub (https://github.com/garvit45621/final)');

// Footer
doc.fontSize(8).fillColor(TEXT_MUTED).text(
  'Suraksha Technical Specification • Generated automatically by Antigravity AI Assistant',
  40,
  800,
  { align: 'center' }
);

doc.end();

console.log('[PDF] Tech Stack Specification PDF regenerated with clean vertical layout at:', pdfPath);
