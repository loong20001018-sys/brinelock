// Declarative hit-testing (with inverse bell-tilt transform) and hover labels for all 5 locks.
import { CROWN_LEVEL, FIXTURES } from './constants.js';
import { hasTool } from './inventoryStore.js';
import { screenToBell } from './tiltSystem.js';

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function inCircle(px, py, cx, cy, r) {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

export function getRoomHotspots(state) {
  const c = state.buoyancy.crate;
  const rail = FIXTURES.ballastRail;
  const sledRect = {
    x: state.tilt.sledX - rail.sledW * 0.52,
    y: rail.y - rail.sledH - 2,
    w: rail.sledW * 1.04,
    h: rail.sledH + 14,
  };
  const crateRect = { x: c.x - c.w * 0.52, y: c.y - c.h * 0.54, w: c.w * 1.04, h: c.h * 1.08 };
  const chainRect = { x: c.x - 30, y: c.y + c.h * 0.25, w: 60, h: Math.max(46, FIXTURES.crateBase.floorY - (c.y + c.h * 0.25) + 8) };

  const list = [
    { id: 'crownHatch', rect: FIXTURES.crownHatch, label: labelForHatch(state) },
    { id: 'dial', circle: { cx: FIXTURES.dial.cx, cy: FIXTURES.dial.cy, r: FIXTURES.dial.r + 12 }, rect: FIXTURES.dial, label: labelForDial(state) },
    { id: 'chainHoist', rect: FIXTURES.chainHoist, label: labelForHoist(state) },
  ];

  if (!state.room.wrenchTaken) list.push({ id: 'wallHook', rect: FIXTURES.wallHook, label: 'Take Wrench [1]' });
  if (!state.room.valveKeyTaken) list.push({ id: 'wallCabinet', rect: FIXTURES.wallCabinet, label: state.room.cabinetOpen ? 'Take Valve Key [2]' : 'Open Wall Cabinet' });

  if (!state.room.intakeCoverOpen) {
    list.push({ id: 'intakeCover', rect: FIXTURES.intakeCover, label: hasTool(state.inventory, 'wrench') ? 'Unbolt Intake Cover (Wrench)' : 'Bolted Intake Cover (Need Wrench)' });
  } else {
    list.push({ id: 'seaCock', circle: { cx: FIXTURES.seaCock.cx, cy: FIXTURES.seaCock.cy, r: FIXTURES.seaCock.r + 12 }, rect: FIXTURES.seaCock, label: labelForSeaCock(state) });
  }

  // Ballast sled prioritized over floor pressure-cache when rolled on top of it!
  list.push({ id: 'ballastSled', rect: sledRect, label: labelForSled(state) });
  list.push({ id: 'pressureCache', rect: FIXTURES.pressureCache, label: labelForCache(state) });

  if (state.buoyCrate.chained) {
    list.push({
      id: 'crateChain',
      rect: chainRect,
      label: state.submersion.crateChainSubmerged ? 'Submerged Chain — Blowdown [B]' : hasTool(state.inventory, 'boltCutter') ? 'Snip Tether Chain (Bolt-Cutter)' : 'Iron Crate Chain (Need Bolt-Cutter)',
    });
  }

  list.push({ id: 'buoyCrate', rect: crateRect, label: labelForCrate(state) });
  list.push({
    id: 'clueBoard',
    rect: { x: FIXTURES.sightTube.x - 4, y: FIXTURES.sightTube.y, w: FIXTURES.sightTube.w + FIXTURES.clueBoard.w + 10, h: FIXTURES.clueBoard.h },
    label: state.clueBoard.codeRevealed ? 'Sight-Tube & Plimsoll Marks (L1: 3 · 8 · 11)' : 'Glass Sight-Tube & 5-Level Plimsoll Marks',
  });
  list.push({ id: 'bilgeLocker', rect: FIXTURES.bilgeLocker, label: labelForBilgeLocker(state) });
  return list;
}

/** Hit-tests room hotspots in screen/logical coordinates by inverse-transforming into tilted bell space. */
export function hitTestHotspot(state, px, py) {
  const local = screenToBell(px, py, state.tilt);
  for (const h of getRoomHotspots(state)) {
    if (h.circle && inCircle(local.x, local.y, h.circle.cx, h.circle.cy, h.circle.r)) return h;
    if (!h.circle && inRect(local.x, local.y, h.rect)) return h;
  }
  return null;
}

function labelForSeaCock(state) {
  if (!state.room.seaCockUnlocked) return hasTool(state.inventory, 'valveKey') ? 'Unlock Sea-Cock Wheel (Valve Key)' : 'Locked Sea-Cock Wheel (Need Valve Key)';
  if (state.submersion.seaCockBlocked) return `JAMMED BY BALLAST SLED (${state.tilt.listDeg.toFixed(1)}° List) — Press [B]`;
  if (state.water.targetLevel >= CROWN_LEVEL) return 'Sea-Cock Wheel — Bell at L4 Crown';
  const nextNames = ['L0 Dry', 'L1 Ankle', 'L2 Waist', 'L3 Chest', 'L4 Crown'];
  if (state.submersion.seaCockSubmerged) {
    return hasTool(state.inventory, 'longHook') ? `Hook Submerged Valve (Long Hook) → ${nextNames[state.water.targetLevel + 1]}` : 'Submerged Sea-Cock (Need Long Hook [5])';
  }
  return `Turn Sea-Cock Wheel → Flood to ${nextNames[state.water.targetLevel + 1]}`;
}

function labelForSled(state) {
  if (state.tilt.chocked) return 'Ballast Sled (Chocked Starboard ✓)';
  if (state.submersion.seaCockBlocked) return `Ballast Sled Jammed Port (${state.tilt.listDeg.toFixed(1)}°) — Blowdown [B]`;
  return hasTool(state.inventory, 'ironChock') ? 'Wedge Ballast Sled Clear (Iron Chock [6])' : `Sliding Ballast Sled (${state.tilt.listDeg.toFixed(1)}° List — Need Iron Chock)`;
}

function labelForCache(state) {
  if (state.pressureCache.looted) return 'Lock 3 Pressure-Cache (Empty)';
  if (state.submersion.cacheBlocked) return 'Lock 3 Cache BLOCKED by Ballast Sled — Chock Sled [6]';
  if (!state.pressure.cacheDiaphragmOpen) return 'Lock 3 Floor Cache (Sealed — Needs ≥2.5 ATM / L2 Waist)';
  return hasTool(state.inventory, 'longHook') ? 'Fish Out Hoist Crank [7] (Long Hook)' : 'Lock 3 Cache Unsealed Underwater (Need Long Hook)';
}

function labelForHoist(state) {
  if (state.chainHoist.looted) return 'Lock 4 Counterweight Hoist (Raised ✓)';
  if (!state.submersion.hoistReachable) return 'Lock 4 Overhead Hoist — Out of Reach (Flood to L3 Chest)';
  return hasTool(state.inventory, 'hoistCrank') ? 'Crank Hoist (Hoist Crank [7]) → Hatch Dog-Key [8]' : 'Lock 4 Counterweight Hoist (Need Hoist Crank [7])';
}

function labelForBilgeLocker(state) {
  if (state.bilgeLocker.looted) return 'Lock 1 Bilge Locker (Empty)';
  if (state.submersion.bilgeLockerSubmerged) return 'Lock 1 Bilge Locker DROWNED — Press [B] Blowdown';
  if (state.bilgeLocker.unlocked) return 'Take Bolt-Cutter [3] + Cork Float [4]';
  return 'Lock 1 Bilge Locker (Locked by Rotary Dial)';
}

function labelForCrate(state) {
  if (state.buoyCrate.looted) return 'Buoy-Crate High-Water Platform';
  if (state.buoyCrate.sheerPinSnapped) return 'Open Crate → Take Long Hook [5] + Iron Chock [6]';
  if (state.buoyCrate.chained) return 'Tethered Buoy-Crate (Cut Chain First)';
  if (!state.buoyCrate.corkAttached) return hasTool(state.inventory, 'corkFloat') ? 'Strap Cork Float [4] to Crate' : 'Heavy Buoy-Crate (Need Cork Float)';
  return 'Buoy-Crate Rigged — Flood to L2 Waist to Snap Sheer-Pin';
}

function labelForDial(state) {
  if (state.crownHatch.dogsUnlocked && !state.crownHatch.opened) return 'Rotary Dial — Turn to 12 (EQ) or Spin Hatch Wheel';
  if (state.dialLock.lock1Solved) return 'Rotary Pressure Dial (Lock 1 Open · 12 = EQ)';
  return `Rotary Brass Dial (Stop ${state.dialLock.currentStop} · Click/Drag or A/D)`;
}

function labelForHatch(state) {
  if (state.crownHatch.opened) return 'Open Crown Hatch — Escaped!';
  if (!state.pressure.equalized || !state.submersion.hatchReachable) return `Lock 5 Crown Hatch — Out of Reach (Seal Δ${state.pressure.deltaAtm.toFixed(1)} ATM)`;
  if (!state.crownHatch.dogsUnlocked) return hasTool(state.inventory, 'hatchKey') ? 'Unlock Hatch Dogs (Hatch Dog-Key [8])' : 'Lock 5 Crown Hatch Dogs (Need Hatch Dog-Key [8])';
  return 'Spin Hatch Wheel (or Dial to 12 EQ) → Blow Open!';
}
