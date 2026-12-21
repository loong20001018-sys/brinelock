// Continuous water-level physics, valve inflow/blowdown easing, and meniscus wave harmonics.
import { BELL, WATER_LEVELS } from './constants.js';

export function createWaterSystem() {
  return {
    targetLevel: 0,
    y: WATER_LEVELS[0].y,
    velocity: 0,
    inflowRate: 0,
    blowdownPulse: 0,
    wavePhase: 0,
    waveAmp: 2.2,
    splashEnergy: 0,
    /** Normalized fill 0 (dry floor) .. 1 (crown ceiling). */
    fillFraction: 0,
  };
}

export function setWaterLevel(water, level, instant = false) {
  const clamped = Math.max(0, Math.min(WATER_LEVELS.length - 1, level));
  const prevTarget = water.targetLevel;
  water.targetLevel = clamped;
  const targetY = WATER_LEVELS[clamped].y;
  if (instant) {
    water.y = targetY;
    water.velocity = 0;
    water.inflowRate = 0;
    water.blowdownPulse = 0;
    water.waveAmp = clamped === 0 ? 1.0 : 4.2;
    water.splashEnergy = 0;
  } else if (clamped > prevTarget) {
    water.inflowRate = 1.0;
    water.splashEnergy = 1.0;
    water.waveAmp = 9.5;
  } else if (clamped < prevTarget) {
    water.blowdownPulse = 1.0;
    water.splashEnergy = 0.85;
    water.waveAmp = 8.0;
  }
  updateFillFraction(water);
}

export function stepWaterSystem(water, dt) {
  const targetY = WATER_LEVELS[water.targetLevel].y;
  const diff = targetY - water.y;
  const absDiff = Math.abs(diff);

  // Smooth spring-damped inflow/outflow easing toward target water height.
  if (absDiff > 0.35) {
    const dir = Math.sign(diff);
    const desiredSpeed = Math.min(135, Math.max(22, absDiff * 2.15)) * dir;
    water.velocity += (desiredSpeed - water.velocity) * Math.min(1, dt * 6.5);
    water.y += water.velocity * dt;
    if ((dir < 0 && water.y < targetY) || (dir > 0 && water.y > targetY)) {
      water.y = targetY;
      water.velocity *= 0.2;
    }
    water.inflowRate = dir < 0 ? Math.min(1, absDiff / 60) : 0;
  } else {
    water.y = targetY;
    water.velocity *= Math.max(0, 1 - dt * 10);
    water.inflowRate = Math.max(0, water.inflowRate - dt * 2.8);
  }

  water.blowdownPulse = Math.max(0, water.blowdownPulse - dt * 1.35);
  water.splashEnergy = Math.max(0, water.splashEnergy - dt * 1.1);

  const restAmp = water.targetLevel === 0 && water.y > BELL.floorY - 4 ? 0.9 : 3.8;
  water.waveAmp += (restAmp - water.waveAmp) * Math.min(1, dt * 2.2);
  water.wavePhase += dt * (2.3 + water.splashEnergy * 2.4);

  updateFillFraction(water);
}

function updateFillFraction(water) {
  const span = BELL.floorY - BELL.crownY;
  water.fillFraction = Math.max(0, Math.min(1, (BELL.floorY - water.y) / span));
}

/** Exact meniscus surface Y at horizontal pixel x inside the bell. */
export function waterSurfaceAt(water, x) {
  const nx = (x - BELL.innerLeft) / (BELL.innerRight - BELL.innerLeft);
  const w1 = Math.sin(nx * Math.PI * 4.5 + water.wavePhase) * water.waveAmp;
  const w2 = Math.cos(nx * Math.PI * 9.0 - water.wavePhase * 1.45) * (water.waveAmp * 0.38);
  return water.y + w1 + w2;
}

/** How far below the waterline a given Y coordinate lies (> 0 means underwater). */
export function depthBelowWater(water, y) {
  return y - water.y;
}

/** Nearest effective discrete level from current continuous water height. */
export function effectiveWaterLevel(water) {
  let best = 0;
  let bestDist = Infinity;
  for (const spec of WATER_LEVELS) {
    const d = Math.abs(water.y - spec.y);
    if (d < bestDist) {
      bestDist = d;
      best = spec.level;
    }
  }
  return best;
}
