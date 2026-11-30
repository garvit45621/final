import React, { useState, useEffect } from 'react';
import {
  Footprints,
  Sparkles,
  ShieldCheck,
  Clock,
  Sun,
  AlertTriangle,
  CheckCircle2,
  Navigation,
  EyeOff,
  StopCircle,
  Play,
} from 'lucide-react';
import { apiGetSafeWalkPlan, apiTriggerSOS, getSavedStudentProfile, getSavedWhatsAppNumber } from '../../api/client';

interface AgnesSafeWalkCardProps {
  onTriggerSOS: () => void;
}

const CAMPUS_LOCATIONS = [
  'North Campus Library Security Bay',
  'Central Administration Quadrangle',
  'West Sports Complex Patrol Station',
  'QRT Command Base #1 - Main Gate',
  'East Residential Promenade (Lit Avenue)',
];

export const AgnesSafeWalkCard: React.FC<AgnesSafeWalkCardProps> = ({ onTriggerSOS }) => {
  const [origin, setOrigin] = useState(CAMPUS_LOCATIONS[0]);
  const [destination, setDestination] = useState(CAMPUS_LOCATIONS[4]);
  const [isLoading, setIsLoading] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [plan, setPlan] = useState<any | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [completedMessage, setCompletedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isWalking) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsWalking(false);
          const profile = getSavedStudentProfile();
          apiTriggerSOS({
            user_name: profile.name,
            user_id: profile.id,
            latitude: plan?.checkpoint?.lat || 13.1338,
            longitude: plan?.checkpoint?.lng || 77.5675,
            location_name: `Agnes SafeWalk Missed Check-In (${origin} → ${destination})`,
            transit_distance: `${plan?.total_distance_meters || 340}m corridor`,
            target_phone: getSavedWhatsAppNumber(),
            agnes_context: `SafeWalk Heartbeat Timeout after missed check-in along ${origin} → ${destination}. Auto-escalated by Agnes AI.`,
            safe_haven: plan?.checkpoint?.name,
          });
          onTriggerSOS();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isWalking, origin, destination, plan, onTriggerSOS]);

  const handleStartSafeWalk = async () => {
    setIsLoading(true);
    setCompletedMessage(null);
    const res = await apiGetSafeWalkPlan(origin, destination);
    if (res?.plan) {
      setPlan(res.plan);
      setSecondsLeft(30);
      setIsWalking(true);
    }
    setIsLoading(false);
  };

  const handleConfirmSafe = () => {
    setSecondsLeft(30);
  };

  const handleSimulateMissedCheckin = () => {
    setSecondsLeft(4);
  };

  const handleEndWalk = () => {
    setIsWalking(false);
    setCompletedMessage('SafeWalk completed! Agnes logged your safe arrival and terminated check-in telemetry.');
    setTimeout(() => setCompletedMessage(null), 5000);
  };

  const isEscalating = isWalking && secondsLeft <= 8;

  return (
    <section className="rounded-3xl bg-white border border-sand-300 p-6 md:p-7 shadow-warm-md space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sand-200 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Agnes SafeWalk Night Escort
          </div>
          <h2 className="font-serif text-xl md:text-2xl font-bold text-espresso-900 flex items-center gap-2">
            <Footprints className="w-5 h-5 text-terracotta-600" />
            <span>Illuminated Route & Auto-SOS Heartbeat Companion</span>
          </h2>
          <p className="text-xs text-espresso-600">
            Agnes calculates the brightest darkspot-free path and runs a live safety check-in timer. Missed check-ins auto-trigger WhatsApp SOS.
          </p>
        </div>

        {isWalking && (
          <div
            className={`px-4 py-2.5 rounded-2xl border text-xs font-mono font-bold flex items-center gap-2 shrink-0 ${
              isEscalating
                ? 'bg-crimson-50 border-crimson-400 text-crimson-700 animate-pulse'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {isEscalating ? `AUTO-SOS IN ${secondsLeft}s!` : `Next Check-In: ${secondsLeft}s`}
            </span>
          </div>
        )}
      </div>

      {/* Route Selector Controls */}
      {!isWalking ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-espresso-700 block">Starting Campus Location</label>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-sand-300 bg-sand-50 text-xs font-semibold text-espresso-900 focus:outline-none focus:border-emerald-500"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-espresso-700 block">Destination Point</label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-sand-300 bg-sand-50 text-xs font-semibold text-espresso-900 focus:outline-none focus:border-emerald-500"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleStartSafeWalk}
            disabled={isLoading}
            className="w-full py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-warm-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{isLoading ? 'Computing Lit Route...' : 'Start Agnes SafeWalk'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Active SafeWalk Route Metrics */}
          {plan && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                <div className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5" /> Illumination Score
                </div>
                <div className="text-lg font-extrabold text-emerald-950 font-mono">
                  {plan.illumination_score}/100 <span className="text-xs font-semibold">({plan.mean_route_lumens} lm avg)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-sand-50 border border-sand-200 space-y-1">
                <div className="text-[10px] font-bold uppercase text-espresso-600 flex items-center gap-1">
                  <EyeOff className="w-3.5 h-3.5 text-terracotta-600" /> Dark Spots Bypassed
                </div>
                <div className="text-lg font-extrabold text-espresso-900 font-mono">
                  {plan.avoided_darkspots_count} Avoided <span className="text-xs font-semibold">({plan.estimated_walk_minutes} min walk)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-sand-50 border border-sand-200 space-y-1">
                <div className="text-[10px] font-bold uppercase text-espresso-600 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" /> Blue-Light Checkpoint
                </div>
                <div className="text-xs font-bold text-espresso-900 leading-snug">
                  {plan.checkpoint?.name} ({plan.checkpoint?.lumens} lm)
                </div>
              </div>
            </div>
          )}

          {plan && (
            <div className="p-3.5 rounded-2xl bg-espresso-900 text-sand-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-bold text-emerald-400">Agnes Route Directive: </span>
                <span>{plan.route_summary}</span>
              </div>
              <span className="text-[10px] font-mono text-sand-400 shrink-0">
                {plan.traceability?.gateway_mode === 'live_agnes_api' ? 'Agnes Live API' : 'Agnes Spatial Solver'}
              </span>
            </div>
          )}

          {isEscalating && (
            <div className="p-3.5 rounded-2xl bg-crimson-50 border border-crimson-300 text-crimson-900 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-crimson-600 shrink-0 animate-bounce" />
              <span>
                Check-in missed! Tap "I'm Safe" within {secondsLeft}s or Agnes will automatically broadcast WhatsApp SOS & dispatch QRT!
              </span>
            </div>
          )}

          {/* Heartbeat Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleConfirmSafe}
              className="flex-1 min-w-[160px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-warm-sm cursor-pointer transition-all"
            >
              <ShieldCheck className="w-4 h-4" /> I'm Safe (Reset Check-In)
            </button>

            <button
              type="button"
              onClick={handleSimulateMissedCheckin}
              className="py-3 px-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              title="Fast-forward timer to 4s to demonstrate autonomous SOS trigger"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Demo Missed Check-In
            </button>

            <button
              type="button"
              onClick={handleEndWalk}
              className="py-3 px-4 rounded-xl bg-sand-100 hover:bg-sand-200 border border-sand-300 text-espresso-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <StopCircle className="w-3.5 h-3.5" /> End Walk Safely
            </button>
          </div>
        </div>
      )}

      {completedMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{completedMessage}</span>
        </div>
      )}
    </section>
  );
};
