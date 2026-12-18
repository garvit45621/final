import test from 'node:test';
import assert from 'node:assert/strict';
import { ShakeDetector, DEFAULT_SHAKE_CONFIG } from '../src/utils/shakeDetector.ts';

test('1. Vigorous repeated shaking triggers SOS when enabled', () => {
  const detector = new ShakeDetector({ ...DEFAULT_SHAKE_CONFIG, sensitivity: 'medium' });
  const t0 = 10000;

  const frames = [
    { ts: t0, ax: 22, ay: 3, az: 1, rot: 190 },
    { ts: t0 + 100, ax: -20, ay: -2, az: -1, rot: 185 }, // direction reversal
    { ts: t0 + 220, ax: 24, ay: 4, az: 2, rot: 200 },   // pulse 2
    { ts: t0 + 340, ax: -23, ay: -3, az: -2, rot: 195 }, // direction reversal
    { ts: t0 + 480, ax: 25, ay: 5, az: 2, rot: 215 },   // pulse 3 -> trigger!
  ];

  let triggeredCount = 0;
  for (const f of frames) {
    const res = detector.processSample({
      acceleration: { x: f.ax, y: f.ay, z: f.az },
      accelerationIncludingGravity: { x: f.ax, y: f.ay, z: 9.81 + f.az },
      rotationRate: { alpha: f.rot, beta: f.rot * 0.4, gamma: 20 },
      timestamp: f.ts,
    });
    if (res.triggered) triggeredCount += 1;
  }

  assert.equal(triggeredCount, 1, 'Should trigger exactly once on 3x vigorous shake');
});

test('2. Normal walking (rhythmic vertical bounce, low rotation) does NOT trigger SOS', () => {
  const detector = new ShakeDetector({ ...DEFAULT_SHAKE_CONFIG, sensitivity: 'medium' });
  const t0 = 20000;
  let triggered = false;

  // Simulate 20 steps of walking/jogging (~2Hz vertical bounce, low wrist rotation)
  for (let i = 0; i < 20; i++) {
    const sign = i % 2 === 0 ? 1 : -1;
    const res = detector.processSample({
      acceleration: { x: 1.5 * sign, y: 12.0 * sign, z: 2.0 * sign },
      accelerationIncludingGravity: { x: 1.5 * sign, y: 12.0 * sign, z: 9.81 + 2.0 * sign },
      rotationRate: { alpha: 18, beta: 12, gamma: 10 },
      timestamp: t0 + i * 250,
    });
    if (res.triggered) triggered = true;
  }

  assert.equal(triggered, false, 'Normal walking must not trigger Shake-to-SOS');
});

test('3. Minor phone movements and single pick-up impulse do NOT trigger SOS', () => {
  const detector = new ShakeDetector({ ...DEFAULT_SHAKE_CONFIG, sensitivity: 'high' });
  const t0 = 30000;
  let triggered = false;

  // Single pick-up spike followed by gentle handling
  const samples = [
    { ts: t0, ax: 14, ay: 6, az: 4, rot: 90 },
    { ts: t0 + 200, ax: 2, ay: 1, az: 0.5, rot: 20 },
    { ts: t0 + 400, ax: -1, ay: 0.5, az: 0.2, rot: 15 },
    { ts: t0 + 600, ax: 3, ay: -1, az: 1, rot: 25 },
  ];

  for (const s of samples) {
    const res = detector.processSample({
      acceleration: { x: s.ax, y: s.ay, z: s.az },
      rotationRate: { alpha: s.rot, beta: 10, gamma: 10 },
      timestamp: s.ts,
    });
    if (res.triggered) triggered = true;
  }

  assert.equal(triggered, false, 'Picking up phone or minor movements must not trigger SOS');
});

test('4. Repeated pulses WITHOUT direction reversal do NOT trigger SOS', () => {
  const detector = new ShakeDetector({
    ...DEFAULT_SHAKE_CONFIG,
    sensitivity: 'medium',
    requireDirectionReversal: true,
  });
  const t0 = 40000;
  let triggered = false;

  // All impulses in the exact same +X direction (e.g., tapping/bumping against a bag)
  for (let i = 0; i < 6; i++) {
    const res = detector.processSample({
      acceleration: { x: 20, y: 1, z: 0 },
      rotationRate: { alpha: 180, beta: 20, gamma: 10 },
      timestamp: t0 + i * 220,
    });
    if (res.triggered) triggered = true;
  }

  assert.equal(triggered, false, 'Same-direction bumps without reversal must not trigger SOS');
});

test('5. Cooldown period prevents duplicate SOS triggers from continuous shaking', () => {
  const detector = new ShakeDetector({
    ...DEFAULT_SHAKE_CONFIG,
    sensitivity: 'medium',
    cooldownMs: 10000,
  });
  const t0 = 50000;
  let triggerCount = 0;

  // Continuous vigorous shaking for 3 seconds (15 frames at 200ms)
  for (let i = 0; i < 15; i++) {
    const sign = i % 2 === 0 ? 1 : -1;
    const res = detector.processSample({
      acceleration: { x: 25 * sign, y: 5 * sign, z: 2 * sign },
      rotationRate: { alpha: 210, beta: 90, gamma: 50 },
      timestamp: t0 + i * 200,
    });
    if (res.triggered) triggerCount += 1;
  }

  assert.equal(triggerCount, 1, 'Cooldown must prevent duplicate triggers during continuous shake');
  assert.equal(detector.isInCooldown(t0 + 5000), true);
  assert.equal(detector.isInCooldown(t0 + 12000), false);
});

test('6. Missing, null, or NaN sensor data is handled gracefully without throwing', () => {
  const detector = new ShakeDetector();

  const res1 = detector.processSample({
    acceleration: null,
    accelerationIncludingGravity: null,
    rotationRate: null,
    timestamp: 60000,
  });
  assert.equal(res1.hasData, false);
  assert.equal(res1.triggered, false);

  const res2 = detector.processSample({
    acceleration: { x: NaN, y: null, z: 0 },
    accelerationIncludingGravity: { x: null, y: null, z: null },
    rotationRate: { alpha: null, beta: 0, gamma: 0 },
    timestamp: 60100,
  });
  assert.equal(res2.hasData, false);
  assert.equal(res2.triggered, false);
});

test('7. Works on devices where linear acceleration is null using accelerationIncludingGravity delta', () => {
  const detector = new ShakeDetector({ ...DEFAULT_SHAKE_CONFIG, sensitivity: 'medium' });
  const t0 = 70000;

  // Initialize baseline gravity
  detector.processSample({
    acceleration: { x: null, y: null, z: null },
    accelerationIncludingGravity: { x: 0, y: 0, z: 9.81 },
    rotationRate: null,
    timestamp: t0,
  });

  const gravFrames = [
    { ts: t0 + 100, x: 20, y: 2, z: 9.81 },
    { ts: t0 + 200, x: -20, y: -2, z: 9.81 },
    { ts: t0 + 380, x: 22, y: 3, z: 9.81 },
    { ts: t0 + 500, x: -22, y: -3, z: 9.81 },
    { ts: t0 + 680, x: 24, y: 4, z: 9.81 },
  ];

  let triggered = false;
  for (const f of gravFrames) {
    const res = detector.processSample({
      acceleration: null,
      accelerationIncludingGravity: { x: f.x, y: f.y, z: f.z },
      rotationRate: null,
      timestamp: f.ts,
    });
    if (res.triggered) triggered = true;
  }

  assert.equal(triggered, true, 'Should trigger using accelerationIncludingGravity when linear acceleration is unavailable');
});

test('8. Reset clears in-progress shake count (e.g. on visibilitychange or countdown cancel)', () => {
  const detector = new ShakeDetector({ ...DEFAULT_SHAKE_CONFIG, sensitivity: 'medium' });
  const t0 = 80000;

  detector.processSample({
    acceleration: { x: 22, y: 0, z: 0 },
    rotationRate: { alpha: 190, beta: 0, gamma: 0 },
    timestamp: t0,
  });
  assert.equal(detector.getShakeCount(t0 + 50), 1);

  detector.reset(false);
  assert.equal(detector.getShakeCount(t0 + 100), 0);
});
