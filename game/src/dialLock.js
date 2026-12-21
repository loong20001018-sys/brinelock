// Rotary 12-stop brass pressure dial: Lock 1 (3-stop tumbler code) + Lock 3 (12 / EQ mark).
import { DIAL_CODE, DIAL_EQUALIZE_STOP } from './constants.js';

export function createDialLock() {
  return {
    currentStop: 12,
    angle: stopToAngle(12),
    targetAngle: stopToAngle(12),
    enteredStops: [],
    lock1Solved: false,
    equalizeTriggered: false,
    dragging: false,
    flashError: 0,
    flashSuccess: 0,
    pendingLatchTimer: 0,
    pendingLatchArmed: false,
    /** Highlighted code stops shown on bezel when bobber aligns or in dial shot. */
    highlightCode: false,
  };
}

/** Converts dial stop 1..12 into radians where 12 sits straight up (-PI/2). */
export function stopToAngle(stop) {
  const normalized = ((stop - 12) % 12 + 12) % 12;
  return -Math.PI / 2 + (normalized / 12) * Math.PI * 2;
}

/** Converts pointer angle around dial center into nearest integer stop 1..12. */
export function angleToStop(rad) {
  const fromTop = rad + Math.PI / 2;
  const wrapped = ((fromTop % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const idx = Math.round((wrapped / (Math.PI * 2)) * 12) % 12;
  return idx === 0 ? 12 : idx;
}

export function stepDialLock(dial, dt, onAutoLatch) {
  // Shortest angular spring toward target stop angle.
  let diff = dial.targetAngle - dial.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  dial.angle += diff * Math.min(1, dt * 16);

  dial.flashError = Math.max(0, dial.flashError - dt * 2.2);
  dial.flashSuccess = Math.max(0, dial.flashSuccess - dt * 1.8);

  if (dial.pendingLatchArmed && !dial.dragging) {
    dial.pendingLatchTimer -= dt;
    if (dial.pendingLatchTimer <= 0) {
      dial.pendingLatchArmed = false;
      if (onAutoLatch) onAutoLatch(dial.currentStop);
    }
  }
}

export function setDialStop(dial, stop, armAutoLatch = false) {
  const s = ((stop - 1) % 12 + 12) % 12 + 1;
  const changed = s !== dial.currentStop;
  dial.currentStop = s;
  dial.targetAngle = stopToAngle(s);
  if (armAutoLatch) {
    dial.pendingLatchArmed = true;
    dial.pendingLatchTimer = 0.52;
  }
  return changed;
}

export function rotateDialBy(dial, delta) {
  const next = ((dial.currentStop - 1 + delta) % 12 + 12) % 12 + 1;
  setDialStop(dial, next, true);
  return next;
}

/**
 * Latches the dial's current stop against either Lock 1 (3-stop sequence)
 * or Lock 3 (12 / EQ equalize mark when crown hatch dogs are released).
 */
export function commitDialStop(dial, { canSolveLock1, canEqualizeHatch }) {
  dial.pendingLatchArmed = false;

  // Lock 3: equalize mark 12 blows the crown hatch once dogs are released.
  if (canEqualizeHatch && dial.currentStop === DIAL_EQUALIZE_STOP) {
    dial.equalizeTriggered = true;
    dial.flashSuccess = 1.0;
    return { kind: 'equalized', stop: dial.currentStop };
  }

  // Lock 1: 3-stop combination (3 -> 8 -> 11).
  if (!dial.lock1Solved && canSolveLock1) {
    const expected = DIAL_CODE[dial.enteredStops.length];
    if (dial.currentStop === expected) {
      dial.enteredStops.push(dial.currentStop);
      dial.flashSuccess = 0.7;
      if (dial.enteredStops.length === DIAL_CODE.length) {
        dial.lock1Solved = true;
        dial.flashSuccess = 1.0;
        return { kind: 'lock1_solved', stop: dial.currentStop };
      }
      return { kind: 'tumbler_match', stop: dial.currentStop, count: dial.enteredStops.length };
    }
    // Wrong stop resets sequence cleanly (unless it matches first code stop!).
    if (dial.currentStop === DIAL_CODE[0]) {
      dial.enteredStops = [DIAL_CODE[0]];
      dial.flashSuccess = 0.6;
      return { kind: 'tumbler_match', stop: dial.currentStop, count: 1 };
    }
    dial.enteredStops = [];
    dial.flashError = 1.0;
    return { kind: 'tumbler_reset', stop: dial.currentStop };
  }

  return { kind: 'idle_turn', stop: dial.currentStop };
}
