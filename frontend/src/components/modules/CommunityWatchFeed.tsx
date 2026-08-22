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
  RefreshCw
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
          status: 'Capital Grant Approved',
          reported_by_role: 'student',
          verification_update: 'Governance Capital Engine: Fast-track capital grant of ₹45,000 approved for solar floodlight array installation at North Library Rear Walkway.',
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
          verification_update: 'Facilities Team: Motion sensor and dual high-lumen solar LED replacement completed. Area luminance restored.',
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

  // --- ROLE SPECIFIC ACTION WORKFLOW HANDLERS ---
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
    const updateText = `Facilities & QRT Joint Verification: Motion sensor and dual high-lumen solar LED replacement completed. Area luminance restored.`;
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

  return (
    <div className="space-y-8 font-sans">
      {/* Banner Header */}
      <section className="relative overflow-hidden rounded-3xl bg-espresso-900 text-sand-100 p-6 sm:p-8 border border-espresso-800 shadow-warm-lg">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-extrabold uppercase tracking-wider border border-terracotta-500/40">
              <Users className="w-4 h-4 text-terracotta-400" />
              {role === 'student' && 'Crowdsourced Campus Safety Watch'}
              {role === 'officer' && 'Tactical Community Dispatch & Verification'}
              {role === 'posh' && 'POSH Statutory Community Oversight'}
              {(role === 'admin' || role === 'superadmin') && 'Governance Community Analytics Engine'}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white">
              {role === 'student' && 'Community Watch & Peer Monitoring'}
              {role === 'officer' && 'Crowdsourced Hazard Verification Desk'}
              {role === 'posh' && 'Anonymous Community Incident Trends'}
              {(role === 'admin' || role === 'superadmin') && 'Campus Safety Endorsement Engine'}
            </h1>

            <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
              {role === 'student' && 'Report dark spots, upvote community hazards, and participate in peer-assisted campus guardianship.'}
              {role === 'officer' && 'Prioritize QRT patrol dispatches based on community vote density and real-time upvotes.'}
              {role === 'posh' && 'Monitor anonymized harassment reports and issue community safety advisories.'}
              {(role === 'admin' || role === 'superadmin') && 'Track infrastructure repair SLA velocity and crowdsourced safety indices.'}
            </p>
          </div>

          {/* Banner Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            {role === 'student' && (
              <>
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
              </>
            )}

            {role === 'officer' && (
              <div className="bg-sand-200/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 text-left text-xs space-y-1">
                <div className="font-bold text-white flex items-center gap-1.5 font-mono">
                  <Radio className="w-4 h-4 text-emerald-400 animate-pulse" /> QRT Priority Dispatch Desk Active
                </div>
                <div className="text-sand-300 text-[11px]">
                  Deploy responder units or log field telemetry notes directly on community reports below.
                </div>
              </div>
            )}

            {role === 'posh' && (
              <div className="bg-indigo-500/20 backdrop-blur-md p-3.5 rounded-2xl border border-indigo-500/30 text-left text-xs space-y-1">
                <div className="font-bold text-indigo-200 flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-indigo-300" /> POSH Statutory Desk Active
                </div>
                <div className="text-sand-300 text-[11px]">
                  Issue legal advisories to alert students & prioritize escort patrols.
                </div>
              </div>
            )}

            {(role === 'admin' || role === 'superadmin') && (
              <div className="bg-terracotta-500/20 backdrop-blur-md p-3.5 rounded-2xl border border-terracotta-500/30 text-left text-xs space-y-1">
                <div className="font-bold text-terracotta-300 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" /> Facilities Prevention Engine
                </div>
                <div className="text-sand-300 text-[11px]">
                  Issue electrical work orders & clear resolved infrastructure reports.
                </div>
              </div>
            )}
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

      {/* UNIFIED LIGHT SAND METRIC CARDS (Exact match to reference screenshot) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-sand-200/90 border border-sand-300 rounded-2xl p-4 flex items-center gap-3 shadow-warm-xs">
          <div className="p-3 bg-red-100 text-red-700 rounded-xl font-bold shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">{reports.length}</div>
            <div className="text-xs font-semibold text-espresso-600">Active Community Watch Items</div>
          </div>
        </div>

        <div className="bg-sand-200/90 border border-sand-300 rounded-2xl p-4 flex items-center gap-3 shadow-warm-xs">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl font-bold shrink-0">
            <ThumbsUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">
              {reports.reduce((acc, r) => acc + (r.upvotes_count || 0), 0)}
            </div>
            <div className="text-xs font-semibold text-espresso-600">Total Community Endorsements</div>
          </div>
        </div>

        <div className="bg-sand-200/90 border border-sand-300 rounded-2xl p-4 flex items-center gap-3 shadow-warm-xs">
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl font-bold shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-espresso-900">
              {reports.filter((r) => r.upvotes_count >= 3).length}
            </div>
            <div className="text-xs font-semibold text-espresso-600">High-Priority Escalations</div>
          </div>
        </div>

        <div className="bg-sand-200/90 border border-sand-300 rounded-2xl p-4 flex items-center gap-3 shadow-warm-xs">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-xl font-bold shrink-0">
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

      {/* UNIFIED FILTER TABS (Exact match to reference screenshot) */}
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
          className="px-3 py-1.5 rounded-xl bg-sand-200 hover:bg-sand-300 text-espresso-800 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-terracotta-600" /> Refresh Live Sync
        </button>
      </div>

      {/* UNIFIED LIGHT FEED ITEM CARDS (Exact match to reference screenshot) */}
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
                  {/* Badges strip */}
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
                        item.status === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : item.status === 'Capital Grant Approved'
                          ? 'bg-red-100 text-red-800 border-red-200'
                          : item.status === 'QRT Unit Dispatched'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse'
                          : item.status === 'POSH Advisory Active'
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                          : item.status === 'Work Order Issued'
                          ? 'bg-terracotta-100 text-terracotta-800 border-terracotta-300'
                          : isHighPriority
                          ? 'bg-crimson-100 text-crimson-800 border-crimson-300 animate-pulse'
                          : 'bg-sand-200 text-espresso-800 border-sand-300'
                      }`}
                    >
                      {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                      {item.status === 'QRT Unit Dispatched' && <Zap className="w-3 h-3 text-emerald-600" />}
                      {item.status === 'POSH Advisory Active' && <Scale className="w-3 h-3 text-indigo-600" />}
                      {item.status === 'Work Order Issued' && <Wrench className="w-3 h-3 text-terracotta-600" />}
                      {item.status}
                    </span>

                    <span className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso-900">
                    {item.title}
                  </h3>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-xs font-semibold text-espresso-700">
                    <MapPin className="w-4 h-4 text-terracotta-500 shrink-0" />
                    <span>{item.location}</span>
                  </div>

                  {/* Security & Facilities Action Status box (Exact match to reference screenshot) */}
                  {item.verification_update && (
                    <div className="mt-3 bg-sand-100 p-3 rounded-xl border border-sand-300 text-xs text-espresso-800 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-espresso-900">
                        <Shield className="w-3.5 h-3.5 text-emerald-600" /> Security & Facilities Action Status:
                      </div>
                      <p className="italic text-espresso-700">{item.verification_update}</p>
                    </div>
                  )}
                </div>

                {/* Right Side: Endorsement Button & Role-Specific Action Controls */}
                <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto justify-between border-t md:border-t-0 pt-3 md:pt-0 border-sand-200">
                  {/* Upvote Button */}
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

                  {/* 1. OFFICER ACTIONS */}
                  {role === 'officer' && item.status !== 'Resolved' && (
                    <div className="flex flex-wrap gap-2 w-full md:w-auto">
                      <button
                        onClick={() => handleOfficerDeployQRT(item)}
                        className="px-3.5 py-1.5 bg-crimson-600 hover:bg-crimson-700 text-white rounded-xl font-bold text-[11px] shadow-warm-xs flex items-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300" /> Deploy QRT Unit
                      </button>
                      <button
                        onClick={() => setUpdatingId(item.id)}
                        className="px-3 py-1.5 bg-espresso-900 hover:bg-espresso-800 text-white rounded-xl font-bold text-[11px] flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Log Update
                      </button>
                    </div>
                  )}

                  {/* 2. POSH COMMITTEE ACTIONS */}
                  {role === 'posh' && item.status !== 'Resolved' && (
                    <div className="flex flex-wrap gap-2 w-full md:w-auto">
                      <button
                        onClick={() => handlePoshIssueAdvisory(item)}
                        className="px-3.5 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-bold text-[11px] shadow-warm-xs flex items-center gap-1.5"
                      >
                        <Scale className="w-3.5 h-3.5 text-indigo-200" /> Issue POSH Advisory
                      </button>
                      <button
                        onClick={() => setUpdatingId(item.id)}
                        className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-[11px] flex items-center gap-1"
                      >
                        <Shield className="w-3.5 h-3.5" /> ICC Note
                      </button>
                    </div>
                  )}

                  {/* 3. ADMIN / ESTATES ACTIONS */}
                  {(role === 'admin' || role === 'superadmin') && item.status !== 'Resolved' && (
                    <div className="flex flex-wrap gap-2 w-full md:w-auto">
                      <button
                        onClick={() => handleAdminIssueWorkOrder(item)}
                        className="px-3.5 py-1.5 bg-terracotta-600 hover:bg-terracotta-700 text-white rounded-xl font-bold text-[11px] shadow-warm-xs flex items-center gap-1.5"
                      >
                        <Wrench className="w-3.5 h-3.5 text-terracotta-200" /> Issue Work Order
                      </button>
                      <button
                        onClick={() => handleMarkResolved(item)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-[11px] shadow-warm-xs flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Inline Verification Log Form */}
              {updatingId === item.id && (
                <div className="mt-4 pt-4 border-t border-sand-300 space-y-3 bg-sand-50 p-4 rounded-xl">
                  <div className="text-xs font-bold text-espresso-900 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-terracotta-600" /> Post Official Verification Update for Report #{item.id}:
                  </div>
                  <textarea
                    rows={2}
                    value={verificationText}
                    onChange={(e) => setVerificationText(e.target.value)}
                    placeholder="Enter QRT patrol update, facility clearance log, or committee advisory note..."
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
                      <Send className="w-3.5 h-3.5" /> Publish Live Across Portals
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
