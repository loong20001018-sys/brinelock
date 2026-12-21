// Oxygen pocket volume derived from water height plus steady respiration drain at Level 3 Crown.
import { BELL, CROWN_AIR_DRAIN_PER_SEC, WATER_LEVELS } from './constants.js';

export function createOxygenSystem() {
  return {
    /** Remaining air fraction 0..1 (displayed as 0..100%). */
    airFraction: 1.0,
    /** Cumulative oxygen consumed while compressed at Level 3 Crown. */
    crownConsumed: 0,
    draining: false,
    warningIntensity: 0,
    depleted: false,
  };
}

export function baseAirForWaterY(waterY) {
  // Piecewise-linear map matching WATER_LEVELS[0..3] air fractions exactly.
  for (let i = 0; i < WATER_LEVELS.length - 1; i++) {
    const a = WATER_LEVELS[i];
    const b = WATER_LEVELS[i + 1];
    if (waterY <= a.y && waterY >= b.y) {
      const t = (a.y - waterY) / Math.max(1, a.y - b.y);
      return a.airFraction + (b.airFraction - a.airFraction) * t;
    }
  }
  if (waterY >= WATER_LEVELS[0].y) return WATER_LEVELS[0].airFraction;
  return WATER_LEVELS[WATER_LEVELS.length - 1].airFraction;
}

export function stepOxygenSystem(oxygen, water, dt, activePlay, escaped) {
  const pocketBase = baseAirForWaterY(water.y);
  const atCrown = water.y <= WATER_LEVELS[3].y + 22;

  oxygen.draining = activePlay && !escaped && atCrown;
  if (oxygen.draining) {
    oxygen.crownConsumed = Math.min(pocketBase, oxygen.crownConsumed + CROWN_AIR_DRAIN_PER_SEC * dt);
  }

  // If the player blows down from Crown, air pocket expands again with small retained loss.
  const effective = Math.max(0, Math.min(1, pocketBase - oxygen.crownConsumed));
  oxygen.airFraction = effective;
  oxygen.depleted = effective <= 0.001;

  // Low-air screen warning intensity ramps up below 30% air.
  if (effective < 0.30 && !escaped) {
    oxygen.warningIntensity = Math.min(1, (0.30 - effective) / 0.24);
  } else {
    oxygen.warningIntensity = 0;
  }
}

export function airPercent(oxygen) {
  return Math.max(0, Math.min(100, Math.round(oxygen.airFraction * 100)));
}

export function airPocketHeight(water) {
  return Math.max(0, water.y - BELL.crownY);
}
