import React, { useState } from 'react';
import { Shield, User, Lock, Scale, Building, Sparkles, Key, CheckCircle2, ArrowRight, Radio, Globe } from 'lucide-react';
import { UserRole, Language } from '../modules/RoleSimulatorBar';
import { AmbientMetaballs } from '../canvas/AmbientMetaballs';

interface PortalGatewayProps {
  onLogin: (role: UserRole, userDetails: { name: string; id: string }) => void;
  currentLang: Language;
  onLangChange: (lang: Language) => void;
}

export const PortalGateway: React.FC<PortalGatewayProps> = ({ onLogin, currentLang, onLangChange }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  // Form states
  const [studentId, setStudentId] = useState('BMS-2026-8941');
  const [officerBadge, setOfficerBadge] = useState('QRT-ALPHA-04');
  const [poshToken, setPoshToken] = useState('ICC-DESHMUKH-KEY');
  const [adminUser, setAdminUser] = useState('admin.estates@bmsit.edu');
  const [superKey, setSuperKey] = useState('SUPER-GOV-9900');

  const portals = [
    {
      id: 'student' as UserRole,
      title: 'Student & Public Safety Hub',
      badge: 'Student / Public Access',
      icon: User,
      desc: '1-Touch SOS emergency distress, confidential POSH reporting, dark spot reporting, and my cases SLA status tracker.',
      color: 'border-terracotta-400 hover:border-terracotta-500 bg-terracotta-50/40',
      accentColor: 'bg-terracotta-500 text-white',
      demoUser: { name: 'Aanya Sharma', id: 'BMS-2026-8941' },
    },
    {
      id: 'officer' as UserRole,
      title: 'Security Tactical Dispatch Portal',
      badge: 'QRT & Officer Ops',
      icon: Shield,
      desc: 'Live priority incident stream, QRT responder dispatch, live SLA countdown monitors, and unit status map tracking.',
      color: 'border-crimson-400 hover:border-crimson-500 bg-crimson-50/40',
      accentColor: 'bg-crimson-600 text-white',
      demoUser: { name: 'Officer Vikram S.', id: 'QRT-ALPHA-04' },
    },
    {
      id: 'posh' as UserRole,
      title: 'POSH & ICC Compliance Portal',
      badge: 'Statutory Committee',
      icon: Scale,
      desc: 'Confidential committee inquiry logs, statutory POSH Act 2013 compliance, encrypted discussion notes, and legal flags.',
      color: 'border-emerald-400 hover:border-emerald-500 bg-emerald-50/40',
      accentColor: 'bg-emerald-700 text-white',
      demoUser: { name: 'Dr. Sunita Deshmukh', id: 'ICC-CHAIR-01' },
    },
    {
      id: 'admin' as UserRole,
      title: 'System Administration & Prevention Engine',
      badge: 'Admin & Facilities',
      icon: Building,
      desc: 'Campus Safety Index executive metrics, automated pattern-to-intervention generator, and dark spot maintenance clearance.',
      color: 'border-ochre-400 hover:border-ochre-500 bg-ochre-50/40',
      accentColor: 'bg-ochre-600 text-white',
      demoUser: { name: 'Estate Office Admin', id: 'ADM-ESTATES-09' },
    },
    {
      id: 'superadmin' as UserRole,
      title: 'Super Admin Governance Portal',
      badge: 'Master Governance',
      icon: Sparkles,
      desc: 'Immutable audit logs, system-wide role permissions, zero-knowledge encryption oversight, and platform-wide policy settings.',
      color: 'border-espresso-700 hover:border-espresso-900 bg-espresso-50/40',
      accentColor: 'bg-espresso-900 text-white',
      demoUser: { name: 'Platform Super Admin', id: 'SUPER-GOV-01' },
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
    <div className="relative min-h-screen bg-sand-100 text-espresso-900 flex flex-col justify-between p-6 md:p-12 overflow-hidden selection:bg-terracotta-200">
      <AmbientMetaballs speed={0.5} />

      {/* Header Bar */}
      <div className="relative z-20 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center font-serif font-bold text-xl shadow-warm-sm">
            S
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl text-espresso-900 tracking-tight leading-none">
              Suraksha <span className="text-xs font-sans font-bold px-2.5 py-0.5 rounded-full bg-sand-200 text-terracotta-700">Portals</span>
            </h1>
            <p className="text-xs text-espresso-500 font-medium">Campus Safety & Protection Ecosystem</p>
          </div>
        </div>

        {/* Language Selection */}
        <div className="flex items-center gap-2 text-xs font-semibold bg-white p-2 rounded-2xl border border-sand-300 shadow-warm-sm">
          <Globe className="w-4 h-4 text-terracotta-500" />
          <select
            value={currentLang}
            onChange={(e) => onLangChange(e.target.value as Language)}
            className="bg-transparent text-espresso-900 font-medium focus:outline-none cursor-pointer"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="gu">ગુજરાતી (Gujarati)</option>
          </select>
        </div>
      </div>

      {/* Main Gateway Content */}
      <div className="relative z-20 max-w-6xl mx-auto w-full py-8 space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-extrabold uppercase tracking-wider border border-terracotta-200">
            <Radio className="w-3.5 h-3.5 text-terracotta-600 animate-pulse" /> Authentication Gateway
          </div>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-espresso-900">
            Select Role Portal to Authenticate
          </h2>
          <p className="text-xs md:text-sm text-espresso-600">
            Each role operates within a isolated, purpose-built safety portal with zero-knowledge encryption and statutory authorization levels.
          </p>
        </div>

        {/* Portals Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedRole(p.id)}
                className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer shadow-warm-sm hover:shadow-warm-lg flex flex-col justify-between ${p.color}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-2xl ${p.accentColor} shadow-warm-sm`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white text-espresso-700 border border-sand-300">
                      {p.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-xl font-bold text-espresso-900 group-hover:text-terracotta-600 transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-xs text-espresso-600 mt-2 leading-relaxed">{p.desc}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-sand-200 flex items-center justify-between text-xs font-bold text-espresso-800">
                  <span>Enter Dedicated Portal</span>
                  <ArrowRight className="w-4 h-4 text-terracotta-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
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

              {/* Quick Demo Authenticate Button */}
              <button
                type="submit"
                className="w-full py-3 bg-espresso-900 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-md flex items-center justify-center gap-2"
              >
                <Key className="w-4 h-4" /> Authenticate & Open Portal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer Credentials */}
      <footer className="relative z-20 max-w-7xl mx-auto w-full text-center text-xs text-espresso-500 pt-4">
        Statutory POSH Compliance Protocol • Zero-Knowledge Encryption Gateway
      </footer>
    </div>
  );
};
