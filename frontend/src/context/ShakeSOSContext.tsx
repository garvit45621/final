import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type ShakeSensitivity = 'high' | 'medium' | 'low';

interface ShakeSOSContextValue {
  isSupported: boolean;
  requiresPermission: boolean;
  permissionState: 'prompt' | 'granted' | 'denied' | 'unsupported';
  enabled: boolean;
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
const INTER_SHAKE_DEBOUNCE_MS = 220;
const TRIGGER_COOLDOWN_MS = 10000;

const SENSITIVITY_THRESHOLD: Record<ShakeSensitivity, number> = {
  high: 12.5,
  medium: 16.5,
  low: 21.5,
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
  const requiresPermission =
    isSupported && typeof (window.DeviceMotionEvent as any)?.requestPermission === 'function';

  const [enabled, setEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ENABLED_KEY);
      if (saved !== null) return saved === 'true';
    } catch {}
    // Auto-enable on browsers that don't require iOS explicit motion permission gesture
    return isSupported && !requiresPermission;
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

  const [shakeCount, setShakeCount] = useState<number>(0);
  const [lastIntensity, setLastIntensity] = useState<number>(0);
  const [lastTriggeredAt, setLastTriggeredAt] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onShakeSOSRef = useRef(onShakeSOS);
  onShakeSOSRef.current = onShakeSOS;

  const gravityRef = useRef<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 0 });
  const peaksRef = useRef<number[]>([]);
  const lastPeakAtRef = useRef<number>(0);
  const lastTriggerAtRef = useRef<number>(0);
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

      // Keep only shake peaks within the rolling window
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
    setErrorMsg(null);
    if (!isSupported) {
      setPermissionState('unsupported');
      setErrorMsg('Motion sensors are not available on this device/browser.');
      return false;
    }

    if (requiresPermission) {
      try {
        const response = await (window.DeviceMotionEvent as any).requestPermission();
        if (response !== 'granted') {
          setPermissionState('denied');
          setEnabled(false);
          setErrorMsg('Motion sensor access denied. Allow Motion & Orientation Access in Safari settings.');
          return false;
        }
        setPermissionState('granted');
      } catch (err: any) {
        setPermissionState('denied');
        setEnabled(false);
        setErrorMsg(err?.message || 'Unable to request iOS motion permission.');
        return false;
      }
    } else {
      setPermissionState('granted');
    }

    setEnabled(true);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'true');
    } catch {}
    return true;
  }, [isSupported, requiresPermission]);

  const disableShakeSOS = useCallback(() => {
    setEnabled(false);
    peaksRef.current = [];
    setShakeCount(0);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'false');
    } catch {}
  }, []);

  const simulateMultiShake = useCallback(() => {
    simTimersRef.current.forEach((t) => clearTimeout(t));
    simTimersRef.current = [];
    // Bypass 10s cooldown when user explicitly clicks Simulate for immediate testing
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
      let lx = 0;
      let ly = 0;
      let lz = 0;

      if (
        event.acceleration &&
        event.acceleration.x !== null &&
        event.acceleration.y !== null &&
        event.acceleration.z !== null
      ) {
        lx = event.acceleration.x;
        ly = event.acceleration.y;
        lz = event.acceleration.z;
      } else if (
        event.accelerationIncludingGravity &&
        event.accelerationIncludingGravity.x !== null &&
        event.accelerationIncludingGravity.y !== null &&
        event.accelerationIncludingGravity.z !== null
      ) {
        // Low-pass filter isolates gravity so static tilting never counts as shaking
        const alpha = 0.8;
        const rawX = event.accelerationIncludingGravity.x;
        const rawY = event.accelerationIncludingGravity.y;
        const rawZ = event.accelerationIncludingGravity.z;

        gravityRef.current.x = alpha * gravityRef.current.x + (1 - alpha) * rawX;
        gravityRef.current.y = alpha * gravityRef.current.y + (1 - alpha) * rawY;
        gravityRef.current.z = alpha * gravityRef.current.z + (1 - alpha) * rawZ;

        lx = rawX - gravityRef.current.x;
        ly = rawY - gravityRef.current.y;
        lz = rawZ - gravityRef.current.z;
      } else {
        return;
      }

      const magnitude = Math.sqrt(lx * lx + ly * ly + lz * lz);
      if (magnitude >= threshold) {
        registerShakePulse(magnitude, 'Shake SOS (3x Motion)');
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
        requiresPermission,
        permissionState,
        enabled,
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
