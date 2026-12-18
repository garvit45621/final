import React from 'react';
import { motion } from 'framer-motion';
import {
  Smartphone,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Lock,
  FlaskConical,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { ShakeSensitivity, useShakeSOS } from '../../context/ShakeSOSContext';

export const ShakeSOSTrigger: React.FC = () => {
  const {
    isSupported,
    isSecureContext,
    requiresPermission,
    permissionState,
    enabled,
    isPageVisible,
    sensorActive,
    liveReading,
    shakeCount,
    requiredShakes,
    sensitivity,
    countdownDuration,
    testMode,
    testTriggeredAt,
    lastTriggeredAt,
    errorMsg,
    enableShakeSOS,
    disableShakeSOS,
    setSensitivity,
    setCountdownDuration,
    setTestMode,
    clearTestFeedback,
    simulateMultiShake,
  } = useShakeSOS();

  const toggleShake = async () => {
    if (enabled) {
      disableShakeSOS();
    } else {
      await enableShakeSOS();
    }
  };

  const recentlyTriggered = Boolean(
    lastTriggeredAt && Date.now() - lastTriggeredAt < 10000
  );
  const recentTestSuccess = Boolean(
    testTriggeredAt && Date.now() - testTriggeredAt < 8000
  );

  const permissionBadge = () => {
    if (!isSupported || permissionState === 'unsupported') {
      return {
        label: 'Motion Unavailable',
        cls: 'bg-espresso-800 text-sand-300 border-espresso-700',
      };
    }
    if (permissionState === 'denied') {
      return {
        label: 'Permission Denied',
        cls: 'bg-crimson-950/80 text-crimson-200 border-crimson-700/60',
      };
    }
    if (permissionState === 'prompt') {
      return {
        label: 'Permission Required',
        cls: 'bg-amber-950/70 text-amber-200 border-amber-700/50',
      };
    }
    return {
      label: 'Sensor Permitted',
      cls: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/50',
    };
  };

  const perm = permissionBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full bg-espresso-900/95 text-sand-100 backdrop-blur-md p-4 rounded-2xl border border-espresso-700 shadow-warm-md space-y-3 text-left"
    >
      {/* Header Row: Toggle + ARMED/DISABLED Status + Permission Status */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleShake}
            disabled={!isSupported}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              enabled
                ? 'bg-crimson-600 hover:bg-crimson-700 text-white shadow-crimson-glow'
                : 'bg-espresso-800 hover:bg-espresso-700 text-sand-100 border border-espresso-600'
            }`}
          >
            <Smartphone
              className={`w-4 h-4 ${shakeCount > 0 ? 'animate-bounce' : ''}`}
            />
            <span>
              {enabled
                ? 'DISABLE SHAKE-TO-SOS'
                : requiresPermission && permissionState === 'prompt'
                ? 'ENABLE SHAKE-TO-SOS (Allow Motion)'
                : 'ENABLE SHAKE-TO-SOS'}
            </span>
          </button>

          {/* Visible ARMED / DISABLED / UNAVAILABLE Status */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
              !isSupported
                ? 'bg-espresso-800 text-sand-400 border-espresso-700'
                : enabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-espresso-800 text-sand-300 border-espresso-600'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                !isSupported
                  ? 'bg-sand-500'
                  : enabled
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-sand-500'
              }`}
            />
            {!isSupported
              ? 'UNAVAILABLE'
              : enabled
              ? testMode
                ? 'ARMED (TEST MODE)'
                : 'ARMED'
              : 'DISABLED'}
          </span>
        </div>

        {/* Permission Status Indicator */}
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${perm.cls}`}
        >
          <ShieldCheck className="w-3 h-3" />
          {perm.label}
        </span>
      </div>

      {/* Short Explanation */}
      <p className="text-xs text-sand-300 leading-snug">
        Shake your phone vigorously to trigger an emergency SOS.
      </p>

      {/* Unavailable / Insecure Context Warning */}
      {!isSupported && (
        <div className="text-[11px] text-amber-200 bg-amber-950/60 border border-amber-700/50 px-3 py-2 rounded-xl flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Motion detection is unavailable on this browser/device (DeviceMotion
            API not supported). Use the 1-Touch SOS button or Voice SOS instead.
          </span>
        </div>
      )}

      {!isSecureContext && (
        <div className="text-[11px] text-amber-200 bg-amber-950/60 border border-amber-700/50 px-3 py-2 rounded-xl flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            HTTPS required on mobile browsers for accelerometer access. Open
            Suraksha over HTTPS to arm Shake-to-SOS.
          </span>
        </div>
      )}

      {/* Controls: Sensitivity, Countdown, Live Sensor Dots, Test Mode */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {enabled && isSupported && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-espresso-800 border border-espresso-700">
            {Array.from({ length: requiredShakes }).map((_, idx) => {
              const active = idx < shakeCount;
              return (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    active ? 'bg-crimson-500 scale-125 shadow-sm' : 'bg-espresso-600'
                  }`}
                  title={`Shake ${idx + 1} of ${requiredShakes}`}
                />
              );
            })}
            <span className="ml-1 text-[10px] font-mono text-sand-300">
              {shakeCount}/{requiredShakes}
            </span>
            <select
              aria-label="Shake sensitivity"
              value={sensitivity}
              onChange={(e) => setSensitivity(e.target.value as ShakeSensitivity)}
              className="ml-1 text-[10px] font-bold text-sand-100 bg-espresso-900 px-1.5 py-0.5 rounded border border-espresso-700 focus:outline-none cursor-pointer"
            >
              <option value="high">Sensitive</option>
              <option value="medium">Balanced</option>
              <option value="low">Firm</option>
            </select>
            <select
              aria-label="SOS countdown seconds"
              value={countdownDuration}
              onChange={(e) => setCountdownDuration(Number(e.target.value))}
              className="text-[10px] font-bold text-sand-100 bg-espresso-900 px-1.5 py-0.5 rounded border border-espresso-700 focus:outline-none cursor-pointer"
              title="Emergency countdown duration before SOS dispatch"
            >
              <option value={3}>3s delay</option>
              <option value={4}>4s delay</option>
              <option value={5}>5s delay</option>
            </select>
            <span
              className={`ml-1 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                sensorActive && isPageVisible
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                  : 'bg-espresso-900 text-sand-400'
              }`}
            >
              {sensorActive && isPageVisible
                ? `${liveReading} m/s²`
                : 'Standby'}
            </span>
          </div>
        )}

        {/* Test Mode Toggle (verify real/simulated shaking without dispatching real SOS) */}
        <button
          type="button"
          onClick={() => setTestMode(!testMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
            testMode
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
              : 'bg-espresso-800 hover:bg-espresso-700 text-sand-200 border-espresso-700'
          }`}
          title="Test Mode verifies shake detection without sending real emergency alerts"
        >
          <FlaskConical className="w-3.5 h-3.5 text-amber-400" />
          <span>{testMode ? 'Test Mode: ON' : 'Test Mode'}</span>
        </button>

        {/* Safe Simulated Shake Test Button */}
        <button
          type="button"
          onClick={simulateMultiShake}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-espresso-800 hover:bg-espresso-700 text-sand-100 border border-espresso-600 text-[11px] font-bold transition-colors cursor-pointer"
          title="Simulate a 3x vigorous shake in Test Mode (no real SOS dispatched)"
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Simulate Shake</span>
        </button>
      </div>

      {/* Test Mode Detection Confirmation */}
      {recentTestSuccess && (
        <div className="px-3 py-2 rounded-xl bg-emerald-950/70 text-emerald-200 border border-emerald-700/60 text-[11px] font-semibold flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            Shake pattern verified! Test Mode prevented real emergency dispatch.
          </span>
          <button
            type="button"
            onClick={clearTestFeedback}
            className="text-[10px] underline text-emerald-300 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {recentlyTriggered && (
        <div className="px-3 py-1.5 rounded-xl bg-emerald-950/70 text-emerald-200 border border-emerald-700/60 text-[11px] font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Shake-to-SOS Dispatched
        </div>
      )}

      {errorMsg && isSecureContext && (
        <div className="text-[11px] text-crimson-200 bg-crimson-950/70 border border-crimson-700/50 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-crimson-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Honest Browser Foreground Limitation Notice */}
      <div className="flex items-start gap-1.5 text-[10px] text-sand-400 leading-tight pt-0.5">
        <Info className="w-3.5 h-3.5 shrink-0 text-sand-400 mt-0.5" />
        <span>
          Browser motion monitoring runs while Suraksha is open in the
          foreground; it may pause if the tab is backgrounded, screen is locked,
          or browser is suspended.
        </span>
      </div>
    </motion.div>
  );
};
