export type ShakeSensitivity = 'high' | 'medium' | 'low';

export interface MotionVector3 {
  x: number | null;
  y: number | null;
  z: number | null;
}

export interface RotationVector3 {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
}

export interface MotionSample {
  acceleration?: MotionVector3 | null;
  accelerationIncludingGravity?: MotionVector3 | null;
  rotationRate?: RotationVector3 | null;
  timestamp: number;
}

export interface ShakeDetectorConfig {
  sensitivity: ShakeSensitivity;
  requiredPulses: number;
  windowMs: number;
  interPulseDebounceMs: number;
  cooldownMs: number;
  requireDirectionReversal: boolean;
}

export interface ShakeDetectionResult {
  hasData: boolean;
  metric: number;
  rotationMetric: number;
  pulseRegistered: boolean;
  shakeCount: number;
  triggered: boolean;
  inCooldown: boolean;
}

// Calibrated acceleration thresholds (m/s^2) for Euclidean motion magnitude
export const SENSITIVITY_THRESHOLDS: Record<
  ShakeSensitivity,
  { accel: number; rotation: number }
> = {
  high: { accel: 12.5, rotation: 110 },
  medium: { accel: 16.5, rotation: 150 },
  low: { accel: 22.0, rotation: 200 },
};

export const DEFAULT_SHAKE_CONFIG: ShakeDetectorConfig = {
  sensitivity: 'medium',
  requiredPulses: 3,
  windowMs: 1800,
  interPulseDebounceMs: 160,
  cooldownMs: 10000,
  requireDirectionReversal: true,
};

function isFiniteVec3(
  v?: MotionVector3 | null
): v is { x: number; y: number; z: number } {
  return Boolean(
    v &&
      typeof v.x === 'number' &&
      Number.isFinite(v.x) &&
      typeof v.y === 'number' &&
      Number.isFinite(v.y) &&
      typeof v.z === 'number' &&
      Number.isFinite(v.z)
  );
}

function isFiniteRot3(
  r?: RotationVector3 | null
): r is { alpha: number; beta: number; gamma: number } {
  return Boolean(
    r &&
      typeof r.alpha === 'number' &&
      Number.isFinite(r.alpha) &&
      typeof r.beta === 'number' &&
      Number.isFinite(r.beta) &&
      typeof r.gamma === 'number' &&
      Number.isFinite(r.gamma)
  );
}

export class ShakeDetector {
  private config: ShakeDetectorConfig;
  private lastGravity: { x: number; y: number; z: number } | null = null;
  private peaks: number[] = [];
  private lastPeakAt = 0;
  private lastTriggerAt = 0;
  private lastPeakVector: { x: number; y: number; z: number } | null = null;
  private sawReversalSinceLastPeak = false;

  constructor(config: Partial<ShakeDetectorConfig> = {}) {
    this.config = { ...DEFAULT_SHAKE_CONFIG, ...config };
  }

  public updateConfig(partial: Partial<ShakeDetectorConfig>): void {
    this.config = { ...this.config, ...partial };
  }

  public getConfig(): ShakeDetectorConfig {
    return { ...this.config };
  }

  /**
   * Resets transient motion history (e.g. when tab goes background or feature is toggled).
   * Preserves cooldown timestamp unless forceClearCooldown is true.
   */
  public reset(forceClearCooldown = false): void {
    this.lastGravity = null;
    this.peaks = [];
    this.lastPeakAt = 0;
    this.lastPeakVector = null;
    this.sawReversalSinceLastPeak = false;
    if (forceClearCooldown) {
      this.lastTriggerAt = 0;
    }
  }

  public getShakeCount(now = Date.now()): number {
    this.peaks = this.peaks.filter((ts) => now - ts <= this.config.windowMs);
    return Math.min(this.config.requiredPulses, this.peaks.length);
  }

  public isInCooldown(now = Date.now()): boolean {
    return this.lastTriggerAt > 0 && now - this.lastTriggerAt < this.config.cooldownMs;
  }

  public processSample(sample: MotionSample): ShakeDetectionResult {
    const now = sample.timestamp;
    const inCooldown = this.isInCooldown(now);

    let hasData = false;
    let deltaMag = 0;
    let deltaVec = { x: 0, y: 0, z: 0 };

    if (isFiniteVec3(sample.accelerationIncludingGravity)) {
      hasData = true;
      const g = sample.accelerationIncludingGravity;
      if (this.lastGravity) {
        deltaVec = {
          x: g.x - this.lastGravity.x,
          y: g.y - this.lastGravity.y,
          z: g.z - this.lastGravity.z,
        };
        deltaMag = Math.sqrt(
          deltaVec.x * deltaVec.x +
            deltaVec.y * deltaVec.y +
            deltaVec.z * deltaVec.z
        );
      }
      this.lastGravity = { x: g.x, y: g.y, z: g.z };
    }

    let linearMag = 0;
    let linearVec = { x: 0, y: 0, z: 0 };
    let hasLinear = false;
    if (isFiniteVec3(sample.acceleration)) {
      hasData = true;
      hasLinear = true;
      const a = sample.acceleration;
      linearVec = { x: a.x, y: a.y, z: a.z };
      linearMag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    }

    let rotationMetric = 0;
    let hasRotation = false;
    if (isFiniteRot3(sample.rotationRate)) {
      hasData = true;
      hasRotation = true;
      const r = sample.rotationRate;
      rotationMetric = Math.sqrt(
        r.alpha * r.alpha + r.beta * r.beta + r.gamma * r.gamma
      );
    }

    if (!hasData) {
      return {
        hasData: false,
        metric: 0,
        rotationMetric: 0,
        pulseRegistered: false,
        shakeCount: this.getShakeCount(now),
        triggered: false,
        inCooldown,
      };
    }

    // Prefer true linear acceleration when hardware provides non-zero values;
    // fall back to gravity-delta when linear acceleration is unavailable or zeroed
    const useLinear = hasLinear && linearMag > 0.2;
    const activeVec = useLinear ? linearVec : deltaVec;
    const effectiveMetric = useLinear ? linearMag : deltaMag;

    // Track whether acceleration reversed direction since the previous peak
    if (this.lastPeakVector) {
      const dot =
        activeVec.x * this.lastPeakVector.x +
        activeVec.y * this.lastPeakVector.y +
        activeVec.z * this.lastPeakVector.z;
      if (dot < -1.0) {
        this.sawReversalSinceLastPeak = true;
      }
    }

    if (inCooldown) {
      return {
        hasData: true,
        metric: effectiveMetric,
        rotationMetric,
        pulseRegistered: false,
        shakeCount: 0,
        triggered: false,
        inCooldown: true,
      };
    }

    // Expire stale peaks outside the sliding time window
    this.peaks = this.peaks.filter((ts) => now - ts <= this.config.windowMs);
    if (this.peaks.length === 0) {
      this.lastPeakVector = null;
      this.sawReversalSinceLastPeak = false;
    }

    const thresholds = SENSITIVITY_THRESHOLDS[this.config.sensitivity];
    const meetsAccel = effectiveMetric >= thresholds.accel;
    const meetsStrongRotation =
      hasRotation &&
      rotationMetric >= thresholds.rotation &&
      effectiveMetric >= thresholds.accel * 0.72;

    // Filter low-rotation rhythmic bouncing (e.g., walking/jogging in pocket)
    // unless acceleration is overwhelmingly strong
    const likelyWalkingBounce =
      hasRotation &&
      rotationMetric > 0 &&
      rotationMetric < 45 &&
      effectiveMetric < thresholds.accel * 1.5;

    const qualifiesIntensity =
      (meetsAccel || meetsStrongRotation) && !likelyWalkingBounce;

    let pulseRegistered = false;
    let triggered = false;

    if (
      qualifiesIntensity &&
      now - this.lastPeakAt >= this.config.interPulseDebounceMs
    ) {
      const reversalOk =
        !this.config.requireDirectionReversal ||
        this.peaks.length === 0 ||
        this.sawReversalSinceLastPeak;

      if (reversalOk) {
        pulseRegistered = true;
        this.lastPeakAt = now;
        this.lastPeakVector = { ...activeVec };
        this.sawReversalSinceLastPeak = false;
        this.peaks.push(now);

        if (this.peaks.length >= this.config.requiredPulses) {
          triggered = true;
          this.lastTriggerAt = now;
          this.peaks = [];
          this.lastPeakVector = null;
          this.sawReversalSinceLastPeak = false;
        }
      }
    }

    return {
      hasData: true,
      metric: effectiveMetric,
      rotationMetric,
      pulseRegistered,
      shakeCount: triggered
        ? this.config.requiredPulses
        : Math.min(this.config.requiredPulses, this.peaks.length),
      triggered,
      inCooldown: false,
    };
  }
}
