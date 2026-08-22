import React, { useState } from 'react';
import { ShieldCheck, EyeOff, Lock, Download, Trash2, CheckCircle2, Sliders } from 'lucide-react';

export const PrivacyProtectionCenter: React.FC = () => {
  const [locationPrivacy, setLocationPrivacy] = useState(true);
  const [telemetryPrivacy, setTelemetryPrivacy] = useState(true);
  const [anonymousDefault, setAnonymousDefault] = useState(true);
  const [piiPreviewMasked, setPiiPreviewMasked] = useState(true);
  const [exportReady, setExportReady] = useState(false);

  const handleExportData = () => {
    setExportReady(true);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      user: "Encrypted User ID #SRK-2026-9923",
      complianceStandard: "DPDP Act 2023 & GDPR Compliant",
      reportsLogged: 2,
      privacySettings: { locationPrivacy, telemetryPrivacy, anonymousDefault }
    }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "suraksha_user_privacy_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-8">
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
              className="text-xs font-bold text-terracotta-600 bg-terracotta-50 px-3 py-1 rounded-full border border-terracotta-100"
            >
              Toggle {piiPreviewMasked ? 'Unmask' : 'Mask PII'}
            </button>
          </div>

          <div className="bg-sand-100 p-5 rounded-2xl border border-sand-200 space-y-3 text-xs">
            <div className="flex justify-between border-b border-sand-200 pb-2">
              <span className="text-espresso-500">Complainant Name:</span>
              <span className="font-mono font-bold text-espresso-900">
                {piiPreviewMasked ? '████████████' : 'Aanya Sharma'}
              </span>
            </div>
            <div className="flex justify-between border-b border-sand-200 pb-2">
              <span className="text-espresso-500">Student Roll Number:</span>
              <span className="font-mono font-bold text-espresso-900">
                {piiPreviewMasked ? '████-██-████' : 'BMS-22-CS-084'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-500">Phone & IP Telemetry:</span>
              <span className="font-mono font-bold text-espresso-900">
                {piiPreviewMasked ? '+91 ████████88 (Redacted)' : '+91 9845098788'}
              </span>
            </div>
          </div>

          {/* Export & Deletion DPDP Buttons */}
          <div className="pt-4 border-t border-sand-200 space-y-3">
            <button
              onClick={handleExportData}
              className="w-full py-3 bg-espresso-900 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-sm flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Export Complete Personal Data Vault (JSON)
            </button>

            <button
              onClick={() => alert('DPDP Right-to-be-Forgotten request initiated. Verification OTP sent.')}
              className="w-full py-3 bg-sand-100 text-crimson-700 hover:bg-crimson-50 border border-sand-300 rounded-2xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" /> Request Right to be Forgotten (Account Wipe)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
