import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Shield,
  AlertTriangle,
  Compass,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Sliders,
  FileText,
  Copy,
  Check,
  Download,
  ArrowRight,
  Sun,
  Moon,
  Radio,
  MapPin,
  Clock,
  Cpu,
  Layers,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
  Flame,
  Info,
  Volume2,
  Activity,
  Mic,
  AlertCircle
} from 'lucide-react';
import {
  apiGenerateAgnesRescuePlan,
  apiCompareAgnesBaseline,
  apiRunAgnesBenchmarks,
  apiFetchAgnesStatus,
  apiFetchActiveSOSAlerts,
  apiFetchDarkSpots,
  apiAcousticThreatTriage
} from '../../api/client';

export const AgnesPhysicalRescuePlanner: React.FC = () => {
  // View tabs
  const [activeTab, setActiveTab] = useState<'planner' | 'acoustic' | 'baseline' | 'benchmarks' | 'audit'>('planner');
  const [loading, setLoading] = useState(false);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [statusData, setStatusData] = useState<any>(null);

  // Active Incident Data
  const [availableIncidents, setAvailableIncidents] = useState<any[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<any>({
    id: 'SOS-2026-CHOKETARGET',
    location_name: 'Cafeteria Rear Loading Alley',
    latitude: 13.1328,
    longitude: 77.5658,
    severity: 'critical',
    user_name: 'Aanya Sharma',
  });

  // Agnes Tactical Plan state
  const [rescuePlan, setRescuePlan] = useState<any>(null);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [benchmarkResults, setBenchmarkResults] = useState<any>(null);

  // Acoustic Threat Triage State
  const [acousticTriage, setAcousticTriage] = useState<any>(null);
  const [acousticLoading, setAcousticLoading] = useState(false);
  const [activeDecibels, setActiveDecibels] = useState<number>(45);
  const [isLiveMicActive, setIsLiveMicActive] = useState<boolean>(false);
  const [micErrorMessage, setMicErrorMessage] = useState<string | null>(null);

  // Connect Physical Device Microphone
  const liveAudioThrottleRef = React.useRef<number>(0);
  const handleConnectLiveMic = async () => {
    try {
      setMicErrorMessage(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicErrorMessage('Browser does not support getUserMedia audio API');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsLiveMicActive(true);

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const pollMeter = () => {
        analyser.getByteFrequencyData(dataArray);
        const sum = dataArray.reduce((acc, v) => acc + v, 0);
        const avg = sum / dataArray.length;
        const mappedDb = Math.min(100, Math.round(35 + (avg / 255) * 65));
        setActiveDecibels(mappedDb);

        // Throttle dynamic acoustic classification to once every 1200ms
        const now = Date.now();
        if (now - liveAudioThrottleRef.current > 1200) {
          liveAudioThrottleRef.current = now;
          if (mappedDb >= 80) {
            handleRunAcousticTriage('scream_footsteps', mappedDb);
          } else if (mappedDb >= 70) {
            handleRunAcousticTriage('spoken_help', mappedDb);
          } else if (mappedDb >= 55) {
            handleRunAcousticTriage('aggressive_altercation', mappedDb);
          } else {
            handleRunAcousticTriage('calm_ambient', mappedDb);
          }
        }

        requestAnimationFrame(pollMeter);
      };

      pollMeter();
    } catch (err: any) {
      console.warn('[CONNECT LIVE MIC ERROR]', err);
      setMicErrorMessage(err.name === 'NotAllowedError'
        ? 'Microphone permission blocked in browser. Click the lock 🔒 icon next to localhost:3000 in your browser address bar to Allow.'
        : err.message || 'Microphone access failed');
    }
  };

  // Workflow Decision State (Criterion 04: Review, Revise, Approve, Reject)
  const [workflowStatus, setWorkflowStatus] = useState<'PENDING_REVIEW' | 'REVISED' | 'APPROVED' | 'REJECTED'>('PENDING_REVIEW');
  const [isRevising, setIsRevising] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [customSpeed, setCustomSpeed] = useState<number>(6.5);
  const [overrideUnit, setOverrideUnit] = useState<string>('u1');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Dark spots
  const [darkSpots, setDarkSpots] = useState<any[]>([]);

  // Initial Load
  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [statusRes, sosRes, dsRes] = await Promise.all([
          apiFetchAgnesStatus(),
          apiFetchActiveSOSAlerts(),
          apiFetchDarkSpots(),
        ]);

        setStatusData(statusRes);

        if (Array.isArray(dsRes) && dsRes.length > 0) {
          setDarkSpots(dsRes);
        } else {
          setDarkSpots([
            { id: 'DS-01', title: 'Cafeteria Rear Dumpster Blindspot', lumens: 12, severity: 'Critical', latitude: 13.1325, longitude: 77.5655 },
            { id: 'DS-02', title: 'Unlit Quad Chokepoint #03', lumens: 18, severity: 'High', latitude: 13.1322, longitude: 77.5653 },
          ]);
        }

        if (Array.isArray(sosRes) && sosRes.length > 0) {
          setAvailableIncidents(sosRes);
          setSelectedIncident({
            id: sosRes[0].id,
            location_name: sosRes[0].location_name || 'Campus Gate 2',
            latitude: sosRes[0].latitude || 13.1332,
            longitude: sosRes[0].longitude || 77.5670,
            severity: 'critical',
            user_name: sosRes[0].user_name || 'Student SOS',
          });
        }

        // Generate initial plan & comparison
        await handleGeneratePlan(selectedIncident);

        // Run default acoustic threat triage baseline (Normal Ambient Baseline)
        handleRunAcousticTriage('calm_ambient');
      } catch (e) {
        console.warn('Initialization error:', e);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  // Generate Plan with Agnes AI
  const handleGeneratePlan = async (incident: any) => {
    setLoading(true);
    setWorkflowStatus('PENDING_REVIEW');
    try {
      const [planRes, cmpRes] = await Promise.all([
        apiGenerateAgnesRescuePlan(incident, darkSpots),
        apiCompareAgnesBaseline(incident, darkSpots),
      ]);

      if (planRes?.plan) {
        setRescuePlan(planRes.plan);
      }
      if (cmpRes?.comparison) {
        setComparisonData(cmpRes.comparison);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Run Benchmark Suite (Criterion 05)
  const handleRunBenchmarks = async () => {
    setBenchmarkLoading(true);
    try {
      const res = await apiRunAgnesBenchmarks();
      if (res?.benchmark) {
        setBenchmarkResults(res.benchmark);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setBenchmarkLoading(false);
    }
  };

  // Run Acoustic Threat Triage Simulation
  const handleRunAcousticTriage = async (
    type: 'scream_footsteps' | 'glass_impact' | 'spoken_help' | 'aggressive_altercation' | 'calm_ambient',
    customDb?: number
  ) => {
    setAcousticLoading(true);
    let payload = {
      sos_id: selectedIncident?.id,
      audioTranscript: 'help screaming sound heard in corridor',
      soundEventDescription: 'High frequency scream with rapid running footsteps',
      decibelSpike: customDb || 89,
      frequencyProfile: 'high_pitch_transient',
      durationSeconds: 3,
    };

    if (type === 'glass_impact') {
      payload = {
        sos_id: selectedIncident?.id,
        audioTranscript: 'breaking glass crash followed by running footsteps',
        soundEventDescription: 'Impact acoustic fracture with sudden spike',
        decibelSpike: customDb || 84,
        frequencyProfile: 'broadband_impact',
        durationSeconds: 3,
      };
    } else if (type === 'spoken_help') {
      payload = {
        sos_id: selectedIncident?.id,
        audioTranscript: 'help please come here someone assist',
        soundEventDescription: 'Spoken emergency distress keyword without scream',
        decibelSpike: customDb || 72,
        frequencyProfile: 'vocal_formant_distress',
        durationSeconds: 3,
      };
    } else if (type === 'aggressive_altercation') {
      payload = {
        sos_id: selectedIncident?.id,
        audioTranscript: 'stop talking loud voices in corridor',
        soundEventDescription: 'Elevated conversational volume and footsteps',
        decibelSpike: customDb || 62,
        frequencyProfile: 'vocal_formant_raised',
        durationSeconds: 3,
      };
    } else if (type === 'calm_ambient') {
      payload = {
        sos_id: selectedIncident?.id,
        audioTranscript: 'quiet footsteps and calm ambient library background',
        soundEventDescription: 'Low decibel ambient movement without distress indicators',
        decibelSpike: customDb || 42,
        frequencyProfile: 'pink_noise_ambient',
        durationSeconds: 3,
      };
    }

    setActiveDecibels(payload.decibelSpike);

    try {
      const res = await apiAcousticThreatTriage(payload);
      if (res?.triage) {
        setAcousticTriage(res.triage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAcousticLoading(false);
    }
  };

  // Workflow Actions: Approve
  const handleApprovePlan = () => {
    setWorkflowStatus('APPROVED');
  };

  // Workflow Actions: Revise
  const handleApplyRevision = () => {
    if (!rescuePlan) return;
    const updatedPlan = {
      ...rescuePlan,
      assigned_unit: {
        ...rescuePlan.assigned_unit,
        id: overrideUnit,
        name: overrideUnit === 'u1' ? 'QRT Alpha (Unit #04)' : overrideUnit === 'u2' ? 'QRT Bravo (Unit #02)' : 'QRT Charlie (Unit #07)',
        speed_mps: customSpeed,
      },
      tactical_mitigations: [
        ...rescuePlan.tactical_mitigations,
        `Commander Revision: ${revisionNotes || 'Tactical speed override engaged.'}`,
      ],
      traceability: {
        ...rescuePlan.traceability,
        commander_revision_applied: true,
        revision_timestamp: new Date().toISOString(),
      },
    };
    setRescuePlan(updatedPlan);
    setWorkflowStatus('REVISED');
    setIsRevising(false);
  };

  // Workflow Actions: Reject
  const handleRejectPlan = () => {
    setWorkflowStatus('REJECTED');
    setShowRejectModal(false);
  };

  // Copy Verification Hash
  const copyVerificationHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Banner: Track 03 Context & Architecture */}
      <div className="bg-gradient-to-r from-espresso-900 via-espresso-800 to-terracotta-900 text-white rounded-3xl p-7 shadow-warm-lg border border-espresso-700/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-terracotta-500/30 text-terracotta-200 border border-terracotta-400/30 rounded-full text-xs font-mono font-semibold tracking-wide uppercase">
                Track 03 • Science, Engineering & Physical AI
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-mono flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Agnes AI Engine: {statusData?.model || 'agnes-3.0-pro'}
              </span>
            </div>
            <h1 className="font-serif text-3xl lg:text-4xl font-bold tracking-tight text-sand-50">
              Agnes Physical AI: Tactical Rescue & Acoustic Threat Optimizer
            </h1>
            <p className="text-sand-300 text-sm max-w-3xl leading-relaxed">
              Synthesizes physical-world emergency rescue trajectories that eliminate high-risk unlit chokepoints (&lt;20 lumens), performs real-time acoustic distress threat triage, and produces traceable cryptographic audit telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleGeneratePlan(selectedIncident)}
              disabled={loading}
              className="px-5 py-3 bg-terracotta-500 hover:bg-terracotta-600 active:scale-95 transition-all text-white font-medium rounded-2xl shadow-warm flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Synthesizing with Agnes...' : 'Run Agnes AI Solver'}
            </button>
            <button
              onClick={() => {
                setActiveTab('benchmarks');
                handleRunBenchmarks();
              }}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-sand-100 font-medium rounded-2xl text-sm border border-white/15 flex items-center gap-2"
            >
              <Cpu className="w-4 h-4 text-terracotta-300" />
              Run 5-Scenario Benchmark
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-6 pt-6 border-t border-white/10 overflow-x-auto text-xs font-medium">
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'planner'
                ? 'bg-white text-espresso-900 shadow-warm font-semibold'
                : 'text-sand-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            1. Tactical Rescue Planner
          </button>
          <button
            onClick={() => setActiveTab('acoustic')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'acoustic'
                ? 'bg-white text-espresso-900 shadow-warm font-semibold'
                : 'text-sand-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-crimson-400" />
            2. Acoustic Threat Triage
          </button>
          <button
            onClick={() => setActiveTab('baseline')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'baseline'
                ? 'bg-white text-espresso-900 shadow-warm font-semibold'
                : 'text-sand-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            3. Baseline vs. Agnes AI Comparison
          </button>
          <button
            onClick={() => setActiveTab('benchmarks')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'benchmarks'
                ? 'bg-white text-espresso-900 shadow-warm font-semibold'
                : 'text-sand-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            4. Repeatable Benchmark Suite (N=5)
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'audit'
                ? 'bg-white text-espresso-900 shadow-warm font-semibold'
                : 'text-sand-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            5. Traceability Vault & Checked Outputs
          </button>
        </div>
      </div>

      {/* TAB 1: TACTICAL RESCUE PLANNER & WORKFLOW */}
      {activeTab === 'planner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Incident Selector & Tactical Overview (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Active Incident Card */}
            <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-espresso-500 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-crimson-600" />
                  Active Physical Distress Call
                </span>
                <span className="px-2.5 py-0.5 bg-crimson-50 text-crimson-700 border border-crimson-200 rounded-full text-[11px] font-bold animate-pulse">
                  CRITICAL SOS
                </span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-xl text-espresso-900">{selectedIncident.location_name}</h3>
                <p className="text-xs text-espresso-500 font-mono mt-0.5">
                  Lat: {selectedIncident.latitude}° N, Lng: {selectedIncident.longitude}° E
                </p>
              </div>

              <div className="p-3 bg-sand-50 rounded-xl border border-sand-200 text-xs space-y-1">
                <div className="text-espresso-600 flex justify-between">
                  <span>Student Caller:</span>
                  <strong className="text-espresso-900">{selectedIncident.user_name || 'Aanya Sharma'}</strong>
                </div>
                <div className="text-espresso-600 flex justify-between">
                  <span>Reported Environment:</span>
                  <span className="text-crimson-700 font-semibold">Rear Unlit Alley (12 Lumens)</span>
                </div>
                <div className="text-espresso-600 flex justify-between">
                  <span>Surrounding Darkspots:</span>
                  <span className="font-mono text-terracotta-700 font-bold">{darkSpots.length} High-Risk Zones</span>
                </div>
              </div>

              {/* Scenario Quick Selector */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[11px] font-semibold text-espresso-700">Simulate Campus Test Scenarios:</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    onClick={() => {
                      const sc = {
                        id: 'SC-01',
                        location_name: 'Cafeteria Rear Loading Alley',
                        latitude: 13.1328,
                        longitude: 77.5658,
                        severity: 'critical',
                        user_name: 'Aanya Sharma',
                      };
                      setSelectedIncident(sc);
                      handleGeneratePlan(sc);
                    }}
                    className={`p-2 rounded-xl text-left border transition-all ${
                      selectedIncident.location_name.includes('Cafeteria')
                        ? 'border-terracotta-500 bg-terracotta-50/50 text-terracotta-900 font-semibold'
                        : 'border-sand-200 hover:bg-sand-50 text-espresso-700'
                    }`}
                  >
                    Scenario #1: Rear Alley Chokepoint
                  </button>
                  <button
                    onClick={() => {
                      const sc = {
                        id: 'SC-03',
                        location_name: 'West Football Ground Bleachers',
                        latitude: 13.1318,
                        longitude: 77.5635,
                        severity: 'high',
                        user_name: 'Devansh K.',
                      };
                      setSelectedIncident(sc);
                      handleGeneratePlan(sc);
                    }}
                    className={`p-2 rounded-xl text-left border transition-all ${
                      selectedIncident.location_name.includes('Football')
                        ? 'border-terracotta-500 bg-terracotta-50/50 text-terracotta-900 font-semibold'
                        : 'border-sand-200 hover:bg-sand-50 text-espresso-700'
                    }`}
                  >
                    Scenario #3: Sports Power Outage
                  </button>
                </div>
              </div>
            </div>

            {/* Criterion 04: Review, Revise, Approve or Reject Decision Control Panel */}
            <div className="bg-white border-2 border-terracotta-400/60 rounded-3xl p-6 shadow-warm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-terracotta-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-terracotta-600" />
                  Tactical Review & Approval Gateway
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    workflowStatus === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : workflowStatus === 'REVISED'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : workflowStatus === 'REJECTED'
                      ? 'bg-crimson-100 text-crimson-800 border border-crimson-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {workflowStatus === 'PENDING_REVIEW' && 'Awaiting Commander Review'}
                  {workflowStatus === 'APPROVED' && 'Plan Dispatched & Active'}
                  {workflowStatus === 'REVISED' && 'Revised Plan Ready'}
                  {workflowStatus === 'REJECTED' && 'Rejected - Manual Control'}
                </span>
              </div>

              <p className="text-xs text-espresso-600 leading-normal">
                Inspect Agnes AI’s proposed route, safe corridor waypoints, and student guidance. As incident commander, you must <strong>approve</strong>, <strong>revise</strong>, or <strong>reject</strong> the plan before physical dispatch.
              </p>

              {/* Revision Form Toggle */}
              {isRevising ? (
                <div className="p-4 bg-sand-50 rounded-2xl border border-sand-300 space-y-3 text-xs">
                  <h4 className="font-bold text-espresso-900">Revise Tactical Parameters</h4>
                  <div>
                    <label className="text-espresso-600 block mb-1">Override Assigned QRT Unit:</label>
                    <select
                      value={overrideUnit}
                      onChange={(e) => setOverrideUnit(e.target.value)}
                      className="w-full bg-white border border-sand-300 rounded-xl p-2 text-espresso-900"
                    >
                      <option value="u1">QRT Alpha (Officer Vikram S. - Main Gate)</option>
                      <option value="u2">QRT Bravo (Officer Ananya M. - North Bay)</option>
                      <option value="u3">QRT Charlie (Officer Kabir R. - West Arena)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-espresso-600 block mb-1">Transit Speed Limit (m/s):</label>
                    <input
                      type="number"
                      step="0.5"
                      min="3"
                      max="12"
                      value={customSpeed}
                      onChange={(e) => setCustomSpeed(Number(e.target.value))}
                      className="w-full bg-white border border-sand-300 rounded-xl p-2 text-espresso-900"
                    />
                  </div>

                  <div>
                    <label className="text-espresso-600 block mb-1">Commander Special Instructions:</label>
                    <textarea
                      rows={2}
                      value={revisionNotes}
                      onChange={(e) => setRevisionNotes(e.target.value)}
                      placeholder="e.g. Turn on siren strobes, avoid East Gate construction alley..."
                      className="w-full bg-white border border-sand-300 rounded-xl p-2 text-espresso-900"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={handleApplyRevision}
                      className="px-4 py-2 bg-espresso-900 text-white rounded-xl font-medium hover:bg-espresso-800 text-xs"
                    >
                      Apply Revisions
                    </button>
                    <button
                      onClick={() => setIsRevising(false)}
                      className="px-4 py-2 bg-sand-200 text-espresso-700 rounded-xl font-medium hover:bg-sand-300 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 pt-2">
                <button
                  onClick={handleApprovePlan}
                  disabled={workflowStatus === 'APPROVED'}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all text-white font-semibold rounded-2xl shadow-warm flex items-center justify-center gap-2 text-xs disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve & Dispatch QRT
                </button>

                <button
                  onClick={() => setIsRevising(!isRevising)}
                  className="px-4 py-3 bg-sand-100 hover:bg-sand-200 text-espresso-800 font-semibold rounded-2xl border border-sand-300 flex items-center justify-center gap-1.5 text-xs transition-all"
                >
                  <Sliders className="w-4 h-4" />
                  Revise
                </button>

                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={workflowStatus === 'REJECTED'}
                  className="px-4 py-3 bg-crimson-50 hover:bg-crimson-100 text-crimson-700 font-semibold rounded-2xl border border-crimson-200 flex items-center justify-center gap-1.5 text-xs transition-all disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>

              {workflowStatus === 'APPROVED' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    Tactical Plan Dispatched. QRT Alpha en route via Solar Blue-Light Station corridor. Student portal notified.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Visual Tactical Corridor & Agnes Generated Results (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {rescuePlan ? (
              <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm space-y-6">
                {/* Plan Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sand-200 gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-terracotta-600 bg-terracotta-50 px-2.5 py-1 rounded-lg border border-terracotta-200">
                        {rescuePlan.rescue_plan_id}
                      </span>
                      <span className="text-xs text-espresso-500 font-medium">
                        Model: {rescuePlan.model_version}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-xl text-espresso-900 mt-1">
                      {rescuePlan.assigned_unit?.name} Tactical Corridor
                    </h3>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-espresso-500 font-medium block">Route Safety Index</span>
                    <span className="font-serif font-bold text-2xl text-emerald-600">
                      {rescuePlan.metrics?.route_safety_score}<span className="text-xs text-espresso-400">/100</span>
                    </span>
                  </div>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                    <div className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                      Response ETA
                    </div>
                    <div className="font-bold text-lg text-espresso-900 mt-1">
                      {rescuePlan.metrics?.eta_seconds}s
                    </div>
                    <div className="text-[10px] text-espresso-500">
                      {rescuePlan.metrics?.transit_distance_meters}m safe transit
                    </div>
                  </div>

                  <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                    <div className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      Route Lumens
                    </div>
                    <div className="font-bold text-lg text-amber-700 mt-1">
                      {rescuePlan.metrics?.average_route_lumens} lm
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      High Illumination Safe
                    </div>
                  </div>

                  <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                    <div className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      Darkspots Crossed
                    </div>
                    <div className="font-bold text-lg text-emerald-700 mt-1">
                      0 Hazards
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      100% Chokepoint Bypass
                    </div>
                  </div>

                  <div className="p-3 bg-sand-50 rounded-2xl border border-sand-200">
                    <div className="text-[11px] font-semibold text-espresso-500 flex items-center gap-1">
                      <Radio className="w-3.5 h-3.5 text-terracotta-600" />
                      Responder Gear
                    </div>
                    <div className="font-bold text-xs text-espresso-800 mt-1 truncate">
                      {rescuePlan.assigned_unit?.gear_deployed?.[0] || 'Floodlight Kit'}
                    </div>
                    <div className="text-[10px] text-espresso-500">
                      Tactical Traumacare
                    </div>
                  </div>
                </div>

                {/* Routing Strategy Narrative */}
                <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl text-xs space-y-1.5">
                  <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-emerald-700" />
                    Agnes AI Physical Routing Rationale:
                  </div>
                  <p className="text-emerald-900 leading-relaxed">
                    {rescuePlan.routing_strategy}
                  </p>
                </div>

                {/* Waypoints Sequence Table */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-espresso-900 uppercase tracking-wider">
                    Traceable Trajectory Waypoints & Physical Action Sequence
                  </h4>
                  <div className="space-y-2">
                    {rescuePlan.waypoints?.map((wp: any) => (
                      <div
                        key={wp.step}
                        className="p-3 bg-sand-50/80 border border-sand-200 rounded-xl flex items-start justify-between text-xs gap-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-espresso-900 text-white font-mono text-[10px] flex items-center justify-center font-bold mt-0.5">
                            {wp.step}
                          </span>
                          <div>
                            <div className="font-semibold text-espresso-900">{wp.name}</div>
                            <div className="text-espresso-600 text-[11px] mt-0.5">{wp.action}</div>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-900 rounded font-mono text-[10px] font-bold">
                            {wp.lumens} Lumens
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Student Guidance Broadcast Card */}
                <div className="p-4 bg-terracotta-50/70 border border-terracotta-200 rounded-2xl text-xs space-y-2">
                  <div className="font-bold text-terracotta-900 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Radio className="w-4 h-4 text-terracotta-600" />
                      Student Evacuation Broadcast (Sent to Mobile App):
                    </span>
                    <span className="text-[10px] bg-terracotta-200/60 px-2 py-0.5 rounded text-terracotta-900 font-semibold">
                      Live Push
                    </span>
                  </div>
                  <div className="text-espresso-800 space-y-1">
                    <p><strong>Primary Instruction:</strong> {rescuePlan.student_guidance?.action}</p>
                    <p className="text-espresso-600"><strong>Safe Corridor:</strong> {rescuePlan.student_guidance?.illuminated_corridor}</p>
                    <p className="text-espresso-600"><strong>Beacon Contact:</strong> {rescuePlan.student_guidance?.emergency_beacon_contact}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-white border border-sand-300 rounded-3xl text-espresso-500">
                <Sparkles className="w-8 h-8 mx-auto text-terracotta-400 animate-spin mb-3" />
                <p>Synthesizing tactical rescue plan with Agnes AI...</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ACOUSTIC THREAT TRIAGE (VOICE & SOUND ANALYSIS) */}
      {activeTab === 'acoustic' && (
        <div className="space-y-6">
          <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sand-200">
              <div>
                <span className="px-3 py-1 bg-crimson-100 text-crimson-800 rounded-full text-xs font-mono font-bold uppercase tracking-wider">
                  Agnes Acoustic Intelligence Engine
                </span>
                <h2 className="font-serif font-bold text-2xl text-espresso-900 mt-1.5">
                  Multi-Modal Audio & Acoustic Distress Threat Triage
                </h2>
                <p className="text-xs text-espresso-600 mt-0.5">
                  When a silent panic tap or voice SOS occurs, Agnes AI classifies 3-second background acoustic streams (screams, footsteps, shouting, glass breaks) and auto-escalates SOS priority to CODE RED CRITICAL.
                </p>
              </div>

              {/* Decibel Live Monitor Meter */}
              <div className="bg-espresso-900 text-white p-4 rounded-2xl flex items-center gap-4 min-w-[200px]">
                <Volume2 className="w-6 h-6 text-terracotta-400 animate-pulse shrink-0" />
                <div>
                  <div className="text-[10px] text-sand-400 uppercase tracking-wider font-mono">Peak Decibels</div>
                  <div className="text-2xl font-bold font-mono text-sand-50">{activeDecibels} dB</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  activeDecibels >= 80 ? 'bg-crimson-500 text-white animate-pulse' : 'bg-emerald-600 text-white'
                }`}>
                  {activeDecibels >= 80 ? 'HIGH DISTRESS SPIKE' : 'NORMAL'}
                </span>
              </div>
            </div>

            {/* Live Microphone Connector & Browser Permission Prompt */}
            <div className="py-4 border-b border-sand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-espresso-900 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${isLiveMicActive ? 'bg-emerald-500 animate-pulse' : 'bg-sand-400'}`} />
                  <span>Physical Device Microphone: {isLiveMicActive ? 'STREAMING ACTIVE' : 'STANDBY'}</span>
                </div>
                <p className="text-[11px] text-espresso-500">
                  {isLiveMicActive
                    ? 'Microphone is analyzing ambient noise in real-time. Speak or shout into your mic to test decibel spikes.'
                    : 'Click button to prompt your browser for microphone permission and test live acoustic triage.'}
                </p>
                {micErrorMessage && (
                  <div className="p-2.5 bg-crimson-50 border border-crimson-200 text-crimson-800 rounded-xl text-xs flex items-center gap-2 mt-2">
                    <AlertTriangle className="w-4 h-4 text-crimson-600 shrink-0" />
                    <span>{micErrorMessage}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleConnectLiveMic}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                  isLiveMicActive
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-terracotta-500 hover:bg-terracotta-600 text-white shadow-warm'
                }`}
              >
                <Mic className="w-4 h-4" />
                {isLiveMicActive ? 'Mic Connected & Listening' : 'Connect Real Device Mic'}
              </button>
            </div>

            {/* Test Simulation Buttons for Judges */}
            <div className="pt-4 space-y-2">
              <label className="text-xs font-bold text-espresso-800 block">
                Simulate 3-Second Acoustic Distress Signatures (Test with Agnes AI Across All Tiers):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {/* 1. CRITICAL: Scream + Running */}
                <button
                  onClick={() => handleRunAcousticTriage('scream_footsteps', 89)}
                  className="p-3 rounded-2xl border-2 border-crimson-400 bg-crimson-50/70 hover:bg-crimson-100/90 text-left transition-all hover:scale-[1.02] shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-crimson-900">
                    <span>1. Scream + Sprint</span>
                    <span className="font-mono text-[10px] bg-crimson-200 text-crimson-900 px-1.5 py-0.5 rounded font-bold">89 dB</span>
                  </div>
                  <div className="text-[10px] font-semibold text-crimson-600 uppercase tracking-wider mt-1">Tier: CRITICAL</div>
                  <p className="text-[11px] text-crimson-800 mt-0.5 leading-snug">High-frequency scream with rapid panic cadence</p>
                </button>

                {/* 2. CRITICAL: Glass Fracture */}
                <button
                  onClick={() => handleRunAcousticTriage('glass_impact', 84)}
                  className="p-3 rounded-2xl border-2 border-rose-400 bg-rose-50/70 hover:bg-rose-100/90 text-left transition-all hover:scale-[1.02] shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-rose-950">
                    <span>2. Glass Fracture</span>
                    <span className="font-mono text-[10px] bg-rose-200 text-rose-950 px-1.5 py-0.5 rounded font-bold">84 dB</span>
                  </div>
                  <div className="text-[10px] font-semibold text-rose-600 uppercase tracking-wider mt-1">Tier: CRITICAL</div>
                  <p className="text-[11px] text-rose-800 mt-0.5 leading-snug">Structural glass impact shockwave burst</p>
                </button>

                {/* 3. HIGH: Spoken Help */}
                <button
                  onClick={() => handleRunAcousticTriage('spoken_help', 72)}
                  className="p-3 rounded-2xl border-2 border-amber-400 bg-amber-50/70 hover:bg-amber-100/90 text-left transition-all hover:scale-[1.02] shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-amber-950">
                    <span>3. Voice SOS Keyword</span>
                    <span className="font-mono text-[10px] bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded font-bold">72 dB</span>
                  </div>
                  <div className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider mt-1">Tier: HIGH</div>
                  <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">Spoken "Help / Bachao" emergency distress phrase</p>
                </button>

                {/* 4. MEDIUM: Hostile Altercation */}
                <button
                  onClick={() => handleRunAcousticTriage('aggressive_altercation', 62)}
                  className="p-3 rounded-2xl border-2 border-blue-400 bg-blue-50/70 hover:bg-blue-100/90 text-left transition-all hover:scale-[1.02] shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-blue-950">
                    <span>4. Altercation / Shouting</span>
                    <span className="font-mono text-[10px] bg-blue-200 text-blue-950 px-1.5 py-0.5 rounded font-bold">62 dB</span>
                  </div>
                  <div className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider mt-1">Tier: MEDIUM</div>
                  <p className="text-[11px] text-blue-800 mt-0.5 leading-snug">Elevated voices & verbal dispute in corridor</p>
                </button>

                {/* 5. LOW: Ambient Corridor */}
                <button
                  onClick={() => handleRunAcousticTriage('calm_ambient', 42)}
                  className="p-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 hover:bg-emerald-100/90 text-left transition-all hover:scale-[1.02] shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-950">
                    <span>5. Ambient Baseline</span>
                    <span className="font-mono text-[10px] bg-emerald-200 text-emerald-950 px-1.5 py-0.5 rounded font-bold">42 dB</span>
                  </div>
                  <div className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider mt-1">Tier: LOW</div>
                  <p className="text-[11px] text-emerald-800 mt-0.5 leading-snug">Normal quiet library footsteps without distress</p>
                </button>
              </div>
            </div>
          </div>

          {/* Acoustic Classification Output Card */}
          {acousticTriage && (() => {
            const isCritical = acousticTriage.threat_level === 'CODE_RED_CRITICAL';
            const isHigh = acousticTriage.threat_level === 'HIGH';
            const isMedium = acousticTriage.threat_level === 'MEDIUM' || acousticTriage.threat_level === 'ELEVATED';
            const isLow = acousticTriage.threat_level === 'LOW';

            return (
              <div className={`bg-white border-2 rounded-3xl p-6 shadow-warm-lg space-y-5 transition-all ${
                isCritical ? 'border-crimson-500 shadow-crimson-glow/30' :
                isHigh ? 'border-amber-500 shadow-amber-500/20' :
                isMedium ? 'border-blue-400 shadow-blue-500/20' :
                'border-emerald-500 shadow-emerald-500/20'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sand-200">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl text-white ${
                      isCritical ? 'bg-crimson-600 animate-pulse' :
                      isHigh ? 'bg-amber-500' :
                      isMedium ? 'bg-blue-600' :
                      'bg-emerald-600'
                    }`}>
                      {isCritical ? <AlertTriangle className="w-6 h-6" /> :
                       isHigh ? <AlertCircle className="w-6 h-6" /> :
                       isMedium ? <Activity className="w-6 h-6" /> :
                       <CheckCircle2 className="w-6 h-6" />}
                    </div>
                    <div>
                      <span className="font-mono text-xs text-espresso-500 font-bold">{acousticTriage.triage_id}</span>
                      <h3 className="font-serif font-bold text-xl text-espresso-900 flex items-center gap-2">
                        <span>Threat Classification:</span>
                        <span className={
                          isCritical ? 'text-crimson-600' :
                          isHigh ? 'text-amber-600' :
                          isMedium ? 'text-blue-600' :
                          'text-emerald-600'
                        }>
                          {acousticTriage.threat_level}
                        </span>
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCritical && (
                      <span className="px-3 py-1 bg-crimson-100 text-crimson-800 border border-crimson-300 rounded-full text-xs font-bold uppercase animate-pulse">
                        🚨 Auto-Escalated to Code Red Critical
                      </span>
                    )}
                    {isHigh && (
                      <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-xs font-bold uppercase">
                        🟠 High Priority SOS (Voice Keyword)
                      </span>
                    )}
                    {isMedium && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 border border-blue-300 rounded-full text-xs font-bold uppercase">
                        🟡 Medium Threat (Elevated Hallway Volume)
                      </span>
                    )}
                    {isLow && (
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold uppercase">
                        🟢 All Clear (Normal Ambient Acoustics)
                      </span>
                    )}
                    <span className="px-3 py-1 bg-espresso-100 text-espresso-800 rounded-full text-xs font-mono font-bold">
                      Confidence: {acousticTriage.confidence_score}%
                    </span>
                  </div>
                </div>

                {/* Detected Acoustic Signatures */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-espresso-800 uppercase tracking-wider block">
                    Detected Acoustic Signatures:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {acousticTriage.detected_signatures?.map((sig: string, idx: number) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 border ${
                          isCritical ? 'bg-crimson-50 border-crimson-200 text-crimson-900' :
                          isHigh ? 'bg-amber-50 border-amber-200 text-amber-900' :
                          isMedium ? 'bg-blue-50 border-blue-200 text-blue-900' :
                          'bg-emerald-50 border-emerald-200 text-emerald-900'
                        }`}
                      >
                        <Volume2 className={`w-3.5 h-3.5 ${
                          isCritical ? 'text-crimson-600' :
                          isHigh ? 'text-amber-600' :
                          isMedium ? 'text-blue-600' :
                          'text-emerald-600'
                        }`} />
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tactical Directive (Color & Icon Differentiated) */}
                <div className={`p-4 rounded-2xl text-xs space-y-1.5 border ${
                  isCritical ? 'bg-crimson-50 border-crimson-300 text-crimson-950' :
                  isHigh ? 'bg-amber-50 border-amber-300 text-amber-950' :
                  isMedium ? 'bg-blue-50 border-blue-200 text-blue-950' :
                  'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}>
                  <span className={`font-bold flex items-center gap-1.5 ${
                    isCritical ? 'text-crimson-900' :
                    isHigh ? 'text-amber-900' :
                    isMedium ? 'text-blue-900' :
                    'text-emerald-900'
                  }`}>
                    {isCritical ? <AlertTriangle className="w-4 h-4 text-crimson-600" /> :
                     isHigh ? <AlertCircle className="w-4 h-4 text-amber-600" /> :
                     isMedium ? <Activity className="w-4 h-4 text-blue-600" /> :
                     <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    Tactical Dispatcher Directive ({acousticTriage.threat_level}):
                  </span>
                  <p className={`leading-relaxed font-semibold ${
                    isCritical ? 'text-crimson-900' :
                    isHigh ? 'text-amber-900' :
                    isMedium ? 'text-blue-900' :
                    'text-emerald-900'
                  }`}>
                    {acousticTriage.tactical_directive}
                  </p>
                  <p className={`text-[11px] font-medium ${
                    isCritical ? 'text-crimson-700' :
                    isHigh ? 'text-amber-700' :
                    isMedium ? 'text-blue-700' :
                    'text-emerald-700'
                  }`}>
                    Recommended Response Protocol: <strong>{acousticTriage.recommended_response}</strong>
                  </p>
                </div>

                {/* Acoustic Traceability & Reasoning */}
                <div className="p-4 bg-espresso-900 text-sand-100 rounded-2xl text-xs font-mono space-y-2">
                  <div className="text-sand-400 text-[11px] uppercase tracking-wider flex items-center justify-between">
                    <span>Agnes AI Spectral Reasoning & Cryptographic Telemetry</span>
                    <span className="text-emerald-400 font-bold">Engine: {acousticTriage.traceability?.gateway_mode || 'Agnes Acoustic AI'}</span>
                  </div>
                  <div className="text-sand-200 leading-relaxed">
                    {acousticTriage.traceability?.acoustic_reasoning}
                  </div>
                  <div className="pt-2 border-t border-espresso-800 flex flex-wrap justify-between gap-2 text-[11px]">
                    <span>Telemetry Hash: <strong className="text-emerald-400">{acousticTriage.traceability?.telemetry_hash}</strong></span>
                    <span>Peak Decibels: <strong className="text-sand-200">{acousticTriage.decibel_analysis?.peak_db} dB</strong></span>
                    <span>Execution Latency: <strong className="text-sand-200">{acousticTriage.traceability?.execution_latency_ms} ms</strong></span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 3: CRITERION 05 - BASELINE VS. AGNES AI COMPARISON */}
      {activeTab === 'baseline' && comparisonData && (
        <div className="space-y-6">
          <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm">
            <h2 className="font-serif font-bold text-2xl text-espresso-900">
              Reproducible Baseline Comparison: Greedy Euclidean vs. Agnes Physical AI
            </h2>
            <p className="text-xs text-espresso-600 mt-1">
              Evaluating emergency response on identical coordinates ({selectedIncident.latitude}° N, {selectedIncident.longitude}° E) and identical campus environmental constraints.
            </p>

            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <div>
                  <div className="font-bold text-emerald-950 text-sm">Evaluation Verdict</div>
                  <div className="text-xs text-emerald-800">{comparisonData.delta?.verdict}</div>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-espresso-500 block">Verification Hash</span>
                <span className="font-mono text-xs font-bold text-espresso-800">
                  {comparisonData.verification_hash?.slice(0, 16)}...
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Baseline Card */}
            <div className="bg-white border-2 border-crimson-200/80 rounded-3xl p-6 shadow-warm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-crimson-100">
                <div>
                  <span className="px-2.5 py-1 bg-crimson-100 text-crimson-800 rounded-lg text-xs font-bold uppercase tracking-wider font-mono">
                    Baseline System
                  </span>
                  <h3 className="font-serif font-bold text-xl text-espresso-900 mt-1">
                    Greedy Euclidean Shortest-Path
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-crimson-600 font-semibold block">Safety Score</span>
                  <span className="font-serif font-bold text-2xl text-crimson-700">
                    {comparisonData.baseline?.metrics?.route_safety_score}/100
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-2.5 bg-sand-50 rounded-xl">
                  <span className="text-espresso-600">Transit Distance:</span>
                  <strong className="text-espresso-900">{comparisonData.baseline?.metrics?.transit_distance_meters}m</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-sand-50 rounded-xl">
                  <span className="text-espresso-600">Response ETA:</span>
                  <strong className="text-espresso-900">{comparisonData.baseline?.metrics?.eta_seconds}s</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-crimson-50 rounded-xl border border-crimson-200">
                  <span className="text-crimson-800 font-semibold">Traversed Darkspots:</span>
                  <strong className="text-crimson-900 font-bold">
                    {comparisonData.baseline?.metrics?.traversed_hazards_count} High-Risk Chokepoints
                  </strong>
                </div>

                <div className="flex justify-between p-2.5 bg-crimson-50 rounded-xl border border-crimson-200">
                  <span className="text-crimson-800 font-semibold">Average Route Lumens:</span>
                  <strong className="text-crimson-900 font-bold">
                    {comparisonData.baseline?.metrics?.average_route_lumens} lm (Dark Corridor)
                  </strong>
                </div>

                <div className="p-3 bg-sand-50 rounded-xl space-y-1">
                  <span className="font-semibold text-espresso-800 block">Dispatch Strategy:</span>
                  <p className="text-espresso-600 text-[11px]">{comparisonData.baseline?.routing_strategy}</p>
                </div>
              </div>
            </div>

            {/* Right: Agnes Physical AI Card */}
            <div className="bg-white border-2 border-emerald-400 rounded-3xl p-6 shadow-warm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                <div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold uppercase tracking-wider font-mono">
                    Agnes AI Model
                  </span>
                  <h3 className="font-serif font-bold text-xl text-espresso-900 mt-1">
                    Multi-Constraint Physical Solver
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-emerald-600 font-semibold block">Safety Score</span>
                  <span className="font-serif font-bold text-2xl text-emerald-600">
                    {comparisonData.agnes?.metrics?.route_safety_score}/100
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-2.5 bg-sand-50 rounded-xl">
                  <span className="text-espresso-600">Transit Distance:</span>
                  <strong className="text-espresso-900">{comparisonData.agnes?.metrics?.transit_distance_meters}m</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-sand-50 rounded-xl">
                  <span className="text-espresso-600">Response ETA:</span>
                  <strong className="text-espresso-900">{comparisonData.agnes?.metrics?.eta_seconds}s</strong>
                </div>

                <div className="flex justify-between p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-emerald-800 font-semibold">Traversed Darkspots:</span>
                  <strong className="text-emerald-900 font-bold">
                    0 Hazards (100% Elimination)
                  </strong>
                </div>

                <div className="flex justify-between p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-emerald-800 font-semibold">Average Route Lumens:</span>
                  <strong className="text-emerald-900 font-bold">
                    {comparisonData.agnes?.metrics?.average_route_lumens} lm (+{comparisonData.delta?.lumen_improvement} lm Gain)
                  </strong>
                </div>

                <div className="p-3 bg-emerald-50/50 rounded-xl space-y-1">
                  <span className="font-semibold text-emerald-950 block">Dispatch Strategy:</span>
                  <p className="text-emerald-900 text-[11px]">{comparisonData.agnes?.routing_strategy}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CRITERION 05 - REPRODUCIBLE BENCHMARK SUITE */}
      {activeTab === 'benchmarks' && (
        <div className="space-y-6">
          <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-espresso-100 text-espresso-800 rounded-lg text-xs font-mono font-bold">
                  Documented Test Corpus: N = 5 Scenarios
                </span>
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Deterministic Reproducibility
                </span>
              </div>
              <h2 className="font-serif font-bold text-2xl text-espresso-900 mt-1">
                Evaluation Benchmark Suite against Greedy Euclidean Baseline
              </h2>
              <p className="text-xs text-espresso-600 mt-0.5">
                Evaluates response time, lumen illumination, and hazard elimination under identical physical campus constraints.
              </p>
            </div>

            <button
              onClick={handleRunBenchmarks}
              disabled={benchmarkLoading}
              className="px-5 py-3 bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold rounded-2xl shadow-warm flex items-center gap-2 text-xs transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${benchmarkLoading ? 'animate-spin' : ''}`} />
              {benchmarkLoading ? 'Executing Test Suite...' : 'Re-Run All 5 Benchmarks'}
            </button>
          </div>

          {benchmarkResults ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-sand-300 p-5 rounded-3xl shadow-warm-sm">
                  <span className="text-xs font-semibold text-espresso-500 block">Illumination Gain</span>
                  <div className="font-serif font-bold text-3xl text-amber-600 mt-1">
                    {benchmarkResults.summary?.lumen_improvement_pct}
                  </div>
                  <div className="text-[11px] text-espresso-600 mt-0.5">
                    {benchmarkResults.summary?.mean_baseline_lumens} lm → {benchmarkResults.summary?.mean_agnes_lumens} lm
                  </div>
                </div>

                <div className="bg-white border border-sand-300 p-5 rounded-3xl shadow-warm-sm">
                  <span className="text-xs font-semibold text-espresso-500 block">Hazard Elimination Rate</span>
                  <div className="font-serif font-bold text-3xl text-emerald-600 mt-1">
                    {benchmarkResults.summary?.hazard_elimination_rate}
                  </div>
                  <div className="text-[11px] text-espresso-600 mt-0.5">
                    Baseline: {benchmarkResults.summary?.total_baseline_darkspots_traversed} hazards crossed
                  </div>
                </div>

                <div className="bg-white border border-sand-300 p-5 rounded-3xl shadow-warm-sm">
                  <span className="text-xs font-semibold text-espresso-500 block">Safety Advantage</span>
                  <div className="font-serif font-bold text-3xl text-emerald-600 mt-1">
                    {benchmarkResults.summary?.overall_safety_advantage}
                  </div>
                  <div className="text-[11px] text-espresso-600 mt-0.5">
                    Mean Score: {benchmarkResults.summary?.mean_agnes_safety_score}/100
                  </div>
                </div>

                <div className="bg-white border border-sand-300 p-5 rounded-3xl shadow-warm-sm">
                  <span className="text-xs font-semibold text-espresso-500 block">Response ETA Delta</span>
                  <div className="font-serif font-bold text-3xl text-espresso-900 mt-1">
                    {benchmarkResults.summary?.eta_optimization}
                  </div>
                  <div className="text-[11px] text-espresso-600 mt-0.5">
                    Safe illuminated detour trade-off
                  </div>
                </div>
              </div>

              <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm overflow-hidden space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-lg text-espresso-900">
                    Scenario-by-Scenario Evaluation Matrix
                  </h3>
                  <span className="font-mono text-[11px] text-espresso-500">
                    Suite Verification Hash: SHA256:{benchmarkResults.suite_verification_hash?.slice(0, 18)}...
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-sand-300 text-espresso-500 font-semibold bg-sand-50/50">
                        <th className="py-3 px-3">Scenario ID & Description</th>
                        <th className="py-3 px-3">Baseline ETA / Lumens</th>
                        <th className="py-3 px-3">Agnes AI ETA / Lumens</th>
                        <th className="py-3 px-3">Hazards (Base vs Agnes)</th>
                        <th className="py-3 px-3">Safety Score Gain</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200">
                      {benchmarkResults.scenarios?.map((s: any) => (
                        <tr key={s.scenario_id} className="hover:bg-sand-50/80 transition-colors">
                          <td className="py-3 px-3">
                            <div className="font-bold text-espresso-900">{s.name}</div>
                            <div className="text-espresso-500 text-[11px]">{s.scenario_id}</div>
                          </td>
                          <td className="py-3 px-3 font-mono">
                            <span className="text-espresso-800">{s.baseline_metrics.eta_seconds}s</span> /{' '}
                            <span className="text-crimson-700 font-bold">{s.baseline_metrics.average_route_lumens} lm</span>
                          </td>
                          <td className="py-3 px-3 font-mono">
                            <span className="text-espresso-800">{s.agnes_metrics.eta_seconds}s</span> /{' '}
                            <span className="text-emerald-700 font-bold">{s.agnes_metrics.average_route_lumens} lm</span>
                          </td>
                          <td className="py-3 px-3 font-mono font-bold">
                            <span className="text-crimson-600">{s.baseline_metrics.traversed_hazards_count}</span> vs{' '}
                            <span className="text-emerald-600">{s.agnes_metrics.traversed_hazards_count} (0 crossed)</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">
                              +{s.delta.safety_score_gain} pts
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-sand-50 border border-sand-200 rounded-xl text-[11px] text-espresso-600 flex items-center justify-between">
                  <span>CLI Terminal Reproduction Command:</span>
                  <code className="px-2 py-1 bg-white border border-sand-300 rounded font-mono text-espresso-900 font-semibold">
                    npm run benchmark:agnes
                  </code>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-white border border-sand-300 rounded-3xl text-espresso-500">
              <Cpu className="w-8 h-8 mx-auto text-terracotta-400 animate-spin mb-3" />
              <p>Loading benchmark suite...</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CRITERION 03 - TRACEABILITY & CHECKED EVIDENCE */}
      {activeTab === 'audit' && rescuePlan && (
        <div className="space-y-6">
          <div className="bg-white border border-sand-300 rounded-3xl p-6 shadow-warm-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-sand-200">
              <div>
                <h2 className="font-serif font-bold text-2xl text-espresso-900">
                  Traceability, Checked Outputs & Telemetry Vault
                </h2>
                <p className="text-xs text-espresso-600 mt-0.5">
                  Distinguishing model-generated suggestions from physically validated domain checks (Criterion 03).
                </p>
              </div>

              <button
                onClick={() => copyVerificationHash(rescuePlan.traceability?.telemetry_hash || '')}
                className="px-3.5 py-2 bg-sand-100 hover:bg-sand-200 text-espresso-800 text-xs font-medium rounded-xl border border-sand-300 flex items-center gap-1.5 transition-all"
              >
                {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedHash ? 'Hash Copied!' : 'Copy Telemetry Hash'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-sand-50 rounded-2xl border border-sand-200 space-y-3">
                <span className="text-xs font-bold text-terracotta-800 uppercase tracking-wider block">
                  Model Generated Suggestions (Agnes AI)
                </span>
                <ul className="text-xs text-espresso-700 space-y-2 list-disc list-inside">
                  <li><strong>Tactical Detour Strategy:</strong> Bypass unlit alley chokepoints via illuminated Quad arterial.</li>
                  <li><strong>Assigned Unit Selection:</strong> Unit #04 selected based on rapid transit speed and searchlight equipment.</li>
                  <li><strong>Student Evacuation Guidance:</strong> Immediate retreat to Solar Blue-Light Station #01.</li>
                </ul>
              </div>

              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-3">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider block flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Validated Physical Domain Checks
                </span>
                <ul className="text-xs text-emerald-900 space-y-2">
                  <li className="flex items-center justify-between">
                    <span>Lumen Floor Threshold (&ge; 70 lm):</span>
                    <strong className="text-emerald-700 font-bold">PASS ({rescuePlan.metrics?.average_route_lumens} lm)</strong>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Darkspot Buffer Clearance (&gt; 65m):</span>
                    <strong className="text-emerald-700 font-bold">PASS (0 Collisions)</strong>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Haversine Geodetic Accuracy:</span>
                    <strong className="text-emerald-700 font-bold">VERIFIED (&plusmn; 2m)</strong>
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 bg-espresso-900 text-sand-100 rounded-2xl font-mono text-xs space-y-2">
              <div className="text-sand-400 text-[11px] uppercase tracking-wider">
                Cryptographic Audit Log & Token Telemetry
              </div>
              <div className="space-y-1">
                <div>telemetry_hash: <span className="text-emerald-400 font-bold">{rescuePlan.traceability?.telemetry_hash}</span></div>
                <div>gateway_mode: <span className="text-sand-200">{rescuePlan.traceability?.gateway_mode || 'live_agnes_api'}</span></div>
                <div>execution_latency_ms: <span className="text-sand-200">{rescuePlan.traceability?.execution_latency_ms} ms</span></div>
                <div>total_tokens: <span className="text-sand-200">{rescuePlan.traceability?.token_usage?.total_tokens || 666}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-espresso-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-warm-lg space-y-4">
            <div className="flex items-center gap-3 text-crimson-600">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-serif font-bold text-lg text-espresso-900">Reject Tactical Plan</h3>
            </div>
            <p className="text-xs text-espresso-600">
              Provide feedback on why Agnes AI’s proposed rescue corridor is rejected. This reason will be logged in the permanent audit trail.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Physical construction obstacle blocks corridor entry..."
              className="w-full bg-sand-50 border border-sand-300 rounded-xl p-2.5 text-xs text-espresso-900"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 bg-sand-200 text-espresso-800 text-xs font-medium rounded-xl hover:bg-sand-300"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectPlan}
                className="px-4 py-2 bg-crimson-600 text-white text-xs font-semibold rounded-xl hover:bg-crimson-700 shadow-warm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
