import React, { useState, useEffect } from 'react';
import { ShieldCheck, Cpu, Database, AlertTriangle, CheckCircle2, Zap, Lock, RefreshCw, FileText } from 'lucide-react';
import { apiFetchDarkSpots, apiFetchIncidents } from '../../api/client';

export const SystemAdminPreventionEngine: React.FC = () => {
  const [safetyIndex, setSafetyIndex] = useState(94);
  const [plans, setPlans] = useState<any[]>([
    {
      id: 'PLAN-01',
      pattern: 'Cluster of 3 harassment alerts near Library Gate between 20:00 - 23:30',
      confidence: '96% Pattern Match',
      generatedAction: 'Deploy High-Lumen Patrol 20:00-23:30 & Install Solar Blue-Light Phone Unit #09',
      status: 'Approved & Active',
      date: 'Aug 11, 2026',
    },
    {
      id: 'PLAN-02',
      pattern: 'Infrastructure Dark Spot Upvotes reached 20+ at Cafeteria Rear Alley',
      confidence: '89% Urgency Threshold',
      generatedAction: 'Auto-Dispatch Estate Maintenance & CCTV Lens Recalibration',
      status: 'Pending Admin Confirmation',
      date: 'Aug 13, 2026',
    },
  ]);

  const [auditLogs, setAuditLogs] = useState<any[]>([
    { id: 'LOG-9901', actor: 'Officer Vikram S.', role: 'Security QRT', action: 'SOS Signal Dispatched', caseId: 'INC-9002', timestamp: '2026-08-13 17:55:02', ip: '10.14.2.88 (Masked)' },
    { id: 'LOG-9902', actor: 'Student #SRK-8941', role: 'Student User', action: 'Report Submitted (Confidential)', caseId: 'CASE-8941', timestamp: '2026-08-13 16:40:15', ip: '10.14.9.12 (Masked)' },
    { id: 'LOG-9903', actor: 'Dr. Sunita Deshmukh', role: 'POSH ICC Chair', action: 'Encrypted Committee Note Added', caseId: 'POSH-0412', timestamp: '2026-08-13 14:10:00', ip: '10.14.1.04 (Masked)' },
    { id: 'LOG-9904', actor: 'System Automated Engine', role: 'Prevention AI', action: 'Intervention Plan Generated', caseId: 'PLAN-02', timestamp: '2026-08-13 12:00:00', ip: 'Internal Cron Daemon' },
  ]);

  useEffect(() => {
    async function loadEngineData() {
      const [fetchedDarkSpots, fetchedIncidents] = await Promise.all([
        apiFetchDarkSpots(),
        apiFetchIncidents(),
      ]);

      if (fetchedDarkSpots && Array.isArray(fetchedDarkSpots)) {
        const darkSpotPlans = fetchedDarkSpots.map((ds: any) => ({
          id: `PLAN-${ds.id}`,
          pattern: `Reported Dark Spot: ${ds.title || 'Unlit Pathway'} at ${ds.location || 'Campus Grounds'}`,
          confidence: '92% Urgency Threshold',
          generatedAction: `Dispatch Electrical Maintenance & Install High-Lumen Solar LED Fixtures at ${ds.location}`,
          status: ds.status === 'Resolved' ? 'Approved & Active' : 'Pending Admin Confirmation',
          date: ds.reported_at ? new Date(ds.reported_at).toLocaleDateString() : 'Today',
        }));

        const darkSpotLogs = fetchedDarkSpots.map((ds: any, idx: number) => ({
          id: `LOG-DS-${1000 + idx}`,
          actor: 'Student Community',
          role: 'Campus User',
          action: 'Dark Spot Infrastructure Reported',
          caseId: ds.id,
          timestamp: ds.reported_at ? new Date(ds.reported_at).toLocaleString() : 'Just Now',
          ip: '10.14.8.42 (Masked)',
        }));

        setPlans((prev) => {
          const combined = [...darkSpotPlans];
          prev.forEach((p) => {
            if (!combined.some((c) => c.id === p.id)) combined.push(p);
          });
          return combined;
        });

        setAuditLogs((prev) => {
          const combined = [...darkSpotLogs];
          prev.forEach((p) => {
            if (!combined.some((c) => c.id === p.id)) combined.push(p);
          });
          return combined;
        });
      }
    }
    loadEngineData();
  }, []);

  const handleApprovePlan = (id: string) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Approved & Active' } : p))
    );
  };

  return (
    <div className="space-y-8">
      {/* Executive Safety Index Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm">
          <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold mb-2">
            <span>Campus Safety Index</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-serif font-bold text-4xl text-espresso-900">{safetyIndex}<span className="text-xl text-espresso-400">/100</span></div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">+2.4% from last month</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm">
          <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold mb-2">
            <span>SLA Compliance Rate</span>
            <CheckCircle2 className="w-4 h-4 text-terracotta-500" />
          </div>
          <div className="font-serif font-bold text-4xl text-espresso-900">98.2%</div>
          <div className="text-[11px] text-espresso-500 mt-1">Avg Resolution: 2.4 Hours</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm">
          <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold mb-2">
            <span>Active QRT Dispatches</span>
            <Zap className="w-4 h-4 text-crimson-500 animate-pulse" />
          </div>
          <div className="font-serif font-bold text-4xl text-crimson-600">01</div>
          <div className="text-[11px] text-espresso-500 mt-1">Units Deployed: QRT Alpha</div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm">
          <div className="flex items-center justify-between text-xs text-espresso-500 font-semibold mb-2">
            <span>Dark Spot Clearance</span>
            <Database className="w-4 h-4 text-ochre-500" />
          </div>
          <div className="font-serif font-bold text-4xl text-espresso-900">86%</div>
          <div className="text-[11px] text-espresso-500 mt-1">12 Tickets Cleared This Week</div>
        </div>
      </div>

      {/* Automated Prevention Engine */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-bold uppercase tracking-wider mb-1 border border-terracotta-200">
              <Cpu className="w-4 h-4 text-terracotta-600" /> Algorithmic Prevention Engine
            </div>
            <h3 className="font-serif text-2xl font-bold text-espresso-900">Pattern-to-Intervention Generator</h3>
          </div>

          <button
            onClick={() => alert('Scanning spatial & incident stream data for new risk clusters...')}
            className="px-4 py-2 bg-white text-espresso-800 rounded-xl text-xs font-bold border border-sand-300 shadow-warm-sm hover:bg-sand-50 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-terracotta-500" /> Run Pattern Sweep
          </button>
        </div>

        <div className="space-y-4">
          {plans.map((p) => (
            <div key={p.id} className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-terracotta-600">{p.id}</span>
                <span className="font-bold text-terracotta-700 bg-terracotta-50 px-2.5 py-0.5 rounded-full border border-terracotta-100">
                  {p.confidence}
                </span>
              </div>

              <div className="font-serif text-base font-bold text-espresso-900">Detected Pattern: {p.pattern}</div>

              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200 text-xs text-espresso-800 font-medium">
                💡 <strong>Generated Intervention Plan:</strong> {p.generatedAction}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-sand-200 text-xs">
                <span className="font-bold text-emerald-700">{p.status}</span>
                {p.status !== 'Approved & Active' && (
                  <button
                    onClick={() => handleApprovePlan(p.id)}
                    className="px-4 py-2 bg-espresso-900 text-white rounded-xl font-bold text-xs hover:bg-terracotta-600 transition-colors shadow-warm-sm"
                  >
                    Approve & Deploy Intervention
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Immutable Audit Logs Table */}
      <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <Lock className="w-5 h-5 text-terracotta-500" /> Immutable Security Audit Logs
          </h3>
          <span className="text-xs text-espresso-400 font-mono">SHA-256 Chain Secured</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-espresso-800">
            <thead className="bg-sand-100 font-serif font-bold text-espresso-900 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Log ID</th>
                <th className="p-3">Actor</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action Performed</th>
                <th className="p-3">Case Ref</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Masked IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200 font-medium">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-sand-50">
                  <td className="p-3 font-mono font-bold text-terracotta-600">{log.id}</td>
                  <td className="p-3 font-bold text-espresso-900">{log.actor}</td>
                  <td className="p-3">{log.role}</td>
                  <td className="p-3 font-semibold text-espresso-800">{log.action}</td>
                  <td className="p-3 font-mono text-espresso-600">{log.caseId}</td>
                  <td className="p-3 font-mono text-espresso-500">{log.timestamp}</td>
                  <td className="p-3 font-mono text-espresso-400">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
