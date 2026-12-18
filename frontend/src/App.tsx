import React, { useState, useEffect } from 'react';
import { Shield, Bell, AlertTriangle, Lock, Cpu, BarChart3, User, Sparkles, Navigation, Globe, MapPin, LogOut, Scale, Building, Key, Home, FileText, Lightbulb, Radio, Users, MessageSquare } from 'lucide-react';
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
import { ShakeCountdownOverlay } from './components/motion/ShakeCountdownOverlay';
import { AmbientMetaballs } from './components/canvas/AmbientMetaballs';
import { VoiceActivationListener } from './components/voice/VoiceActivationListener';
import { CampusSafetyPermissionModal } from './components/modules/CampusSafetyPermissionModal';
import { WhatsAppContactModal } from './components/modules/WhatsAppContactModal';
import { AskAgnesCopilot } from './components/modules/AskAgnesCopilot';
import { getSavedWhatsAppNumber, formatDisplayPhone, isCustomWhatsAppNumberSet } from './api/client';
import { LanguageProvider, useLanguage, Language } from './context/LanguageContext';
import { ShakeSOSProvider } from './context/ShakeSOSContext';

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
  } | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlRole = params.get('role') as UserRole;
      if (urlRole) {
        if (urlRole === 'officer') return { role: 'officer', name: 'Officer Vikram Singh', id: 'QRT-ALPHA-04' };
        if (urlRole === 'posh') return { role: 'posh', name: 'Dr. Sunita Deshmukh', id: 'ICC-CHAIR-01' };
        if (urlRole === 'admin') return { role: 'admin', name: 'Admin Estates', id: 'ESTATES-DIR-09' };
        return { role: 'student', name: 'Aanya Sharma', id: 'BMS-2026-8941' };
      }
    } catch (e) {}
    return null;
  });

  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab') as NavTab;
      if (tab) return tab;
      const role = params.get('role');
      if (role === 'officer') return 'dispatch';
      if (role === 'posh') return 'posh';
      if (role === 'admin') return 'admin';
    } catch (e) {}
    return 'hub';
  });

  // Modals & Takeovers
  const [sosOpen, setSosOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get('modal') === 'whatsapp';
    } catch (e) {
      return false;
    }
  });
  const [savedWhatsApp, setSavedWhatsApp] = useState<string>(getSavedWhatsAppNumber());

  // Prompt once on first visit if custom WhatsApp number is not configured yet
  useEffect(() => {
    if (!isCustomWhatsAppNumberSet()) {
      const timer = setTimeout(() => {
        setWhatsappModalOpen(true);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, []);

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

  // If not logged in, render the Portal Selection Gateway (with global Shake-to-SOS active)
  if (!authenticatedUser) {
    return (
      <ShakeSOSProvider onShakeSOS={() => setSosOpen(true)} isSOSActive={sosOpen}>
        <PortalGateway
          onLogin={handleLogin}
          currentLang={lang}
          onLangChange={setLang}
        />
        <ShakeCountdownOverlay />
        <SOSLiquidTakeover isOpen={sosOpen} onClose={() => setSosOpen(false)} />
      </ShakeSOSProvider>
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
          { id: 'darkspot', label: t('nav.darkspot', 'Dark Spots'), icon: Lightbulb },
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

  return (
    <ShakeSOSProvider onShakeSOS={() => setSosOpen(true)} isSOSActive={sosOpen}>
      <div className="relative min-h-screen bg-sand-100 text-espresso-900 flex flex-col font-sans selection:bg-terracotta-200 selection:text-terracotta-900 pb-20 lg:pb-0">
      {/* Procedural Canvas Ambient Background Blobs */}
      <AmbientMetaballs speed={0.8} />

      {/* Primary Dedicated Portal Header */}
      <header className="relative z-30 bg-white/85 backdrop-blur-md border-b border-sand-300 shadow-warm-sm sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Portal Title & Authenticated User Badge */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center shadow-warm-sm font-serif font-bold text-xl shrink-0">
              S
            </div>
            <div>
              <div className="font-serif font-bold text-lg md:text-xl text-espresso-900 tracking-tight leading-none flex items-center gap-2">
                {getPortalTitle()}
              </div>
              <div className="text-[10px] text-espresso-500 font-semibold mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {t('app.auth_label', 'Auth:')} <strong className="text-espresso-800">{authenticatedUser.name}</strong> ({authenticatedUser.id})
              </div>
            </div>
          </div>

          {/* Navigation Bar for Desktop Portal */}
          <nav className="hidden lg:flex items-center gap-1 bg-sand-100 p-1 rounded-2xl border border-sand-300">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${isActive
                    ? 'bg-white text-espresso-900 shadow-warm-sm font-bold'
                    : 'text-espresso-600 hover:text-espresso-900 hover:bg-sand-200/60'
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls: Language Switcher, Notifications, SOS, Switch Portal */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Top Bar Indian Language Switcher */}
            <div className="flex items-center gap-1 bg-sand-100 px-2.5 py-1.5 rounded-2xl border border-sand-300 text-xs font-semibold shadow-warm-sm">
              <Globe className="w-3.5 h-3.5 text-terracotta-600" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-transparent text-espresso-900 font-bold focus:outline-none cursor-pointer text-xs"
              >
                {languages.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            {/* WhatsApp Emergency Contact Button */}
            <button
              type="button"
              onClick={() => setWhatsappModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50/70 hover:from-emerald-100 hover:to-teal-100/90 border border-emerald-300/80 text-emerald-950 text-xs font-bold transition-all shadow-warm-sm hover:shadow hover:scale-[1.02] active:scale-[0.98] group cursor-pointer"
              title="Configure Emergency WhatsApp Dispatch Number"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="hidden md:inline font-mono text-[11px] font-extrabold">{savedWhatsApp ? formatDisplayPhone(savedWhatsApp) : 'Connect WhatsApp'}</span>
              <span className="md:hidden font-mono text-[11px]">WhatsApp</span>
              <span className="text-[10px] text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded-md font-sans">Edit</span>
            </button>

            <button
              onClick={() => setNotifOpen(true)}
              className="relative p-2.5 rounded-2xl bg-sand-100 border border-sand-300 hover:bg-sand-200 text-espresso-800 transition-colors shadow-warm-sm"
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
              className="flex items-center gap-1.5 px-3 py-2 bg-sand-100 hover:bg-sand-200 border border-sand-300 text-espresso-800 rounded-2xl text-xs font-bold transition-colors shadow-warm-sm"
              title="Log Out & Switch Portal"
            >
              <LogOut className="w-4 h-4 text-terracotta-600" />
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

        {activeTab === 'darkspot' && <InfrastructureSpotReporter />}

        {activeTab === 'dispatch' && <SecurityDispatchDashboard />}

        {activeTab === 'posh' && <PoshCommitteePortal />}

        {activeTab === 'admin' && <SystemAdminPreventionEngine />}

        {activeTab === 'analytics' && <SafetyAnalyticsHub />}

        {activeTab === 'privacy' && <PrivacyProtectionCenter />}
      </main>

      {/* Mobile App Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand-300 shadow-warm-lg px-2 py-2 flex items-center justify-around">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${isActive ? 'text-terracotta-600 font-bold bg-terracotta-50' : 'text-espresso-500 hover:text-espresso-900'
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
      <footer className="relative z-10 bg-espresso-900 text-sand-200 border-t border-espresso-800 py-8 mt-12 text-xs hidden lg:block">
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

      {/* Hands-Free Voice SOS Command Listener & Agnes Acoustic Triage (Active Globally) */}
      <VoiceActivationListener onSOSDispatched={() => setSosOpen(true)} />

      {/* Ask Agnes Campus Safety Copilot (Global) */}
      <AskAgnesCopilot userRole={authenticatedUser.role} />

      {/* Student Portal Exclusive Features */}
      {authenticatedUser.role === 'student' && (
        <>
          {/* Entry Safety Permission Onboarding Modal */}
          <CampusSafetyPermissionModal />
        </>
      )}

      {/* Shake-to-SOS Emergency Countdown Overlay (with prominent Cancel SOS) */}
      <ShakeCountdownOverlay />

      {/* Full-Bleed SOS Takeover Modal (1-Touch Panic, Voice SOS, or 3x Shake SOS) */}
      <SOSLiquidTakeover isOpen={sosOpen} onClose={() => setSosOpen(false)} />

      {/* Real-time Notification Drawer */}
      <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* Emergency WhatsApp Contact Configuration Modal */}
      <WhatsAppContactModal
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        initialName={authenticatedUser?.name}
        initialId={authenticatedUser?.id}
        onSaved={(phone, studentName, studentId) => {
          setSavedWhatsApp(phone);
          if (authenticatedUser && studentName && studentId) {
            setAuthenticatedUser((prev) =>
              prev ? { ...prev, name: studentName, id: studentId } : null
            );
          }
        }}
      />
      </div>
    </ShakeSOSProvider>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainAppContent />
    </LanguageProvider>
  );
}

