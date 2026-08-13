import React, { useState } from 'react';
import { Shield, Bell, AlertTriangle, Lock, Cpu, BarChart3, User, Sparkles, Navigation, Globe, MapPin, LogOut, Scale, Building, Key } from 'lucide-react';
import { UserRole, Language } from './components/modules/RoleSimulatorBar';
import { PortalGateway } from './components/auth/PortalGateway';
import { StudentSafetyHub } from './components/modules/StudentSafetyHub';
import { IncidentReportWizard } from './components/modules/IncidentReportWizard';
import { InfrastructureSpotReporter } from './components/modules/InfrastructureSpotReporter';
import { SecurityDispatchDashboard } from './components/modules/SecurityDispatchDashboard';
import { PoshCommitteePortal } from './components/modules/PoshCommitteePortal';
import { SystemAdminPreventionEngine } from './components/modules/SystemAdminPreventionEngine';
import { SafetyAnalyticsHub } from './components/modules/SafetyAnalyticsHub';
import { PrivacyProtectionCenter } from './components/modules/PrivacyProtectionCenter';
import { FramerEmbedStudio } from './components/modules/FramerEmbedStudio';
import { NotificationDrawer } from './components/modules/NotificationDrawer';
import { SOSLiquidTakeover } from './components/motion/SOSLiquidTakeover';
import { AmbientMetaballs } from './components/canvas/AmbientMetaballs';

export type NavTab =
  | 'hub'
  | 'report'
  | 'darkspot'
  | 'dispatch'
  | 'posh'
  | 'admin'
  | 'analytics'
  | 'privacy'
  | 'framer';

export default function App() {
  const [authenticatedUser, setAuthenticatedUser] = useState<{
    role: UserRole;
    name: string;
    id: string;
  } | null>(null);

  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('hub');

  // Modals & Takeovers
  const [sosOpen, setSosOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogin = (role: UserRole, userDetails: { name: string; id: string }) => {
    setAuthenticatedUser({ role, ...userDetails });
    if (role === 'officer') setActiveTab('dispatch');
    else if (role === 'posh') setActiveTab('posh');
    else if (role === 'admin' || role === 'superadmin') setActiveTab('admin');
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
      case 'student': return 'Student & Public Safety Portal';
      case 'officer': return 'Security Tactical Dispatch Portal';
      case 'posh': return 'POSH & ICC Compliance Portal';
      case 'admin': return 'System Administration & Prevention Portal';
      case 'superadmin': return 'Super Admin Governance Portal';
    }
  };

  const getPortalNavItems = (): { id: NavTab; label: string }[] => {
    switch (role) {
      case 'student':
        return [
          { id: 'hub', label: 'Safety Hub' },
          { id: 'report', label: 'Report Incident' },
          { id: 'darkspot', label: 'Dark Spot Reporter' },
          { id: 'analytics', label: 'Safety Analytics' },
          { id: 'privacy', label: 'Privacy Center' },
          { id: 'framer', label: 'Motion Studio' },
        ];
      case 'officer':
        return [
          { id: 'dispatch', label: 'Tactical Dispatch' },
          { id: 'hub', label: 'Live Incident Stream' },
          { id: 'darkspot', label: 'Dark Spot Clearance' },
          { id: 'analytics', label: 'Analytics & SLA' },
        ];
      case 'posh':
        return [
          { id: 'posh', label: 'POSH Statutory Inquiry' },
          { id: 'report', label: 'Encrypted Evidence Review' },
          { id: 'privacy', label: 'Privacy & Redaction' },
          { id: 'analytics', label: 'Statutory Reports' },
        ];
      case 'admin':
      case 'superadmin':
        return [
          { id: 'admin', label: 'Executive Prevention Engine' },
          { id: 'dispatch', label: 'Tactical Dispatch Overview' },
          { id: 'posh', label: 'POSH Governance' },
          { id: 'analytics', label: 'Analytics' },
          { id: 'privacy', label: 'Zero-Knowledge Privacy' },
          { id: 'framer', label: 'Design System' },
        ];
    }
  };

  const navItems = getPortalNavItems();

  return (
    <div className="relative min-h-screen bg-sand-100 text-espresso-900 flex flex-col font-sans selection:bg-terracotta-200 selection:text-terracotta-900">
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
              <div className="font-serif font-bold text-xl text-espresso-900 tracking-tight leading-none flex items-center gap-2">
                {getPortalTitle()}
              </div>
              <div className="text-[10px] text-espresso-500 font-semibold mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Authenticated: <strong className="text-espresso-800">{authenticatedUser.name}</strong> ({authenticatedUser.id})
              </div>
            </div>
          </div>

          {/* Navigation Bar for Dedicated Portal */}
          <nav className="hidden lg:flex items-center gap-1 bg-sand-100 p-1 rounded-2xl border border-sand-300">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-espresso-900 shadow-warm-sm font-bold'
                      : 'text-espresso-600 hover:text-espresso-900 hover:bg-sand-200/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls & Log Out Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setNotifOpen(true)}
              className="relative p-2.5 rounded-2xl bg-sand-100 border border-sand-300 hover:bg-sand-200 text-espresso-800 transition-colors shadow-warm-sm"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-crimson-500 rounded-full animate-ping" />
            </button>

            {/* Emergency SOS Trigger Button */}
            <button
              onClick={() => setSosOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-crimson-500 hover:bg-crimson-600 text-white rounded-2xl font-bold text-xs shadow-crimson-glow transition-all hover:scale-105"
            >
              <AlertTriangle className="w-4 h-4 animate-pulse" /> SOS
            </button>

            {/* Switch Portal / Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 bg-sand-100 hover:bg-sand-200 border border-sand-300 text-espresso-800 rounded-2xl text-xs font-bold transition-colors shadow-warm-sm"
              title="Log Out & Switch Portal"
            >
              <LogOut className="w-4 h-4 text-terracotta-600" />
              <span className="hidden sm:inline">Switch Portal</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Horizontal Bar */}
        <div className="lg:hidden flex items-center gap-2 px-4 py-2 border-t border-sand-200 overflow-x-auto bg-sand-50 text-xs">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1 rounded-lg shrink-0 font-semibold ${
                activeTab === item.id ? 'bg-espresso-900 text-white' : 'bg-white text-espresso-700 border border-sand-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Feature View Container */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {activeTab === 'hub' && (
          <StudentSafetyHub
            onTriggerSOS={() => setSosOpen(true)}
            onOpenReportWizard={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'report' && (
          <IncidentReportWizard onComplete={() => setActiveTab('hub')} />
        )}

        {activeTab === 'darkspot' && <InfrastructureSpotReporter />}

        {activeTab === 'dispatch' && <SecurityDispatchDashboard />}

        {activeTab === 'posh' && <PoshCommitteePortal />}

        {activeTab === 'admin' && <SystemAdminPreventionEngine />}

        {activeTab === 'analytics' && <SafetyAnalyticsHub />}

        {activeTab === 'privacy' && <PrivacyProtectionCenter />}

        {activeTab === 'framer' && <FramerEmbedStudio />}
      </main>

      {/* Editorial Platform Footer */}
      <footer className="relative z-10 bg-espresso-900 text-sand-200 border-t border-espresso-800 py-10 mt-16 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-serif text-lg font-bold text-sand-100">{getPortalTitle()}</div>
            <div className="text-sand-400">Statutory POSH Act 2013 & DPDP Act 2023 Compliant • WCAG 2.1 AA Accessible</div>
          </div>

          <div className="flex items-center gap-4 text-sand-400 font-medium">
            <button onClick={handleLogout} className="hover:text-white flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> Return to Authentication Gateway
            </button>
          </div>
        </div>
      </footer>

      {/* Full-Bleed SOS Takeover Modal */}
      <SOSLiquidTakeover isOpen={sosOpen} onClose={() => setSosOpen(false)} />

      {/* Real-time Notification Drawer */}
      <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}
