import React, { useState } from 'react';
import { Shield, Bell, AlertTriangle, Lock, Cpu, BarChart3, User, Sparkles, Navigation, Globe, MapPin, LogOut, Scale, Building, Key, Home, FileText, Lightbulb, Radio, Users } from 'lucide-react';
import { UserRole } from './components/modules/RoleSimulatorBar';
import { PortalGateway } from './components/auth/PortalGateway';
import { StudentSafetyHub } from './components/modules/StudentSafetyHub';
import { IncidentReportWizard } from './components/modules/IncidentReportWizard';
import { InfrastructureSpotReporter } from './components/modules/InfrastructureSpotReporter';
import { SecurityDispatchDashboard } from './components/modules/SecurityDispatchDashboard';
import { PoshCommitteePortal } from './components/modules/PoshCommitteePortal';
import { SystemAdminPreventionEngine } from './components/modules/SystemAdminPreventionEngine';
import { SafetyAnalyticsHub } from './components/modules/SafetyAnalyticsHub';
import { PrivacyProtectionCenter } from './components/modules/PrivacyProtectionCenter';
import { CommunityWatchFeed } from './components/modules/CommunityWatchFeed';
import { NotificationDrawer } from './components/modules/NotificationDrawer';
import { SOSLiquidTakeover } from './components/motion/SOSLiquidTakeover';
import { AmbientMetaballs } from './components/canvas/AmbientMetaballs';
import { VoiceActivationListener } from './components/voice/VoiceActivationListener';
import { CampusSafetyPermissionModal } from './components/modules/CampusSafetyPermissionModal';
import { LanguageProvider, useLanguage, Language } from './context/LanguageContext';

export type NavTab =
  | 'hub'
  | 'report'
  | 'darkspot'
  | 'community'
  | 'dispatch'
  | 'posh'
  | 'admin'
  | 'analytics'
  | 'privacy';

function MainAppContent() {
  const { lang, setLang, t, languages } = useLanguage();
  const [authenticatedUser, setAuthenticatedUser] = useState<{
    role: UserRole;
    name: string;
    id: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>('hub');

  // Modals & Takeovers
  const [sosOpen, setSosOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogin = (role: UserRole | string, userDetails: { name: string; id: string }) => {
    const normalizedRole: UserRole = (role === 'dispatch' ? 'officer' : role) as UserRole;
    setAuthenticatedUser({ role: normalizedRole, ...userDetails });
    if (normalizedRole === 'officer') setActiveTab('dispatch');
    else if (normalizedRole === 'posh') setActiveTab('posh');
    else if (normalizedRole === 'admin' || normalizedRole === 'superadmin') setActiveTab('admin');
    else setActiveTab('hub');
  };

  const handleLogout = () => {
    setAuthenticatedUser(null);
  };

  // If not logged in, render the Portal Selection Gateway
  if (!authenticatedUser) {
    return (
      <PortalGateway
        onLogin={handleLogin}
        currentLang={lang}
        onLangChange={setLang}
      />
    );
  }

  // Get available navigation tabs based on logged-in role portal
  const role = authenticatedUser.role;

  const getPortalTitle = () => {
    switch (role) {
      case 'student': return t('role.student', 'Student & Public Safety Portal');
      case 'officer': return t('role.officer', 'Security Tactical Dispatch Portal');
      case 'posh': return t('role.posh', 'POSH & ICC Compliance Portal');
      case 'admin': return t('role.admin', 'System Administration & Prevention Portal');
      case 'superadmin': return t('role.superadmin', 'Super Admin Governance Portal');
    }
  };

  const getPortalNavItems = (): { id: NavTab; label: string; icon: any }[] => {
    switch (role) {
      case 'student':
        return [
          { id: 'hub', label: t('nav.hub', 'Safety Hub'), icon: Home },
          { id: 'community', label: 'Community Watch', icon: Users },
          { id: 'report', label: t('nav.report', 'Report Incident'), icon: FileText },
          { id: 'darkspot', label: t('nav.darkspot', 'Dark Spot'), icon: Lightbulb },
          { id: 'analytics', label: t('nav.analytics', 'Analytics'), icon: BarChart3 },
          { id: 'privacy', label: t('nav.privacy', 'Privacy'), icon: Lock },
        ];
      case 'officer':
        return [
          { id: 'dispatch', label: t('nav.dispatch', 'Tactical Dispatch'), icon: Shield },
          { id: 'community', label: 'Community Watch Desk', icon: Users },
          { id: 'darkspot', label: t('nav.darkspot', 'Dark Spots Radar'), icon: Lightbulb },
          { id: 'analytics', label: t('nav.analytics', 'SLA Analytics'), icon: BarChart3 },
        ];
      case 'posh':
        return [
          { id: 'posh', label: t('nav.posh', 'POSH Statutory Inquiry'), icon: Scale },
          { id: 'community', label: 'Community Trend Desk', icon: Users },
          { id: 'analytics', label: t('nav.analytics', 'Statutory Metrics'), icon: BarChart3 },
          { id: 'privacy', label: t('nav.privacy', 'Redaction & Privacy'), icon: Lock },
        ];
      case 'admin':
      case 'superadmin':
        return [
          { id: 'admin', label: t('nav.admin', 'Prevention AI Engine'), icon: Cpu },
          { id: 'community', label: 'Community Endorsement Hub', icon: Users },
          { id: 'analytics', label: t('nav.analytics', 'Executive Analytics'), icon: BarChart3 },
          { id: 'privacy', label: t('nav.privacy', 'System Governance & Audit'), icon: Lock },
        ];
    }
  };

  const navItems = getPortalNavItems();

  // Role Theme Customizer
  const pageBgClass =
    role === 'officer'
      ? 'bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950'
      : role === 'posh'
      ? 'bg-indigo-950 text-indigo-100 selection:bg-indigo-500 selection:text-white'
      : role === 'admin' || role === 'superadmin'
      ? 'bg-espresso-950 text-sand-100 selection:bg-terracotta-500 selection:text-white'
      : 'bg-sand-100 text-espresso-900 selection:bg-terracotta-200 selection:text-terracotta-900';

  const headerBgClass =
    role === 'officer'
      ? 'bg-slate-900/90 border-b border-slate-800 text-white shadow-2xl'
      : role === 'posh'
      ? 'bg-indigo-900/90 border-b border-indigo-800 text-white shadow-2xl'
      : role === 'admin' || role === 'superadmin'
      ? 'bg-espresso-900/90 border-b border-espresso-800 text-white shadow-2xl'
      : 'bg-white/85 border-b border-sand-300 text-espresso-900 shadow-warm-sm';

  const navContainerClass =
    role === 'officer'
      ? 'bg-slate-950 border border-slate-800'
      : role === 'posh'
      ? 'bg-indigo-950 border border-indigo-800'
      : role === 'admin' || role === 'superadmin'
      ? 'bg-espresso-950 border border-espresso-800'
      : 'bg-sand-100 border border-sand-300';

  const navBtnActiveClass =
    role === 'officer'
      ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
      : role === 'posh'
      ? 'bg-indigo-500 text-white shadow-md font-extrabold'
      : role === 'admin' || role === 'superadmin'
      ? 'bg-terracotta-500 text-white shadow-md font-bold'
      : 'bg-white text-espresso-900 shadow-warm-sm font-bold';

  const navBtnInactiveClass =
    role === 'officer'
      ? 'text-slate-300 hover:text-white hover:bg-slate-800'
      : role === 'posh'
      ? 'text-indigo-200 hover:text-white hover:bg-indigo-800'
      : role === 'admin' || role === 'superadmin'
      ? 'text-sand-300 hover:text-white hover:bg-espresso-800'
      : 'text-espresso-600 hover:text-espresso-900 hover:bg-sand-200/60';

  const badgeLogoClass =
    role === 'officer'
      ? 'bg-emerald-500 text-slate-950 font-black'
      : role === 'posh'
      ? 'bg-indigo-500 text-white'
      : role === 'admin' || role === 'superadmin'
      ? 'bg-terracotta-500 text-white'
      : 'bg-terracotta-500 text-white';

  return (
    <div className={`relative min-h-screen ${pageBgClass} flex flex-col font-sans pb-20 lg:pb-0 transition-colors duration-300`}>
      {/* Procedural Canvas Ambient Background Blobs */}
      <AmbientMetaballs speed={0.8} />

      {/* Primary Dedicated Portal Header */}
      <header className={`relative z-30 ${headerBgClass} backdrop-blur-md sticky top-0`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Portal Title & Authenticated User Badge */}
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl ${badgeLogoClass} flex items-center justify-center shadow-warm-sm font-serif font-bold text-xl shrink-0`}>
              S
            </div>
            <div>
              <div className="font-serif font-bold text-lg md:text-xl tracking-tight leading-none flex items-center gap-2">
                {getPortalTitle()}
              </div>
              <div className="text-[10px] opacity-80 font-semibold mt-0.5 flex items-center gap-1.5 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {t('app.auth_label', 'Auth:')} <strong>{authenticatedUser.name}</strong> ({authenticatedUser.id})
                {role === 'officer' && <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">TACTICAL 446.075 MHz</span>}
                {role === 'posh' && <span className="ml-1 px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-500/30">POSH ACT 2013</span>}
                {(role === 'admin' || role === 'superadmin') && <span className="ml-1 px-1.5 py-0.5 rounded bg-terracotta-500/20 text-terracotta-300 border border-terracotta-500/30">PREVENTION AI v4.2</span>}
              </div>
            </div>
          </div>

          {/* Navigation Bar for Desktop Portal */}
          <nav className={`hidden lg:flex items-center gap-1 p-1 rounded-2xl ${navContainerClass}`}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs transition-all ${
                    isActive ? navBtnActiveClass : navBtnInactiveClass
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls: Language Switcher, Notifications, SOS, Switch Portal */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Top Bar Language Switcher */}
            <div className={`flex items-center gap-1 px-2.5 py-1.5 rounded-2xl ${navContainerClass} text-xs font-semibold shadow-warm-sm`}>
              <Globe className="w-3.5 h-3.5 text-terracotta-400" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-transparent font-bold focus:outline-none cursor-pointer text-xs"
              >
                {languages.map((l) => (
                  <option key={l.id} value={l.id} className="bg-slate-900 text-white">
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setNotifOpen(true)}
              className={`relative p-2.5 rounded-2xl ${navContainerClass} transition-colors shadow-warm-sm`}
              title={t('app.notifications', 'Notifications')}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-crimson-500 rounded-full animate-ping" />
            </button>

            {/* Emergency SOS Trigger Button (Student Portal Exclusively) */}
            {authenticatedUser.role === 'student' && (
              <button
                onClick={() => setSosOpen(true)}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-crimson-500 hover:bg-crimson-600 text-white rounded-2xl font-bold text-xs shadow-crimson-glow transition-all hover:scale-105"
              >
                <AlertTriangle className="w-4 h-4 animate-pulse" /> <span className="hidden sm:inline">SOS</span> {t('app.sos_btn', 'Emergency')}
              </button>
            )}

            {/* Switch Portal / Logout Button */}
            <button
              onClick={handleLogout}
              className={`flex items-center gap-1.5 px-3 py-2 ${navContainerClass} rounded-2xl text-xs font-bold transition-colors shadow-warm-sm`}
              title="Log Out & Switch Portal"
            >
              <LogOut className="w-4 h-4 text-terracotta-400" />
              <span className="hidden sm:inline">{t('app.switch_portal', 'Switch')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Feature View Container */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-8">
        {activeTab === 'hub' && (
          <StudentSafetyHub
            onTriggerSOS={() => setSosOpen(true)}
            onOpenReportWizard={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'report' && (
          <IncidentReportWizard onComplete={() => setActiveTab('hub')} />
        )}

        {activeTab === 'community' && (
          <CommunityWatchFeed role={authenticatedUser.role} />
        )}

        {activeTab === 'darkspot' && <InfrastructureSpotReporter role={authenticatedUser.role} />}

        {activeTab === 'dispatch' && <SecurityDispatchDashboard />}

        {activeTab === 'posh' && <PoshCommitteePortal />}

        {activeTab === 'admin' && <SystemAdminPreventionEngine />}

        {activeTab === 'analytics' && <SafetyAnalyticsHub role={authenticatedUser.role} />}

        {activeTab === 'privacy' && <PrivacyProtectionCenter role={authenticatedUser.role} />}
      </main>

      {/* Mobile App Bottom Navigation Bar */}
      <div className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 ${headerBgClass} backdrop-blur-md border-t px-2 py-2 flex items-center justify-around`}>
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
                isActive ? navBtnActiveClass : navBtnInactiveClass
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}

        {/* SOS Touch Button in Mobile Bottom Bar (Student Portal Exclusively) */}
        {authenticatedUser.role === 'student' && (
          <button
            onClick={() => setSosOpen(true)}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-crimson-500 text-white font-bold shadow-crimson-glow animate-pulse"
          >
            <AlertTriangle className="w-5 h-5" />
            <span className="text-[9px] uppercase font-black">SOS</span>
          </button>
        )}
      </div>

      {/* Editorial Platform Footer */}
      <footer className="relative z-10 bg-espresso-950 text-sand-200 border-t border-espresso-800 py-8 mt-12 text-xs hidden lg:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-serif text-lg font-bold text-sand-100">{getPortalTitle()}</div>
            <div className="text-sand-400">Statutory POSH Act 2013 & DPDP Act 2023 Compliant • Mobile Responsive & Accessible</div>
          </div>

          <div className="flex items-center gap-4 text-sand-400 font-medium">
            <button onClick={handleLogout} className="hover:text-white flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> Return to Authentication Gateway
            </button>
          </div>
        </div>
      </footer>

      {/* Student Portal Exclusive Features */}
      {authenticatedUser.role === 'student' && (
        <>
          {/* Entry Safety Permission Onboarding Modal */}
          <CampusSafetyPermissionModal />

          {/* Hands-Free Voice SOS Command Listener */}
          <VoiceActivationListener onSOSDispatched={() => setSosOpen(true)} />

          {/* Full-Bleed SOS Takeover Modal */}
          <SOSLiquidTakeover isOpen={sosOpen} onClose={() => setSosOpen(false)} />
        </>
      )}

      {/* Real-time Notification Drawer */}
      <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainAppContent />
    </LanguageProvider>
  );
}
