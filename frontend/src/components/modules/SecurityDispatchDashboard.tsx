import React, { useState } from 'react';
import { Shield, AlertTriangle, Clock, MapPin, CheckCircle2, ChevronRight, UserPlus, Phone, Radio, Filter, ArrowUpRight } from 'lucide-react';

export const SecurityDispatchDashboard: React.FC = () => {
  const [selectedIncident, setSelectedIncident] = useState<any | null>(null);
  const [assignModal, setAssignModal] = useState(false);
  const [assignedUnit, setAssignedUnit] = useState('QRT Alpha (Unit #04)');

  const [incidents, setIncidents] = useState([
    {
      id: 'INC-9002',
      title: 'South Engineering Gate SOS Signal',
      category: 'SOS Distress Signal',
      severity: 'critical',
      location: 'South Engineering Gate (13.0827° N, 80.2707° E)',
      time: '2 mins ago',
      slaCountdown: '00:45',
      slaBreached: false,
      lifecycle: 'Assigned',
      assignedOfficer: 'Officer Vikram S. (QRT Alpha)',
      caller: 'Anonymous Telemetry (Tier 1)',
      aiScore: 98,
      notes: 'Active panic button broadcast from mobile app.',
    },
    {
      id: 'INC-8941',
      title: 'North Library Pathway Stalking Incident',
      category: 'Stalking & Following',
      severity: 'high',
      location: 'North Library Rear Corridor',
      time: '14 mins ago',
      slaCountdown: '04:15',
      slaBreached: false,
      lifecycle: 'Under Review',
      assignedOfficer: 'Unassigned',
      caller: 'Confidential Case File #8941',
      aiScore: 78,
      notes: 'Student reported persistent trailing by non-university individual.',
    },
    {
      id: 'INC-8810',
      title: 'Cyber Harassment Account Threat',
      category: 'Cyber Harassment',
      severity: 'medium',
      location: 'Digital Student Portal',
      time: '1 hour ago',
      slaCountdown: '18:30',
      slaBreached: false,
      lifecycle: 'Response Initiated',
      assignedOfficer: 'Priya Verma (Cyber Safety Unit)',
      caller: 'Identified (R. Sharma, CS-22)',
      aiScore: 45,
      notes: 'Screenshot evidence logged in vault.',
    },
  ]);

  const qrtUnits = [
    { id: 'u1', name: 'QRT Alpha (Unit #04)', status: 'Available', eta: '90s', officer: 'Officer Vikram S.' },
    { id: 'u2', name: 'QRT Bravo (Unit #02)', status: 'Patrol North', eta: '3 mins', officer: 'Officer Ananya M.' },
    { id: 'u3', name: 'QRT Charlie (Unit #07)', status: 'Available', eta: '2 mins', officer: 'Officer Kabir R.' },
  ];

  const updateLifecycle = (id: string, newStage: string) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === id ? { ...inc, lifecycle: newStage } : inc))
    );
    if (selectedIncident && selectedIncident.id === id) {
      setSelectedIncident((prev: any) => ({ ...prev, lifecycle: newStage }));
    }
  };

  const handleDispatch = () => {
    if (!selectedIncident) return;
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === selectedIncident.id
          ? { ...inc, assignedOfficer: assignedUnit, lifecycle: 'Assigned' }
          : inc
      )
    );
    setAssignModal(false);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-espresso-900 text-white p-6 md:p-8 rounded-3xl shadow-warm-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-crimson-500/20 text-crimson-300 text-xs font-bold uppercase tracking-wider mb-2 border border-crimson-500/30">
            <Radio className="w-4 h-4 animate-pulse text-crimson-400" /> Security Tactical Command Ops
          </div>
          <h2 className="font-serif text-3xl font-bold text-sand-100">Tactical QRT & Incident Dispatch</h2>
          <p className="text-xs md:text-sm text-sand-300 mt-1 max-w-xl">
            Real-time SLA breach countdowns, priority sorting, quick responder assignment, and immutable dispatch logs.
          </p>
        </div>

        {/* Tactical Metrics Badges & Radar Graphic */}
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-crimson-500/40 shadow-warm-sm shrink-0 hidden sm:block">
            <img src="/images/tactical_qrt_radar.png" alt="Tactical QRT Radar" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-espresso-800 p-4 rounded-2xl border border-espresso-700 text-center">
              <div className="font-mono font-bold text-2xl text-crimson-400">01</div>
              <div className="text-[10px] text-sand-400 uppercase tracking-wider">Active SOS</div>
            </div>
            <div className="bg-espresso-800 p-4 rounded-2xl border border-espresso-700 text-center">
              <div className="font-mono font-bold text-2xl text-emerald-400">90s</div>
              <div className="text-[10px] text-sand-400 uppercase tracking-wider">Avg QRT ETA</div>
            </div>
          </div>
        </div>
      </div>

      {/* Incident Feed & Detail Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Incident Stream Feed */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-espresso-900">Live Incident & QRT Stream</h3>
            <div className="flex items-center gap-2 text-xs font-semibold text-espresso-600">
              <Filter className="w-4 h-4 text-terracotta-500" /> Sorted by Severity & SLA Urgency
            </div>
          </div>

          <div className="space-y-4">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                onClick={() => setSelectedIncident(inc)}
                className={`p-6 rounded-3xl border transition-all cursor-pointer ${
                  selectedIncident?.id === inc.id
                    ? 'border-terracotta-500 bg-white ring-2 ring-terracotta-500/20 shadow-warm-md'
                    : 'border-sand-300 bg-white hover:border-sand-400 shadow-warm-sm'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-terracotta-600">{inc.id}</span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          inc.severity === 'critical'
                            ? 'bg-crimson-100 text-crimson-800 border border-crimson-200'
                            : inc.severity === 'high'
                            ? 'bg-ochre-100 text-ochre-800 border border-ochre-200'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {inc.severity} priority • AI Score {inc.aiScore}
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-espresso-900">{inc.title}</h4>
                  </div>

                  {/* SLA Countdown Timer */}
                  <div className="text-right">
                    <div className="flex items-center gap-1 font-mono text-xs font-bold text-crimson-600 bg-crimson-50 px-2.5 py-1 rounded-lg border border-crimson-100">
                      <Clock className="w-3.5 h-3.5" /> SLA: {inc.slaCountdown}
                    </div>
                    <span className="text-[10px] text-espresso-400">{inc.time}</span>
                  </div>
                </div>

                <div className="text-xs text-espresso-700 flex items-center gap-1.5 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0" /> {inc.location}
                </div>

                {/* Lifecycle Pipeline Progress */}
                <div className="flex items-center justify-between pt-3 border-t border-sand-200 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-espresso-400">Status:</span>
                    <span className="font-bold text-espresso-900 bg-sand-100 px-2.5 py-0.5 rounded-md">
                      {inc.lifecycle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-espresso-400">Assigned:</span>
                    <span className="font-semibold text-terracotta-700">{inc.assignedOfficer}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Incident Inspector Panel */}
        <div className="lg:col-span-1">
          {selectedIncident ? (
            <div className="bg-white p-6 rounded-3xl border border-sand-300 shadow-warm-lg sticky top-16 space-y-6">
              <div className="flex items-start justify-between border-b border-sand-200 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-terracotta-600">{selectedIncident.id}</span>
                  <h3 className="font-serif text-xl font-bold text-espresso-900">{selectedIncident.category}</h3>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sand-100 text-espresso-700">
                  AI Score: {selectedIncident.aiScore}
                </span>
              </div>

              <div className="space-y-3 text-xs text-espresso-700">
                <div>
                  <span className="text-espresso-400 block mb-0.5">Location Coordinates:</span>
                  <div className="font-mono font-semibold text-espresso-900 bg-sand-50 p-2.5 rounded-xl border border-sand-200">
                    {selectedIncident.location}
                  </div>
                </div>

                <div>
                  <span className="text-espresso-400 block mb-0.5">Caller Privacy Tier:</span>
                  <div className="font-semibold text-espresso-900">{selectedIncident.caller}</div>
                </div>

                <div>
                  <span className="text-espresso-400 block mb-0.5">Dispatch Notes:</span>
                  <div className="bg-sand-50 p-3 rounded-xl border border-sand-200 italic text-espresso-600">
                    "{selectedIncident.notes}"
                  </div>
                </div>
              </div>

              {/* Lifecycle Stage Controls */}
              <div>
                <label className="text-xs font-bold text-espresso-800 block mb-2">Update Lifecycle Stage</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['Under Review', 'Assigned', 'Response Initiated', 'In Investigation', 'Escalated', 'Resolved'].map(
                    (stage) => (
                      <button
                        key={stage}
                        onClick={() => updateLifecycle(selectedIncident.id, stage)}
                        className={`p-2 rounded-xl text-[11px] font-bold border transition-colors ${
                          selectedIncident.lifecycle === stage
                            ? 'bg-espresso-900 text-white border-espresso-900'
                            : 'bg-sand-50 text-espresso-700 border-sand-200 hover:bg-sand-100'
                        }`}
                      >
                        {stage}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* QRT Responder Dispatch Trigger */}
              <button
                onClick={() => setAssignModal(true)}
                className="w-full py-3 bg-terracotta-500 text-white font-bold rounded-2xl text-xs hover:bg-terracotta-600 transition-colors shadow-warm-md flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" /> Dispatch QRT Tactical Unit
              </button>
            </div>
          ) : (
            <div className="bg-sand-50 p-8 rounded-3xl border border-dashed border-sand-300 text-center text-espresso-500 text-xs">
              Select an incident from the stream to view full telemetry & dispatch officers.
            </div>
          )}
        </div>
      </div>

      {/* QRT Unit Dispatch Modal */}
      {assignModal && selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-sand-300 shadow-warm-lg space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600">{selectedIncident.id}</span>
                <h3 className="font-serif text-xl font-bold text-espresso-900">Dispatch QRT Responder</h3>
              </div>
              <button onClick={() => setAssignModal(false)} className="text-espresso-400 font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-espresso-800 block">Select Active Patrol Unit</label>
              {qrtUnits.map((u) => (
                <button
                  type="button"
                  key={u.id}
                  onClick={() => setAssignedUnit(u.name)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between text-xs transition-colors ${
                    assignedUnit === u.name
                      ? 'border-terracotta-500 bg-terracotta-50'
                      : 'border-sand-200 bg-sand-50 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="font-bold text-espresso-900">{u.name}</div>
                    <div className="text-[11px] text-espresso-500">{u.officer} • Status: {u.status}</div>
                  </div>
                  <span className="font-mono font-bold text-terracotta-600">ETA {u.eta}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleDispatch}
              className="w-full py-3 bg-espresso-900 text-white rounded-2xl text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-warm-md"
            >
              Confirm Tactical Dispatch
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
