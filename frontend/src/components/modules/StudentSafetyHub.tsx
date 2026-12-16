import React, { useState } from 'react';
import { AlertCircle, Clock, ShieldCheck, Star, ChevronRight, MapPin, Radio, CheckCircle, MessageSquare, AlertTriangle, ArrowUpRight, Sparkles } from 'lucide-react';
import { MagneticButton } from '../motion/MagneticButton';
import { TiltCard } from '../motion/TiltCard';
import { CampusSafetyMapCanvas } from '../canvas/CampusSafetyMapCanvas';
import { useLanguage } from '../../context/LanguageContext';
import { VoiceSOSTrigger } from '../motion/VoiceSOSTrigger';
import { ShakeSOSTrigger } from '../motion/ShakeSOSTrigger';
import { AgnesSafeWalkCard } from './AgnesSafeWalkCard';

interface StudentSafetyHubProps {
  onTriggerSOS: () => void;
  onOpenReportWizard: () => void;
}

export const StudentSafetyHub: React.FC<StudentSafetyHubProps> = ({ onTriggerSOS, onOpenReportWizard }) => {
  const { t } = useLanguage();
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [showRatingSuccess, setShowRatingSuccess] = useState(false);

  const activeAlerts = [
    {
      id: 'alt-1',
      title: 'High-Lumen Patrol Deployment at Library Pathway',
      zone: 'North Campus',
      time: '15 mins ago',
      type: 'patrol',
      description: 'Extra Quick Response Unit dispatched for evening library hours (20:00 - 23:30).',
    },
    {
      id: 'alt-2',
      title: 'Scheduled Maintenance: Dark Pathway Lights',
      zone: 'South Block',
      time: '1 hour ago',
      type: 'maintenance',
      description: 'Electricians clearing faulty LED fixtures near Engineering Block B.',
    },
  ];

  const myCases = [
    {
      id: 'CASE-2026-8941',
      category: 'Unsafe Infrastructure & Dark Spot',
      location: 'North Library Rear Pathway',
      date: 'Aug 12, 2026',
      status: 'In Investigation',
      statusStep: 3,
      slaRemaining: '02h 45m',
      assignedOfficer: 'Officer Rajesh Kumar (QRT Alpha)',
      committee: 'Campus Safety & Transport Infra Committee',
      timeline: [
        { title: 'Report Submitted', time: 'Aug 12, 19:40', done: true },
        { title: 'AI Risk Analyzed (Score: 78 - High Risk)', time: 'Aug 12, 19:41', done: true },
        { title: 'Under Review by Dispatch', time: 'Aug 12, 19:55', done: true },
        { title: 'Assigned to QRT Unit & Facilities', time: 'Aug 13, 08:30', done: true },
        { title: 'On-Site Verification & Patrol', time: 'In Progress', done: false },
        { title: 'Resolution & Clearance', time: 'Pending', done: false },
      ],
    },
    {
      id: 'CASE-2026-8712',
      category: 'Cyber Harassment / Threat',
      location: 'Digital Student Forum',
      date: 'Aug 04, 2026',
      status: 'Resolved',
      statusStep: 6,
      slaRemaining: 'Resolved within SLA',
      assignedOfficer: 'Investigator Priya Verma',
      committee: 'ICC / POSH Statutory Committee',
      timeline: [
        { title: 'Report Submitted (Confidential)', time: 'Aug 04, 11:20', done: true },
        { title: 'Statutory Committee Review', time: 'Aug 04, 14:00', done: true },
        { title: 'Digital Evidence Verification', time: 'Aug 05, 10:00', done: true },
        { title: 'Account Redacted & Escalation Completed', time: 'Aug 07, 16:30', done: true },
        { title: 'Case Closed & Verification Verified', time: 'Aug 08, 09:00', done: true },
      ],
    },
  ];

  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowRatingSuccess(true);
    setTimeout(() => {
      setShowRatingSuccess(false);
      setSelectedCase(null);
    }, 2000);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner: Physical & Hands-Free Voice SOS Emergency Distress Zone */}
      <section className="relative overflow-hidden rounded-3xl bg-sand-200 border border-sand-300 p-5 sm:p-8 shadow-warm-lg">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-2xl text-center lg:text-left space-y-4">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-100 text-terracotta-800 text-xs font-extrabold uppercase tracking-wider border border-terracotta-200">
                <Radio className="w-4 h-4 text-terracotta-600 animate-pulse" /> {t('hub.hero_tag', '24/7 Campus Guardianship Active')}
              </div>

              {/* Hands-Free Voice SOS Trigger Control */}
              <VoiceSOSTrigger onTriggerSOS={onTriggerSOS} />

              {/* Multi-Shake Motion SOS Control */}
              <ShakeSOSTrigger />
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold text-espresso-900 leading-tight">
              {t('hub.hero_title', 'Your Safety. Immediate Reassurance.')}
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-espresso-700 leading-relaxed">
              {t('hub.hero_desc', 'Instant 1-touch SOS distress broadcasts, confidential POSH incident reporting, live safe-route heatmaps, and real-time SLA tracking.')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 w-full">
              <button
                onClick={onOpenReportWizard}
                className="w-full sm:w-auto px-6 py-3.5 bg-espresso-900 hover:bg-espresso-800 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-warm-md transition-colors flex items-center justify-center gap-2"
              >
                <AlertCircle className="w-4 h-4" /> {t('hub.report_btn', 'Report Incident or Dark Spot')}
              </button>
              <a
                href="#safety-map"
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-sand-50 text-espresso-800 border border-sand-300 rounded-2xl font-bold text-xs sm:text-sm shadow-warm-sm transition-colors flex items-center justify-center gap-2"
              >
                <MapPin className="w-4 h-4 text-terracotta-500" /> {t('hub.safe_route_title', 'Live Safe Route Map')}
              </a>
            </div>
          </div>

          {/* Prominent Physical SOS Distress Trigger */}
          <div className="flex flex-col items-center gap-3">
            <MagneticButton
              onClick={onTriggerSOS}
              strength={40}
              className="group relative w-44 h-44 rounded-full bg-crimson-500 text-white shadow-crimson-glow hover:scale-105 transition-all p-1 flex items-center justify-center border-4 border-white cursor-pointer"
            >
              <div className="w-full h-full rounded-full bg-crimson-600 group-hover:bg-crimson-700 transition-colors flex flex-col items-center justify-center p-4 text-center shadow-inner">
                <AlertTriangle className="w-10 h-10 mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-serif font-black text-2xl tracking-wider leading-none">SOS</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-crimson-100 mt-1">1-Touch Distressed</span>
              </div>
            </MagneticButton>
            <span className="text-[11px] font-bold text-espresso-600 flex items-center gap-1 bg-white/70 px-3 py-1 rounded-full border border-sand-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Direct QRT Patrol Dispatch
            </span>
          </div>
        </div>
      </section>

      {/* 3D Smart Campus Protected Illustration Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-espresso-900 border border-espresso-800 p-6 text-sand-100 shadow-warm-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta-500/20 text-terracotta-300 text-xs font-bold uppercase tracking-widest border border-terracotta-500/30">
              <Sparkles className="w-3.5 h-3.5 text-terracotta-400" /> Smart Protected University Zone
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
              Integrated Campus Guardianship Network
            </h2>
            <p className="text-xs sm:text-sm text-sand-300 leading-relaxed">
              Real-time telemetry continuously monitors safe pathways, illuminated library corridors, and high-lumen lighting stations. Emergency QRT stations remain active 24/7 with zero-knowledge data protection.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-mono">
              <div className="bg-espresso-800 px-3 py-1.5 rounded-xl border border-espresso-700 text-terracotta-300">
                • 100% Safe Route Density
              </div>
              <div className="bg-espresso-800 px-3 py-1.5 rounded-xl border border-espresso-700 text-emerald-300">
                • AES-256 POSH Legal Vault
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <TiltCard className="w-full max-w-md">
              <div className="relative rounded-2xl overflow-hidden border-2 border-sand-300/30 shadow-2xl group">
                <img
                  src="/images/campus_hero_illustration.png"
                  alt="Secure Smart University Campus"
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/80 via-transparent to-transparent flex items-end p-3 text-[11px] font-bold text-white font-mono">
                  Central Bengaluru Safe Campus Zone
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Agnes AI SafeWalk Night Escort & Auto-SOS Heartbeat */}
      <AgnesSafeWalkCard onTriggerSOS={onTriggerSOS} />

      {/* Real-Time Campus Safety Alerts Carousel */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-espresso-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-terracotta-500" /> Real-Time Campus Safety Broadcasts
          </h2>
          <span className="text-xs font-semibold text-terracotta-700 bg-terracotta-50 px-3 py-1 rounded-full border border-terracotta-100">
            Live Stream
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeAlerts.map((alert) => (
            <TiltCard key={alert.id} className="h-full">
              <div className="h-full bg-white p-5 rounded-3xl border border-sand-300 shadow-warm-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-sand-200 text-espresso-700">
                      {alert.zone}
                    </span>
                    <span className="text-xs text-espresso-400 font-mono">{alert.time}</span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-espresso-900 mb-1">{alert.title}</h3>
                  <p className="text-xs text-espresso-600 leading-relaxed">{alert.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-sand-200 flex items-center justify-between text-xs font-bold text-terracotta-600">
                  <span>Patrol Status: Active</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Interactive Safety Map Section */}
      <section id="safety-map" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold text-espresso-900">Campus Heatmap & Safe Navigation</h2>
            <p className="text-xs text-espresso-600">Click any risk pin or toggle layers to view live patrol streams & safe routes</p>
          </div>
        </div>
        <CampusSafetyMapCanvas />
      </section>

      {/* My Cases Live Status Tracker */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-espresso-900">My Cases Live Tracker</h2>
          <span className="text-xs font-semibold text-espresso-500">2 Active/Resolved Reports</span>
        </div>

        <div className="space-y-4">
          {myCases.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl p-6 border border-sand-300 shadow-warm-sm transition-all hover:border-terracotta-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-terracotta-600">{c.id}</span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sand-100 text-espresso-700">
                      {c.category}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-espresso-900">{c.location}</h3>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                      c.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-ochre-100 text-ochre-800 border border-ochre-200'
                    }`}
                  >
                    {c.status}
                  </span>
                  <div className="text-xs text-espresso-500 mt-1 flex items-center justify-end gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5 text-terracotta-500" /> SLA: {c.slaRemaining}
                  </div>
                </div>
              </div>

              {/* Lifecycle Progress Bar */}
              <div className="bg-sand-100 p-4 rounded-2xl border border-sand-200 mb-4">
                <div className="flex justify-between items-center text-xs font-bold text-espresso-700 mb-2">
                  <span>Lifecycle Progression: Step {c.statusStep} of 6</span>
                  <span className="text-terracotta-600">{Math.round((c.statusStep / 6) * 100)}% Complete</span>
                </div>
                <div className="w-full h-2 bg-sand-300 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-terracotta-500 rounded-full transition-all duration-500"
                    style={{ width: `${(c.statusStep / 6) * 100}%` }}
                  />
                </div>
              </div>

              {/* Assignment & Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-espresso-700 mb-4">
                <div className="bg-sand-50 p-3 rounded-xl border border-sand-200">
                  <span className="text-espresso-400 block mb-0.5">Assigned Officer / Unit:</span>
                  <span className="font-semibold text-espresso-900">{c.assignedOfficer}</span>
                </div>
                <div className="bg-sand-50 p-3 rounded-xl border border-sand-200">
                  <span className="text-espresso-400 block mb-0.5">Assigned Oversight Committee:</span>
                  <span className="font-semibold text-espresso-900">{c.committee}</span>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-sand-200">
                <button
                  onClick={() => setSelectedCase(c)}
                  className="text-xs font-bold text-terracotta-600 hover:text-terracotta-800 flex items-center gap-1"
                >
                  View Step Timeline Log <ChevronRight className="w-3.5 h-3.5" />
                </button>
                {c.status === 'Resolved' && (
                  <button
                    onClick={() => setSelectedCase(c)}
                    className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors flex items-center gap-1.5 shadow-warm-sm"
                  >
                    <Star className="w-3.5 h-3.5" /> Rate Resolution & Feedback
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Case Timeline & Rating Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-sand-300 shadow-warm-lg space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-terracotta-600">{selectedCase.id}</span>
                <h3 className="font-serif text-xl font-bold text-espresso-900">{selectedCase.category}</h3>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="text-espresso-400 hover:text-espresso-900 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Timeline Steps */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-espresso-500 mb-3">Audit Timeline Log</h4>
              <div className="space-y-3">
                {selectedCase.timeline.map((t: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 ${
                        t.done ? 'bg-emerald-500 text-white' : 'bg-sand-200 text-espresso-400'
                      }`}
                    >
                      {t.done ? '✓' : idx + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-espresso-800">{t.title}</div>
                      <div className="text-[11px] text-espresso-400">{t.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolution Rating Section */}
            {selectedCase.status === 'Resolved' && (
              <form onSubmit={handleRatingSubmit} className="pt-4 border-t border-sand-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-espresso-900">
                  Verify Resolution & Star Rating
                </h4>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setRating(s)}
                      className="p-1 text-terracotta-500 hover:scale-125 transition-transform"
                    >
                      <Star className={`w-6 h-6 ${s <= rating ? 'fill-terracotta-500 text-terracotta-500' : 'text-sand-300'}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-espresso-700 ml-2">{rating} / 5 Stars</span>
                </div>

                <textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Share feedback on responder courtesy, SLA speed, or prevention efficacy..."
                  className="w-full p-3 text-xs rounded-xl border border-sand-300 focus:outline-none focus:ring-1 focus:ring-terracotta-500"
                  rows={3}
                />

                {showRatingSuccess ? (
                  <div className="p-3 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl text-center">
                    ✓ Feedback logged & verified in audit log!
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-terracotta-500 text-white font-bold rounded-xl text-xs hover:bg-terracotta-600 transition-colors shadow-warm-sm"
                  >
                    Submit Resolution Verification
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
