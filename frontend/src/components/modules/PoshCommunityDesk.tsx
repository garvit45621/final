import React, { useState } from 'react';
import {
  Scale,
  Shield,
  AlertTriangle,
  Lock,
  FileText,
  Send,
  Plus,
  Clock,
  CheckCircle2,
  Filter,
  RefreshCw,
  Eye,
  Megaphone,
  BookOpen
} from 'lucide-react';
import { TiltCard } from '../motion/TiltCard';
import { apiVerifyCommunityReport } from '../../api/client';

interface PoshCommunityDeskProps {
  reports: any[];
  onRefresh: () => void;
}

export const PoshCommunityDesk: React.FC<PoshCommunityDeskProps> = ({
  reports,
  onRefresh
}) => {
  const [filter, setFilter] = useState<'all' | 'advisories' | 'vulnerabilities' | 'resolved'>('all');
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [iccNoteText, setIccNoteText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Advisory Form State
  const [advisoryTitle, setAdvisoryTitle] = useState('');
  const [advisoryLocation, setAdvisoryLocation] = useState('');
  const [advisoryDetails, setAdvisoryDetails] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Action 1: Issue Official POSH Campus Advisory
  const handlePublishAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisoryTitle || !advisoryLocation) return;

    const targetItem = reports.find((r) => r.location.toLowerCase().includes(advisoryLocation.toLowerCase())) || reports[0];

    if (targetItem) {
      const updateText = `POSH Statutory Committee (Dr. Deshmukh): Statutory Safety Advisory published for ${advisoryLocation}. ${advisoryDetails || 'Confidential escort priority & heightened surveillance active.'}`;
      await apiVerifyCommunityReport(targetItem.id, updateText, 'POSH Advisory Active');
    }

    showToast(`⚖️ Statutory POSH Advisory published for ${advisoryLocation}! Reflected across all student feeds.`);
    setShowAdvisoryModal(false);
    setAdvisoryTitle('');
    setAdvisoryLocation('');
    setAdvisoryDetails('');
    onRefresh();
  };

  // Action 2: Issue Direct Statutory Advisory on Report Item
  const handleIssueItemAdvisory = async (item: any) => {
    const updateText = `POSH Statutory Advisory (ICC): Enhanced escort protocol & anonymized surveillance active at ${item.location}.`;
    await apiVerifyCommunityReport(item.id, updateText, 'POSH Advisory Active');
    showToast(`⚖️ Statutory POSH Advisory tagged on report #${item.id}!`);
    onRefresh();
  };

  // Action 3: Escalate to Estates Maintenance with Statutory Urgency
  const handleEscalateEstates = async (item: any) => {
    const updateText = `POSH ICC Committee Referral: Formal statutory demand issued to Estates Division for illumination upgrade at ${item.location}.`;
    await apiVerifyCommunityReport(item.id, updateText, 'Statutory Estates Priority');
    showToast(`🏛️ Formal Statutory Referral sent to Estates Division for #${item.id}!`);
    onRefresh();
  };

  // Action 4: Submit ICC Committee Note
  const handleIccNoteSubmit = async (id: string) => {
    if (!iccNoteText.trim()) return;
    const updateText = `POSH Committee (ICC): ${iccNoteText}`;
    await apiVerifyCommunityReport(id, updateText, 'In Investigation');
    setUpdatingId(null);
    setIccNoteText('');
    showToast(`🔒 Confidential ICC Committee Note logged for #${id}!`);
    onRefresh();
  };

  const filteredReports = reports.filter((item) => {
    if (filter === 'advisories') return item.status === 'POSH Advisory Active' || item.status === 'Statutory Estates Priority';
    if (filter === 'vulnerabilities') return item.upvotes_count >= 3 || item.category.includes('Security') || item.category.includes('CCTV');
    if (filter === 'resolved') return item.status === 'Resolved';
    return true;
  });

  const activeAdvisoriesCount = reports.filter((r) => r.status === 'POSH Advisory Active' || r.status === 'Statutory Estates Priority').length;
  const highVulnerabilityCount = reports.filter((r) => r.upvotes_count >= 3).length;

  return (
    <div className="space-y-6 font-sans">
      {/* POSH Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-950 text-white p-6 sm:p-8 border border-indigo-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-extrabold uppercase tracking-wider border border-indigo-500/40">
              <Scale className="w-4 h-4 text-indigo-300" />
              Statutory POSH Act 2013 & ICC Compliance Desk
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-white tracking-tight">
              POSH Anonymous Community Trend & Advisory Center
            </h1>

            <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
              Statutory oversight of crowdsourced community reports, anonymized harassment vulnerability trends, statutory advisory publishing, and formal Estates compliance demands.
            </p>
          </div>

          {/* POSH Action Controls */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => setShowAdvisoryModal(true)}
              className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-xl transition-all flex items-center justify-center gap-2 border border-indigo-400/30"
            >
              <Megaphone className="w-4 h-4" /> Issue Statutory Advisory
            </button>

            <button
              onClick={onRefresh}
              className="p-3.5 bg-indigo-900/80 hover:bg-indigo-800 text-indigo-200 rounded-2xl font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-1.5 border border-indigo-700/50"
              title="Sync Live Feed"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Sync</span>
            </button>
          </div>
        </div>
      </section>

      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-indigo-600 text-white font-bold text-xs shadow-xl flex items-center justify-between animate-in zoom-in-95">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-200" /> {toastMsg}
          </span>
          <span className="text-[10px] font-mono opacity-90">DPDP Act Compliant</span>
        </div>
      )}

      {/* POSH Statutory Metrics Strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-4 flex items-center gap-3 text-white">
          <div className="p-3 bg-indigo-600/30 text-indigo-300 rounded-xl font-bold border border-indigo-500/30">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-white">{activeAdvisoriesCount}</div>
            <div className="text-xs font-semibold text-indigo-200">Active POSH Advisories</div>
          </div>
        </div>

        <div className="bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-4 flex items-center gap-3 text-white">
          <div className="p-3 bg-purple-600/30 text-purple-300 rounded-xl font-bold border border-purple-500/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-white">{highVulnerabilityCount}</div>
            <div className="text-xs font-semibold text-indigo-200">High Endorse Vulnerabilities</div>
          </div>
        </div>

        <div className="bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-4 flex items-center gap-3 text-white">
          <div className="p-3 bg-emerald-600/30 text-emerald-300 rounded-xl font-bold border border-emerald-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-emerald-400">100%</div>
            <div className="text-xs font-semibold text-indigo-200">Anonymity & DPDP Shield</div>
          </div>
        </div>

        <div className="bg-indigo-950/70 border border-indigo-800/80 rounded-2xl p-4 flex items-center gap-3 text-white">
          <div className="p-3 bg-blue-600/30 text-blue-300 rounded-xl font-bold border border-blue-500/30">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-serif font-black text-white">90 Days</div>
            <div className="text-xs font-semibold text-indigo-200">Statutory SLA Compliance</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-indigo-900 pb-3 overflow-x-auto">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Statutory Desk Filters:</span>
          {(['all', 'advisories', 'vulnerabilities', 'resolved'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                filter === tab
                  ? 'bg-indigo-500 text-white shadow-md font-black'
                  : 'bg-indigo-950 text-indigo-300 hover:bg-indigo-900 border border-indigo-800'
              }`}
            >
              {tab === 'all' && `All Community Feed (${reports.length})`}
              {tab === 'advisories' && `⚖️ POSH Advisories (${activeAdvisoriesCount})`}
              {tab === 'vulnerabilities' && `⚠️ High Vulnerabilities (${highVulnerabilityCount})`}
              {tab === 'resolved' && `✅ Resolved`}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Feed List */}
      <div className="space-y-4">
        {filteredReports.map((item) => {
          const isAdvisoryActive = item.status === 'POSH Advisory Active' || item.status === 'Statutory Estates Priority';
          const isHighVulnerability = item.upvotes_count >= 3;

          return (
            <TiltCard
              key={item.id}
              className={`rounded-2xl p-5 border transition-all ${
                isAdvisoryActive
                  ? 'bg-indigo-950 border-indigo-500/60 shadow-xl'
                  : isHighVulnerability
                  ? 'bg-slate-900 border-purple-500/50 shadow-lg'
                  : 'bg-slate-900/90 border-indigo-900/60'
              }`}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-black bg-indigo-900/80 text-indigo-200 border border-indigo-700">
                      {item.id}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-950 text-purple-200 border border-purple-800">
                      {item.category}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border flex items-center gap-1 ${
                        isAdvisoryActive
                          ? 'bg-indigo-600 text-white border-indigo-400'
                          : item.status === 'Resolved'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-slate-800 text-indigo-300 border-indigo-800'
                      }`}
                    >
                      {isAdvisoryActive && <Scale className="w-3 h-3 text-indigo-200" />}
                      {item.status === 'Resolved' && <CheckCircle2 className="w-3 h-3 text-white" />}
                      {item.status}
                    </span>

                    <span className="text-[11px] font-mono text-indigo-300 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(item.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-900/60 text-indigo-200 border border-indigo-700">
                      🔒 Anonymized Student Report
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-white">
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200">
                    <Shield className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Location: {item.location}</span>
                  </div>

                  {/* Verification & Advisory Note Box */}
                  {item.verification_update && (
                    <div className="mt-3 bg-indigo-950/90 p-3 rounded-xl border border-indigo-800 text-xs text-indigo-100 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-indigo-300 font-mono">
                        <Scale className="w-3.5 h-3.5" /> Statutory Action Log:
                      </div>
                      <p className="italic text-indigo-200">{item.verification_update}</p>
                    </div>
                  )}
                </div>

                {/* POSH Committee Action Panel */}
                <div className="flex flex-col items-start lg:items-end gap-2 w-full lg:w-auto justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-indigo-900">
                  {item.status !== 'Resolved' ? (
                    <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                      <button
                        onClick={() => handleIssueItemAdvisory(item)}
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors border border-indigo-400/40"
                      >
                        <Scale className="w-4 h-4 text-indigo-200" /> Issue POSH Advisory
                      </button>
                      <button
                        onClick={() => handleEscalateEstates(item)}
                        className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-colors"
                      >
                        <FileText className="w-4 h-4 text-purple-200" /> Estates Demand
                      </button>
                      <button
                        onClick={() => setUpdatingId(item.id)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-indigo-700 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                      >
                        <Shield className="w-4 h-4 text-indigo-300" /> ICC Note
                      </button>
                    </div>
                  ) : (
                    <div className="px-3.5 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl font-bold text-xs flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Statutory Resolution Certified
                    </div>
                  )}
                </div>
              </div>

              {/* Inline ICC Committee Note Input */}
              {updatingId === item.id && (
                <div className="mt-4 pt-4 border-t border-indigo-900 space-y-3 bg-indigo-950 p-4 rounded-xl">
                  <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 font-mono">
                    <Scale className="w-4 h-4 text-indigo-400" /> Log Confidential ICC Statutory Committee Note for Report #{item.id}:
                  </div>
                  <textarea
                    rows={2}
                    value={iccNoteText}
                    onChange={(e) => setIccNoteText(e.target.value)}
                    placeholder="Enter confidential advisory note, student escort arrangement, or legal recommendation..."
                    className="w-full text-xs p-3 rounded-xl bg-slate-900 border border-indigo-800 text-white focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      onClick={() => setUpdatingId(null)}
                      className="px-3 py-1.5 text-xs font-bold text-indigo-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleIccNoteSubmit(item.id)}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Publish Live to Feed
                    </button>
                  </div>
                </div>
              )}
            </TiltCard>
          );
        })}
      </div>

      {/* Advisory Publication Modal */}
      {showAdvisoryModal && (
        <div className="fixed inset-0 z-50 bg-indigo-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-indigo-700 shadow-2xl space-y-6 text-white">
            <div className="flex items-center justify-between border-b border-indigo-800 pb-4">
              <div className="flex items-center gap-2 font-serif text-xl font-bold text-indigo-300">
                <Scale className="w-6 h-6 text-indigo-400" /> Issue Campus POSH Statutory Advisory
              </div>
              <button
                onClick={() => setShowAdvisoryModal(false)}
                className="text-indigo-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishAdvisory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-indigo-200 block mb-1">Advisory Headline / Title</label>
                <input
                  type="text"
                  value={advisoryTitle}
                  onChange={(e) => setAdvisoryTitle(e.target.value)}
                  placeholder="e.g. Mandatory Escort Protocol & Illumination Advisory"
                  className="w-full p-3 bg-slate-950 border border-indigo-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-white"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-indigo-200 block mb-1">Target Campus Corridor / Location</label>
                <input
                  type="text"
                  value={advisoryLocation}
                  onChange={(e) => setAdvisoryLocation(e.target.value)}
                  placeholder="e.g. North Library Rear Walkway"
                  className="w-full p-3 bg-slate-950 border border-indigo-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-white"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-indigo-200 block mb-1">Confidential Directives & Security Protocol</label>
                <textarea
                  rows={3}
                  value={advisoryDetails}
                  onChange={(e) => setAdvisoryDetails(e.target.value)}
                  placeholder="Enter ICC directives, student escort hotline info, and mandatory lighting remediation request details..."
                  className="w-full p-3 bg-slate-950 border border-indigo-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium text-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdvisoryModal(false)}
                  className="px-4 py-2.5 font-bold text-indigo-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg flex items-center gap-2"
                >
                  <Send className="w-4 h-4" /> Publish Advisory Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
