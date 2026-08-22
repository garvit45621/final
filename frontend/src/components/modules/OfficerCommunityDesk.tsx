import React, { useState } from 'react';
import {
  Shield,
  Zap,
  Radio,
  MapPin,
  Clock,
  ThumbsUp,
  AlertTriangle,
  CheckCircle2,
  Filter,
  RefreshCw,
  Send,
  Navigation,
  Activity,
  Users,
  Compass,
  FileSpreadsheet
} from 'lucide-react';
import { TiltCard } from '../motion/TiltCard';
import {
  apiVerifyCommunityReport,
  apiUpvoteCommunityReport
} from '../../api/client';

interface OfficerCommunityDeskProps {
  reports: any[];
  onRefresh: () => void;
}

export const OfficerCommunityDesk: React.FC<OfficerCommunityDeskProps> = ({
  reports,
  onRefresh
}) => {
  const [filter, setFilter] = useState<'all' | 'high_priority' | 'qrt_dispatched' | 'resolved'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [verificationText, setVerificationText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Officer Action 1: Deploy QRT Unit
  const handleDeployQRT = async (item: any) => {
    const updateText = `Officer Vikram S. (QRT Alpha): Tactical Responder Unit deployed to ${item.location}. Perimeter sweep active.`;
    await apiVerifyCommunityReport(item.id, updateText, 'QRT Unit Dispatched');
    showToast(`🚨 QRT Unit Alpha deployed to ${item.location}! Live across all portals.`);
    onRefresh();
  };

  // Officer Action 2: Trigger Escort Patrol
  const handleDispatchEscort = async (item: any) => {
    const updateText = `Tactical Dispatch: Mobile Patrol Escort unit assigned to monitor corridor near ${item.location}.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Mobile Escort Assigned');
    showToast(`🛡️ Escort Patrol assigned to ${item.location}!`);
    onRefresh();
  };

  // Officer Action 3: Mark Area Clear / Resolved
  const handleMarkClear = async (item: any) => {
    const updateText = `QRT Inspection Clearance: ${item.location} inspected & verified safe by Security Operations.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Resolved');
    showToast(`✅ Hazard #${item.id} verified CLEAR by Officer Command!`);
    onRefresh();
  };

  // Custom Verification Log Submission
  const handleCustomLogSubmit = async (id: string) => {
    if (!verificationText.trim()) return;
    const updateText = `Officer Vikram S. (QRT Alpha): ${verificationText}`;
    await apiVerifyCommunityReport(id, updateText, 'In Investigation');
    setUpdatingId(null);
    setVerificationText('');
    showToast(`📡 Tactical Log broadcast to Community Feed for #${id}!`);
    onRefresh();
  };

  const filteredReports = reports.filter((item) => {
    if (filter === 'high_priority') return item.upvotes_count >= 3 || item.severity === 'Critical Priority';
    if (filter === 'qrt_dispatched') return item.status === 'QRT Unit Dispatched' || item.status === 'Mobile Escort Assigned';
    if (filter === 'resolved') return item.status === 'Resolved';
    return true;
  });

  const highPriorityCount = reports.filter((r) => r.upvotes_count >= 3 || r.severity === 'Critical Priority').length;
  const dispatchedCount = reports.filter((r) => r.status === 'QRT Unit Dispatched' || r.status === 'Mobile Escort Assigned').length;
  const totalUpvotes = reports.reduce((sum, r) => sum + (r.upvotes_count || 0), 0);

  return (
    <div className="space-y-6 font-sans">
      {/* Tactical Banner Header */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-6 sm:p-8 border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-crimson-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold uppercase tracking-wider border border-emerald-500/40">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              Tactical Security Operations Command
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white tracking-tight">
              Community Watch Tactical Dispatch Desk
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Real-time threat monitoring and QRT responder unit dispatch based on crowdsourced community vote density, dark spot hazards, and perimeter telemetry.
            </p>
          </div>

          {/* Quick Patrol Status Stats */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
              <div className="text-2xl font-black font-mono text-emerald-400">{dispatchedCount}</div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Active QRT Units</div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
              <div className="text-2xl font-black font-mono text-crimson-400 animate-pulse">{highPriorityCount}</div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Hotspot Alerts</div>
            </div>

            <button
              onClick={onRefresh}
              className="p-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
              title="Refresh Tactical Telemetry"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Sync Live</span>
            </button>
          </div>
        </div>
      </section>

      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-xl flex items-center justify-between animate-in zoom-in-95">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-200" /> {toastMsg}
          </span>
          <span className="text-[10px] font-mono opacity-90">Tactical Frequency Live</span>
        </div>
      )}

      {/* AI Tactical Patrol Recommendation Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 text-white space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-serif text-lg font-bold text-emerald-400">
            <Compass className="w-5 h-5 text-emerald-400 animate-spin" style={{ animationDuration: '10s' }} />
            AI Recommended QRT Patrol Route (High Vote Hotspots)
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Vote Density Telemetry Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {reports.slice(0, 3).map((item, idx) => (
            <div
              key={item.id}
              className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-800 text-slate-300">
                  Priority #{idx + 1}
                </span>
                <span className="font-mono text-emerald-400 font-bold">+{item.upvotes_count || 1} Votes</span>
              </div>
              <div>
                <div className="font-bold text-slate-100 truncate">{item.title}</div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{item.location}</span>
                </div>
              </div>
              <button
                onClick={() => handleDeployQRT(item)}
                className="w-full py-1.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white rounded-xl font-bold text-[11px] transition-colors flex items-center justify-center gap-1 border border-emerald-500/40"
              >
                <Zap className="w-3 h-3" /> Quick Dispatch Unit
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Tactical Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tactical View:</span>
          {(['all', 'high_priority', 'qrt_dispatched', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                filter === tab
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab === 'all' && `All Feed (${reports.length})`}
              {tab === 'high_priority' && `🚨 Hotspots (${highPriorityCount})`}
              {tab === 'qrt_dispatched' && `⚡ Dispatched (${dispatchedCount})`}
              {tab === 'resolved' && `✅ Cleared`}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Incident Stream */}
      <div className="space-y-4">
        {filteredReports.map((item) => {
          const isHighPriority = item.upvotes_count >= 3 || item.severity === 'Critical Priority';

          return (
            <TiltCard
              key={item.id}
              className={`rounded-2xl p-5 border transition-all ${
                isHighPriority
                  ? 'bg-slate-900 border-crimson-500/50 shadow-lg'
                  : 'bg-slate-900/80 border-slate-800'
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
                        item.status === 'QRT Unit Dispatched' || item.status === 'Mobile Escort Assigned'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                          : item.status === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : isHighPriority
                          ? 'bg-crimson-500/20 text-crimson-300 border-crimson-500/40 animate-pulse'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {(item.status === 'QRT Unit Dispatched' || item.status === 'Mobile Escort Assigned') && <Zap className="w-3 h-3 text-emerald-400" />}
                      {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                      {item.status}
                    </span>

                    <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      +{item.upvotes_count} Student Endorsements
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-white">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item.location}</span>
                  </div>

                  {/* Verification Update Box */}
                  {item.verification_update && (
                    <div className="mt-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-emerald-400 font-mono">
                        <Radio className="w-3.5 h-3.5" /> Dispatch Telemetry Log:
                      </div>
                      <p className="italic text-slate-300">{item.verification_update}</p>
                    </div>
                  )}
                </div>

                {/* Officer Direct Command Triggers */}
                <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
                  {item.status !== 'Resolved' ? (
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                      <button
                        onClick={() => handleDeployQRT(item)}
                        className="px-3.5 py-2 bg-crimson-600 hover:bg-crimson-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                      >
                        <Zap className="w-4 h-4 text-amber-300" /> Deploy QRT Unit
                      </button>
                      <button
                        onClick={() => handleDispatchEscort(item)}
                        className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                      >
                        <Shield className="w-4 h-4 text-emerald-200" /> Assign Escort
                      </button>
                      <button
                        onClick={() => setUpdatingId(item.id)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors border border-slate-700"
                      >
                        <Radio className="w-4 h-4 text-emerald-400" /> Log Telemetry
                      </button>
                      <button
                        onClick={() => handleMarkClear(item)}
                        className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-emerald-500/40 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Clear Hazard
                      </button>
                    </div>
                  ) : (
                    <div className="px-3.5 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl font-bold text-xs flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Hazard Cleared & Area Verified
                    </div>
                  )}
                </div>
              </div>

              {/* Inline Telemetry Logger */}
              {updatingId === item.id && (
                <div className="mt-4 pt-4 border-t border-slate-800 space-y-3 bg-slate-950 p-4 rounded-xl">
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 font-mono">
                    <Radio className="w-4 h-4 text-emerald-400" /> Broadcast Tactical Field Telemetry Update for Report #{item.id}:
                  </div>
                  <textarea
                    rows={2}
                    value={verificationText}
                    onChange={(e) => setVerificationText(e.target.value)}
                    placeholder="Enter QRT patrol coordinates, solar light status, or perimeter scan log..."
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
                      onClick={() => handleCustomLogSubmit(item.id)}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Broadcast Live Across Portals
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
};
