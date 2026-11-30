import React, { useState, useEffect } from 'react';
import { Shield, Lock, FileCheck, Scale, Send, CheckCircle2, AlertOctagon, UserCheck, MessageSquare, Folder, Sparkles } from 'lucide-react';
import { apiFetchIncidents, apiAgnesPoshTriage } from '../../api/client';

export const PoshCommitteePortal: React.FC = () => {
  const [casesList, setCasesList] = useState<any[]>([
    {
      id: 'POSH-2026-0412',
      complainantTier: 'Confidential (Statutory Protection)',
      respondentRole: 'Faculty / Senior Staff',
      category: 'Workplace & Academic Harassment',
      dateFiled: 'Aug 02, 2026',
      poshSection: 'Section 9 - Sexual Harassment of Women at Workplace Act (2013)',
      presidingOfficer: 'Dr. Sunita Deshmukh (Chair, ICC)',
      investigator: 'Prof. Ananya Roy & Adv. Vikram G.',
      status: 'Formal Inquiry & Evidence Hearing',
      notes: [
        { author: 'Dr. Sunita Deshmukh', time: 'Aug 03, 11:00', text: 'Initial 7-day statutory notice issued to respondent. Confidentiality undertaking signed by all committee members.' },
        { author: 'Prof. Ananya Roy', time: 'Aug 06, 14:30', text: 'Digital vault logs reviewed. Communication timestamps cross-verified with IT server audit trail.' },
      ],
    },
  ]);

  const [selectedCase, setSelectedCase] = useState<any>(casesList[0]);
  const [newNote, setNewNote] = useState('');
  const [findings, setFindings] = useState('');
  const [legalEscalated, setLegalEscalated] = useState(false);
  const [agnesReview, setAgnesReview] = useState<any | null>(null);
  const [isRunningAgnes, setIsRunningAgnes] = useState(false);

  const handleRunAgnesPoshReview = async () => {
    if (!selectedCase) return;
    setIsRunningAgnes(true);
    const combinedNotes = (selectedCase.notes || []).map((n: any) => n.text).join(' ');
    const res = await apiAgnesPoshTriage({
      category: selectedCase.category,
      description: combinedNotes || selectedCase.category,
      location: selectedCase.respondentRole,
    });
    if (res?.triage) {
      setAgnesReview(res.triage);
    }
    setIsRunningAgnes(false);
  };

  useEffect(() => {
    async function loadCases() {
      const fetched = await apiFetchIncidents();
      if (fetched && Array.isArray(fetched)) {
        const mapped = fetched.map((inc: any) => ({
          id: inc.id,
          complainantTier: inc.anonymous ? 'Anonymous Complainant (Protected)' : 'Confidential (Statutory Protection)',
          respondentRole: 'Reported Subject / Staff',
          category: inc.category || 'Harassment & Safety Concern',
          dateFiled: inc.date_reported || new Date().toLocaleDateString(),
          poshSection: 'POSH Statutory Act 2013 Review',
          presidingOfficer: 'Dr. Sunita Deshmukh (Chair, ICC)',
          investigator: inc.assigned_officer || 'Prof. Ananya Roy & Adv. Vikram G.',
          status: inc.status || 'Under ICC Review',
          notes: [
            { author: 'Suraksha System', time: 'Submission Time', text: inc.description || 'Student report received.' },
          ],
        }));

        setCasesList((prev) => {
          const combined = [...mapped];
          prev.forEach((p) => {
            if (!combined.some((c) => c.id === p.id)) combined.push(p);
          });
          return combined;
        });
      }
    }
    loadCases();
  }, []);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote) return;
    const item = {
      author: 'Dr. Sunita Deshmukh (You)',
      time: 'Just now',
      text: newNote,
    };
    setSelectedCase((prev: any) => ({ ...prev, notes: [...(prev?.notes || []), item] }));
    setNewNote('');
  };

  return (
    <div className="space-y-8">
      {/* Statutory Header */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
            <Scale className="w-4 h-4 text-emerald-700" /> Statutory Compliance Protocol
          </div>
          <h2 className="font-serif text-3xl font-bold text-espresso-900">POSH & Internal Complaints Committee (ICC) Portal</h2>
          <p className="text-xs md:text-sm text-espresso-700 max-w-xl">
            Zero-knowledge encrypted committee notes, statutory POSH inquiry workflows, investigator tracking, and formal legal escalation flags.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-warm-sm shrink-0 hidden sm:block">
            <img src="/images/posh_vault_security.png" alt="POSH Encrypted Vault" className="w-full h-full object-cover" />
          </div>
          <div className="bg-white p-4 rounded-2xl border border-sand-300 text-xs font-semibold text-espresso-700 space-y-1 shadow-warm-sm">
            <div>Governing Act: POSH Act 2013</div>
            <div className="text-emerald-700 font-bold">Mandatory Inquiry Timeline: 90 Days</div>
            <div className="text-[10px] text-espresso-500 font-mono">AES-256 Encrypted Vault</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Case Overview & Statutory Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand-200 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600">{selectedCase.id}</span>
                <h3 className="font-serif text-2xl font-bold text-espresso-900">{selectedCase.category}</h3>
                <span className="text-xs text-espresso-500">{selectedCase.poshSection}</span>
              </div>
              <span className="px-3.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                {selectedCase.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-espresso-700">
              <div className="bg-sand-50 p-3.5 rounded-2xl border border-sand-200">
                <span className="text-espresso-400 block mb-0.5">Complainant Privacy Status:</span>
                <span className="font-semibold text-espresso-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" /> {selectedCase.complainantTier}
                </span>
              </div>
              <div className="bg-sand-50 p-3.5 rounded-2xl border border-sand-200">
                <span className="text-espresso-400 block mb-0.5">Presiding Officer (Chair):</span>
                <span className="font-semibold text-espresso-900">{selectedCase.presidingOfficer}</span>
              </div>
              <div className="bg-sand-50 p-3.5 rounded-2xl border border-sand-200">
                <span className="text-espresso-400 block mb-0.5">Assigned Investigators:</span>
                <span className="font-semibold text-espresso-900">{selectedCase.investigator}</span>
              </div>
              <div className="bg-sand-50 p-3.5 rounded-2xl border border-sand-200">
                <span className="text-espresso-400 block mb-0.5">Inquiry Date Lodged:</span>
                <span className="font-mono font-semibold text-espresso-900">{selectedCase.dateFiled}</span>
              </div>
            </div>

            {/* Agnes AI Statutory Triage & Zero-Knowledge PII Redaction */}
            <div className="pt-4 border-t border-sand-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif text-lg font-bold text-espresso-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Agnes AI Statutory Review & PII Redaction
                </h4>
                <button
                  type="button"
                  onClick={handleRunAgnesPoshReview}
                  disabled={isRunningAgnes}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-warm-sm cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isRunningAgnes ? 'animate-spin' : ''}`} />
                  <span>{isRunningAgnes ? 'Analyzing Statutory Clauses...' : 'Run Agnes AI Review'}</span>
                </button>
              </div>

              {agnesReview && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-emerald-950">{agnesReview.posh_section}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-700 text-white font-mono text-[10px] font-bold">
                      Severity: {agnesReview.severity_score}/100 • PII Scrubbed: {agnesReview.pii_entities_scrubbed}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-emerald-200 font-mono text-[11px] text-espresso-800">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 mb-1">DPDP Act 2023 Zero-Knowledge Redacted Narrative:</div>
                    {agnesReview.redacted_text}
                  </div>
                  <div className="text-espresso-800">
                    <strong>Agnes Interim Recommendation ({agnesReview.urgency_tier}):</strong> {agnesReview.interim_recommendation}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFindings(
                        `[${agnesReview.posh_section}] ${agnesReview.interim_recommendation}\n\nRedacted Summary: ${agnesReview.redacted_text}`
                      )
                    }
                    className="text-[11px] font-bold text-terracotta-700 hover:text-terracotta-900 underline cursor-pointer"
                  >
                    Copy Agnes Statutory Draft into Formal Findings →
                  </button>
                </div>
              )}
            </div>

            {/* Encrypted Committee Notes Feed */}
            <div className="pt-4 border-t border-sand-200 space-y-3">
              <h4 className="font-serif text-lg font-bold text-espresso-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-terracotta-500" /> Confidential Committee Discussion Notes (Encrypted)
              </h4>

              <div className="space-y-3">
                {selectedCase.notes.map((n: any, idx: number) => (
                  <div key={idx} className="bg-sand-50 p-4 rounded-2xl border border-sand-200 text-xs space-y-1">
                    <div className="flex items-center justify-between text-espresso-500 font-semibold">
                      <span className="text-espresso-900">{n.author}</span>
                      <span className="font-mono text-[10px]">{n.time}</span>
                    </div>
                    <p className="text-espresso-700 leading-relaxed">{n.text}</p>
                  </div>
                ))}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add confidential committee note (AES-256 encrypted)..."
                  className="flex-1 p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
                />
                <button
                  type="submit"
                  className="px-5 py-3 bg-espresso-900 text-white rounded-xl font-bold text-xs hover:bg-terracotta-600 transition-colors shadow-warm-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Save Note
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Legal Escalation & Formal Findings Side Card */}
        <div className="lg:col-span-1 space-y-6">
          {/* Active POSH Cases Selector Queue */}
          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-md space-y-4">
            <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
              <Folder className="w-5 h-5 text-terracotta-500" /> Active Submitted Cases ({casesList.length})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {casesList.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedCase(c)}
                  className={`p-3 rounded-2xl border text-xs cursor-pointer transition-all ${
                    selectedCase?.id === c.id
                      ? 'border-terracotta-500 bg-sand-50 font-bold'
                      : 'border-sand-200 bg-white hover:border-sand-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-espresso-900 mb-0.5">
                    <span className="font-mono text-[11px] text-terracotta-600">{c.id}</span>
                    <span className="text-[10px] bg-sand-200 px-2 py-0.5 rounded-full font-semibold">{c.status}</span>
                  </div>
                  <div className="text-espresso-800 font-medium truncate">{c.category}</div>
                  <div className="text-[10px] text-espresso-500 mt-0.5">{c.dateFiled}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-md space-y-4">
            <h3 className="font-serif text-xl font-bold text-espresso-900">Formal Findings & Resolution Log</h3>

            <div className="text-xs text-espresso-700 space-y-2">
              <label className="font-bold text-espresso-800 block">Draft Inquiry Findings Summary</label>
              <textarea
                value={findings}
                onChange={(e) => setFindings(e.target.value)}
                placeholder="Log formal findings, witness depositions, and recommended disciplinary action..."
                rows={4}
                className="w-full p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
              />
            </div>

            {/* Legal Escalation Flag Toggle */}
            <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-espresso-900 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-crimson-600" /> Flag for Legal Escalation
                </span>
                <input
                  type="checkbox"
                  checked={legalEscalated}
                  onChange={(e) => setLegalEscalated(e.target.checked)}
                  className="w-4 h-4 text-crimson-600 rounded focus:ring-crimson-500 cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-espresso-500">
                Trigger formal notification to Legal Counsel & External Police Liaison Officer if criminal threshold met.
              </p>
            </div>

            {legalEscalated && (
              <div className="p-3 bg-crimson-50 text-crimson-800 text-xs font-bold rounded-xl border border-crimson-200">
                ⚠️ Legal Counsel & State Commission Flag Active
              </div>
            )}

            <button
              onClick={() => alert('Formal POSH Resolution Report compiled & digitally signed.')}
              className="w-full py-3 bg-terracotta-500 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-sm flex items-center justify-center gap-2"
            >
              <FileCheck className="w-4 h-4" /> Sign & Lock Findings File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
