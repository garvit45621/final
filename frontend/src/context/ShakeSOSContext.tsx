import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type ShakeSensitivity = 'high' | 'medium' | 'low';

interface ShakeSOSContextValue {
  isSupported: boolean;
  isSecureContext: boolean;
  requiresPermission: boolean;
  permissionState: 'prompt' | 'granted' | 'denied' | 'unsupported';
  enabled: boolean;
  sensorActive: boolean;
  liveReading: number;
  shakeCount: number;
  requiredShakes: number;
  sensitivity: ShakeSensitivity;
  lastIntensity: number;
  lastTriggeredAt: number | null;
  errorMsg: string | null;
  enableShakeSOS: () => Promise<boolean>;
  disableShakeSOS: () => void;
  setSensitivity: (level: ShakeSensitivity) => void;
  simulateMultiShake: () => void;
}

const REQUIRED_SHAKES = 3;
const SHAKE_WINDOW_MS = 1800;
const INTER_SHAKE_DEBOUNCE_MS = 180;
const TRIGGER_COOLDOWN_MS = 10000;

// Calibrated thresholds for combined gravity-delta + linear-acceleration metric
const SENSITIVITY_THRESHOLD: Record<ShakeSensitivity, number> = {
  high: 11,
  medium: 15,
  low: 21,
};

const STORAGE_ENABLED_KEY = 'suraksha_shake_sos_enabled';
const STORAGE_SENSITIVITY_KEY = 'suraksha_shake_sos_sensitivity';

const ShakeSOSContext = createContext<ShakeSOSContextValue | null>(null);

interface ShakeSOSProviderProps {
  children: React.ReactNode;
  onShakeSOS: () => void;
}

export const ShakeSOSProvider: React.FC<ShakeSOSProviderProps> = ({ children, onShakeSOS }) => {
  const isSupported = typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
  const isSecureContext = typeof window !== 'undefined' ? window.isSecureContext : true;
  const requiresPermission =
    isSupported && typeof (window.DeviceMotionEvent as any)?.requestPermission === 'function';

  const [enabled, setEnabled] = useState<boolean>(() => {
    // On iOS 13+, requestPermission() resets every page load, so never auto-mark active before user tap
    if (!isSupported || requiresPermission) return false;
    try {
      const saved = localStorage.getItem(STORAGE_ENABLED_KEY);
      if (saved !== null) return saved === 'true';
    } catch {}
    return true;
  });

  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied' | 'unsupported'>(() => {
    if (!isSupported) return 'unsupported';
    return requiresPermission ? 'prompt' : 'granted';
  });

  const [sensitivity, setSensitivityState] = useState<ShakeSensitivity>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SENSITIVITY_KEY) as ShakeSensitivity;
      if (saved && SENSITIVITY_THRESHOLD[saved]) return saved;
    } catch {}
    return 'medium';
  });

  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [liveReading, setLiveReading] = useState<number>(0);
  const [shakeCount, setShakeCount] = useState<number>(0);
  const [lastIntensity, setLastIntensity] = useState<number>(0);
  const [lastTriggeredAt, setLastTriggeredAt] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      return 'HTTPS required on mobile phones for shake sensors (http:// LAN blocks accelerometer access).';
    }
    return null;
  });

  const onShakeSOSRef = useRef(onShakeSOS);
  onShakeSOSRef.current = onShakeSOS;

  const lastGravRef = useRef<{ x: number; y: number; z: number; initialized: boolean }>({
    x: 0,
    y: 0,
    z: 0,
    initialized: false,
  });
  const peaksRef = useRef<number[]>([]);
  const lastPeakAtRef = useRef<number>(0);
  const lastTriggerAtRef = useRef<number>(0);
  const lastUiSyncRef = useRef<number>(0);
  const sensorActiveRef = useRef<boolean>(false);
  const decayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const simTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const setSensitivity = useCallback((level: ShakeSensitivity) => {
    setSensitivityState(level);
    try {
      localStorage.setItem(STORAGE_SENSITIVITY_KEY, level);
    } catch {}
  }, []);

  const fireSOSFromShake = useCallback((sourceLabel: string) => {
    const now = Date.now();
    if (now - lastTriggerAtRef.current < TRIGGER_COOLDOWN_MS) return;
    lastTriggerAtRef.current = now;
    peaksRef.current = [];
    setLastTriggeredAt(now);
    setShakeCount(REQUIRED_SHAKES);

    try {
      sessionStorage.setItem('suraksha_sos_trigger_source', sourceLabel);
    } catch {}

    try {
      navigator.vibrate?.([120, 60, 120, 60, 220]);
    } catch {}

    onShakeSOSRef.current();

    if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
    decayTimerRef.current = setTimeout(() => {
      setShakeCount(0);
    }, 2200);
  }, []);

  const registerShakePulse = useCallback(
    (intensity: number, sourceLabel = 'Shake SOS (3x Motion)') => {
      const now = Date.now();
      if (now - lastTriggerAtRef.current < TRIGGER_COOLDOWN_MS) return;
      if (now - lastPeakAtRef.current < INTER_SHAKE_DEBOUNCE_MS) return;

      lastPeakAtRef.current = now;
      setLastIntensity(Math.round(intensity * 10) / 10);

      const recent = peaksRef.current.filter((ts) => now - ts <= SHAKE_WINDOW_MS);
      recent.push(now);
      peaksRef.current = recent;
      setShakeCount(Math.min(REQUIRED_SHAKES, recent.length));

      try {
        navigator.vibrate?.(50);
      } catch {}

      if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
      decayTimerRef.current = setTimeout(() => {
        peaksRef.current = [];
        setShakeCount(0);
      }, SHAKE_WINDOW_MS + 150);

      if (recent.length >= REQUIRED_SHAKES) {
        fireSOSFromShake(sourceLabel);
      }
    },
    [fireSOSFromShake]
  );

  const enableShakeSOS = useCallback(async () => {
    if (!isSecureContext) {
      setErrorMsg('HTTPS required on mobile phones: open Suraksha over HTTPS (e.g. Vercel or ngrok HTTPS) instead of http://.');
    } else {
      setErrorMsg(null);
    }

    if (!isSupported) {
      setPermissionState('unsupported');
      setErrorMsg('Motion sensors are not supported on this browser.');
      return false;
    }

    if (requiresPermission) {
      try {
        const response = await (window.DeviceMotionEvent as any).requestPermission();
        if (response !== 'granted') {
          setPermissionState('denied');
          setEnabled(false);
          setErrorMsg('Motion sensor permission denied. Enable Motion & Orientation Access in Safari Settings.');
          return false;
        }
        setPermissionState('granted');
      } catch (err: any) {
        setPermissionState('denied');
        setEnabled(false);
        setErrorMsg(err?.message || 'Unable to request iOS motion permission. Ensure HTTPS is active.');
        return false;
      }
    } else {
      setPermissionState('granted');
    }

    lastGravRef.current.initialized = false;
    setEnabled(true);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'true');
    } catch {}
    return true;
  }, [isSupported, isSecureContext, requiresPermission]);

  const disableShakeSOS = useCallback(() => {
    setEnabled(false);
    setSensorActive(false);
    sensorActiveRef.current = false;
    peaksRef.current = [];
    setShakeCount(0);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'false');
    } catch {}
  }, []);

  const simulateMultiShake = useCallback(() => {
    simTimersRef.current.forEach((t) => clearTimeout(t));
    simTimersRef.current = [];
    lastTriggerAtRef.current = 0;
    lastPeakAtRef.current = 0;
    peaksRef.current = [];
    setShakeCount(0);

    [0, 300, 600].forEach((delay, idx) => {
      const timer = setTimeout(() => {
        registerShakePulse(19.5 + idx * 1.2, 'Simulated 3x Phone Shake SOS');
      }, delay);
      simTimersRef.current.push(timer);
    });
  }, [registerShakePulse]);

  useEffect(() => {
    if (!enabled || !isSupported || permissionState === 'denied') return;

    const threshold = SENSITIVITY_THRESHOLD[sensitivity];

    const handleDeviceMotion = (event: DeviceMotionEvent) => {
      let gravityDelta = 0;
      let linearMag = 0;
      let hasData = false;

      // 1. Prefer accelerationIncludingGravity frame delta (reliable on all Android & iOS phones, avoids zeroed linear sensor bug)
      const grav = event.accelerationIncludingGravity;
      if (grav && grav.x !== null && grav.y !== null && grav.z !== null) {
        hasData = true;
        if (lastGravRef.current.initialized) {
          gravityDelta =
            Math.abs(grav.x - lastGravRef.current.x) +
            Math.abs(grav.y - lastGravRef.current.y) +
            Math.abs(grav.z - lastGravRef.current.z);
        }
        lastGravRef.current = { x: grav.x, y: grav.y, z: grav.z, initialized: true };
      }

      // 2. Also incorporate linear acceleration if hardware provides non-null values
      const lin = event.acceleration;
      if (lin && lin.x !== null && lin.y !== null && lin.z !== null) {
        hasData = true;
        linearMag = Math.sqrt(lin.x * lin.x + lin.y * lin.y + lin.z * lin.z);
      }

      if (!hasData) return;

      const effectiveMetric = Math.max(gravityDelta, linearMag);
      const now = Date.now();

      if (!sensorActiveRef.current) {
        sensorActiveRef.current = true;
        setSensorActive(true);
      }

      // Throttle live sensor readout updates for UI (~5Hz)
      if (now - lastUiSyncRef.current > 200) {
        lastUiSyncRef.current = now;
        setLiveReading(Math.round(effectiveMetric * 10) / 10);
      }

      if (effectiveMetric >= threshold) {
        registerShakePulse(effectiveMetric, 'Shake SOS (3x Motion)');
      }
    };

    window.addEventListener('devicemotion', handleDeviceMotion);
    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [enabled, isSupported, permissionState, sensitivity, registerShakePulse]);

  useEffect(() => {
    return () => {
      if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
      simTimersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  return (
    <ShakeSOSContext.Provider
      value={{
        isSupported,
        isSecureContext,
        requiresPermission,
        permissionState,
        enabled,
        sensorActive,
        liveReading,
        shakeCount,
        requiredShakes: REQUIRED_SHAKES,
        sensitivity,
        lastIntensity,
        lastTriggeredAt,
        errorMsg,
        enableShakeSOS,
        disableShakeSOS,
        setSensitivity,
        simulateMultiShake,
      }}
    >
      {children}
    </ShakeSOSContext.Provider>
  );
};

export function useShakeSOS() {
  const ctx = useContext(ShakeSOSContext);
  if (!ctx) {
    throw new Error('useShakeSOS must be used inside ShakeSOSProvider');
  }
  return ctx;
}
