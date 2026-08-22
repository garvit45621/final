import React, { useState } from 'react';
import {
  Wrench,
  Cpu,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
  RefreshCw,
  Send,
  Building,
  DollarSign,
  Zap,
  Shield,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { TiltCard } from '../motion/TiltCard';
import { apiVerifyCommunityReport } from '../../api/client';

interface AdminCommunityDeskProps {
  reports: any[];
  onRefresh: () => void;
}

export const AdminCommunityDesk: React.FC<AdminCommunityDeskProps> = ({
  reports,
  onRefresh
}) => {
  const [filter, setFilter] = useState<'all' | 'work_orders' | 'escalated' | 'resolved'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [clearanceText, setClearanceText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Admin Action 1: Issue Estates Work Order
  const handleIssueWorkOrder = async (item: any) => {
    const workOrderId = `WO-${Date.now().toString().slice(-4)}`;
    const updateText = `Estates & Facilities Ops: High-Lumen LED Work Order #${workOrderId} issued to Electrical Maintenance Division B. Budget: ₹25,000 allocated.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Work Order Issued');
    showToast(`🛠️ Work Order #${workOrderId} issued for ${item.location}! Sent to Electrical Maintenance.`);
    onRefresh();
  };

  // Admin Action 2: Allocate Emergency Capital Budget
  const handleAllocateBudget = async (item: any) => {
    const updateText = `Governance Capital Engine: Fast-track capital grant of ₹45,000 approved for solar floodlight array installation at ${item.location}.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Capital Grant Approved');
    showToast(`💰 Capital Grant of ₹45,000 approved for ${item.location}!`);
    onRefresh();
  };

  // Admin Action 3: Final Engineering Clearance (Mark Resolved)
  const handleMarkResolved = async (item: any) => {
    const updateText = `Estates Inspection Clearance: High-lumen solar floodlight installation complete (100 Lux verified). Hazard cleared.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Resolved');
    showToast(`✅ Infrastructure Hazard #${item.id} certified RESOLVED with 100 Lux clearance!`);
    onRefresh();
  };

  // Custom Admin Clearance Log Submission
  const handleCustomAdminSubmit = async (id: string) => {
    if (!clearanceText.trim()) return;
    const updateText = `Estates & Infrastructure Admin: ${clearanceText}`;
    await apiVerifyCommunityReport(id, updateText, 'In Investigation');
    setUpdatingId(null);
    setClearanceText('');
    showToast(`📋 Estates Engineering Log published to Community Feed for #${id}!`);
    onRefresh();
  };

  const filteredReports = reports.filter((item) => {
    if (filter === 'work_orders') return item.status === 'Work Order Issued' || item.status === 'Capital Grant Approved';
    if (filter === 'escalated') return item.upvotes_count >= 3 || item.severity === 'Critical Priority';
    if (filter === 'resolved') return item.status === 'Resolved';
    return true;
  });

  const workOrdersCount = reports.filter((r) => r.status === 'Work Order Issued' || r.status === 'Capital Grant Approved').length;
  const escalatedCount = reports.filter((r) => r.upvotes_count >= 3).length;
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length;

  return (
    <div className="space-y-6 font-sans">
      {/* Admin Executive Header */}
      <section className="relative overflow-hidden rounded-3xl bg-espresso-950 text-sand-100 p-6 sm:p-8 border border-espresso-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-terracotta-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-extrabold uppercase tracking-wider border border-terracotta-500/40">
              <Cpu className="w-4 h-4 text-terracotta-400" />
              Estates Infrastructure SLA & Capital Prevention Engine
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white tracking-tight">
              Community Infrastructure Work Order & Governance Hub
            </h1>

            <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
              Convert crowdsourced community hazard upvotes into tracked Facilities Work Orders, allocate emergency capital budgets, monitor vendor MTTR SLAs, and sign off engineering clearances.
            </p>
          </div>

          {/* Quick SLA Action Bar */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
            <div className="bg-espresso-900 border border-espresso-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
              <div className="text-2xl font-black font-mono text-terracotta-400">{workOrdersCount}</div>
              <div className="text-[11px] font-bold text-sand-400 uppercase tracking-wider mt-0.5">Active Work Orders</div>
            </div>

            <div className="bg-espresso-900 border border-espresso-800 p-4 rounded-2xl flex-1 sm:flex-none text-center min-w-[130px]">
              <div className="text-2xl font-black font-mono text-emerald-400">{resolvedCount}</div>
              <div className="text-[11px] font-bold text-sand-400 uppercase tracking-wider mt-0.5">Resolved Wins</div>
            </div>

            <button
              onClick={onRefresh}
              className="p-4 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-2xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2"
              title="Refresh Infrastructure SLA"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Sync SLA</span>
            </button>
          </div>
        </div>
      </section>

      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-terracotta-600 text-white font-bold text-xs shadow-xl flex items-center justify-between animate-in zoom-in-95">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-terracotta-200" /> {toastMsg}
          </span>
          <span className="text-[10px] font-mono opacity-90">Estates ERP Synced</span>
        </div>
      )}

      {/* Admin Infrastructure Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-espresso-900/90 border border-espresso-800 rounded-2xl p-4 flex items-center gap-3 text-sand-100">
          <div className="p-3 bg-terracotta-500/20 text-terracotta-400 rounded-xl font-bold border border-terracotta-500/30">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-white">{workOrdersCount}</div>
            <div className="text-xs font-semibold text-sand-300">Estates Work Orders</div>
          </div>
        </div>

        <div className="bg-espresso-900/90 border border-espresso-800 rounded-2xl p-4 flex items-center gap-3 text-sand-100">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl font-bold border border-amber-500/30">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-amber-300">18 min</div>
            <div className="text-xs font-semibold text-sand-300">Vendor MTTR SLA</div>
          </div>
        </div>

        <div className="bg-espresso-900/90 border border-espresso-800 rounded-2xl p-4 flex items-center gap-3 text-sand-100">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl font-bold border border-emerald-500/30">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-emerald-400">₹1.85L</div>
            <div className="text-xs font-semibold text-sand-300">Remediation Fund</div>
          </div>
        </div>

        <div className="bg-espresso-900/90 border border-espresso-800 rounded-2xl p-4 flex items-center gap-3 text-sand-100">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl font-bold border border-blue-500/30">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-white">94.2%</div>
            <div className="text-xs font-semibold text-sand-300">SLA Resolution Rate</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-espresso-800 pb-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sand-400" />
          <span className="text-xs font-bold text-sand-400 uppercase tracking-wider">Infrastructure Filter:</span>
          {(['all', 'work_orders', 'escalated', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                filter === tab
                  ? 'bg-terracotta-500 text-white shadow-md font-black'
                  : 'bg-espresso-900 text-sand-300 hover:bg-espresso-800 border border-espresso-800'
              }`}
            >
              {tab === 'all' && `All Hazards (${reports.length})`}
              {tab === 'work_orders' && `🛠️ Work Orders (${workOrdersCount})`}
              {tab === 'escalated' && `🔥 Community Escalations (${escalatedCount})`}
              {tab === 'resolved' && `✅ Certified Resolved (${resolvedCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-4">
        {filteredReports.map((item) => {
          const hasWorkOrder = item.status === 'Work Order Issued' || item.status === 'Capital Grant Approved';
          const isHighUpvotes = item.upvotes_count >= 3;

          return (
            <TiltCard
              key={item.id}
              className={`rounded-2xl p-5 border transition-all ${
                hasWorkOrder
                  ? 'bg-espresso-900 border-terracotta-500/60 shadow-xl'
                  : isHighUpvotes
                  ? 'bg-espresso-900/90 border-amber-500/50 shadow-lg'
                  : 'bg-espresso-900/80 border-espresso-800'
              }`}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-black bg-espresso-950 text-sand-200 border border-espresso-800">
                      {item.id}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-espresso-800 text-terracotta-300 border border-espresso-700">
                      {item.category}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 ${
                        hasWorkOrder
                          ? 'bg-terracotta-500/20 text-terracotta-300 border-terracotta-500/40'
                          : item.status === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-espresso-800 text-sand-300 border-espresso-700'
                      }`}
                    >
                      {hasWorkOrder && <Wrench className="w-3 h-3 text-terracotta-400" />}
                      {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                      {item.status}
                    </span>

                    <span className="text-[11px] font-mono text-sand-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      +{item.upvotes_count} Votes (Escalation Priority)
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-white">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs font-semibold text-sand-300">
                    <Building className="w-4 h-4 text-terracotta-400 shrink-0" />
                    <span>Location: {item.location}</span>
                  </div>

                  {/* Verification Log Box */}
                  {item.verification_update && (
                    <div className="mt-3 bg-espresso-950 p-3 rounded-xl border border-espresso-800 text-xs text-sand-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-terracotta-400 font-mono">
                        <Wrench className="w-3.5 h-3.5" /> Estates Engineering Status:
                      </div>
                      <p className="italic text-sand-300">{item.verification_update}</p>
                    </div>
                  )}
                </div>

                {/* Admin Engineering Action Panel */}
                <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-espresso-800">
                  {item.status !== 'Resolved' ? (
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                      <button
                        onClick={() => handleIssueWorkOrder(item)}
                        className="px-3.5 py-2 bg-terracotta-600 hover:bg-terracotta-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors border border-terracotta-400/30"
                      >
                        <Wrench className="w-4 h-4 text-terracotta-200" /> Issue Work Order
                      </button>
                      <button
                        onClick={() => handleAllocateBudget(item)}
                        className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                      >
                        <DollarSign className="w-4 h-4 text-emerald-200" /> Approve Budget
                      </button>
                      <button
                        onClick={() => handleMarkResolved(item)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4 text-white" /> Lux Clearance (100 Lux)
                      </button>
                      <button
                        onClick={() => setUpdatingId(item.id)}
                        className="px-3.5 py-2 bg-espresso-800 hover:bg-espresso-700 text-sand-200 border border-espresso-700 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-sand-300" /> Log ERP
                      </button>
                    </div>
                  ) : (
                    <div className="px-3.5 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl font-bold text-xs flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Estates Clearance Certified (100 Lux)
                    </div>
                  )}
                </div>
              </div>

              {/* Inline ERP Log Input */}
              {updatingId === item.id && (
                <div className="mt-4 pt-4 border-t border-espresso-800 space-y-3 bg-espresso-950 p-4 rounded-xl">
                  <div className="text-xs font-bold text-terracotta-400 flex items-center gap-1.5 font-mono">
                    <Wrench className="w-4 h-4 text-terracotta-400" /> Log Estates Engineering Log for Report #{item.id}:
                  </div>
                  <textarea
                    rows={2}
                    value={clearanceText}
                    onChange={(e) => setClearanceText(e.target.value)}
                    placeholder="Enter electrical vendor update, solar panel placement details, or lumen reading..."
                    className="w-full text-xs p-3 rounded-xl bg-espresso-900 border border-espresso-800 text-white focus:ring-1 focus:ring-terracotta-500 outline-none font-mono"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      onClick={() => setUpdatingId(null)}
                      className="px-3 py-1.5 text-xs font-bold text-sand-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleCustomAdminSubmit(item.id)}
                      className="px-4 py-1.5 bg-terracotta-600 hover:bg-terracotta-500 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Log to Community ERP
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
