import React, { useState } from 'react';
import { ShieldCheck, EyeOff, Lock, Download, Trash2, CheckCircle2, Sliders, Scale, FileText, Cpu, Database } from 'lucide-react';
import { UserRole } from './RoleSimulatorBar';

interface PrivacyProtectionCenterProps {
  role?: UserRole;
}

export const PrivacyProtectionCenter: React.FC<PrivacyProtectionCenterProps> = ({ role = 'student' }) => {
  const [locationPrivacy, setLocationPrivacy] = useState(true);
  const [telemetryPrivacy, setTelemetryPrivacy] = useState(true);
  const [anonymousDefault, setAnonymousDefault] = useState(true);
  const [piiPreviewMasked, setPiiPreviewMasked] = useState(true);
  const [exportReady, setExportReady] = useState(false);

  const handleExportData = () => {
    setExportReady(true);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      user: `Encrypted ${role.toUpperCase()} User ID #SURAKSHA-2026-9923`,
      complianceStandard: "DPDP Act 2023 & GDPR Compliant Zero-Knowledge Vault",
      reportsLogged: 2,
      privacySettings: { locationPrivacy, telemetryPrivacy, anonymousDefault }
    }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `suraksha_${role}_privacy_export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // --- POSH STATUTORY PRIVACY & REDACTION VAULT ---
  if (role === 'posh') {
    return (
      <div className="space-y-8 font-sans text-indigo-100">
        <div className="bg-indigo-950 p-6 sm:p-8 rounded-3xl border border-indigo-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-bold uppercase border border-indigo-500/40 mb-2">
              <Scale className="w-4 h-4 text-indigo-300" /> POSH Act 2013 Statutory Vault
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">Statutory Redaction & PII Shield Center</h2>
            <p className="text-xs text-indigo-200 mt-1 max-w-xl">
              Zero-knowledge encrypted legal redaction engine, complainant anonymity protection, and DPDP Act 2023 evidence vault.
            </p>
          </div>
          <div className="bg-indigo-900 p-4 rounded-2xl border border-indigo-800 text-xs font-bold text-emerald-400 flex items-center gap-2">
            <Lock className="w-4 h-4" /> AES-256 Statutory Vault Active
          </div>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl border border-indigo-900 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-indigo-400" /> POSH PII Auto-Redaction Studio
            </h3>
            <button onClick={() => setPiiPreviewMasked(!piiPreviewMasked)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold">
              Toggle Redaction: {piiPreviewMasked ? 'Masked' : 'Unmasked'}
            </button>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-indigo-950 font-mono text-xs text-indigo-200 space-y-2">
            <div><strong>Case #POSH-2026-0412 Legal Docket:</strong></div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
              {piiPreviewMasked ? (
                <>Complainant: <span className="bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded font-bold">[REDACTED UNDER POSH SEC 16]</span> reported incident at <span className="bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded font-bold">[GPS MASKED]</span>.</>
              ) : (
                <>Complainant: Student #SURAKSHA-8941 reported harassment incident at North Library Rear Walkway.</>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- ADMIN SYSTEM GOVERNANCE & AUDIT LOG MATRIX ---
  if (role === 'admin' || role === 'superadmin') {
    return (
      <div className="space-y-8 font-sans text-sand-100">
        <div className="bg-espresso-950 p-6 sm:p-8 rounded-3xl border border-espresso-800 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-bold uppercase border border-terracotta-500/40 mb-2">
              <Cpu className="w-4 h-4 text-terracotta-400" /> System Governance Engine
            </div>
            <h2 className="font-serif text-3xl font-bold text-white">System Governance & Audit Log Matrix</h2>
            <p className="text-xs text-sand-300 mt-1 max-w-xl">
              Audit log verification, system-wide DPDP Act compliance checks, and cryptographic data export capabilities.
            </p>
          </div>
          <button onClick={handleExportData} className="px-5 py-3.5 bg-terracotta-500 hover:bg-terracotta-600 text-white rounded-2xl font-bold text-xs shadow-lg flex items-center gap-2">
            <Download className="w-4 h-4" /> Export System Governance Audit
          </button>
        </div>

        <div className="bg-espresso-900 p-6 rounded-3xl border border-espresso-800 space-y-4">
          <h3 className="font-serif text-xl font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-terracotta-400" /> Live Audit Log Trail (Immutable Hash Ledger)
          </h3>
          <div className="space-y-2 font-mono text-xs">
            <div className="p-3 bg-espresso-950 rounded-xl border border-espresso-800 flex justify-between">
              <span>[LOG-9901] Officer Vikram S. (Security QRT) - SOS Signal Dispatched</span>
              <span className="text-emerald-400">HASH VERIFIED</span>
            </div>
            <div className="p-3 bg-espresso-950 rounded-xl border border-espresso-800 flex justify-between">
              <span>[LOG-9902] Dr. Sunita Deshmukh (ICC Chair) - Encrypted POSH Docket Signed</span>
              <span className="text-emerald-400">HASH VERIFIED</span>
            </div>
            <div className="p-3 bg-espresso-950 rounded-xl border border-espresso-800 flex justify-between">
              <span>[LOG-9903] System Engine - Automated Infrastructure Work Order #WO-8941</span>
              <span className="text-emerald-400">HASH VERIFIED</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT STUDENT VIEW
  return (
    <div className="space-y-8 font-sans">
      {/* Privacy Header */}
      <div className="bg-sand-200 p-6 md:p-8 rounded-3xl border border-sand-300 shadow-warm-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2 border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /> DPDP & GDPR Zero-Knowledge Standard
          </div>
          <h2 className="font-serif text-3xl font-bold text-espresso-900">Privacy & Data Protection Center</h2>
          <p className="text-xs md:text-sm text-espresso-700 mt-1 max-w-xl">
            Granular zero-knowledge privacy controls, real-time PII redaction preview mode, and statutory data export & erasure.
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-sand-300 text-xs font-bold text-emerald-800 flex items-center gap-2 shadow-warm-sm">
          <Lock className="w-4 h-4 text-emerald-600" /> Zero-Knowledge Encryption Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Zero Knowledge Privacy Toggles */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-6">
          <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-terracotta-500" /> Zero-Knowledge Privacy Toggles
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-4 bg-sand-50 rounded-2xl border border-sand-200">
              <div>
                <div className="font-bold text-espresso-900">Zero-Knowledge Location Masking</div>
                <div className="text-espresso-500">Only broadcast GPS coordinates when 1-Touch SOS is active.</div>
              </div>
              <input
                type="checkbox"
                checked={locationPrivacy}
                onChange={(e) => setLocationPrivacy(e.target.checked)}
                className="w-5 h-5 text-terracotta-500 rounded focus:ring-terracotta-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-sand-50 rounded-2xl border border-sand-200">
              <div>
                <div className="font-bold text-espresso-900">Telemetry & Usage Anonymization</div>
                <div className="text-espresso-500">Strip device identifiers from all automated analytics streams.</div>
              </div>
              <input
                type="checkbox"
                checked={telemetryPrivacy}
                onChange={(e) => setTelemetryPrivacy(e.target.checked)}
                className="w-5 h-5 text-terracotta-500 rounded focus:ring-terracotta-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-sand-50 rounded-2xl border border-sand-200">
              <div>
                <div className="font-bold text-espresso-900">Default to Confidential/Anonymous Reporting</div>
                <div className="text-espresso-500">Pre-select Tier 2 statutory confidential mode on all wizard flows.</div>
              </div>
              <input
                type="checkbox"
                checked={anonymousDefault}
                onChange={(e) => setAnonymousDefault(e.target.checked)}
                className="w-5 h-5 text-terracotta-500 rounded focus:ring-terracotta-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* PII Redaction Live Preview */}
        <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-espresso-900 flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-terracotta-500" /> PII Redaction Engine Preview
            </h3>
            <button
              onClick={() => setPiiPreviewMasked(!piiPreviewMasked)}
              className="px-3 py-1 rounded-lg bg-sand-200 text-espresso-800 text-xs font-bold"
            >
              Toggle: {piiPreviewMasked ? 'Masked' : 'Raw'}
            </button>
          </div>

          <div className="bg-sand-50 p-4 rounded-2xl border border-sand-200 font-mono text-xs text-espresso-800 space-y-2">
            <div>Sample Report #CW-202:</div>
            <div className="p-3 bg-white rounded-xl border border-sand-300">
              {piiPreviewMasked ? (
                <>Student <span className="bg-sand-200 px-2 py-0.5 rounded font-bold">[ANONYMOUS ID #8941]</span> reported safety concern at <span className="bg-sand-200 px-2 py-0.5 rounded font-bold">[13.1332° N, 77.5670° E]</span>.</>
              ) : (
                <>Student Aanya Sharma (BMS-2026-8941) reported safety concern at South Block Parking Gate 3.</>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleExportData}
              className="px-4 py-2.5 bg-espresso-900 hover:bg-espresso-800 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-warm-xs"
            >
              <Download className="w-4 h-4" /> Download Personal Privacy Data JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
