import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_SHAKE_CONFIG,
  MotionSample,
  ShakeDetector,
  ShakeSensitivity,
} from '../utils/shakeDetector';

export type { ShakeSensitivity };

interface ShakeSOSContextValue {
  isSupported: boolean;
  isSecureContext: boolean;
  requiresPermission: boolean;
  permissionState: 'prompt' | 'granted' | 'denied' | 'unsupported';
  enabled: boolean;
  isPageVisible: boolean;
  sensorActive: boolean;
  liveReading: number;
  shakeCount: number;
  requiredShakes: number;
  sensitivity: ShakeSensitivity;
  countdownDuration: number;
  countdownRemaining: number | null;
  isCountingDown: boolean;
  testMode: boolean;
  testTriggeredAt: number | null;
  lastIntensity: number;
  lastTriggeredAt: number | null;
  errorMsg: string | null;
  enableShakeSOS: () => Promise<boolean>;
  disableShakeSOS: () => void;
  setSensitivity: (level: ShakeSensitivity) => void;
  setCountdownDuration: (seconds: number) => void;
  setTestMode: (active: boolean) => void;
  clearTestFeedback: () => void;
  cancelCountdown: () => void;
  simulateMultiShake: () => void;
}

const STORAGE_ENABLED_KEY = 'suraksha_shake_sos_enabled';
const STORAGE_SENSITIVITY_KEY = 'suraksha_shake_sos_sensitivity';
const STORAGE_COUNTDOWN_KEY = 'suraksha_shake_sos_countdown';

const DEFAULT_COUNTDOWN_SECONDS = 4;

const ShakeSOSContext = createContext<ShakeSOSContextValue | null>(null);

interface ShakeSOSProviderProps {
  children: React.ReactNode;
  onShakeSOS: () => void;
  isSOSActive?: boolean;
}

export const ShakeSOSProvider: React.FC<ShakeSOSProviderProps> = ({
  children,
  onShakeSOS,
  isSOSActive = false,
}) => {
  const isSupported =
    typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
  const isSecureContext =
    typeof window !== 'undefined' ? window.isSecureContext : true;
  const requiresPermission =
    isSupported &&
    typeof (window.DeviceMotionEvent as any)?.requestPermission === 'function';

  const [enabled, setEnabled] = useState<boolean>(() => {
    // On iOS 13+, requestPermission() resets every page load, so never auto-mark active before user tap
    if (!isSupported || requiresPermission) return false;
    try {
      const saved = localStorage.getItem(STORAGE_ENABLED_KEY);
      if (saved !== null) return saved === 'true';
    } catch {}
    // Auto-arm on non-iOS browsers so violent shake works immediately upon visiting
    return true;
  });

  const [permissionState, setPermissionState] = useState<
    'prompt' | 'granted' | 'denied' | 'unsupported'
  >(() => {
    if (!isSupported) return 'unsupported';
    return requiresPermission ? 'prompt' : 'granted';
  });

  const [sensitivity, setSensitivityState] = useState<ShakeSensitivity>(() => {
    try {
      const saved = localStorage.getItem(
        STORAGE_SENSITIVITY_KEY
      ) as ShakeSensitivity;
      if (saved === 'high' || saved === 'medium' || saved === 'low') {
        return saved;
      }
    } catch {}
    return 'medium';
  });

  const [countdownDuration, setCountdownDurationState] = useState<number>(
    () => {
      try {
        const saved = Number(localStorage.getItem(STORAGE_COUNTDOWN_KEY));
        if (saved >= 2 && saved <= 10) return saved;
      } catch {}
      return DEFAULT_COUNTDOWN_SECONDS;
    }
  );

  const [isPageVisible, setIsPageVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [liveReading, setLiveReading] = useState<number>(0);
  const [shakeCount, setShakeCount] = useState<number>(0);
  const [lastIntensity, setLastIntensity] = useState<number>(0);
  const [lastTriggeredAt, setLastTriggeredAt] = useState<number | null>(null);
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(
    null
  );
  const [testMode, setTestModeState] = useState<boolean>(false);
  const [testTriggeredAt, setTestTriggeredAt] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      return 'HTTPS required on mobile phones for shake sensors (http:// LAN blocks accelerometer access).';
    }
    return null;
  });

  const onShakeSOSRef = useRef(onShakeSOS);
  onShakeSOSRef.current = onShakeSOS;

  const isSOSActiveRef = useRef(isSOSActive);
  isSOSActiveRef.current = isSOSActive;

  const testModeRef = useRef(testMode);
  testModeRef.current = testMode;

  const countdownDurationRef = useRef(countdownDuration);
  countdownDurationRef.current = countdownDuration;

  const detectorRef = useRef<ShakeDetector>(
    new ShakeDetector({
      ...DEFAULT_SHAKE_CONFIG,
      sensitivity,
    })
  );

  const lastUiSyncRef = useRef<number>(0);
  const sensorActiveRef = useRef<boolean>(false);
  const decayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const simTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pendingSourceRef = useRef<string>('Shake-to-SOS (3x Vigorous Motion)');

  const setSensitivity = useCallback((level: ShakeSensitivity) => {
    setSensitivityState(level);
    detectorRef.current.updateConfig({ sensitivity: level });
    try {
      localStorage.setItem(STORAGE_SENSITIVITY_KEY, level);
    } catch {}
  }, []);

  const setCountdownDuration = useCallback((seconds: number) => {
    const clamped = Math.max(2, Math.min(10, Math.round(seconds)));
    setCountdownDurationState(clamped);
    try {
      localStorage.setItem(STORAGE_COUNTDOWN_KEY, String(clamped));
    } catch {}
  }, []);

  const clearCountdownTimer = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const dispatchEmergencySOS = useCallback((sourceLabel: string) => {
    const now = Date.now();
    setLastTriggeredAt(now);
    setShakeCount(0);

    try {
      sessionStorage.setItem('suraksha_sos_trigger_source', sourceLabel);
    } catch {}

    try {
      navigator.vibrate?.([140, 60, 140, 60, 260]);
    } catch {}

    onShakeSOSRef.current();
  }, []);

  const startEmergencyCountdown = useCallback(
    (sourceLabel: string) => {
      if (isSOSActiveRef.current || countdownIntervalRef.current) return;

      pendingSourceRef.current = sourceLabel;
      const totalSeconds = countdownDurationRef.current;
      setCountdownRemaining(totalSeconds);

      try {
        navigator.vibrate?.([100, 60, 100]);
      } catch {}

      let remaining = totalSeconds;
      countdownIntervalRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearCountdownTimer();
          setCountdownRemaining(null);
          dispatchEmergencySOS(pendingSourceRef.current);
        } else {
          setCountdownRemaining(remaining);
        }
      }, 1000);
    },
    [clearCountdownTimer, dispatchEmergencySOS]
  );

  const cancelCountdown = useCallback(() => {
    clearCountdownTimer();
    setCountdownRemaining(null);
    detectorRef.current.reset(false);
    setShakeCount(0);
    try {
      navigator.vibrate?.(40);
    } catch {}
  }, [clearCountdownTimer]);

  const clearTestFeedback = useCallback(() => {
    setTestTriggeredAt(null);
  }, []);

  const setTestMode = useCallback((active: boolean) => {
    setTestModeState(active);
    setTestTriggeredAt(null);
    detectorRef.current.reset(true);
    setShakeCount(0);
  }, []);

  const handleDetectionResult = useCallback(
    (
      sample: MotionSample,
      sourceLabel = 'Shake-to-SOS (3x Vigorous Motion)'
    ) => {
      const result = detectorRef.current.processSample(sample);
      if (!result.hasData) return;

      const now = sample.timestamp;

      if (!sensorActiveRef.current) {
        sensorActiveRef.current = true;
        setSensorActive(true);
      }

      if (now - lastUiSyncRef.current > 180) {
        lastUiSyncRef.current = now;
        setLiveReading(Math.round(result.metric * 10) / 10);
      }

      if (result.pulseRegistered) {
        setLastIntensity(Math.round(result.metric * 10) / 10);
        setShakeCount(result.shakeCount);

        try {
          navigator.vibrate?.(45);
        } catch {}

        if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
        decayTimerRef.current = setTimeout(() => {
          setShakeCount(detectorRef.current.getShakeCount());
        }, DEFAULT_SHAKE_CONFIG.windowMs + 150);
      }

      if (result.triggered) {
        if (testModeRef.current) {
          setTestTriggeredAt(Date.now());
          setShakeCount(DEFAULT_SHAKE_CONFIG.requiredPulses);
          try {
            navigator.vibrate?.([60, 40, 60]);
          } catch {}
          if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
          decayTimerRef.current = setTimeout(() => {
            setShakeCount(0);
          }, 2200);
        } else {
          startEmergencyCountdown(sourceLabel);
        }
      }
    },
    [startEmergencyCountdown]
  );

  const enableShakeSOS = useCallback(async () => {
    if (!isSecureContext) {
      setErrorMsg(
        'HTTPS required on mobile phones: open Suraksha over HTTPS instead of http://.'
      );
    } else {
      setErrorMsg(null);
    }

    if (!isSupported) {
      setPermissionState('unsupported');
      setErrorMsg('Motion sensors (DeviceMotion) are not supported on this browser.');
      return false;
    }

    if (requiresPermission) {
      try {
        const response = await (
          window.DeviceMotionEvent as any
        ).requestPermission();
        if (response !== 'granted') {
          setPermissionState('denied');
          setEnabled(false);
          setErrorMsg(
            'Motion sensor permission denied. Enable Motion & Orientation Access in Safari Settings.'
          );
          return false;
        }
        setPermissionState('granted');
      } catch (err: any) {
        setPermissionState('denied');
        setEnabled(false);
        setErrorMsg(
          err?.message ||
            'Unable to request motion permission. Ensure HTTPS is active.'
        );
        return false;
      }
    } else {
      setPermissionState('granted');
    }

    detectorRef.current.reset(true);
    setShakeCount(0);
    setEnabled(true);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'true');
    } catch {}
    return true;
  }, [isSupported, isSecureContext, requiresPermission]);

  const disableShakeSOS = useCallback(() => {
    clearCountdownTimer();
    setCountdownRemaining(null);
    setEnabled(false);
    setSensorActive(false);
    sensorActiveRef.current = false;
    detectorRef.current.reset(true);
    setShakeCount(0);
    try {
      localStorage.setItem(STORAGE_ENABLED_KEY, 'false');
    } catch {}
  }, [clearCountdownTimer]);

  /**
   * Simulates a 3x vigorous back-and-forth shake pattern through the real ShakeDetector.
   * Automatically runs in safe Test Mode (never dispatches a real emergency SMS/WhatsApp).
   */
  const simulateMultiShake = useCallback(() => {
    simTimersRef.current.forEach((t) => clearTimeout(t));
    simTimersRef.current = [];
    detectorRef.current.reset(true);
    setShakeCount(0);
    setTestModeState(true);
    testModeRef.current = true;
    setTestTriggeredAt(null);

    const syntheticFrames: Array<{
      delay: number;
      ax: number;
      ay: number;
      az: number;
      rot: number;
    }> = [
      { delay: 0, ax: 22, ay: 4, az: 2, rot: 190 },
      { delay: 110, ax: -18, ay: -3, az: -1, rot: 175 },
      { delay: 240, ax: 24, ay: 5, az: 2, rot: 210 },
      { delay: 360, ax: -21, ay: -4, az: -2, rot: 195 },
      { delay: 500, ax: 26, ay: 6, az: 3, rot: 225 },
    ];

    syntheticFrames.forEach((frame) => {
      const timer = setTimeout(() => {
        handleDetectionResult(
          {
            acceleration: { x: frame.ax, y: frame.ay, z: frame.az },
            accelerationIncludingGravity: {
              x: frame.ax,
              y: frame.ay,
              z: 9.81 + frame.az,
            },
            rotationRate: {
              alpha: frame.rot,
              beta: frame.rot * 0.4,
              gamma: frame.rot * 0.3,
            },
            timestamp: Date.now(),
          },
          'Simulated 3x Shake Test'
        );
      }, frame.delay);
      simTimersRef.current.push(timer);
    });
  }, [handleDetectionResult]);

  // Handle page visibility changes (reset motion buffer when backgrounded/restored)
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      const visible = !document.hidden;
      setIsPageVisible(visible);
      detectorRef.current.reset(false);
      setShakeCount(0);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Register a single DeviceMotion listener when armed and permitted
  useEffect(() => {
    if (
      !enabled ||
      !isSupported ||
      permissionState !== 'granted' ||
      !isPageVisible ||
      countdownRemaining !== null ||
      isSOSActive
    ) {
      return;
    }

    detectorRef.current.updateConfig({ sensitivity });

    const handleDeviceMotion = (event: DeviceMotionEvent) => {
      handleDetectionResult(
        {
          acceleration: event.acceleration,
          accelerationIncludingGravity: event.accelerationIncludingGravity,
          rotationRate: event.rotationRate,
          timestamp: Date.now(),
        },
        'Shake-to-SOS (3x Vigorous Motion)'
      );
    };

    window.addEventListener('devicemotion', handleDeviceMotion);
    return () => {
      window.removeEventListener('devicemotion', handleDeviceMotion);
    };
  }, [
    enabled,
    isSupported,
    permissionState,
    isPageVisible,
    sensitivity,
    countdownRemaining,
    isSOSActive,
    handleDetectionResult,
  ]);

  useEffect(() => {
    return () => {
      if (decayTimerRef.current) clearTimeout(decayTimerRef.current);
      clearCountdownTimer();
      simTimersRef.current.forEach((t) => clearTimeout(t));
    };
  }, [clearCountdownTimer]);

  return (
    <ShakeSOSContext.Provider
      value={{
        isSupported,
        isSecureContext,
        requiresPermission,
        permissionState,
        enabled,
        isPageVisible,
        sensorActive,
        liveReading,
        shakeCount,
        requiredShakes: DEFAULT_SHAKE_CONFIG.requiredPulses,
        sensitivity,
        countdownDuration,
        countdownRemaining,
        isCountingDown: countdownRemaining !== null,
        testMode,
        testTriggeredAt,
        lastIntensity,
        lastTriggeredAt,
        errorMsg,
        enableShakeSOS,
        disableShakeSOS,
        setSensitivity,
        setCountdownDuration,
        setTestMode,
        clearTestFeedback,
        cancelCountdown,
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
