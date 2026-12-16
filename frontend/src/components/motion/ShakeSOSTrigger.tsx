import React from 'react';
import { Smartphone, Zap, ShieldAlert, CheckCircle2, Lock } from 'lucide-react';
import { ShakeSensitivity, useShakeSOS } from '../../context/ShakeSOSContext';

export const ShakeSOSTrigger: React.FC = () => {
  const {
    isSecureContext,
    requiresPermission,
    permissionState,
    enabled,
    sensorActive,
    liveReading,
    shakeCount,
    requiredShakes,
    sensitivity,
    lastTriggeredAt,
    errorMsg,
    enableShakeSOS,
    disableShakeSOS,
    setSensitivity,
    simulateMultiShake,
  } = useShakeSOS();

  const toggleShake = async () => {
    if (enabled) {
      disableShakeSOS();
    } else {
      await enableShakeSOS();
    }
  };

  const recentlyTriggered = Boolean(lastTriggeredAt && Date.now() - lastTriggeredAt < 10000);

  return (
    <div className="flex flex-wrap items-center gap-2.5 bg-white/90 backdrop-blur-md p-2.5 px-3.5 rounded-2xl border border-sand-300 shadow-warm-sm">
      <button
        type="button"
        onClick={toggleShake}
        className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all ${
          enabled
            ? 'bg-terracotta-600 text-white shadow-warm-sm'
            : 'bg-sand-100 hover:bg-sand-200 text-espresso-800'
        }`}
      >
        <Smartphone className={`w-4 h-4 ${shakeCount > 0 ? 'animate-bounce' : ''}`} />
        <span>
          {enabled
            ? `3x Shake SOS Active (${shakeCount}/${requiredShakes})`
            : requiresPermission && permissionState === 'prompt'
            ? 'Allow 3x Shake SOS (iOS)'
            : 'Enable 3x Shake SOS'}
        </span>
      </button>

      {/* Live Multi-Shake Progress Dots + Sensor Feed */}
      {enabled && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-sand-50 border border-sand-200">
          {Array.from({ length: requiredShakes }).map((_, idx) => {
            const active = idx < shakeCount;
            return (
              <span
                key={idx}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  active ? 'bg-crimson-500 scale-125 shadow-sm' : 'bg-sand-300'
                }`}
                title={`Shake ${idx + 1} of ${requiredShakes}`}
              />
            );
          })}
          <select
            aria-label="Shake sensitivity"
            value={sensitivity}
            onChange={(e) => setSensitivity(e.target.value as ShakeSensitivity)}
            className="ml-1 text-[10px] font-bold text-espresso-700 bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="high">Sensitive</option>
            <option value="medium">Balanced</option>
            <option value="low">Firm</option>
          </select>
          <span
            className={`ml-1 text-[9px] font-mono px-1.5 py-0.5 rounded ${
              sensorActive ? 'bg-emerald-100 text-emerald-800' : 'bg-sand-200 text-espresso-600'
            }`}
          >
            {sensorActive ? `${liveReading} m/s²` : 'No sensor'}
          </span>
        </div>
      )}

      {/* Instant Desktop / Demo Simulator */}
      <button
        type="button"
        onClick={simulateMultiShake}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-crimson-50 hover:bg-crimson-100 text-crimson-800 border border-crimson-200 text-[11px] font-bold transition-colors"
        title="Simulate shaking phone 3 times to dispatch SMS & SOS"
      >
        <Zap className="w-3.5 h-3.5 text-crimson-600" />
        <span>Test 3x Shake</span>
      </button>

      {!isSecureContext && (
        <span className="w-full text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl font-semibold flex items-center gap-1.5">
          <Lock className="w-3 h-3 shrink-0 text-amber-600" />
          Phone motion sensors require HTTPS (open over HTTPS/ngrok/Vercel, not http:// IP).
        </span>
      )}

      {recentlyTriggered && (
        <span className="px-2 py-1 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Multi-Shake SOS Sent
        </span>
      )}

      {errorMsg && isSecureContext && (
        <span className="w-full text-[10px] text-crimson-700 font-semibold flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 shrink-0" /> {errorMsg}
        </span>
      )}
    </div>
  );
};
