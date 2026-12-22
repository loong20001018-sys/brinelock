// Coupled buoyancy physics: floating crate, cork float, sight-tube bobber, debris, and tether constraint.
import { BELL, FIXTURES } from './constants.js';
import { waterSurfaceAt } from './waterSystem.js';

export function createBuoyancySystem() {
  const base = FIXTURES.crateBase;
  return {
    crate: {
      x: base.cx,
      y: base.floorY - base.h / 2,
      vy: 0,
      angle: 0,
      angVel: 0,
      w: base.w,
      h: base.h,
      /** Without cork float, crate is iron-heavy (0.34); with cork float, strongly buoyant (1.42). */
      buoyancyRatio: 0.34,
      tethered: true,
      tetherMaxRise: 18,
      submergedFraction: 0,
      floating: false,
    },
    bobber: {
      y: FIXTURES.sightTube.y + FIXTURES.sightTube.h - 20,
      vy: 0,
    },
    debris: [
      { x: 356, y: 644, vy: 0, angle: -0.1, w: 28, h: 8, kind: 'plank', phase: 0.4 },
      { x: 472, y: 644, vy: 0, angle: 0.14, w: 16, h: 12, kind: 'cork', phase: 1.9 },
      { x: 846, y: 644, vy: 0, angle: -0.08, w: 22, h: 7, kind: 'plank', phase: 3.2 },
    ],
  };
}

export function stepBuoyancySystem(buoy, water, dt, crateHasCork, crateChained) {
  const c = buoy.crate;
  c.tethered = crateChained;
  // With Cork Float strapped on, ~60-64% of the crate rides proudly above the meniscus.
  c.buoyancyRatio = crateHasCork ? 2.95 : 0.34;

  const halfH = c.h / 2;
  const floorCenterY = BELL.floorY - halfH;
  const ceilingCenterY = BELL.crownY + halfH + 34;
  const surfaceY = waterSurfaceAt(water, c.x);

  // Submerged height fraction of the crate body.
  const bottomY = c.y + halfH;
  const subPx = Math.max(0, Math.min(c.h, bottomY - surfaceY));
  c.submergedFraction = subPx / c.h;

  // Archimedes buoyant acceleration minus gravity.
  const gravity = 720;
  const upward = gravity * c.buoyancyRatio * c.submergedFraction;
  const netAccel = gravity - upward;

  // Fluid drag increases when submerged while keeping buoyant rise lively.
  const drag = 1.4 + c.submergedFraction * 4.4;
  c.vy += netAccel * dt;
  c.vy *= Math.max(0, 1 - drag * dt);
  c.y += c.vy * dt;

  // Floor support.
  if (c.y > floorCenterY) {
    c.y = floorCenterY;
    if (c.vy > 0) c.vy = 0;
  }
  // Crown ceiling clearance.
  if (c.y < ceilingCenterY) {
    c.y = ceilingCenterY;
    if (c.vy < 0) c.vy = 0;
  }

  // Iron tether chain constraint pulls taut and arrests upward lift until cut.
  const tetherLimitY = floorCenterY - c.tetherMaxRise;
  if (c.tethered && c.y < tetherLimitY) {
    c.y = tetherLimitY;
    if (c.vy < 0) c.vy = -c.vy * 0.15;
  }

  c.floating = c.y < floorCenterY - 8 && c.submergedFraction > 0.12;

  // Gentle capped tilt when riding the meniscus so crate reads clearly as buoyant centerpiece.
  const leftSurf = waterSurfaceAt(water, c.x - c.w * 0.42);
  const rightSurf = waterSurfaceAt(water, c.x + c.w * 0.42);
  const rawAngle = c.floating ? Math.atan2(rightSurf - leftSurf, c.w * 0.84) * 0.72 : 0;
  const targetAngle = Math.max(-0.085, Math.min(0.085, rawAngle));
  c.angVel += (targetAngle - c.angle) * 24 * dt;
  c.angVel *= Math.max(0, 1 - 5.5 * dt);
  c.angle += c.angVel * dt;

  // Sight-tube cork bobber tracks internal water column via damped spring.
  const tubeTop = FIXTURES.sightTube.y + 18;
  const tubeBot = FIXTURES.sightTube.y + FIXTURES.sightTube.h - 14;
  const bobTarget = Math.max(tubeTop, Math.min(tubeBot, water.y));
  buoy.bobber.vy += (bobTarget - buoy.bobber.y) * 58 * dt;
  buoy.bobber.vy *= Math.max(0, 1 - 9.2 * dt);
  buoy.bobber.y += buoy.bobber.vy * dt;

  // Small buoyant debris riding the meniscus across the chamber.
  for (const d of buoy.debris) {
    const surf = waterSurfaceAt(water, d.x);
    const restY = Math.min(BELL.floorY - d.h * 0.5, surf + 2);
    d.vy += (restY - d.y) * 46 * dt;
    d.vy *= Math.max(0, 1 - 7.5 * dt);
    d.y += d.vy * dt;
    if (d.y > BELL.floorY - d.h * 0.5) d.y = BELL.floorY - d.h * 0.5;
    d.angle = water.y < BELL.floorY - 12
      ? Math.sin(water.wavePhase * 1.1 + d.phase) * 0.22
      : 0;
  }
}

export function snapBuoyancyToEquilibrium(buoy, water, crateHasCork, crateChained) {
  for (let i = 0; i < 480; i++) {
    stepBuoyancySystem(buoy, water, 1 / 60, crateHasCork, crateChained);
  }
}
