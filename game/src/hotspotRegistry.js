// Declarative hit-testing and contextual hover labels for every interactive room fixture.
import { FIXTURES } from './constants.js';
import { hasTool } from './inventoryStore.js';

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function pointInCircle(px, py, cx, cy, r) {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

/** Returns all active room hotspots in front-to-back hit-test order. */
export function getRoomHotspots(state) {
  const c = state.buoyancy.crate;
  const crateRect = {
    x: c.x - c.w * 0.52,
    y: c.y - c.h * 0.54,
    w: c.w * 1.04,
    h: c.h * 1.08,
  };
  const chainRect = {
    x: c.x - 30,
    y: c.y + c.h * 0.25,
    w: 60,
    h: Math.max(46, FIXTURES.crateBase.floorY - (c.y + c.h * 0.25) + 8),
  };

  const list = [];

  // Crown Hatch (Lock 3)
  list.push({
    id: 'crownHatch',
    rect: FIXTURES.crownHatch,
    label: labelForHatch(state),
  });

  // Rotary Brass Dial (Lock 1 + Lock 3 EQ)
  list.push({
    id: 'dial',
    circle: { cx: FIXTURES.dial.cx, cy: FIXTURES.dial.cy, r: FIXTURES.dial.r + 12 },
    rect: FIXTURES.dial,
    label: labelForDial(state),
  });

  // Wall Hook (Wrench)
  if (!state.room.wrenchTaken) {
    list.push({
      id: 'wallHook',
      rect: FIXTURES.wallHook,
      label: 'Take Wrench',
    });
  }

  // Wall Cabinet (Valve Key)
  if (!state.room.valveKeyTaken) {
    list.push({
      id: 'wallCabinet',
      rect: FIXTURES.wallCabinet,
      label: state.room.cabinetOpen ? 'Take Valve Key' : 'Open Wall Cabinet',
    });
  }

  // Intake Cover or Sea-Cock Wheel
  if (!state.room.intakeCoverOpen) {
    list.push({
      id: 'intakeCover',
      rect: FIXTURES.intakeCover,
      label: hasTool(state.inventory, 'wrench')
        ? 'Unbolt Intake Cover (Wrench)'
        : 'Bolted Intake Cover (Need Wrench)',
    });
  } else {
    list.push({
      id: 'seaCock',
      circle: { cx: FIXTURES.seaCock.cx, cy: FIXTURES.seaCock.cy, r: FIXTURES.seaCock.r + 12 },
      rect: FIXTURES.seaCock,
      label: labelForSeaCock(state),
    });
  }

  // Tether Chain (prioritized over crate body while chained)
  if (state.buoyCrate.chained) {
    list.push({
      id: 'crateChain',
      rect: chainRect,
      label: state.submersion.crateChainSubmerged
        ? 'Submerged Chain — Blowdown [B]'
        : hasTool(state.inventory, 'boltCutter')
          ? 'Snip Tether Chain (Bolt-Cutter)'
          : 'Iron Crate Chain (Need Bolt-Cutter)',
    });
  }

  // Buoy-Crate (Lock 2)
  list.push({
    id: 'buoyCrate',
    rect: crateRect,
    label: labelForCrate(state),
  });

  // Sight-Tube & Stenciled Plimsoll Markings (Clue in plain sight)
  list.push({
    id: 'clueBoard',
    rect: {
      x: FIXTURES.sightTube.x - 4,
      y: FIXTURES.sightTube.y,
      w: FIXTURES.sightTube.w + FIXTURES.clueBoard.w + 10,
      h: FIXTURES.clueBoard.h,
    },
    label: state.clueBoard.codeRevealed
      ? 'Sight-Tube & Plimsoll Marks (Code: 3 · 8 · 11)'
      : 'Glass Sight-Tube & Stenciled Depth Marks',
  });

  // Floor Bilge Locker (Lock 1)
  list.push({
    id: 'bilgeLocker',
    rect: FIXTURES.bilgeLocker,
    label: labelForBilgeLocker(state),
  });

  return list;
}

export function hitTestHotspot(state, px, py) {
  for (const h of getRoomHotspots(state)) {
    if (h.circle && pointInCircle(px, py, h.circle.cx, h.circle.cy, h.circle.r)) return h;
    if (!h.circle && pointInRect(px, py, h.rect)) return h;
  }
  return null;
}

function labelForSeaCock(state) {
  if (!state.room.seaCockUnlocked) {
    return hasTool(state.inventory, 'valveKey')
      ? 'Unlock Sea-Cock Wheel (Valve Key)'
      : 'Locked Sea-Cock Wheel (Need Valve Key)';
  }
  if (state.water.targetLevel >= 3) return 'Sea-Cock Wheel — Bell at Crown Depth';
  if (state.submersion.seaCockSubmerged) {
    return hasTool(state.inventory, 'longHook')
      ? 'Turn Submerged Valve (Long Hook) → Level 3 Crown'
      : 'Submerged Sea-Cock (Need Long Hook)';
  }
  const nextNames = ['Dry', 'Level 1 Ankle', 'Level 2 Waist', 'Level 3 Crown'];
  return `Turn Sea-Cock Wheel → Flood to ${nextNames[state.water.targetLevel + 1]}`;
}

function labelForBilgeLocker(state) {
  if (state.bilgeLocker.looted) return 'Bilge Locker (Empty)';
  if (state.submersion.bilgeLockerSubmerged) {
    return 'Bilge Locker SUBMERGED — Press [B] Blowdown';
  }
  if (state.bilgeLocker.unlocked) return 'Take Bolt-Cutter + Cork Float';
  return 'Bilge Locker (Locked by Rotary Dial)';
}

function labelForCrate(state) {
  if (state.buoyCrate.looted) return 'Buoy-Crate Platform';
  if (state.buoyCrate.sheerPinSnapped) return 'Open Crate → Take Hatch Dog-Key + Long Hook';
  if (state.buoyCrate.chained) return 'Tethered Buoy-Crate (Cut Chain First)';
  if (!state.buoyCrate.corkAttached) {
    return hasTool(state.inventory, 'corkFloat')
      ? 'Strap Cork Float to Crate'
      : 'Heavy Buoy-Crate (Need Cork Float)';
  }
  return 'Buoy-Crate Rigged — Flood to Level 2 to Snap Sheer-Pin';
}

function labelForDial(state) {
  if (state.crownHatch.dogsUnlocked && !state.crownHatch.opened) {
    return 'Rotary Dial — Turn to 12 (EQ) or Spin Hatch Wheel';
  }
  if (state.dialLock.lock1Solved) return 'Rotary Pressure Dial (Lock 1 Open · 12 = EQ)';
  return `Rotary Brass Dial (Stop ${state.dialLock.currentStop} · Click/Drag or A/D)`;
}

function labelForHatch(state) {
  if (state.crownHatch.opened) return 'Open Crown Hatch — Escape!';
  if (!state.pressure.equalized || !state.submersion.hatchReachable) {
    return `Crown Hatch — Out of Reach (${state.pressure.deltaAtm.toFixed(1)} ATM Seal)`;
  }
  if (!state.crownHatch.dogsUnlocked) {
    return hasTool(state.inventory, 'hatchKey')
      ? 'Unlock Hatch Dogs (Hatch Dog-Key)'
      : 'Crown Hatch Dogs (Need Hatch Dog-Key)';
  }
  return 'Spin Hatch Wheel (or Dial to 12 EQ) → Blow Open!';
}
