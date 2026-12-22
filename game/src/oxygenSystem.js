// Oxygen pocket volume derived from 5 water levels plus ~90s steady drain at Level 4 Crown.
import { BELL, CROWN_AIR_DRAIN_PER_SEC, CROWN_LEVEL, WATER_LEVELS } from './constants.js';

export function createOxygenSystem() {
  return {
    airFraction: 1.0,
    crownConsumed: 0,
    draining: false,
    warningIntensity: 0,
    depleted: false,
  };
}

export function baseAirForWaterY(waterY) {
  for (let i = 0; i < WATER_LEVELS.length - 1; i++) {
    const a = WATER_LEVELS[i];
    const b = WATER_LEVELS[i + 1];
    if (waterY <= a.y && waterY >= b.y) {
      const t = (a.y - waterY) / Math.max(1, a.y - b.y);
      return a.airFraction + (b.airFraction - a.airFraction) * t;
    }
  }
  if (waterY >= WATER_LEVELS[0].y) return WATER_LEVELS[0].airFraction;
  return WATER_LEVELS[CROWN_LEVEL].airFraction;
}

export function stepOxygenSystem(oxygen, water, dt, activePlay, escaped) {
  const pocketBase = baseAirForWaterY(water.y);
  const atCrown = water.y <= WATER_LEVELS[CROWN_LEVEL].y + 20;

  oxygen.draining = activePlay && !escaped && atCrown;
  if (oxygen.draining) {
    oxygen.crownConsumed = Math.min(pocketBase, oxygen.crownConsumed + CROWN_AIR_DRAIN_PER_SEC * dt);
  }

  const effective = Math.max(0, Math.min(1, pocketBase - oxygen.crownConsumed));
  oxygen.airFraction = effective;
  oxygen.depleted = effective <= 0.001;
  // Subtle red danger vignette begins under 50% air (L3 Chest+) and intensifies strongly under 30%.
  oxygen.warningIntensity = effective < 0.50 && !escaped ? Math.min(1, (0.50 - effective) / 0.42 + 0.22) : 0;
}

export function airPercent(oxygen) {
  return Math.max(0, Math.min(100, Math.round(oxygen.airFraction * 100)));
}

export function airPocketHeight(water) {
  return Math.max(0, water.y - BELL.crownY);
}
