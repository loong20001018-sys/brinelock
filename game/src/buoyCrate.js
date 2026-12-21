// Lock 2: Tethered buoy-crate + sheer-pin catch; yields Hatch Dog-Key + Long Hook.
import { FIXTURES } from './constants.js';

export function createBuoyCrate() {
  return {
    chained: true,
    corkAttached: false,
    sheerPinSnapped: false,
    lidOpenAnim: 0,
    looted: false,
    snapPulse: 0,
  };
}

export function cutCrateChain(crateState) {
  if (!crateState.chained) return false;
  crateState.chained = false;
  return true;
}

export function attachCorkFloat(crateState) {
  if (crateState.corkAttached) return false;
  crateState.corkAttached = true;
  return true;
}

export function lootBuoyCrate(crateState) {
  if (!crateState.sheerPinSnapped || crateState.looted) return [];
  crateState.looted = true;
  return ['hatchKey', 'longHook'];
}

/**
 * Checks if buoyant upward force has lifted the crate into the mid-shelf sheer-pin catch.
 * Returns true on the exact frame the sheer-pin snaps!
 */
export function stepBuoyCrate(crateState, buoyCrateBody, dt) {
  let snappedNow = false;
  if (!crateState.sheerPinSnapped && !crateState.chained && crateState.corkAttached) {
    const crateTopY = buoyCrateBody.y - buoyCrateBody.h * 0.5;
    const catchBottomY = FIXTURES.sheerPin.y + FIXTURES.sheerPin.h;
    if (crateTopY <= catchBottomY + 32) {
      crateState.sheerPinSnapped = true;
      crateState.snapPulse = 1.0;
      snappedNow = true;
    }
  }

  const targetLid = crateState.sheerPinSnapped ? 1 : 0;
  crateState.lidOpenAnim += (targetLid - crateState.lidOpenAnim) * Math.min(1, dt * 7.5);
  crateState.snapPulse = Math.max(0, crateState.snapPulse - dt * 1.4);
  return snappedNow;
}
