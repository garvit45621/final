import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for performance
db.pragma('journal_mode = WAL');

export function initDatabase() {
  console.log('[DB] Initializing SQLite database at:', dbPath);

  // 1. Users Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      passkey TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. SOS Alerts Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sos_alerts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      location_name TEXT NOT NULL,
      help_origin_location TEXT,
      help_origin_lat REAL,
      help_origin_lng REAL,
      transit_distance TEXT,
      status TEXT NOT NULL,
      assigned_unit TEXT,
      eta_seconds INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 3. Incidents Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      help_origin_location TEXT,
      help_origin_lat REAL,
      help_origin_lng REAL,
      transit_distance TEXT,
      description TEXT NOT NULL,
      date_reported TEXT NOT NULL,
      status TEXT NOT NULL,
      status_step INTEGER NOT NULL,
      sla_remaining TEXT NOT NULL,
      assigned_officer TEXT NOT NULL,
      committee TEXT NOT NULL,
      timeline TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migration helper for existing DB instances
  try {
    const sosCols = db.pragma('table_info(sos_alerts)').map((c) => c.name);
    if (!sosCols.includes('help_origin_location')) {
      db.exec(`ALTER TABLE sos_alerts ADD COLUMN help_origin_location TEXT`);
      db.exec(`ALTER TABLE sos_alerts ADD COLUMN help_origin_lat REAL`);
      db.exec(`ALTER TABLE sos_alerts ADD COLUMN help_origin_lng REAL`);
      db.exec(`ALTER TABLE sos_alerts ADD COLUMN transit_distance TEXT`);
    }
    const incCols = db.pragma('table_info(incidents)').map((c) => c.name);
    if (!incCols.includes('help_origin_location')) {
      db.exec(`ALTER TABLE incidents ADD COLUMN help_origin_location TEXT`);
      db.exec(`ALTER TABLE incidents ADD COLUMN help_origin_lat REAL`);
      db.exec(`ALTER TABLE incidents ADD COLUMN help_origin_lng REAL`);
      db.exec(`ALTER TABLE incidents ADD COLUMN transit_distance TEXT`);
    }
  } catch (migErr) {
    console.warn('[DB Migration] Column check notice:', migErr.message);
  }

  // 4. Dark Spots Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS dark_spots (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      lumens INTEGER NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL,
      description TEXT NOT NULL,
      reported_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 5. POSH Inquiry Vault Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS posh_cases (
      id TEXT PRIMARY KEY,
      case_code TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      mandate_days_left INTEGER NOT NULL,
      confidential_level TEXT NOT NULL,
      encrypted_notes TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 6. Safety Analytics & Metrics Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS safety_metrics (
      id TEXT PRIMARY KEY,
      campus_index INTEGER NOT NULL,
      active_qrt_units INTEGER NOT NULL,
      posh_compliance INTEGER NOT NULL,
      avg_sla_minutes INTEGER NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 7. Community Watch & Crowdsourced Monitoring Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS community_watch (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      upvotes_count INTEGER DEFAULT 1,
      upvoted_by_users TEXT DEFAULT '[]',
      severity TEXT NOT NULL,
      status TEXT NOT NULL,
      reported_by_role TEXT NOT NULL,
      verification_update TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 8. WhatsApp Baileys Persistent Auth Store Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS wa_auth_store (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL
    )
  `);

  // 9. WhatsApp Opt-In Subscribers Table (QR Scan Auto-Registration)
  db.exec(`
    CREATE TABLE IF NOT EXISTS wa_subscribers (
      phone TEXT PRIMARY KEY,
      student_name TEXT,
      student_id TEXT,
      connected_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed Initial Demo Users if Empty
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (userCount.count === 0) {
    console.log('[DB] Seeding default database records...');

    const insertUser = db.prepare('INSERT INTO users (id, name, role, passkey) VALUES (?, ?, ?, ?)');
    insertUser.run('BMS-2026-8941', 'Aanya Sharma', 'student', 'pass123');
    insertUser.run('QRT-ALPHA-04', 'Officer Vikram S.', 'officer', 'badge123');
    insertUser.run('ICC-DESHMUKH-KEY', 'Dr. Sunita Deshmukh', 'posh', 'posh123');
    insertUser.run('ADM-ESTATES-09', 'Estate Office Admin', 'admin', 'admin123');
    insertUser.run('SUPER-GOV-01', 'Platform Super Admin', 'superadmin', 'super123');

    // Seed Active Alerts / Cases
    const insertIncident = db.prepare(`
      INSERT INTO incidents (id, category, location, description, date_reported, status, status_step, sla_remaining, assigned_officer, committee, timeline)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertIncident.run(
      'CASE-2026-8941',
      'Unsafe Infrastructure & Dark Spot',
      'North Library Rear Pathway',
      'Faulty lighting fixture creating unlit hazard along North Library rear walkway.',
      'Aug 12, 2026',
      'In Investigation',
      3,
      '02h 45m',
      'Officer Rajesh Kumar (QRT Alpha)',
      'Campus Safety & Transport Infra Committee',
      JSON.stringify([
        { title: 'Report Submitted', time: 'Aug 12, 19:40', done: true },
        { title: 'AI Risk Analyzed (Score: 78 - High Risk)', time: 'Aug 12, 19:41', done: true },
        { title: 'Under Review by Dispatch', time: 'Aug 12, 19:55', done: true },
        { title: 'Assigned to QRT Unit & Facilities', time: 'Aug 13, 08:30', done: true },
        { title: 'On-Site Verification & Patrol', time: 'In Progress', done: false },
        { title: 'Resolution & Clearance', time: 'Pending', done: false },
      ])
    );

    insertIncident.run(
      'CASE-2026-8712',
      'Cyber Harassment / Threat',
      'Digital Student Forum',
      'Reported unsolicited messages on campus forum board.',
      'Aug 04, 2026',
      'Resolved',
      6,
      'Resolved within SLA',
      'Investigator Priya Verma',
      'ICC / POSH Statutory Committee',
      JSON.stringify([
        { title: 'Report Submitted (Confidential)', time: 'Aug 04, 11:20', done: true },
        { title: 'Statutory Committee Review', time: 'Aug 04, 14:00', done: true },
        { title: 'Digital Evidence Verification', time: 'Aug 05, 10:00', done: true },
        { title: 'Account Redacted & Escalation Completed', time: 'Aug 07, 16:30', done: true },
        { title: 'Case Closed & Verification Verified', time: 'Aug 08, 09:00', done: true },
      ])
    );

    // Seed Dark Spots
    const insertDarkSpot = db.prepare(`
      INSERT INTO dark_spots (id, title, location, lumens, severity, status, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertDarkSpot.run('DS-101', 'North Library Pathway', 'North Campus', 12, 'High', 'Pending Clearance', 'Broken overhead lamp fixture causing dark corridor after 20:00.');
    insertDarkSpot.run('DS-102', 'Engineering Block B Rear Parking', 'South Block', 25, 'Medium', 'Under Maintenance', 'Vegetation covering floodlight sensor.');
    insertDarkSpot.run('DS-103', 'Hostel Block 3 Entry Gate', 'West Campus', 45, 'Low', 'Resolved', 'Luminance restored with new high-lumen solar LED fixture.');

    // Seed POSH Case
    const insertPOSH = db.prepare(`
      INSERT INTO posh_cases (id, case_code, category, status, mandate_days_left, confidential_level, encrypted_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertPOSH.run('POSH-0412', 'POSH-ACT-2026-0412', 'Workplace Harassment Inquiry', 'Active Inquiry', 74, 'Strict Committee Confidential', 'Evidence vault validated under statutory 90-day compliance mandate.');

    // Seed Metrics
    const insertMetrics = db.prepare(`
      INSERT INTO safety_metrics (id, campus_index, active_qrt_units, posh_compliance, avg_sla_minutes)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertMetrics.run('METRIC-01', 94, 4, 100, 18);

  }

  // Seed Community Watch Records if empty
  const cwCount = db.prepare('SELECT COUNT(*) as count FROM community_watch').get();
  if (cwCount.count === 0) {
    console.log('[DB] Seeding default community watch records...');
    const insertCommunityWatch = db.prepare(`
      INSERT INTO community_watch (id, title, category, location, latitude, longitude, upvotes_count, upvoted_by_users, severity, status, reported_by_role, verification_update)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertCommunityWatch.run(
      'CW-201',
      'Unlit Pathway near North Library',
      'Infrastructure Hazard',
      'North Library Rear Walkway',
      13.1340,
      77.5682,
      14,
      JSON.stringify(['BMS-2026-8941', 'STUDENT-7712', 'STUDENT-3319']),
      'High Risk',
      'In Investigation',
      'student',
      'Officer Vikram S.: QRT Unit Alpha dispatched on-site. Temporary solar floodlight requested from Estates Office.'
    );

    insertCommunityWatch.run(
      'CW-202',
      'Suspicious Activity near South Parking Gate 3',
      'Security Concern',
      'South Block Parking Gate 3',
      13.1315,
      77.5660,
      8,
      JSON.stringify(['STUDENT-4412', 'STUDENT-9910']),
      'Medium Risk',
      'Under Review',
      'student',
      'Dispatch Base #1: CCTV camera feed #08 re-aligned to monitor entry area continuously.'
    );

    insertCommunityWatch.run(
      'CW-203',
      'Hostel Block B Rear Motion Sensor Offline',
      'Infrastructure Hazard',
      'Hostel Block B Perimeter',
      13.1355,
      77.5645,
      22,
      JSON.stringify(['BMS-2026-8941', 'STUDENT-1102', 'STUDENT-8821', 'STUDENT-4401']),
      'High Risk',
      'Resolved',
      'student',
      'Facilities Team: Motion sensor and dual high-lumen solar LED replace completed. Area luminance restored.'
    );
  }

  console.log('[DB] Database tables ready.');
}

export default db;
