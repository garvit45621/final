import React, { useState, useEffect } from 'react';
import {
  Users,
  ThumbsUp,
  AlertTriangle,
  CheckCircle2,
  Shield,
  Plus,
  MapPin,
  Clock,
  Filter,
  Sparkles,
  MessageSquare,
  ChevronRight,
  Radio,
  Share2,
  AlertCircle,
  Eye,
  Send,
  Wrench,
  Scale,
  Zap,
  RefreshCw,
  Compass
} from 'lucide-react';
import { UserRole } from './RoleSimulatorBar';
import {
  apiFetchCommunityFeed,
  apiUpvoteCommunityReport,
  apiCreateCommunityReport,
  apiVerifyCommunityReport
} from '../../api/client';
import { TiltCard } from '../motion/TiltCard';

interface CommunityWatchFeedProps {
  role?: UserRole;
}

export const CommunityWatchFeed: React.FC<CommunityWatchFeedProps> = ({ role = 'student' }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'top' | 'investigating' | 'resolved'>('all');
  const [loading, setLoading] = useState(true);
  const [showNewReportModal, setShowNewReportModal] = useState(false);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [guardianActive, setGuardianActive] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Infrastructure Hazard');
  const [newLocation, setNewLocation] = useState('');
  const [newSeverity, setNewSeverity] = useState('Medium Risk');

  // Verification Log State
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [verificationText, setVerificationText] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const loadFeed = async () => {
    const data = await apiFetchCommunityFeed();
    if (data && Array.isArray(data)) {
      setReports(data);
    } else {
      // Local Fallback Seed
      setReports([
        {
          id: 'CW-201',
          title: 'Unlit Pathway near North Library',
          category: 'Infrastructure Hazard',
          location: 'North Library Rear Walkway',
          latitude: 13.1340,
          longitude: 77.5682,
          upvotes_count: 14,
          upvoted_by_users: ['BMS-2026-8941'],
          severity: 'High Risk',
          status: 'QRT Unit Dispatched',
          reported_by_role: 'student',
          verification_update: 'Officer Vikram S.: QRT Unit Alpha dispatched on-site. Temporary solar floodlight requested.',
          created_at: new Date(Date.now() - 3600000).toISOString()
        },
        {
          id: 'CW-202',
          title: 'Suspicious Activity near South Parking Gate 3',
          category: 'Security Concern',
          location: 'South Block Parking Gate 3',
          latitude: 13.1315,
          longitude: 77.5660,
          upvotes_count: 8,
          upvoted_by_users: [],
          severity: 'Medium Risk',
          status: 'Under Review',
          reported_by_role: 'student',
          verification_update: 'Dispatch Base #1: CCTV camera feed #08 re-aligned to monitor entry area continuously.',
          created_at: new Date(Date.now() - 7200000).toISOString()
        },
        {
          id: 'CW-203',
          title: 'Hostel Block B Rear Motion Sensor Offline',
          category: 'Infrastructure Hazard',
          location: 'Hostel Block B Perimeter',
          latitude: 13.1355,
          longitude: 77.5645,
          upvotes_count: 22,
          upvoted_by_users: ['BMS-2026-8941'],
          severity: 'High Risk',
          status: 'Resolved',
          reported_by_role: 'student',
          verification_update: 'Facilities Team: Dual high-lumen solar LED replacement completed (100 Lux).',
          created_at: new Date(Date.now() - 14400000).toISOString()
        }
      ]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadFeed();
    const interval = setInterval(() => {
      loadFeed();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUpvote = async (id: string) => {
    if (upvotedIds.includes(id)) return;

    setUpvotedIds((prev) => [...prev, id]);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, upvotes_count: r.upvotes_count + 1 } : r))
    );

    const res = await apiUpvoteCommunityReport(id, 'BMS-2026-8941');
    if (res && res.status) {
      loadFeed();
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newLocation) return;

    const newReportPayload = {
      title: newTitle,
      category: newCategory,
      location: newLocation,
      severity: newSeverity,
      reported_by_role: role
    };

    const res = await apiCreateCommunityReport(newReportPayload);
    if (res && res.report) {
      setReports((prev) => [res.report, ...prev]);
      setActionSuccessMsg('Hazard reported to community feed & cross-portal dispatch desks!');
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }

    setNewTitle('');
    setNewLocation('');
    setShowNewReportModal(false);
    loadFeed();
  };

  // --- ROLE SPECIFIC WORKFLOW ACTION HANDLERS ---
  const handleOfficerDeployQRT = async (item: any) => {
    const updateText = `Officer Vikram S. (QRT Alpha): Tactical Responder Unit deployed to ${item.location}. Patrol active.`;
    setReports((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, status: 'QRT Unit Dispatched', verification_update: updateText } : r
      )
    );
    await apiVerifyCommunityReport(item.id, updateText, 'QRT Unit Dispatched');
    setActionSuccessMsg(`QRT Unit Alpha deployed to ${item.location}! Live across all portals.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    loadFeed();
  };

  const handlePoshIssueAdvisory = async (item: any) => {
    const updateText = `POSH Statutory Committee (Dr. Deshmukh): Safety Advisory issued for ${item.location}. Confidential escort active.`;
    setReports((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, status: 'POSH Advisory Active', verification_update: updateText } : r
      )
    );
    await apiVerifyCommunityReport(item.id, updateText, 'POSH Advisory Active');
    setActionSuccessMsg(`Statutory POSH Advisory published for ${item.id}! Reflected in Student feed.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    loadFeed();
  };

  const handleAdminIssueWorkOrder = async (item: any) => {
    const updateText = `Estates & Facilities Ops: High-Lumen LED Work Order #WO-${Date.now().toString().slice(-4)} issued to Electrical Maintenance.`;
    setReports((prev) =>
      prev.map((r) =>
        r.id === item.id ? { ...r, status: 'Work Order Issued', verification_update: updateText } : r
      )
    );
    await apiVerifyCommunityReport(item.id, updateText, 'Work Order Issued');
    setActionSuccessMsg(`Maintenance Work Order issued for ${item.id}! Priority updated.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    loadFeed();
  };

  const handleMarkResolved = async (item: any) => {
    const updateText = `Facilities & QRT Joint Verification: Hazard resolved & area fully illuminated (100 Lux).`;
    setReports((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, status: 'Resolved', verification_update: updateText } : r))
    );
    await apiVerifyCommunityReport(item.id, updateText, 'Resolved');
    setActionSuccessMsg(`Report #${item.id} marked RESOLVED! Updated in all portals.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    loadFeed();
  };

  const handleCustomVerifySubmit = async (id: string) => {
    if (!verificationText) return;
    const authorTag =
      role === 'officer'
        ? 'Officer Vikram S. (QRT Alpha)'
        : role === 'posh'
        ? 'POSH Committee (ICC)'
        : role === 'admin' || role === 'superadmin'
        ? 'Estates & Infrastructure Admin'
        : 'Student Guardian Patrol';

    const fullUpdate = `${authorTag}: ${verificationText}`;
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'In Investigation', verification_update: fullUpdate } : r))
    );
    await apiVerifyCommunityReport(id, fullUpdate, 'In Investigation');
    setUpdatingId(null);
    setVerificationText('');
    setActionSuccessMsg(`Verification update published to Community Feed!`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
    loadFeed();
  };

  const filteredReports = reports.filter((item) => {
    if (filter === 'top') return item.upvotes_count >= 10;
    if (filter === 'investigating')
      return item.status === 'In Investigation' || item.status === 'Under Review' || item.status === 'QRT Priority Escalated';
    if (filter === 'resolved') return item.status === 'Resolved';
    return true;
  });

  const highPriorityCount = reports.filter((r) => r.upvotes_count >= 3 || r.severity === 'Critical Priority').length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;

  // =========================================================================
  // 1. UNIFIED THEME FOR ALL NON-STUDENT PORTALS (OFFICER, POSH, ADMIN, SUPERADMIN)
  // =========================================================================
  if (role !== 'student') {
    return (
      <div className="space-y-6 font-sans text-slate-100">
        {/* Unified Non-Student Dark Command Header */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-6 sm:p-8 border border-slate-800 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider border border-emerald-500/40">
                <Compass className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '10s' }} />
                {role === 'officer' && 'Tactical Dispatch Command Desk'}
                {role === 'posh' && 'Statutory POSH Community Oversight'}
                {(role === 'admin' || role === 'superadmin') && 'Governance Community Analytics Engine'}
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white tracking-tight">
                {role === 'officer' && 'Crowdsourced Tactical Verification Desk'}
                {role === 'posh' && 'Anonymous Community Incident & Advisory Desk'}
                {(role === 'admin' || role === 'superadmin') && 'Infrastructure Community SLA & Governance Engine'}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {role === 'officer' && 'Prioritize QRT responder dispatches, assign mobile escort units, and post field updates live to community feed.'}
                {role === 'posh' && 'Monitor anonymized harassment trends, issue campus statutory advisories, and track ICC resolution timelines.'}
                {(role === 'admin' || role === 'superadmin') && 'Convert high-upvote hazards into Facilities Work Orders, track MTTR vendor SLAs, and sign offLux clearances.'}
              </p>
            </div>

            {/* Quick Metrics Badge */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
                <div className="text-2xl font-black font-mono text-emerald-400">{reports.length}</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Active Feed Reports</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
                <div className="text-2xl font-black font-mono text-crimson-400 animate-pulse">{highPriorityCount}</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Hotspot Alerts</div>
              </div>

              <button
                onClick={loadFeed}
                className="p-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
                title="Sync Live Stream"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Sync Live</span>
              </button>
            </div>
          </div>
        </section>

        {/* Toast Alert Banner */}
        {actionSuccessMsg && (
          <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl flex items-center justify-between animate-in zoom-in-95">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-200" /> {actionSuccessMsg}
            </span>
            <span className="text-[10px] font-mono opacity-90">Synced Live Across Portals</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 overflow-x-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tactical Desk Filter:</span>
            {(['all', 'top', 'investigating', 'resolved'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                  filter === tab
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {tab === 'all' && `All Feed (${reports.length})`}
                {tab === 'top' && `🔥 Highly Endorsed (+3)`}
                {tab === 'investigating' && `Under Investigation`}
                {tab === 'resolved' && `✅ Resolved (${resolvedCount})`}
              </button>
            ))}
          </div>
        </div>

        {/* Feed Stream */}
        <div className="space-y-4">
          {filteredReports.map((item) => {
            const isHighPriority = item.upvotes_count >= 3 || item.severity === 'Critical Priority';

            return (
              <TiltCard
                key={item.id}
                className={`rounded-2xl p-5 border transition-all ${
                  isHighPriority
                    ? 'bg-slate-900 border-crimson-500/50 shadow-lg'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-black bg-slate-950 text-slate-300 border border-slate-800">
                        {item.id}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700">
                        {item.category}
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 ${
                          item.status === 'QRT Unit Dispatched'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                            : item.status === 'POSH Advisory Active'
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                            : item.status === 'Work Order Issued'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : item.status === 'Resolved'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : isHighPriority
                            ? 'bg-crimson-500/20 text-crimson-300 border-crimson-500/40 animate-pulse'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {item.status === 'QRT Unit Dispatched' && <Zap className="w-3 h-3 text-emerald-400" />}
                        {item.status === 'POSH Advisory Active' && <Scale className="w-3 h-3 text-indigo-400" />}
                        {item.status === 'Work Order Issued' && <Wrench className="w-3 h-3 text-amber-400" />}
                        {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                        {item.status}
                      </span>

                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>

                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-emerald-400 border border-slate-800">
                        +{item.upvotes_count} Endorsements
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-white">
                      {item.title}
                    </h3>

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                      <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{item.location}</span>
                    </div>

                    {/* Verification Log Box */}
                    {item.verification_update && (
                      <div className="mt-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                        <div className="font-bold flex items-center gap-1 text-emerald-400 font-mono">
                          <Radio className="w-3.5 h-3.5" /> Action Log Update:
                        </div>
                        <p className="italic text-slate-300">{item.verification_update}</p>
                      </div>
                    )}
                  </div>

                  {/* Role-Specific Command Triggers */}
                  <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
                    {/* 1. OFFICER ACTIONS */}
                    {role === 'officer' && item.status !== 'Resolved' && (
                      <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        <button
                          onClick={() => handleOfficerDeployQRT(item)}
                          className="px-3.5 py-2 bg-crimson-600 hover:bg-crimson-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                        >
                          <Zap className="w-4 h-4 text-amber-300" /> Deploy QRT Unit
                        </button>
                        <button
                          onClick={() => setUpdatingId(item.id)}
                          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors border border-slate-700"
                        >
                          <MessageSquare className="w-4 h-4 text-emerald-400" /> Log Telemetry
                        </button>
                      </div>
                    )}

                    {/* 2. POSH ACTIONS */}
                    {role === 'posh' && item.status !== 'Resolved' && (
                      <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        <button
                          onClick={() => handlePoshIssueAdvisory(item)}
                          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                        >
                          <Scale className="w-4 h-4 text-indigo-200" /> Issue POSH Advisory
                        </button>
                        <button
                          onClick={() => setUpdatingId(item.id)}
                          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-slate-700 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                        >
                          <Shield className="w-4 h-4 text-indigo-300" /> ICC Note
                        </button>
                      </div>
                    )}

                    {/* 3. ADMIN ACTIONS */}
                    {(role === 'admin' || role === 'superadmin') && item.status !== 'Resolved' && (
                      <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                        <button
                          onClick={() => handleAdminIssueWorkOrder(item)}
                          className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                        >
                          <Wrench className="w-4 h-4 text-amber-200" /> Issue Work Order
                        </button>
                        <button
                          onClick={() => handleMarkResolved(item)}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4 text-white" /> Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Telemetry Logger */}
                {updatingId === item.id && (
                  <div className="mt-4 pt-4 border-t border-slate-800 space-y-3 bg-slate-950 p-4 rounded-xl">
                    <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 font-mono">
                      <Radio className="w-4 h-4 text-emerald-400" /> Post Log Update for Report #{item.id}:
                    </div>
                    <textarea
                      rows={2}
                      value={verificationText}
                      onChange={(e) => setVerificationText(e.target.value)}
                      placeholder="Enter update log, solar light status, or committee note..."
                      className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-slate-800 text-white focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setUpdatingId(null)}
                        className="px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleCustomVerifySubmit(item.id)}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                      >
                        <Send className="w-3.5 h-3.5" /> Publish Live Across Portals
                      </button>
                    </div>
                  </div>
                )}
              </TiltCard>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. STUDENT PORTAL COMMUNITY WATCH FEED VIEW
  // =========================================================================
  return (
    <div className="space-y-8 font-sans">
      {/* Student Banner Header */}
      <section className="relative overflow-hidden rounded-3xl bg-espresso-900 text-sand-100 p-6 sm:p-8 border border-espresso-800 shadow-warm-lg">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-extrabold uppercase tracking-wider border border-terracotta-500/40">
              <Users className="w-4 h-4 text-terracotta-400" />
              Crowdsourced Campus Safety Watch
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white">
              Community Watch & Peer Monitoring
            </h1>

            <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
              Report dark spots, upvote community hazards, and participate in peer-assisted campus guardianship.
            </p>
          </div>

          {/* Student Action Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowNewReportModal(true)}
              className="w-full sm:w-auto px-5 py-3 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-warm-md transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Report Hazard to Community
            </button>
            <button
              onClick={() => setGuardianActive((prev) => !prev)}
              className={`w-full sm:w-auto px-4 py-3 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-2 border ${
                guardianActive
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-emerald-glow'
                  : 'bg-white/10 hover:bg-white/20 text-sand-100 border-white/20'
              }`}
            >
              <Shield className="w-4 h-4" />
              {guardianActive ? 'SafeWalk Guardian Active' : 'Enable SafeWalk Mode'}
            </button>
          </div>
        </div>
      </section>

      {/* Toast Notification Banner */}
      {actionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-warm-md flex items-center justify-between animate-in zoom-in-95">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-200" /> {actionSuccessMsg}
          </span>
          <span className="text-[10px] font-mono opacity-80">Synced Live Across Portals</span>
        </div>
      )}

      {/* Community Feed Filters & Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-sand-200 border border-sand-300 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-terracotta-100 text-terracotta-700 rounded-xl font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">{reports.length}</div>
            <div className="text-xs font-semibold text-espresso-600">Active Community Watch Items</div>
          </div>
        </div>

        <div className="bg-sand-200 border border-sand-300 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl font-bold">
            <ThumbsUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">
              {reports.reduce((acc, r) => acc + (r.upvotes_count || 0), 0)}
            </div>
            <div className="text-xs font-semibold text-espresso-600">Total Community Endorsements</div>
          </div>
        </div>

        <div className="bg-sand-200 border border-sand-300 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl font-bold">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">
              {reports.filter((r) => r.upvotes_count >= 3).length}
            </div>
            <div className="text-xs font-semibold text-espresso-600">High-Priority Escalations</div>
          </div>
        </div>

        <div className="bg-sand-200 border border-sand-300 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-xl font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">
              {reports.filter((r) => r.status === 'Resolved').length}
            </div>
            <div className="text-xs font-semibold text-espresso-600">Resolved Community Wins</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-sand-300 pb-4 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-espresso-500" />
          <span className="text-xs font-bold text-espresso-700 uppercase tracking-wider">Filter Feed:</span>
          {(['all', 'top', 'investigating', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                filter === tab
                  ? 'bg-espresso-900 text-white shadow-warm-xs'
                  : 'bg-sand-200 text-espresso-700 hover:bg-sand-300'
              }`}
            >
              {tab === 'all' && 'All Reports'}
              {tab === 'top' && '🔥 Highly Endorsed (+3)'}
              {tab === 'investigating' && 'Under Investigation'}
              {tab === 'resolved' && 'Resolved'}
            </button>
          ))}
        </div>

        <button
          onClick={loadFeed}
          className="px-3 py-1.5 rounded-xl bg-sand-200 hover:bg-sand-300 text-espresso-800 text-xs font-bold flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-terracotta-600" /> Refresh Live Sync
        </button>
      </div>

      {/* Feed List */}
      <div className="space-y-4">
        {filteredReports.map((item) => {
          const isUpvoted = upvotedIds.includes(item.id);
          const isHighPriority = item.upvotes_count >= 3;

          return (
            <TiltCard
              key={item.id}
              className={`rounded-2xl p-5 sm:p-6 border transition-all ${
                isHighPriority
                  ? 'bg-terracotta-50/70 border-terracotta-300 shadow-warm-md'
                  : 'bg-white border-sand-300 shadow-warm-sm hover:shadow-warm-md'
              }`}
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-sand-200 text-espresso-800 border border-sand-300">
                      {item.id}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        item.category.includes('Hazard')
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                      }`}
                    >
                      {item.category}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 ${
                        item.status === 'QRT Unit Dispatched'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse'
                          : item.status === 'POSH Advisory Active'
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                          : item.status === 'Work Order Issued'
                          ? 'bg-terracotta-100 text-terracotta-800 border-terracotta-300'
                          : item.status === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : isHighPriority
                          ? 'bg-crimson-100 text-crimson-800 border-crimson-300 animate-pulse'
                          : 'bg-sand-200 text-espresso-800 border-sand-300'
                      }`}
                    >
                      {item.status === 'QRT Unit Dispatched' && <Zap className="w-3 h-3 text-emerald-600" />}
                      {item.status === 'POSH Advisory Active' && <Scale className="w-3 h-3 text-indigo-600" />}
                      {item.status === 'Work Order Issued' && <Wrench className="w-3 h-3 text-terracotta-600" />}
                      {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                      {item.status}
                    </span>

                    <span className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso-900">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs font-semibold text-espresso-700">
                    <MapPin className="w-4 h-4 text-terracotta-500 shrink-0" />
                    <span>{item.location}</span>
                  </div>

                  {/* Verification Update Box */}
                  {item.verification_update && (
                    <div className="mt-3 bg-sand-100 p-3 rounded-xl border border-sand-300 text-xs text-espresso-800 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-espresso-900">
                        <Shield className="w-3.5 h-3.5 text-emerald-600" /> Security & Facilities Action Status:
                      </div>
                      <p className="italic text-espresso-700">{item.verification_update}</p>
                    </div>
                  )}
                </div>

                {/* Right Side: Upvote Button */}
                <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto justify-between border-t md:border-t-0 pt-3 md:pt-0 border-sand-200">
                  <button
                    onClick={() => handleUpvote(item.id)}
                    disabled={isUpvoted}
                    className={`w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-2xl font-bold text-xs transition-all shadow-warm-xs ${
                      isUpvoted
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-sand-200 hover:bg-terracotta-500 hover:text-white text-espresso-800 border border-sand-300'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${isUpvoted ? 'fill-white' : ''}`} />
                    <span>+1 Endorse ({item.upvotes_count})</span>
                  </button>
                </div>
              </div>

              {/* Inline Custom Verification Log Editor */}
              {updatingId === item.id && (
                <div className="mt-4 pt-4 border-t border-sand-300 space-y-3 bg-sand-50 p-4 rounded-xl">
                  <div className="text-xs font-bold text-espresso-900 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-terracotta-600" /> Post Update for Report #{item.id}:
                  </div>
                  <textarea
                    rows={2}
                    value={verificationText}
                    onChange={(e) => setVerificationText(e.target.value)}
                    placeholder="Enter observation update..."
                    className="w-full text-xs p-3 rounded-xl border border-sand-300 focus:ring-2 focus:ring-terracotta-500 outline-none"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      onClick={() => setUpdatingId(null)}
                      className="px-3 py-1.5 text-xs font-bold text-espresso-600 hover:text-espresso-900"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleCustomVerifySubmit(item.id)}
                      className="px-4 py-1.5 bg-terracotta-600 hover:bg-terracotta-700 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Publish Live
                    </button>
                  </div>
                </div>
              )}
            </TiltCard>
          );
        })}
      </div>

      {/* New Community Report Modal */}
      {showNewReportModal && (
        <div className="fixed inset-0 z-50 bg-espresso-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-sand-300 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-sand-200 pb-4">
              <div className="flex items-center gap-2 font-serif text-xl font-bold text-espresso-900">
                <AlertTriangle className="w-5 h-5 text-terracotta-500" /> Report Hazard to Campus Community
              </div>
              <button
                onClick={() => setShowNewReportModal(false)}
                className="text-espresso-400 hover:text-espresso-900 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-espresso-800 block mb-1">Hazard Title / Headline</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unlit Pathway behind Library Block B"
                  className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 font-medium"
                  >
                    <option value="Infrastructure Hazard">Infrastructure Hazard</option>
                    <option value="Security Concern">Security Concern</option>
                    <option value="Unlit Pathway">Unlit Pathway</option>
                    <option value="CCTV Blindspot">CCTV Blindspot</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-espresso-800 block mb-1">Severity Level</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value)}
                    className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 font-medium"
                  >
                    <option value="Medium Risk">Medium Risk</option>
                    <option value="High Risk">High Risk</option>
                    <option value="Critical Priority">Critical Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-espresso-800 block mb-1">Campus Location</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. North Library Rear Walkway, Lamp Post #14"
                  className="w-full p-3 bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500 font-medium"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewReportModal(false)}
                  className="px-4 py-2.5 font-bold text-espresso-600 hover:text-espresso-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-xl font-bold shadow-warm-sm flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> Broadcast Report Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
