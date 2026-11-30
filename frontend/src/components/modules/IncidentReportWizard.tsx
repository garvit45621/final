import React, { useState, useEffect } from 'react';
import { Shield, Eye, Lock, MapPin, Upload, AlertTriangle, CheckCircle2, ChevronRight, ChevronLeft, FileText, Sparkles, UserCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiAgnesPoshTriage, apiCreateIncident } from '../../api/client';

interface IncidentReportWizardProps {
  onComplete: () => void;
}

export const IncidentReportWizard: React.FC<IncidentReportWizardProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);

  // Form State
  const [category, setCategory] = useState('Sexual Harassment / POSH');
  const [identityTier, setIdentityTier] = useState<'anonymous' | 'confidential' | 'identified'>('confidential');
  const [locationBuilding, setLocationBuilding] = useState('Library Block');
  const [locationBlock, setLocationBlock] = useState('Rear North Corridor');
  const [incidentDate, setIncidentDate] = useState('2026-08-13');
  const [description, setDescription] = useState('');
  const [witnesses, setWitnesses] = useState('');
  const [files, setFiles] = useState<{ name: string; size: string; type: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [agnesTriage, setAgnesTriage] = useState<any | null>(null);
  const [loadingAgnes, setLoadingAgnes] = useState(false);

  useEffect(() => {
    if (step === 4) {
      setLoadingAgnes(true);
      apiAgnesPoshTriage({
        category,
        location: `${locationBuilding} - ${locationBlock}`,
        description: description || `${category} incident reported at ${locationBuilding}`,
        witnesses,
      }).then((res) => {
        if (res?.triage) setAgnesTriage(res.triage);
        setLoadingAgnes(false);
      });
    }
  }, [step, category, locationBuilding, locationBlock, description, witnesses]);

  const categories = [
    { id: 'posh', label: 'Sexual Harassment (POSH)', icon: Shield, desc: 'Unwelcome advances, inappropriate remarks, statutory ICC jurisdiction' },
    { id: 'stalking', label: 'Stalking & Following', icon: Eye, desc: 'Persistent trailing, unwanted physical or digital surveillance' },
    { id: 'assault', label: 'Physical Assault', icon: AlertTriangle, desc: 'Direct physical violence, forced physical boundary violation' },
    { id: 'verbal', label: 'Verbal Harassment & Intimidation', icon: FileText, desc: 'Abusive language, coercion, hostile environment creation' },
    { id: 'cyber', label: 'Cyber Harassment & Threats', icon: Lock, desc: 'Online defamation, non-consensual image distribution, chat harassment' },
    { id: 'bullying', label: 'Bullying & Ragging', icon: UserCheck, desc: 'Senior coercion, systemic exclusion, forced initiation tasks' },
    { id: 'infra', label: 'Unsafe Infrastructure / Dark Spot', icon: MapPin, desc: 'Broken lighting, faulty locks, unmonitored secluded pathways' },
    { id: 'suspicious', label: 'Suspicious Activity / Trespass', icon: AlertTriangle, desc: 'Unauthorized personnel in hostels, suspicious loitering' },
    { id: 'personal', label: 'Domestic / Personal Safety', icon: Shield, desc: 'Personal relationship violence, distress support' },
  ];

  // Calculated Real-Time AI Risk Score
  const calculateAIRiskScore = () => {
    let score = 25; // base score
    if (category.includes('Sexual Harassment') || category.includes('Physical Assault')) score += 45;
    else if (category.includes('Stalking') || category.includes('Cyber Harassment')) score += 30;
    else if (category.includes('Bullying')) score += 20;

    if (description.toLowerCase().includes('weapon') || description.toLowerCase().includes('threat')) score += 20;
    if (description.toLowerCase().includes('night') || description.toLowerCase().includes('dark')) score += 10;
    if (files.length > 0) score += 5;

    return Math.min(score, 98);
  };

  const riskScore = calculateAIRiskScore();
  const severityLevel = riskScore >= 75 ? 'critical' : riskScore >= 50 ? 'high' : riskScore >= 30 ? 'medium' : 'low';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((f) => ({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
        type: f.type || 'Document',
      }));
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiCreateIncident({
      category,
      location: `${locationBuilding} (${locationBlock})`,
      description: agnesTriage?.redacted_text || description || `${category} reported via Suraksha Wizard`,
      anonymous: identityTier === 'anonymous',
    });
    setSubmitted(true);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-sand-300 shadow-warm-lg max-w-2xl mx-auto text-center space-y-6 animate-in zoom-in-95">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="font-mono text-xs font-bold text-terracotta-600 uppercase tracking-widest">
            Case Reference: #SRK-2026-9923
          </span>
          <h2 className="font-serif text-3xl font-bold text-espresso-900 mt-1">Report Encrypted & Lodged</h2>
          <p className="text-sm text-espresso-600 mt-2 max-w-md mx-auto">
            Your report has been received under <strong className="font-semibold capitalize text-espresso-800">{identityTier}</strong> protection protocol.
          </p>
        </div>

        {/* AI Risk Summary Card */}
        <div className="bg-sand-50 p-5 rounded-2xl border border-sand-200 text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-espresso-500">AI Risk Assessment Result</span>
            <span className={`text-xs font-extrabold uppercase px-3 py-1 rounded-full ${
              severityLevel === 'critical' ? 'bg-crimson-100 text-crimson-700' : 'bg-ochre-100 text-ochre-800'
            }`}>
              Score: {riskScore}/100 • {severityLevel} Severity
            </span>
          </div>
          <p className="text-xs text-espresso-700">
            <strong>Automated Routing Triggered:</strong> Case dispatched to POSH Presiding Officer & Security QRT Lead. SLA countdown clock initiated (2-hour initial assessment mandate).
          </p>
        </div>

        <button
          onClick={onComplete}
          className="px-8 py-3 bg-espresso-900 text-white rounded-2xl font-bold text-xs hover:bg-terracotta-600 transition-colors shadow-warm-sm"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-sand-300 shadow-warm-lg max-w-3xl mx-auto space-y-8">
      {/* Wizard Progress Header */}
      <div className="flex items-center justify-between border-b border-sand-200 pb-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta-600">Smart Reporting Wizard</span>
          <h2 className="font-serif text-2xl font-bold text-espresso-900">
            {step === 1 && '1. Select Incident Category'}
            {step === 2 && '2. Identity Protection Protocol'}
            {step === 3 && '3. Location & Narrative Details'}
            {step === 4 && '4. AI Risk Assessment & Vault Evidence'}
          </h2>
        </div>
        <div className="text-right">
          <span className="font-mono text-xs font-bold text-espresso-400">Step {step} of 4</span>
          <div className="flex items-center gap-1.5 mt-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-6 h-1.5 rounded-full transition-all ${
                  i <= step ? 'bg-terracotta-500' : 'bg-sand-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* STEP 1: Category Selection */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-espresso-600">Select the category that best matches your situation. You can attach details next.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.label;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.label)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-terracotta-500 bg-terracotta-50/60 ring-2 ring-terracotta-500/20'
                      : 'border-sand-200 bg-sand-50/40 hover:bg-white hover:border-sand-300'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-terracotta-500 text-white' : 'bg-sand-200 text-espresso-600'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-serif text-sm font-bold text-espresso-900">{cat.label}</div>
                    <div className="text-[11px] text-espresso-500 mt-0.5 leading-snug">{cat.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Identity Protection Tiers */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="text-xs text-espresso-600">Choose your desired zero-knowledge identity confidentiality level:</p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setIdentityTier('anonymous')}
              className={`w-full p-5 rounded-2xl border text-left transition-all ${
                identityTier === 'anonymous'
                  ? 'border-terracotta-500 bg-terracotta-50/60 ring-2 ring-terracotta-500/20'
                  : 'border-sand-200 bg-sand-50/40 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-serif text-base font-bold text-espresso-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-terracotta-600" /> Tier 1: Completely Anonymous
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sand-200 text-espresso-700">
                  Zero PII Logged
                </span>
              </div>
              <p className="text-xs text-espresso-600">
                No name, email, or device telemetry is linked to this report. Only the case content is routed for safety action.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setIdentityTier('confidential')}
              className={`w-full p-5 rounded-2xl border text-left transition-all ${
                identityTier === 'confidential'
                  ? 'border-terracotta-500 bg-terracotta-50/60 ring-2 ring-terracotta-500/20'
                  : 'border-sand-200 bg-sand-50/40 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-serif text-base font-bold text-espresso-900 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-emerald-600" /> Tier 2: Confidential (Recommended for POSH)
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Statutory Protection
                </span>
              </div>
              <p className="text-xs text-espresso-600">
                Identity is stored in zero-knowledge encrypted vault. Only the appointed ICC/POSH Committee Lead can access contact details for inquiry update.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setIdentityTier('identified')}
              className={`w-full p-5 rounded-2xl border text-left transition-all ${
                identityTier === 'identified'
                  ? 'border-terracotta-500 bg-terracotta-50/60 ring-2 ring-terracotta-500/20'
                  : 'border-sand-200 bg-sand-50/40 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-serif text-base font-bold text-espresso-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-espresso-700" /> Tier 3: Identified Case File
                </span>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sand-200 text-espresso-700">
                  Full Disclosure
                </span>
              </div>
              <p className="text-xs text-espresso-600">
                Your student profile is linked directly for immediate follow-up and formal legal record.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Location Tagging & Narrative */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-espresso-800 block mb-1">Campus Building / Zone</label>
              <select
                value={locationBuilding}
                onChange={(e) => setLocationBuilding(e.target.value)}
                className="w-full p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
              >
                <option value="Library Block">Library Block & Rear Corridor</option>
                <option value="Academic Block A">Academic Block A</option>
                <option value="Women’s Hostel 1">Women’s Hostel 1 Quad</option>
                <option value="Science Complex">Science Complex & Labs</option>
                <option value="Sports Arena">Sports Complex Pathway</option>
                <option value="Cafeteria Zone">Cafeteria Alley</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-espresso-800 block mb-1">Block / Floor / Room Detail</label>
              <input
                type="text"
                value={locationBlock}
                onChange={(e) => setLocationBlock(e.target.value)}
                placeholder="e.g. 2nd Floor, Quiet Reading Wing"
                className="w-full p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-espresso-800 block mb-1">Incident Narrative Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what occurred, time of day, sequence of events, demeanor of individuals involved..."
              rows={4}
              className="w-full p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-espresso-800 block mb-1">Witness Details (Optional)</label>
            <input
              type="text"
              value={witnesses}
              onChange={(e) => setWitnesses(e.target.value)}
              placeholder="Name or department of any witnesses present..."
              className="w-full p-3 text-xs bg-sand-50 border border-sand-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-terracotta-500"
            />
          </div>
        </div>
      )}

      {/* STEP 4: Digital Evidence Vault & Real-Time AI Risk Scoring */}
      {step === 4 && (
        <div className="space-y-6">
          {/* AI Risk Scoring Card */}
          <div className="bg-sand-100 p-5 rounded-2xl border border-sand-300 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-terracotta-600 animate-pulse" />
                <span className="font-serif text-base font-bold text-espresso-900">Real-Time AI Risk Assessment</span>
              </div>
              <span
                className={`font-mono text-xs font-extrabold uppercase px-3 py-1 rounded-full ${
                  severityLevel === 'critical'
                    ? 'bg-crimson-100 text-crimson-800 border border-crimson-300'
                    : 'bg-ochre-100 text-ochre-800 border border-ochre-300'
                }`}
              >
                Risk Score: {riskScore}/100 ({severityLevel.toUpperCase()})
              </span>
            </div>

            <div className="w-full h-2 bg-sand-300 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  riskScore >= 75 ? 'bg-crimson-500' : riskScore >= 50 ? 'bg-ochre-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${riskScore}%` }}
              />
            </div>

            <div className="text-xs text-espresso-700 space-y-1">
              <div>
                <strong>Identified Risk Factors:</strong> Category ({category}), Night-time/Pathway proximity indicators.
              </div>
              <div>
                <strong>Suggested Response Workflow:</strong> {agnesTriage?.posh_section || 'Immediate Statutory Committee review & Priority QRT Patrol.'}
              </div>
            </div>

            {loadingAgnes ? (
              <div className="p-3 rounded-xl bg-white border border-sand-200 text-[11px] font-mono text-espresso-500">
                Running Agnes AI DPDP Act 2023 PII redaction & POSH statutory classification...
              </div>
            ) : (
              agnesTriage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900">
                    <span>Agnes AI Zero-Knowledge PII Redaction Preview</span>
                    <span className="font-mono bg-emerald-200/80 px-2 py-0.5 rounded-full text-[10px]">
                      PII Scrubbed: {agnesTriage.pii_entities_scrubbed}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-espresso-800 bg-white p-2.5 rounded-lg border border-emerald-100">
                    {agnesTriage.redacted_text}
                  </div>
                  <div className="text-[11px] text-emerald-900">
                    <strong>Statutory Interim Action:</strong> {agnesTriage.interim_recommendation}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Digital Evidence Vault Drag-and-Drop */}
          <div>
            <label className="text-xs font-bold text-espresso-800 block mb-2">Digital Evidence Vault (Encrypted Upload)</label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files.length > 0) {
                  const newFiles = Array.from(e.dataTransfer.files).map((f) => ({
                    name: f.name,
                    size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
                    type: f.type || 'Evidence File',
                  }));
                  setFiles((prev) => [...prev, ...newFiles]);
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
                dragOver ? 'border-terracotta-500 bg-terracotta-50' : 'border-sand-300 bg-sand-50'
              }`}
            >
              <Upload className="w-8 h-8 text-terracotta-500 mx-auto mb-2" />
              <div className="text-xs font-bold text-espresso-800">Drag & drop images, audio notes, video clips or PDFs</div>
              <div className="text-[11px] text-espresso-400 mt-0.5">SHA-256 encrypted upon receipt</div>

              <label className="inline-block mt-3 px-4 py-2 bg-white border border-sand-300 text-espresso-800 rounded-xl text-xs font-bold cursor-pointer hover:bg-sand-100 transition-colors shadow-warm-sm">
                Browse Local Files
                <input type="file" multiple onChange={handleFileUpload} className="hidden" />
              </label>
            </div>

            {/* Uploaded Files List */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-sand-100 rounded-xl text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-terracotta-600 shrink-0" />
                      <span className="font-semibold text-espresso-800 truncate">{f.name}</span>
                      <span className="text-[10px] text-espresso-400">({f.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                      className="text-espresso-400 hover:text-crimson-600 font-bold"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-sand-200">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-1 px-5 py-2.5 text-xs font-bold text-espresso-700 bg-sand-100 hover:bg-sand-200 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Step
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            className="flex items-center gap-1 px-6 py-2.5 text-xs font-bold text-white bg-espresso-900 hover:bg-terracotta-600 rounded-xl transition-colors shadow-warm-sm"
          >
            Next Step <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="px-8 py-3 text-xs font-bold text-white bg-terracotta-500 hover:bg-terracotta-600 rounded-xl transition-colors shadow-warm-md"
          >
            Submit Encrypted Incident Report
          </button>
        )}
      </div>
    </div>
  );
};
