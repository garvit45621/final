import React, { useState, useEffect } from 'react';
import { Shield, User, Lock, Scale, Building, Sparkles, Key, CheckCircle2, ArrowRight, Radio, Globe, MapPin, Eye, Activity, Cpu, AlertTriangle, Zap, Server } from 'lucide-react';
import { UserRole } from '../modules/RoleSimulatorBar';
import { AmbientMetaballs } from '../canvas/AmbientMetaballs';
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
  const [previewRole, setPreviewRole] = useState<UserRole>('student');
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
  const [adminUser, setAdminUser] = useState('admin.estates@bmsit.edu');
  const [superKey, setSuperKey] = useState('SUPER-GOV-9900');

  const portals = [
    {
      id: 'student' as UserRole,
      title: t('role.student', 'Student & Public Safety Portal'),
      badge: 'Student / Public Access',
      icon: User,
      desc: '1-Touch SOS emergency distress, confidential POSH reporting, dark spot reporting, and my cases SLA status tracker.',
      color: 'border-terracotta-400 hover:border-terracotta-500 bg-terracotta-50/40',
      accentColor: 'bg-terracotta-500 text-white',
      demoUser: { name: 'Aanya Sharma', id: 'BMS-2026-8941' },
      visualTag: 'Live Safe Route Map & SOS',
      previewComponent: (
        <div className="w-full h-28 bg-sand-200/80 rounded-2xl p-3 border border-sand-300 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="flex items-center gap-1 text-terracotta-700">
              <MapPin className="w-3 h-3 text-terracotta-500" /> BMSIT Campus Map
            </span>
            <span className="px-2 py-0.5 rounded-full bg-crimson-500 text-white animate-pulse">
              1-Touch SOS Ready
            </span>
          </div>
          <div className="flex items-center justify-around my-1">
            <div className="w-10 h-10 rounded-full bg-crimson-500 text-white font-serif font-black text-xs flex items-center justify-center shadow-warm-sm animate-radiating">
              SOS
            </div>
            <div className="text-[11px] font-mono text-espresso-700 bg-white/90 px-2.5 py-1 rounded-xl border border-sand-300">
              SLA: 02h 45m • 4 Dark Spots
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'officer' as UserRole,
      title: t('role.officer', 'Security Tactical Dispatch Portal'),
      badge: 'QRT & Officer Ops',
      icon: Shield,
      desc: 'Live priority incident stream, QRT responder dispatch, live SLA countdown monitors, and unit status map tracking.',
      color: 'border-crimson-400 hover:border-crimson-500 bg-crimson-50/40',
      accentColor: 'bg-crimson-600 text-white',
      demoUser: { name: 'Officer Vikram S.', id: 'QRT-ALPHA-04' },
      visualTag: 'Tactical Radar & Dispatch Stream',
      previewComponent: (
        <div className="w-full h-28 bg-espresso-900 text-white rounded-2xl p-3 border border-espresso-700 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="flex items-center gap-1 text-crimson-400">
              <Radio className="w-3 h-3 animate-pulse" /> QRT Radar Dispatch
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              ETA: 90 Seconds
            </span>
          </div>
          <div className="space-y-1 my-1 text-[11px]">
            <div className="flex justify-between font-mono bg-espresso-800 p-1.5 rounded-lg border border-espresso-700">
              <span className="text-crimson-400">INC-9002 (Gate 2 SOS)</span>
              <span className="text-emerald-400">QRT Alpha Dispatched</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'posh' as UserRole,
      title: t('role.posh', 'POSH & ICC Compliance Portal'),
      badge: 'Statutory Committee',
      icon: Scale,
      desc: 'Confidential committee inquiry logs, statutory POSH Act 2013 compliance, encrypted discussion notes, and legal flags.',
      color: 'border-emerald-400 hover:border-emerald-500 bg-emerald-50/40',
      accentColor: 'bg-emerald-700 text-white',
      demoUser: { name: 'Dr. Sunita Deshmukh', id: 'ICC-CHAIR-01' },
      visualTag: 'AES-256 Encrypted Legal Vault',
      previewComponent: (
        <div className="w-full h-28 bg-emerald-900 text-white rounded-2xl p-3 border border-emerald-700 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="flex items-center gap-1 text-emerald-300">
              <Lock className="w-3 h-3 text-emerald-400" /> POSH Act 2013 Statutory Vault
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-white">
              Confidential Tier
            </span>
          </div>
          <div className="text-[11px] font-mono text-emerald-100 bg-emerald-800 p-2 rounded-xl border border-emerald-600 flex items-center justify-between">
            <span>Inquiry #POSH-0412</span>
            <span className="text-emerald-300 font-bold">90-Day Mandate</span>
          </div>
        </div>
      ),
    },
    {
      id: 'admin' as UserRole,
      title: t('role.admin', 'System Administration & Prevention Engine'),
      badge: 'Admin & Facilities',
      icon: Building,
      desc: 'Campus Safety Index executive metrics, automated pattern-to-intervention generator, and dark spot maintenance clearance.',
      color: 'border-ochre-400 hover:border-ochre-500 bg-ochre-50/40',
      accentColor: 'bg-ochre-600 text-white',
      demoUser: { name: 'Estate Office Admin', id: 'ADM-ESTATES-09' },
      visualTag: 'Campus Safety Index 94/100',
      previewComponent: (
        <div className="w-full h-28 bg-sand-200/90 rounded-2xl p-3 border border-sand-300 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="flex items-center gap-1 text-espresso-800">
              <Cpu className="w-3 h-3 text-terracotta-500" /> Algorithmic Prevention
            </span>
            <span className="text-emerald-700 font-mono">Index 94/100</span>
          </div>
          <div className="text-[11px] font-mono bg-white p-2 rounded-xl border border-sand-300 text-espresso-800 font-medium">
            Pattern Detected: 3 Dark Spots near Library Gate → Auto-Patrol Action
          </div>
        </div>
      ),
    },
    {
      id: 'superadmin' as UserRole,
      title: t('role.superadmin', 'Super Admin Governance Portal'),
      badge: 'Master Governance',
      icon: Sparkles,
      desc: 'Immutable audit logs, system-wide role permissions, zero-knowledge encryption oversight, and platform-wide policy settings.',
      color: 'border-espresso-700 hover:border-espresso-900 bg-espresso-50/40',
      accentColor: 'bg-espresso-900 text-white',
      demoUser: { name: 'Platform Super Admin', id: 'SUPER-GOV-01' },
      visualTag: 'SHA-256 Audit Chain Ledger',
      previewComponent: (
        <div className="w-full h-28 bg-espresso-900 text-white rounded-2xl p-3 border border-espresso-700 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span className="flex items-center gap-1 text-sand-300">
              <Activity className="w-3 h-3 text-terracotta-400" /> System-Wide Master Audit
            </span>
            <span className="px-2 py-0.5 rounded-full bg-espresso-800 text-terracotta-400 font-mono">
              SHA-256 Valid
            </span>
          </div>
          <div className="text-[10px] font-mono bg-espresso-800 text-sand-300 p-2 rounded-xl border border-espresso-700">
            Log #9904: Zero-Knowledge Encryption Verification Passed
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
      <div className="relative z-20 max-w-7xl mx-auto w-full bg-espresso-900 text-sand-100 rounded-2xl py-2 px-4 shadow-warm-md flex flex-wrap items-center justify-between gap-3 text-xs mb-4 border border-espresso-800">
        <div className="flex items-center gap-2 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-sand-300 font-bold">{t('app.telemetry', 'BMSIT & M Bengaluru Campus Telemetry:')}</span>
          <span className="text-terracotta-400">{t('app.active_qrt', 'Active QRT Units: 04')}</span>
          <span className="hidden md:inline text-sand-500">•</span>
          <span className="hidden md:inline text-emerald-400">{t('app.posh_verified', 'POSH Compliance: 100% Verified')}</span>
          <span className="hidden md:inline text-sand-500">•</span>
          <span className="hidden lg:flex items-center gap-1 text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
            <Server className="w-3 h-3 text-emerald-400" />
            Backend: {isBackendConnected === true ? 'Connected (REST API)' : isBackendConnected === false ? 'Offline Mode' : 'Connecting...'}
          </span>
        </div>

        {/* Language Selection */}
        <div className="flex items-center gap-2 text-xs font-semibold bg-espresso-800 px-3 py-1 rounded-xl border border-espresso-700">
          <Globe className="w-3.5 h-3.5 text-terracotta-400" />
          <select
            value={currentLang}
            onChange={(e) => onLangChange(e.target.value as Language)}
            className="bg-transparent text-sand-100 font-medium focus:outline-none cursor-pointer"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id} className="bg-espresso-900">
                {l.native} ({l.label})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Header Identity Bar */}
      <div className="relative z-20 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-2xl shadow-warm-md">
            S
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl md:text-3xl text-espresso-900 tracking-tight leading-none flex items-center gap-2">
              {t('app.title', 'Suraksha')} <span className="text-xs font-sans font-bold px-3 py-1 rounded-full bg-terracotta-100 text-terracotta-800 border border-terracotta-200">{t('app.protected', 'Campus Protected')}</span>
            </h1>
            <p className="text-xs text-espresso-600 font-semibold mt-0.5">{t('app.tagline', 'Campus Safety & Protection Ecosystem Gateway')}</p>
          </div>
        </div>
      </div>

      {/* Main Gateway Content */}
      <div className="relative z-20 max-w-7xl mx-auto w-full py-8 space-y-8">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-extrabold uppercase tracking-wider border border-terracotta-200 shadow-warm-sm">
            <Radio className="w-4 h-4 text-terracotta-600 animate-pulse" /> {t('gateway.auth_badge', 'Authentication & Role Gateway')}
          </div>
          <h2 className="font-serif text-4xl md:text-6xl font-bold text-espresso-900 leading-tight">
            {t('gateway.hero_title', 'Select Protected Role Portal')}
          </h2>
          <p className="text-xs md:text-base text-espresso-700 leading-relaxed max-w-2xl mx-auto">
            {t('gateway.hero_desc', 'Choose your authorized safety portal below. Each portal features isolated zero-knowledge encryption, custom telemetry views, and statutory POSH Act governance.')}
          </p>
        </div>

        {/* Portals Selection Grid with Interactive Mini Components & 3D Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <TiltCard key={p.id} className="h-full">
                <div
                  onClick={() => setSelectedRole(p.id)}
                  className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer shadow-warm-sm hover:shadow-warm-lg flex flex-col justify-between h-full ${p.color}`}
                >
                  <div className="space-y-4">
                    {/* Header Icon & Visual Tag Badge */}
                    <div className="flex items-center justify-between">
                      <div className={`p-3.5 rounded-2xl ${p.accentColor} shadow-warm-sm group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-white text-espresso-800 border border-sand-300 shadow-warm-sm">
                        {p.badge}
                      </span>
                    </div>

                    {/* Interactive Component Preview Banner */}
                    {p.previewComponent}

                    <div>
                      <h3 className="font-serif text-xl font-bold text-espresso-900 group-hover:text-terracotta-600 transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-xs text-espresso-600 mt-2 leading-relaxed">{p.desc}</p>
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
                      <Zap className="w-3.5 h-3.5 text-terracotta-400" /> Quick Demo Login
                    </button>
                    <span className="text-espresso-800 group-hover:text-terracotta-600 flex items-center gap-1 transition-colors">
                      Enter Portal <ArrowRight className="w-4 h-4 text-terracotta-500 group-hover:translate-x-1 transition-transform" />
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
        Statutory POSH Compliance Protocol • BMSIT Bengaluru Campus Safety Shield • Zero-Knowledge Encryption Gateway
      </footer>
    </div>
  );
};
