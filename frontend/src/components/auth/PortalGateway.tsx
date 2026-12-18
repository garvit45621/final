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
  Users,
  ThumbsUp,
  Award,
  Heart,
  Clock,
  Check,
  TrendingUp,
  Layers
} from 'lucide-react';
import { UserRole } from '../modules/RoleSimulatorBar';
import { AmbientMetaballs } from '../canvas/AmbientMetaballs';
import { NaturalCampusGuardCard } from '../motion/NaturalCampusGuardCard';
import { ShakeSOSTrigger } from '../motion/ShakeSOSTrigger';
import { TiltCard } from '../motion/TiltCard';
import { useLanguage, Language } from '../../context/LanguageContext';
import { checkServerHealth } from '../../api/client';

interface PortalGatewayProps {
  onLogin: (role: UserRole, userDetails: { name: string; id: string }) => void;
  currentLang: Language;
  onLangChange: (lang: Language) => void;
}

export const PortalGateway: React.FC<PortalGatewayProps> = ({ onLogin, currentLang, onLangChange }) => {
  const { t, languages } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);

  useEffect(() => {
    checkServerHealth().then((online) => {
      setIsBackendConnected(online);
    });
  }, []);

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
      desc: t('role.student_desc', '1-Touch & Voice SOS distress, community watch upvoting, dark spot reporting, and my cases SLA status tracker.'),
      color: 'bg-white/95 hover:bg-sand-50 border-sand-300',
      titleColor: 'text-espresso-900',
      descColor: 'text-espresso-700',
      accentColor: 'bg-terracotta-500 text-white',
      demoUser: { name: 'Aanya Sharma', id: 'BMS-2026-8941' },
      previewComponent: (
        <div className="bg-sand-100/90 p-3.5 rounded-2xl border border-sand-300 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-espresso-900">
            <span className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-terracotta-600" /> Student Protection</span>
            <span className="text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md font-mono text-[10px] border border-emerald-200">Active QRT</span>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-sand-300 text-[11px] font-semibold text-espresso-800 shadow-warm-sm flex items-center justify-between">
            <span>Emergency 1-Touch SOS • Community Watch</span>
            <span className="px-2 py-0.5 bg-crimson-500 text-white rounded font-bold text-[9px] animate-pulse">LIVE</span>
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
            <span className="flex items-center gap-1.5 text-crimson-400"><Radio className="w-4 h-4 animate-pulse" /> Dispatch Ops</span>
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
      <div className="relative z-20 max-w-7xl mx-auto w-full bg-espresso-900/95 backdrop-blur-md text-sand-100 rounded-2xl py-2.5 px-4 shadow-warm-md flex flex-wrap items-center justify-between gap-3 text-xs mb-4 border border-espresso-800">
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
            <div className="w-14 h-14 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-3xl shadow-warm-md shrink-0 border-2 border-terracotta-600">
              S
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-serif font-bold text-3xl md:text-4xl text-espresso-900 tracking-tight leading-none">
                  Suraksha
                </h1>
                <span className="text-xs font-sans font-extrabold px-3 py-1 rounded-full bg-terracotta-100 text-terracotta-800 border border-terracotta-200 uppercase tracking-wider shadow-warm-xs flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-terracotta-600" /> Campus Protected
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

            {/* Live Campus Safety Metric Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-3 text-left">
              <div className="bg-sand-100/90 p-2.5 px-3 rounded-2xl border border-sand-300 space-y-0.5">
                <div className="text-[10px] text-espresso-500 font-bold uppercase tracking-wider">Safety Index</div>
                <div className="font-serif font-black text-lg text-emerald-700 flex items-center gap-1">
                  <Shield className="w-4 h-4 text-emerald-600" /> 96.4%
                </div>
              </div>

              <div className="bg-sand-100/90 p-2.5 px-3 rounded-2xl border border-sand-300 space-y-0.5">
                <div className="text-[10px] text-espresso-500 font-bold uppercase tracking-wider">Avg Response</div>
                <div className="font-serif font-black text-lg text-terracotta-600 flex items-center gap-1">
                  <Clock className="w-4 h-4 text-terracotta-500" /> 90 Seconds
                </div>
              </div>

              <div className="bg-sand-100/90 p-2.5 px-3 rounded-2xl border border-sand-300 space-y-0.5 col-span-2 sm:col-span-1">
                <div className="text-[10px] text-espresso-500 font-bold uppercase tracking-wider">SLA Clearance</div>
                <div className="font-serif font-black text-lg text-indigo-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" /> 100% SLA
                </div>
              </div>
            </div>

            {/* Instant Shake-to-SOS Control on Hero Landing Page */}
            <div className="pt-2">
              <ShakeSOSTrigger />
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <NaturalCampusGuardCard />
          </div>
        </div>

        {/* Hand-Drawn Doodle Strip Feature Banner Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto py-2">
          {/* Card 1: SOS Doodle Comic Strip */}
          <div className="bg-white/95 rounded-2xl p-4 border-2 border-dashed border-espresso-900 shadow-warm-sm space-y-2.5 hover:scale-102 transition-all cursor-default relative overflow-hidden group">
            <div className="flex items-center justify-between border-b border-dashed border-sand-300 pb-1.5">
              <span className="text-[11px] font-serif font-black text-espresso-900 flex items-center gap-1">
                ✏️ 1-Touch & Voice SOS
              </span>
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-crimson-500 text-white border border-espresso-900 shadow-warm-xs">
                Green API Active
              </span>
            </div>

            {/* Doodle Comic Strip Banner */}
            <div className="relative h-20 sm:h-24 w-full rounded-xl overflow-hidden border border-espresso-900 bg-sand-50 shadow-inner">
              <img
                src="/assets/doodle_sos.jpg"
                alt="Hand-Drawn SOS Doodle Strip"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute bottom-1.5 left-1.5 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-lg border border-espresso-900 text-[9px] font-black text-espresso-900 shadow-sm">
                💬 "HELP SURAKSHA!"
              </div>
            </div>

            <p className="text-[11px] text-espresso-800 font-bold leading-tight">
              Say <em>"Help"</em> or tap SOS → Sub-second Green API WhatsApp emergency dispatch!
            </p>
          </div>

          {/* Card 2: Community Doodle Comic Strip */}
          <div className="bg-white/95 rounded-2xl p-4 border-2 border-dashed border-espresso-900 shadow-warm-sm space-y-2.5 hover:scale-102 transition-all cursor-default relative overflow-hidden group">
            <div className="flex items-center justify-between border-b border-dashed border-sand-300 pb-1.5">
              <span className="text-[11px] font-serif font-black text-espresso-900 flex items-center gap-1">
                ✏️ Community Watch (+1)
              </span>
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-terracotta-500 text-white border border-espresso-900 shadow-warm-xs">
                Peer Upvoting
              </span>
            </div>

            {/* Doodle Comic Strip Banner */}
            <div className="relative h-20 sm:h-24 w-full rounded-xl overflow-hidden border border-espresso-900 bg-sand-50 shadow-inner">
              <img
                src="/assets/doodle_community.jpg"
                alt="Hand-Drawn Community Doodle Strip"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute bottom-1.5 left-1.5 bg-emerald-400 text-espresso-950 px-2 py-0.5 rounded-lg border border-espresso-900 text-[9px] font-black shadow-sm">
                👍 +1 Community Watch
              </div>
            </div>

            <p className="text-[11px] text-espresso-800 font-bold leading-tight">
              Crowdsourced hazard reporting where community <strong>+1 upvotes</strong> escalate dark spots!
            </p>
          </div>

          {/* Card 3: POSH Doodle Comic Strip */}
          <div className="bg-white/95 rounded-2xl p-4 border-2 border-dashed border-espresso-900 shadow-warm-sm space-y-2.5 hover:scale-102 transition-all cursor-default relative overflow-hidden group">
            <div className="flex items-center justify-between border-b border-dashed border-sand-300 pb-1.5">
              <span className="text-[11px] font-serif font-black text-espresso-900 flex items-center gap-1">
                ✏️ Confidential POSH Vault
              </span>
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white border border-espresso-900 shadow-warm-xs">
                Zero-Knowledge
              </span>
            </div>

            {/* Doodle Comic Strip Banner */}
            <div className="relative h-20 sm:h-24 w-full rounded-xl overflow-hidden border border-espresso-900 bg-sand-50 shadow-inner">
              <img
                src="/assets/doodle_posh.jpg"
                alt="Hand-Drawn POSH Legal Scale Doodle Strip"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute bottom-1.5 left-1.5 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-lg border border-espresso-900 text-[9px] font-black text-espresso-900 shadow-sm">
                ⚖️ 90-Day Legal SLA
              </div>
            </div>

            <p className="text-[11px] text-espresso-800 font-bold leading-tight">
              Statutory POSH Act 2013 legal compliance with zero-knowledge anonymous committee inquiry logs!
            </p>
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
                  <span className="text-[10px] text-espresso-400 mt-1 block">Includes Anonymous Mode option inside</span>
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
                  <span className="text-[10px] text-espresso-400 mt-1 block">Verifies QRT Operational Clearance</span>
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
                  <span className="text-[10px] text-espresso-400 mt-1 block">Statutory POSH Act 2013 Authorized</span>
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
                  <span className="text-[10px] text-espresso-400 mt-1 block">Estate & Facilities Admin Access</span>
                </div>
              )}

              {selectedRole === 'superadmin' && (
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Super Admin Security Passkey</label>
                  <input
                    type="password"
                    value={superKey}
                    onChange={(e) => setSuperKey(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-espresso-900 font-mono"
                    required
                  />
                  <span className="text-[10px] text-espresso-400 mt-1 block">Platform System-Wide Master Key</span>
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
