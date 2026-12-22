// Bell list/tilt physics, visible hull rotation transforms, inverse hit-testing, and ballast sled backlash.
import { FIXTURES, WATER_LEVELS } from './constants.js';

export const BELL_PIVOT_X = 640;
export const BELL_PIVOT_Y = 386;

export function createTiltSystem() {
  return {
    listDeg: 0,
    targetListDeg: 0,
    renderAngleRad: 0, // counter-clockwise port lean (negative rad in canvas Y-down coords)
    renderScale: 1,
    visualSlope: 0,
    lampSwingRad: 0,
    sledX: 492,
    sledVel: 0,
    chocked: false,
    blocksCache: false,
    blocksSeaCock: false,
  };
}

export function targetListForWaterY(waterY) {
  for (let i = 0; i < WATER_LEVELS.length - 1; i++) {
    const a = WATER_LEVELS[i];
    const b = WATER_LEVELS[i + 1];
    if (waterY <= a.y && waterY >= b.y) {
      const t = (a.y - waterY) / Math.max(1, a.y - b.y);
      return a.listDeg + (b.listDeg - a.listDeg) * t;
    }
  }
  return waterY >= WATER_LEVELS[0].y ? WATER_LEVELS[0].listDeg : WATER_LEVELS[WATER_LEVELS.length - 1].listDeg;
}

export function chockBallastSled(tilt) {
  if (tilt.chocked) return false;
  tilt.chocked = true;
  tilt.sledVel = 180;
  return true;
}

export function stepTiltSystem(tilt, water, dt, instant = false) {
  tilt.targetListDeg = targetListForWaterY(water.y);
  tilt.listDeg = instant
    ? tilt.targetListDeg
    : tilt.listDeg + (tilt.targetListDeg - tilt.listDeg) * Math.min(1, dt * 3.8);

  // Visible whole-hull port lean (capped at 6.2 deg with gentle scale so hull never clips HUD/inv).
  const visDeg = Math.min(6.2, tilt.listDeg * 0.69);
  const rad = (visDeg * Math.PI) / 180;
  tilt.renderAngleRad = -rad;
  tilt.renderScale = 1 - rad * 1.18;
  tilt.visualSlope = Math.tan(rad);
  // Lamp hangs straight down in world space (cancels hull tilt + subtle sway).
  tilt.lampSwingRad = rad * 1.18;

  const rail = FIXTURES.ballastRail;
  const minX = rail.x1 + rail.sledW * 0.5;
  const maxX = rail.x2 - rail.sledW * 0.5;
  let desiredX = maxX;
  if (!tilt.chocked) {
    if (tilt.listDeg >= 6.4) desiredX = minX;
    else if (tilt.listDeg >= 4.0) desiredX = minX + 26;
    else if (tilt.listDeg >= 1.8) desiredX = maxX - 18;
    else desiredX = maxX - 4;
  }

  if (instant) {
    tilt.sledX = desiredX;
    tilt.sledVel = 0;
  } else {
    tilt.sledVel += (desiredX - tilt.sledX) * 18 * dt;
    tilt.sledVel *= Math.max(0, 1 - 6.5 * dt);
    tilt.sledX = Math.max(minX, Math.min(maxX, tilt.sledX + tilt.sledVel * dt));
    if (tilt.sledX === minX || tilt.sledX === maxX) tilt.sledVel = 0;
  }

  tilt.blocksCache = !tilt.chocked && tilt.sledX <= minX + 38;
  tilt.blocksSeaCock = !tilt.chocked && tilt.sledX <= minX + 10;
}

/** Applies the bell's visible port-list rotation + safe scale to a Canvas 2D context. */
export function applyBellTransform(ctx, tilt) {
  ctx.translate(BELL_PIVOT_X, BELL_PIVOT_Y);
  ctx.rotate(tilt.renderAngleRad);
  ctx.scale(tilt.renderScale, tilt.renderScale);
  ctx.translate(-BELL_PIVOT_X, -BELL_PIVOT_Y);
}

/** Inverts applyBellTransform so world-horizontal water renders level inside the tilted bell clip. */
export function applyInverseBellTransform(ctx, tilt) {
  ctx.translate(BELL_PIVOT_X, BELL_PIVOT_Y);
  ctx.scale(1 / tilt.renderScale, 1 / tilt.renderScale);
  ctx.rotate(-tilt.renderAngleRad);
  ctx.translate(-BELL_PIVOT_X, -BELL_PIVOT_Y);
}

/** Converts screen/logical pointer coordinates into rotated bell-local fixture coordinates. */
export function screenToBell(px, py, tilt) {
  const dx = (px - BELL_PIVOT_X) / tilt.renderScale;
  const dy = (py - BELL_PIVOT_Y) / tilt.renderScale;
  const c = Math.cos(-tilt.renderAngleRad);
  const s = Math.sin(-tilt.renderAngleRad);
  return { x: BELL_PIVOT_X + dx * c - dy * s, y: BELL_PIVOT_Y + dx * s + dy * c };
}

/** Projects bell-local fixture coordinates into rendered screen/logical coordinates. */
export function bellToScreen(bx, by, tilt) {
  const dx = bx - BELL_PIVOT_X;
  const dy = by - BELL_PIVOT_Y;
  const c = Math.cos(tilt.renderAngleRad);
  const s = Math.sin(tilt.renderAngleRad);
  return {
    x: BELL_PIVOT_X + (dx * c - dy * s) * tilt.renderScale,
    y: BELL_PIVOT_Y + (dx * s + dy * c) * tilt.renderScale,
  };
}

/** World-space horizontal waterline Y matching bell-center height (BELL_PIVOT_X, waterY). */
export function worldWaterY(waterY, tilt) {
  return BELL_PIVOT_Y + (waterY - BELL_PIVOT_Y) * tilt.renderScale * Math.cos(tilt.renderAngleRad);
}
