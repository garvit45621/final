import React, { useState, useEffect } from 'react';
import {
  Shield,
  User,
  Lock,
  Scale,
  Building,
  Sparkles,
  Key,
  CheckCircle2,
  ArrowRight,
  Radio,
  Globe,
  MapPin,
  Eye,
  Activity,
  Cpu,
  AlertTriangle,
  Zap,
  Server,
  ThumbsUp,
  PhoneCall,
  Play,
  Check,
  RefreshCw,
  TrendingUp,
  Layers,
  Users
} from 'lucide-react';
import { UserRole } from '../modules/RoleSimulatorBar';
import { AmbientMetaballs } from '../canvas/AmbientMetaballs';
import { NaturalCampusGuardCard } from '../motion/NaturalCampusGuardCard';
import { TiltCard } from '../motion/TiltCard';
import { useLanguage, Language } from '../../context/LanguageContext';
import { checkServerHealth, sendDirectGreenApiWhatsApp } from '../../api/client';

interface PortalGatewayProps {
  onLogin: (role: UserRole, userDetails: { name: string; id: string }) => void;
  currentLang: Language;
  onLangChange: (lang: Language) => void;
}

export const PortalGateway: React.FC<PortalGatewayProps> = ({ onLogin, currentLang, onLangChange }) => {
  const { t, languages } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);
  const [activePreviewRole, setActivePreviewRole] = useState<UserRole>('student');

  // Interactive Live Simulator State
  const [simMode, setSimMode] = useState<'idle' | 'sos' | 'darkspot' | 'upvote' | 'posh'>('idle');
  const [simStatusText, setSimStatusText] = useState<string>('');
  const [simProgress, setSimProgress] = useState<number>(0);
  const [testUpvoteCount, setTestUpvoteCount] = useState<number>(14);

  useEffect(() => {
    checkServerHealth().then((online) => {
      setIsBackendConnected(online);
    });
  }, []);

  // Live Simulator Action Handler
  const runSimulation = (mode: 'sos' | 'darkspot' | 'upvote' | 'posh') => {
    setSimMode(mode);
    setSimProgress(15);

    if (mode === 'sos') {
      setSimStatusText('⚡ Activating 1-Touch Emergency Signal...');
      setTimeout(() => {
        setSimProgress(60);
        setSimStatusText('📡 GPS Location Acquired (13.1332° N, 77.5670° E) • Dispatching QRT Unit Alpha...');
      }, 600);
      setTimeout(() => {
        setSimProgress(100);
        setSimStatusText('✅ Green API WhatsApp Emergency Alert Sent to +91 8079041997! (ETA 90s)');
        // Trigger live test broadcast to WhatsApp
        sendDirectGreenApiWhatsApp({
          user_name: 'Aanya Sharma (Portal Demo)',
          location_name: 'Campus Central Plaza (Interactive Demo Test)',
          latitude: 13.1332,
          longitude: 77.5670,
        });
      }, 1400);
    } else if (mode === 'darkspot') {
      setSimStatusText('🔍 Scanning campus luminance & CCTV sensor data...');
      setTimeout(() => {
        setSimProgress(65);
        setSimStatusText('⚠️ Dark Spot Detected: North Library Rear Path (Lumens: 12 - High Risk)');
      }, 600);
      setTimeout(() => {
        setSimProgress(100);
        setSimStatusText('🛠️ Maintenance Work Order Created & Auto-Assigned to Estates Team');
      }, 1300);
    } else if (mode === 'upvote') {
      setTestUpvoteCount((prev) => prev + 1);
      setSimStatusText('👍 Community Endorsement (+1) Recorded!');
      setTimeout(() => {
        setSimProgress(100);
        setSimStatusText(`🔥 Community Escalation Level Raised: Total Votes = ${testUpvoteCount + 1}`);
      }, 500);
    } else if (mode === 'posh') {
      setSimStatusText('🔐 Encrypting sensitive statutory evidence...');
      setTimeout(() => {
        setSimProgress(70);
        setSimStatusText('🛡️ Zero-Knowledge DPDP 2023 Shield Applied • Identity Redacted');
      }, 600);
      setTimeout(() => {
        setSimProgress(100);
        setSimStatusText('⚖️ Statutory Inquiry Logged in POSH Committee Vault (90-Day SLA)');
      }, 1400);
    }
  };

  // Form states
  const [studentId, setStudentId] = useState('BMS-2026-8941');
  const [officerBadge, setOfficerBadge] = useState('QRT-ALPHA-04');
  const [poshToken, setPoshToken] = useState('ICC-DESHMUKH-KEY');
  const [adminUser, setAdminUser] = useState('admin.estates@suraksha.edu');
  const [superKey, setSuperKey] = useState('SUPER-GOV-9900');

  const portals = [
    {
      id: 'student' as UserRole,
      title: t('role.student', 'Student & Public Safety Portal'),
      badge: t('role.student_badge', 'Student / Public Access'),
      icon: User,
      desc: t('role.student_desc', '1-Touch SOS emergency distress, confidential POSH reporting, dark spot reporting, and community watch feed.'),
      color: 'bg-white hover:bg-sand-50 border-sand-300',
      titleColor: 'text-espresso-900',
      descColor: 'text-espresso-700',
      accentColor: 'bg-terracotta-500 text-white',
      demoUser: { name: 'Aanya Sharma', id: 'BMS-2026-8941' },
      previewComponent: (
        <div className="bg-sand-100/90 p-3.5 rounded-2xl border border-sand-300 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-espresso-900">
            <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-terracotta-600" /> Student Protection</span>
            <span className="text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px] border border-emerald-200">Active QRT Guard</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-sand-300 text-[11px] font-semibold text-espresso-800 shadow-warm-sm flex items-center justify-between">
            <span>Instant 1-Touch SOS • Community Watch</span>
            <span className="px-2 py-0.5 bg-crimson-500 text-white rounded font-bold text-[9px]">LIVE</span>
          </div>
        </div>
      ),
    },
    {
      id: 'officer' as UserRole,
      title: t('role.dispatch', 'Security Tactical Dispatch Portal'),
      badge: t('role.dispatch_badge', 'Quick Response Team (QRT)'),
      icon: Radio,
      desc: t('role.dispatch_desc', 'Live incident stream, QRT responder unit deployment, SLA countdown monitor, and patrol status heatmap tracking.'),
      color: 'bg-espresso-900 hover:bg-espresso-950 border-espresso-800 text-sand-100',
      titleColor: 'text-white',
      descColor: 'text-sand-300',
      accentColor: 'bg-crimson-500 text-white',
      demoUser: { name: 'Officer Vikram Singh', id: 'QRT-ALPHA-04' },
      previewComponent: (
        <div className="bg-espresso-800/90 p-3.5 rounded-2xl border border-espresso-700 text-xs space-y-2 text-sand-100">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-crimson-400"><Radio className="w-4 h-4 animate-pulse" /> Tactical Dispatch Ops</span>
            <span className="text-crimson-300 bg-crimson-950 px-2.5 py-0.5 rounded-md font-mono text-[10px] border border-crimson-500/40">ETA: 90s</span>
          </div>
          <div className="bg-espresso-950 p-2.5 rounded-xl border border-espresso-800 text-[11px] font-mono text-sand-200 font-semibold shadow-warm-sm flex items-center justify-between">
            <span>Unit #04 Alpha: En Route to Library</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          </div>
        </div>
      ),
    },
    {
      id: 'posh' as UserRole,
      title: t('role.posh', 'POSH & ICC Statutory Committee'),
      badge: t('role.posh_badge', 'Statutory Legal Portal'),
      icon: Scale,
      desc: t('role.posh_desc', 'Confidential committee inquiry logs, statutory POSH Act 2013 compliance, encrypted discussion notes, and legal flags.'),
      color: 'bg-emerald-50/90 hover:bg-emerald-100/80 border-emerald-300 text-emerald-950',
      titleColor: 'text-emerald-950',
      descColor: 'text-emerald-800',
      accentColor: 'bg-emerald-700 text-white',
      demoUser: { name: 'Dr. Sunita Deshmukh', id: 'ICC-CHAIR-01' },
      previewComponent: (
        <div className="bg-white/90 p-3.5 rounded-2xl border border-emerald-200 text-xs space-y-2 text-emerald-900 shadow-warm-sm">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-emerald-800"><Scale className="w-4 h-4 text-emerald-700" /> POSH Inquiry Vault</span>
            <span className="text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px] border border-emerald-300">90-Day SLA</span>
          </div>
          <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 font-bold flex items-center justify-between">
            <span>Case #2026-8712: Evidence Validated</span>
            <Lock className="w-3.5 h-3.5 text-emerald-700" />
          </div>
        </div>
      ),
    },
    {
      id: 'admin' as UserRole,
      title: t('role.admin', 'System Admin Prevention Engine'),
      badge: t('role.admin_badge', 'Campus Facilities & Infra'),
      icon: Cpu,
      desc: t('role.admin_desc', 'Dark spot clearance maintenance tickets, high-lumen patrol scheduler, AI risk index heatmap, and infrastructure SLA tracking.'),
      color: 'bg-sand-200/90 hover:bg-sand-300/80 border-sand-400 text-espresso-900',
      titleColor: 'text-espresso-900',
      descColor: 'text-espresso-700',
      accentColor: 'bg-espresso-900 text-white',
      demoUser: { name: 'Er. Rajesh Kumar', id: 'INFRA-HEAD-09' },
      previewComponent: (
        <div className="bg-white/90 p-3.5 rounded-2xl border border-sand-300 text-xs space-y-2 shadow-warm-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-espresso-900">
            <span className="flex items-center gap-1.5"><Cpu className="w-4 h-4 text-espresso-700" /> Prevention AI Engine</span>
            <span className="text-terracotta-800 bg-terracotta-100 px-2 py-0.5 rounded-md font-mono text-[10px] border border-terracotta-200">Index 94</span>
          </div>
          <div className="bg-sand-100 p-2.5 rounded-xl border border-sand-300 text-[11px] text-espresso-900 font-bold flex items-center justify-between">
            <span>Infra Repair Orders: 100% Cleared</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </div>
        </div>
      ),
    },
  ];

  const handlePortalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    const targetPortal = portals.find((p) => p.id === selectedRole);
    if (targetPortal) {
      onLogin(selectedRole, targetPortal.demoUser);
    }
  };

  return (
    <div className="relative min-h-screen bg-sand-100 text-espresso-900 flex flex-col justify-between p-4 sm:p-6 md:p-10 overflow-x-hidden selection:bg-terracotta-200">
      <AmbientMetaballs speed={0.5} />

      {/* Real-time Campus Safety Ticker Header */}
      <div className="relative z-20 max-w-7xl mx-auto w-full bg-espresso-900 text-sand-100 rounded-2xl py-2.5 px-4 shadow-warm-md flex flex-wrap items-center justify-between gap-3 text-xs mb-4 border border-espresso-800">
        <div className="flex flex-wrap items-center gap-3 font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            LIVE TELEMETRY:
          </span>
          <span className="text-sand-200">{t('app.active_qrt', 'QRT Patrol Units: 04 Active')}</span>
          <span className="text-sand-500">•</span>
          <span className="text-terracotta-400">{t('app.posh_verified', 'POSH Compliance: 100% Verified')}</span>
          <span className="text-sand-500">•</span>
          <span className="flex items-center gap-1 text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
            <Server className="w-3.5 h-3.5 text-emerald-400" />
            Backend: {isBackendConnected === true ? 'Connected (REST API)' : isBackendConnected === false ? 'Offline Mode (Local Fallback)' : 'Connecting...'}
          </span>
        </div>

        {/* Language Selection */}
        <div className="flex items-center gap-2 text-xs font-semibold bg-espresso-800 px-3 py-1.5 rounded-xl border border-espresso-700">
          <Globe className="w-3.5 h-3.5 text-terracotta-400" />
          <select
            value={currentLang}
            onChange={(e) => onLangChange(e.target.value as Language)}
            className="bg-transparent text-sand-100 font-medium focus:outline-none cursor-pointer text-xs"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id} className="bg-espresso-900">
                {l.native} ({l.label})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Gateway Content */}
      <div className="relative z-20 max-w-7xl mx-auto w-full py-4 space-y-8">
        {/* Brand Logo & Website Title Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 px-6 rounded-3xl bg-white/95 backdrop-blur-md border border-sand-300 shadow-warm-md">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-3xl shadow-warm-md shrink-0">
              S
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-serif font-bold text-3xl md:text-4xl text-espresso-900 tracking-tight leading-none">
                  Suraksha
                </h1>
                <span className="text-xs font-sans font-extrabold px-3 py-1 rounded-full bg-terracotta-100 text-terracotta-800 border border-terracotta-200 uppercase tracking-wider shadow-warm-xs">
                  Campus Protected
                </span>
              </div>
              <p className="text-xs text-espresso-600 font-semibold mt-1.5 flex items-center gap-2">
                <span>Community-Based Reporting & Campus Safety Ecosystem</span>
                <span className="text-espresso-400">•</span>
                <span className="text-terracotta-700 font-bold">Central Bengaluru Campus</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-espresso-800 bg-sand-100 px-3.5 py-2 rounded-2xl border border-sand-300 shadow-warm-xs">
              <Shield className="w-4 h-4 text-terracotta-600" />
              <span>Statutory POSH Act 2013 & DPDP Compliant</span>
            </div>
          </div>
        </div>

        {/* --- INTERACTIVE LIVE CAMPUS SAFETY SIMULATOR BANNER --- */}
        <div className="overflow-hidden rounded-3xl bg-espresso-900 border-2 border-espresso-800 p-6 sm:p-8 text-sand-100 shadow-warm-xl relative">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-extrabold uppercase tracking-wider border border-terracotta-500/40">
                <Zap className="w-4 h-4 text-terracotta-400 animate-pulse" /> Interactive Safety Playground
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-white">
                Test Suraksha Live Safeguards
              </h2>

              <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
                Click any interactive button below to simulate real-time emergency dispatching, community upvoting, and zero-knowledge evidence encryption live in your browser:
              </p>

              {/* Interactive Buttons Bar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  onClick={() => runSimulation('sos')}
                  className="px-4 py-2.5 rounded-xl bg-crimson-500 hover:bg-crimson-600 text-white font-bold text-xs shadow-crimson-glow transition-all flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" /> 1-Touch SOS Trigger
                </button>
                <button
                  onClick={() => runSimulation('upvote')}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-warm-sm transition-all flex items-center gap-2"
                >
                  <ThumbsUp className="w-4 h-4" /> Community +1 Upvote
                </button>
                <button
                  onClick={() => runSimulation('darkspot')}
                  className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-warm-sm transition-all flex items-center gap-2"
                >
                  <Cpu className="w-4 h-4" /> Dark Spot AI Scan
                </button>
                <button
                  onClick={() => runSimulation('posh')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-warm-sm transition-all flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" /> Encrypt POSH Vault
                </button>
              </div>
            </div>

            {/* Right Live Simulation Output Box */}
            <div className="lg:col-span-6">
              <div className="bg-espresso-950/90 rounded-2xl border border-espresso-700 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-espresso-800 pb-3">
                  <span className="font-mono font-bold text-terracotta-400 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" /> Live Simulation Terminal
                  </span>
                  <span className="font-mono text-[10px] text-sand-400">Green API / REST Active</span>
                </div>

                {simMode === 'idle' ? (
                  <div className="py-8 text-center text-xs text-sand-400 space-y-2">
                    <Play className="w-8 h-8 text-sand-500 mx-auto animate-bounce" />
                    <p className="font-semibold text-sand-300">Click any trigger button on the left to test live safety dispatching.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Status Message */}
                    <div className="bg-espresso-900 p-3.5 rounded-xl border border-espresso-800 text-xs font-mono text-sand-100 font-semibold space-y-1">
                      <div>{simStatusText}</div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-sand-400">
                        <span>Execution Pipeline</span>
                        <span>{simProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-espresso-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-terracotta-500 to-emerald-400 transition-all duration-300"
                          style={{ width: `${simProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hero Section showcasing Suraksha */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-sand-300 shadow-warm-lg">
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-extrabold uppercase tracking-wider border border-terracotta-200 shadow-warm-sm">
              <Radio className="w-4 h-4 text-terracotta-600 animate-pulse" /> {t('gateway.auth_badge', 'Role-Tailored Safety Portals')}
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-espresso-900 leading-tight">
              Select Authorized Safety Portal
            </h2>
            <p className="text-xs md:text-sm text-espresso-700 leading-relaxed">
              {t('gateway.hero_desc', 'Choose your authorized safety portal below. Each portal features isolated zero-knowledge encryption, custom telemetry views, and statutory POSH Act governance.')}
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <NaturalCampusGuardCard />
          </div>
        </div>

        {/* Portals Selection Grid with Interactive Mini Components & 3D Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <TiltCard key={p.id} className="h-full">
                <div
                  onClick={() => {
                    if (p.id === 'student') {
                      onLogin('student', p.demoUser);
                    } else {
                      setSelectedRole(p.id);
                    }
                  }}
                  className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer shadow-warm-sm hover:shadow-warm-lg flex flex-col justify-between h-full ${p.color}`}
                >
                  <div className="space-y-4">
                    {/* Header Icon & Visual Tag Badge */}
                    <div className="flex items-center justify-between">
                      <div className={`p-3.5 rounded-2xl ${p.accentColor} shadow-warm-sm group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-white text-espresso-800 border border-sand-300 shadow-warm-sm">
                        {p.id === 'student' ? 'Direct Access (No Login Required)' : p.badge}
                      </span>
                    </div>

                    {/* Interactive Component Preview Banner */}
                    {p.previewComponent}

                    <div>
                      <h3 className={`font-serif text-xl font-bold transition-colors ${p.titleColor}`}>
                        {p.title}
                      </h3>
                      <p className={`text-xs mt-2 leading-relaxed ${p.descColor}`}>{p.desc}</p>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-6 pt-4 border-t border-sand-300/80 flex items-center justify-between text-xs font-bold">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onLogin(p.id, p.demoUser);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-espresso-900 text-white hover:bg-terracotta-600 transition-colors shadow-warm-sm flex items-center gap-1 text-[11px]"
                    >
                      <Zap className="w-3.5 h-3.5 text-terracotta-400" /> {p.id === 'student' ? 'Direct Access' : t('gateway.quick_demo', 'Quick Demo Login')}
                    </button>
                    <span className="text-espresso-800 group-hover:text-terracotta-600 flex items-center gap-1 transition-colors">
                      {p.id === 'student' ? 'Open Portal Directly' : t('gateway.enter_portal', 'Enter Portal')} <ArrowRight className="w-4 h-4 text-terracotta-500 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* Login Authentication Modal */}
      {selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 border border-sand-300 shadow-warm-lg space-y-6 animate-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-terracotta-600">
                  Authentication Portal
                </span>
                <h3 className="font-serif text-2xl font-bold text-espresso-900">
                  {portals.find((p) => p.id === selectedRole)?.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRole(null)}
                className="text-espresso-400 hover:text-espresso-900 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePortalSubmit} className="space-y-4 text-xs">
              {selectedRole === 'student' && (
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Student Roll Number / Passkey</label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 font-mono"
                    required
                  />
                </div>
              )}

              {selectedRole === 'officer' && (
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Officer Badge ID & Tactical PIN</label>
                  <input
                    type="text"
                    value={officerBadge}
                    onChange={(e) => setOfficerBadge(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-crimson-500 font-mono"
                    required
                  />
                </div>
              )}

              {selectedRole === 'posh' && (
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">POSH Committee Encrypted Key</label>
                  <input
                    type="password"
                    value={poshToken}
                    onChange={(e) => setPoshToken(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                    required
                  />
                </div>
              )}

              {selectedRole === 'admin' && (
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Admin Email / Institutional SSO</label>
                  <input
                    type="email"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-ochre-500 font-mono"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-espresso-900 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-md flex items-center justify-center gap-2"
              >
                <Key className="w-4 h-4" /> Authenticate & Open Dedicated Portal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer Credentials */}
      <footer className="relative z-20 max-w-7xl mx-auto w-full text-center text-xs text-espresso-500 pt-4">
        Statutory POSH Compliance Protocol • Central Bengaluru Campus Safety Shield • Zero-Knowledge Encryption Gateway
      </footer>
    </div>
  );
};
