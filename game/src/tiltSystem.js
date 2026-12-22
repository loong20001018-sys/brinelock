// Bell list/tilt physics & sliding iron ballast sled backlash system.
import { FIXTURES, WATER_LEVELS } from './constants.js';

export function createTiltSystem() {
  return {
    listDeg: 0,
    targetListDeg: 0,
    visualSlope: 0, // dy/dx of relative waterline inside bell
    lampSwingRad: 0,
    sledX: 486, // center X of ballast sled on floor rail (384=port jam, 412=cache block, 492=starboard)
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
  if (waterY >= WATER_LEVELS[0].y) return WATER_LEVELS[0].listDeg;
  return WATER_LEVELS[WATER_LEVELS.length - 1].listDeg;
}

export function chockBallastSled(tilt) {
  if (tilt.chocked) return false;
  tilt.chocked = true;
  tilt.sledVel = 180;
  return true;
}

export function stepTiltSystem(tilt, water, dt, instant = false) {
  tilt.targetListDeg = targetListForWaterY(water.y);
  if (instant) {
    tilt.listDeg = tilt.targetListDeg;
  } else {
    tilt.listDeg += (tilt.targetListDeg - tilt.listDeg) * Math.min(1, dt * 3.8);
  }

  // Relative waterline tilts port-high (left Y smaller, right Y larger) as bell lists to port.
  const clampedDeg = Math.min(6.4, tilt.listDeg * 0.68);
  tilt.visualSlope = Math.tan((clampedDeg * Math.PI) / 180);
  tilt.lampSwingRad = (tilt.listDeg * 1.35 * Math.PI) / 180;

  // Ballast sled rolls left along floor steel rails with bell list unless chocked starboard!
  const rail = FIXTURES.ballastRail;
  const minX = rail.x1 + rail.sledW * 0.5; // 384 (hard port stop: blocks cache + sea-cock!)
  const maxX = rail.x2 - rail.sledW * 0.5; // 488 (chocked starboard clear!)

  let desiredX = maxX;
  if (!tilt.chocked) {
    if (tilt.listDeg >= 6.4) desiredX = minX;          // L3 CHEST / L4 CROWN: jams port!
    else if (tilt.listDeg >= 4.0) desiredX = minX + 26; // L2 WAIST: creeps over floor cache!
    else if (tilt.listDeg >= 1.8) desiredX = maxX - 18; // L1 ANKLE: slight shift, still clear
    else desiredX = maxX - 4;
  }

  if (instant) {
    tilt.sledX = desiredX;
    tilt.sledVel = 0;
  } else {
    const diff = desiredX - tilt.sledX;
    tilt.sledVel += diff * 18 * dt;
    tilt.sledVel *= Math.max(0, 1 - 6.5 * dt);
    tilt.sledX += tilt.sledVel * dt;
    if (tilt.sledX < minX) { tilt.sledX = minX; tilt.sledVel = 0; }
    if (tilt.sledX > maxX) { tilt.sledX = maxX; tilt.sledVel = 0; }
  }

  // Real physical reachability backlash from unchocked ballast sled position.
  tilt.blocksCache = !tilt.chocked && tilt.sledX <= minX + 38;
  tilt.blocksSeaCock = !tilt.chocked && tilt.sledX <= minX + 10;
}
