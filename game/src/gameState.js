// Central BRINELOCK simulation coordinator: 5 locks, 8 tools, 5 water levels, bell tilt & ballast sled.
import { BLOWDOWN_PENALTY_SECONDS, CACHE_PRESSURE_ATM, CROWN_LEVEL, DIAL_CODE, FIXTURES, WATER_LEVELS } from './constants.js';
import { createWaterSystem, setWaterLevel, stepWaterSystem } from './waterSystem.js';
import { createTiltSystem, chockBallastSled, stepTiltSystem } from './tiltSystem.js';
import { createBuoyancySystem, stepBuoyancySystem } from './buoyancySystem.js';
import { createPressureSystem, stepPressureSystem } from './pressureSystem.js';
import { airPercent, createOxygenSystem, stepOxygenSystem } from './oxygenSystem.js';
import { createSubmersionSystem, stepSubmersionSystem } from './submersionSystem.js';
import { commitDialStop, createDialLock, rotateDialBy, setDialStop, stepDialLock } from './dialLock.js';
import { createBilgeLocker, lootBilgeLocker, stepBilgeLocker, unlockBilgeLocker } from './bilgeLocker.js';
import { attachCorkFloat, createBuoyCrate, cutCrateChain, lootBuoyCrate, stepBuoyCrate } from './buoyCrate.js';
import { blowCrownHatch, createCrownHatch, stepCrownHatch, unlockHatchDogs } from './crownHatch.js';
import { createClueBoard, stepClueBoard } from './clueBoard.js';
import { addTool, createInventoryStore, markToolDeployed, resolveToolForTarget, stepInventoryStore } from './inventoryStore.js';
import { computeNextHint } from './hintSystem.js';

export function createGameState(sound = null) {
  const state = {
    phase: 'title',
    showHelp: false,
    shotMode: null,
    elapsed: 0,
    penaltySeconds: 0,
    blowdowns: 0,
    simTime: 0,
    message: 'Sealed at 32m. Unbolt the sea-cock intake to flood the bell — beware drowning low locks and port list.',
    messageTone: 'info',
    hintTargetId: null,
    hintPulse: 0,
    hoveredHotspot: null,
    sound,

    room: {
      wrenchTaken: false,
      cabinetOpen: false,
      cabinetAnim: 0,
      valveKeyTaken: false,
      intakeCoverOpen: false,
      seaCockUnlocked: false,
      seaCockAngle: 0,
      seaCockSpinVel: 0,
    },

    water: createWaterSystem(),
    tilt: createTiltSystem(),
    buoyancy: createBuoyancySystem(),
    pressure: createPressureSystem(),
    oxygen: createOxygenSystem(),
    submersion: createSubmersionSystem(),
    dialLock: createDialLock(),
    bilgeLocker: createBilgeLocker(),
    buoyCrate: createBuoyCrate(),
    pressureCache: { opened: false, openAnim: 0, looted: false },
    chainHoist: { cranked: false, liftAnim: 0, looted: false },
    crownHatch: createCrownHatch(),
    clueBoard: createClueBoard(),
    inventory: createInventoryStore(),

    fx: { bubbles: [], particles: [], bubbleTimer: 0, shake: 0 },
  };

  seedAmbientBubbles(state.fx.bubbles);
  syncDerivedSystems(state, 0);
  return state;
}

export function resetGameState(state, startPlaying = true) {
  const sound = state.sound;
  const fresh = createGameState(sound);
  Object.assign(state, fresh);
  state.phase = startPlaying ? 'playing' : 'title';
  if (startPlaying) {
    state.message = 'Dry Deck (L0). Take Wrench [1], open wall cabinet for Valve Key [2], and unbolt the sea-cock intake.';
  }
}

function seedAmbientBubbles(bubbles) {
  bubbles.length = 0;
  for (let i = 0; i < 24; i++) {
    bubbles.push({
      x: 195 + ((i * 73) % 890),
      y: 260 + ((i * 59) % 380),
      r: 2.2 + (i % 4) * 1.4,
      vy: 28 + (i % 5) * 11,
      wobble: i * 0.7,
      inside: i % 3 !== 0,
    });
  }
}

export function setMessage(state, text, tone = 'info') {
  state.message = text;
  state.messageTone = tone;
}

export function spawnParticles(state, x, y, count, kind = 'splash') {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (i % 3) * 0.17;
    const sp = kind === 'steam' ? 60 + (i % 5) * 32 : 55 + (i % 6) * 28;
    state.fx.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - (kind === 'steam' ? 75 : 55),
      r: kind === 'spark' ? 2.6 : kind === 'steam' ? 9 + (i % 5) * 3 : 3.5 + (i % 3) * 1.8,
      life: 0.55 + (i % 4) * 0.16,
      maxLife: 0.55 + (i % 4) * 0.16,
      kind,
    });
  }
}

function syncDerivedSystems(state, dt) {
  stepTiltSystem(state.tilt, state.water, dt || 1 / 60, dt === 0);
  state.water.listSlope = state.tilt.visualSlope;
  stepBuoyancySystem(state.buoyancy, state.water, dt || 1 / 60, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, dt, state.phase === 'playing', state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy, state.tilt);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, dt || 1 / 60);
  state.dialLock.highlightCode = state.clueBoard.codeRevealed && !state.dialLock.lock1Solved;
}

export function stepGameState(state, dt) {
  state.simTime += dt;
  if (state.phase === 'playing' && !state.showHelp) state.elapsed += dt;

  state.room.cabinetAnim += ((state.room.cabinetOpen ? 1 : 0) - state.room.cabinetAnim) * Math.min(1, dt * 8);
  if (state.room.seaCockSpinVel > 0.05) {
    state.room.seaCockAngle += state.room.seaCockSpinVel * dt;
    state.room.seaCockSpinVel *= Math.max(0, 1 - dt * 2.6);
  }

  stepWaterSystem(state.water, dt);
  stepTiltSystem(state.tilt, state.water, dt, false);
  state.water.listSlope = state.tilt.visualSlope;
  stepBuoyancySystem(state.buoyancy, state.water, dt, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, dt, state.phase === 'playing' && !state.showHelp, state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy, state.tilt);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, dt);
  stepBilgeLocker(state.bilgeLocker, dt);
  stepCrownHatch(state.crownHatch, dt);
  stepInventoryStore(state.inventory, dt);

  // Lock 3 pressure-cache diaphragm unseals automatically once submerged >= 2.45 ATM.
  if (state.pressure.cacheDiaphragmOpen && !state.pressureCache.opened) {
    state.pressureCache.opened = true;
    spawnParticles(state, FIXTURES.pressureCache.x + 62, FIXTURES.pressureCache.y + 10, 10, 'splash');
  }
  state.pressureCache.openAnim += ((state.pressureCache.opened ? 1 : 0) - state.pressureCache.openAnim) * Math.min(1, dt * 6);
  state.chainHoist.liftAnim += ((state.chainHoist.cranked ? 1 : 0) - state.chainHoist.liftAnim) * Math.min(1, dt * 5);

  state.dialLock.highlightCode = state.clueBoard.codeRevealed && !state.dialLock.lock1Solved;
  stepDialLock(state.dialLock, dt, () => handleDialCommit(state));

  if (stepBuoyCrate(state.buoyCrate, state.buoyancy.crate, dt)) {
    state.fx.shake = 0.35;
    spawnParticles(state, FIXTURES.sheerPin.x + 64, FIXTURES.sheerPin.y + 18, 16, 'spark');
    spawnParticles(state, state.buoyancy.crate.x, state.water.y, 14, 'splash');
    state.sound?.sheerPinSnap();
    setMessage(state, 'LOCK 2 OPEN! Buoyancy snapped the sheer-pin — click crate for Long Hook [5] + Iron Chock [6]!', 'good');
  }

  if (state.phase === 'playing' && state.oxygen.depleted) {
    state.phase = 'failed';
    state.sound?.fail();
    setMessage(state, 'Air pocket exhausted at Crown depth! Press R to retry from Dry Deck.', 'warn');
  }

  if (state.hintPulse > 0) {
    state.hintPulse = Math.max(0, state.hintPulse - dt * 0.32);
    if (state.hintPulse === 0) state.hintTargetId = null;
  }
  state.fx.shake = Math.max(0, state.fx.shake - dt * 1.4);
  stepFx(state, dt);
}

function stepFx(state, dt) {
  if (state.water.inflowRate > 0.15) {
    state.fx.bubbleTimer += dt * 18;
    while (state.fx.bubbleTimer >= 1) {
      state.fx.bubbleTimer -= 1;
      state.fx.bubbles.push({
        x: FIXTURES.seaCock.cx + (Math.random() - 0.5) * 44,
        y: FIXTURES.seaCock.cy + 14,
        r: 2.5 + Math.random() * 4.5,
        vy: 55 + Math.random() * 60,
        wobble: Math.random() * 6.28,
        inside: true,
        transient: true,
      });
    }
  }
  for (let i = state.fx.bubbles.length - 1; i >= 0; i--) {
    const b = state.fx.bubbles[i];
    b.y -= b.vy * dt;
    b.wobble += dt * 3.4;
    if (b.inside) {
      if (b.y < state.water.y + 4) {
        if (b.transient) { state.fx.bubbles.splice(i, 1); continue; }
        b.y = 644;
        b.x = 200 + ((b.x * 1.37 + 91) % 880);
      }
    } else if (b.y < 85) {
      b.y = 700;
    }
  }
  for (let i = state.fx.particles.length - 1; i >= 0; i--) {
    const p = state.fx.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.kind === 'steam' ? -40 : 280) * dt;
    p.life -= dt;
    if (p.life <= 0) state.fx.particles.splice(i, 1);
  }
}

export function getLockStates(state) {
  return [
    state.bilgeLocker.unlocked,
    state.buoyCrate.sheerPinSnapped,
    state.pressureCache.looted,
    state.chainHoist.cranked,
    state.crownHatch.opened,
  ];
}

export function triggerHint(state) {
  const h = computeNextHint(state);
  state.hintTargetId = h.targetId;
  state.hintPulse = 1.0;
  setMessage(state, h.text, 'info');
  state.sound?.dialClick();
  return h;
}

export function triggerBlowdown(state) {
  if (state.phase !== 'playing') return false;
  if (state.water.targetLevel <= 0) {
    setMessage(state, 'Bell is already dry (L0). Nothing to blow down.', 'warn');
    state.sound?.tumblerReset();
    return false;
  }
  const nextLevel = state.water.targetLevel - 1;
  setWaterLevel(state.water, nextLevel, false);
  state.blowdowns += 1;
  state.penaltySeconds += BLOWDOWN_PENALTY_SECONDS;
  state.fx.shake = 0.25;
  spawnParticles(state, 640, state.water.y, 18, 'steam');
  state.sound?.blowdownHiss();
  setMessage(state, `EMERGENCY BLOWDOWN → ${WATER_LEVELS[nextLevel].short} (eases bell list, +${BLOWDOWN_PENALTY_SECONDS}s).`, 'warn');
  return true;
}

export function handleDialStep(state, delta) {
  if (state.phase !== 'playing') return;
  const stop = rotateDialBy(state.dialLock, delta);
  state.sound?.dialClick();
  setMessage(state, `Brass pressure dial turned to stop ${stop}.`, 'info');
}

export function handleDialSetStop(state, stop, commitNow = false) {
  if (state.phase !== 'playing') return;
  const changed = setDialStop(state.dialLock, stop, !commitNow);
  if (changed || commitNow) state.sound?.dialClick();
  if (commitNow) handleDialCommit(state);
}

export function handleDialCommit(state) {
  if (state.phase !== 'playing') return null;
  const canEqualizeHatch = state.crownHatch.dogsUnlocked && !state.crownHatch.opened && state.pressure.equalized;
  const canSolveLock1 = !state.dialLock.lock1Solved && !state.submersion.bilgeLockerSubmerged;

  if (!state.dialLock.lock1Solved && state.submersion.bilgeLockerSubmerged && !canEqualizeHatch) {
    setMessage(state, 'Bilge locker is drowned! Press [B] Blowdown to Level 1 Ankle first.', 'warn');
    state.sound?.tumblerReset();
    return null;
  }

  const res = commitDialStop(state.dialLock, { canSolveLock1, canEqualizeHatch });
  if (res.kind === 'equalized') {
    completeEscape(state);
  } else if (res.kind === 'lock1_solved') {
    unlockBilgeLocker(state.bilgeLocker);
    spawnParticles(state, FIXTURES.bilgeLocker.x + 88, FIXTURES.bilgeLocker.y + 8, 14, 'spark');
    state.sound?.lockerPop();
    setMessage(state, 'LOCK 1 OPEN! Bilge locker popped — click it for Bolt-Cutter [3] + Cork Float [4].', 'good');
  } else if (res.kind === 'tumbler_match') {
    state.sound?.tumblerMatch(res.count);
    setMessage(state, `Dial tumbler ${res.count}/${DIAL_CODE.length} latched at stop ${res.stop}.`, 'good');
  } else if (res.kind === 'tumbler_reset') {
    state.sound?.tumblerReset();
    setMessage(
      state,
      state.clueBoard.codeRevealed
        ? `Stop ${res.stop} missed! Tumblers reset — enter ${DIAL_CODE.join(' → ')} in order.`
        : `Stop ${res.stop} missed! Flood to L1 Ankle so the sight-tube bobber reveals the code.`,
      'warn',
    );
  }
  return res;
}

function completeEscape(state) {
  blowCrownHatch(state.crownHatch);
  state.phase = 'escaped';
  state.fx.shake = 0.55;
  spawnParticles(state, 640, 145, 26, 'steam');
  spawnParticles(state, 640, 145, 18, 'splash');
  state.sound?.hatchBlow();
  setMessage(state, 'LOCK 5 OPEN! Crown hatch equalized & blown — you ascend into open ocean light!', 'good');
}

export function interactHotspot(state, hotspotId) {
  if (state.phase !== 'playing') return false;

  switch (hotspotId) {
    case 'wallHook': {
      if (state.room.wrenchTaken) return false;
      state.room.wrenchTaken = true;
      addTool(state.inventory, 'wrench', true);
      state.sound?.pickup();
      setMessage(state, 'Picked up WRENCH [1]. Heavy brass spanner ready for rusted intake bolts.', 'good');
      return true;
    }

    case 'wallCabinet': {
      if (state.submersion.cabinetSubmerged) {
        setMessage(state, 'Wall cabinet is underwater! Press [B] Blowdown if needed.', 'warn');
        return false;
      }
      if (!state.room.cabinetOpen) {
        state.room.cabinetOpen = true;
        state.sound?.clank();
        setMessage(state, 'Wall cabinet opened — a square brass VALVE KEY gleams inside. Click to take it.', 'info');
        return true;
      }
      if (!state.room.valveKeyTaken) {
        state.room.valveKeyTaken = true;
        addTool(state.inventory, 'valveKey', true);
        state.sound?.pickup();
        setMessage(state, 'Picked up VALVE KEY [2]. Fits the square lock on the sea-cock wheel.', 'good');
        return true;
      }
      return false;
    }

    case 'intakeCover': {
      if (state.room.intakeCoverOpen) return false;
      if (!resolveToolForTarget(state.inventory, 'wrench').ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Intake cover is bolted tight. Take the Wrench [1] from the upper-left wall hook.', 'warn');
        return false;
      }
      state.room.intakeCoverOpen = true;
      markToolDeployed(state.inventory, 'wrench');
      spawnParticles(state, FIXTURES.seaCock.cx, FIXTURES.seaCock.cy, 12, 'spark');
      state.sound?.clank();
      setMessage(state, 'Unbolted the intake cover! Unlock the exposed sea-cock wheel with Valve Key [2].', 'good');
      return true;
    }

    case 'seaCock': {
      if (!state.room.seaCockUnlocked) {
        if (!resolveToolForTarget(state.inventory, 'valveKey').ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Sea-cock wheel is dogged shut. Find the Valve Key [2] in the wall cabinet.', 'warn');
          return false;
        }
        state.room.seaCockUnlocked = true;
        markToolDeployed(state.inventory, 'valveKey');
        state.room.seaCockSpinVel = 4.5;
        state.sound?.clank();
        setMessage(state, 'Unlocked sea-cock wheel! Click it to flood to L1 Ankle.', 'good');
        return true;
      }

      if (state.submersion.seaCockBlocked) {
        state.sound?.tumblerReset();
        setMessage(state, `PORT LIST ${state.tilt.listDeg.toFixed(1)}°! Unchocked Ballast Sled jammed the sea-cock! Press [B] Blowdown to ease tilt and chock sled.`, 'warn');
        return false;
      }

      if (state.water.targetLevel >= CROWN_LEVEL) {
        setMessage(state, 'Bell is already at L4 Crown depth. Equalize & blow the Crown Hatch!', 'info');
        return false;
      }

      if (state.submersion.seaCockSubmerged) {
        if (!resolveToolForTarget(state.inventory, 'longHook').ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Sea-cock wheel is submerged! Retrieve Long Hook [5] from the risen buoy-crate.', 'warn');
          return false;
        }
      }

      const nextLevel = state.water.targetLevel + 1;
      setWaterLevel(state.water, nextLevel, false);
      state.room.seaCockSpinVel = 7.5;
      state.fx.shake = 0.22;
      spawnParticles(state, FIXTURES.seaCock.cx + 24, FIXTURES.seaCock.cy, 16, 'splash');
      state.sound?.floodRush();

      if (nextLevel === 1) {
        setMessage(state, 'Flooding to L1 ANKLE (2.5° list)! Sight-tube bobber rises to align Lock 1 code.', 'good');
      } else if (nextLevel === 2) {
        const warn = !state.bilgeLocker.looted ? ' Bilge locker drowning — [B] Blowdown recovers!' : ' Bell lists 5° — Ballast Sled sliding onto Lock 3 cache!';
        setMessage(state, `Flooding to L2 WAIST (2.7 ATM)!${warn}`, !state.bilgeLocker.looted ? 'warn' : 'good');
      } else if (nextLevel === 3) {
        const sledWarn = !state.tilt.chocked ? ' WARNING: Unchocked sled slamming port under 7.5° list!' : ' Crate rising to Lock 4 Counterweight Hoist!';
        setMessage(state, `Flooding to L3 CHEST (7.5° list, 3.5 ATM)!${sledWarn}`, !state.tilt.chocked ? 'warn' : 'good');
      } else {
        setMessage(state, 'Flooding to L4 CROWN (9.5° list, 4.2 ATM EQ)! Air pocket compressing — unlock Lock 5 Crown Hatch!', 'warn');
      }
      return true;
    }

    case 'ballastSled': {
      if (state.tilt.chocked) {
        setMessage(state, 'Ballast Sled is chocked starboard — floor cache and sea-cock remain clear even at 9.5° list.', 'info');
        return false;
      }
      if (state.submersion.seaCockBlocked) {
        state.sound?.tumblerReset();
        setMessage(state, `Bell list is ${state.tilt.listDeg.toFixed(1)}° — sled is jammed hard port! Press [B] Blowdown to L2 Waist so you can wedge it clear.`, 'warn');
        return false;
      }
      if (!resolveToolForTarget(state.inventory, 'ironChock').ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Heavy iron Ballast Sled rolls with bell list! Grab the Iron Chock [6] from Lock 2 Buoy-Crate.', 'warn');
        return false;
      }
      chockBallastSled(state.tilt);
      markToolDeployed(state.inventory, 'ironChock');
      spawnParticles(state, state.tilt.sledX, FIXTURES.ballastRail.y - 14, 14, 'spark');
      state.sound?.clank();
      setMessage(state, 'Chocked Ballast Sled starboard with Iron Chock [6]! Lock 3 Floor Pressure-Cache & Sea-Cock are clear.', 'good');
      return true;
    }

    case 'pressureCache': {
      if (state.pressureCache.looted) {
        setMessage(state, 'Lock 3 Floor Pressure-Cache is empty.', 'info');
        return false;
      }
      if (state.submersion.cacheBlocked) {
        state.sound?.tumblerReset();
        setMessage(
          state,
          state.submersion.seaCockBlocked
            ? 'Ballast Sled jammed over Lock 3 Cache under heavy tilt! Press [B] Blowdown then wedge sled with Iron Chock [6].'
            : 'Ballast Sled slid onto Lock 3 Cache under 5° list! Click the sled with Iron Chock [6] to wedge it clear.',
          'warn',
        );
        return false;
      }
      if (!state.pressure.cacheDiaphragmOpen) {
        state.sound?.tumblerReset();
        setMessage(state, `Lock 3 Pressure-Cache sealed: diaphragm needs ≥${CACHE_PRESSURE_ATM.toFixed(1)} ATM (flood to L2 Waist).`, 'warn');
        return false;
      }
      if (!resolveToolForTarget(state.inventory, 'longHook').ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Lock 3 Pressure-Cache is unsealed underwater — use Long Hook [5] to fish out the Hoist Crank.', 'warn');
        return false;
      }
      state.pressureCache.looted = true;
      addTool(state.inventory, 'hoistCrank', true);
      spawnParticles(state, FIXTURES.pressureCache.x + 62, FIXTURES.pressureCache.y + 20, 12, 'splash');
      state.sound?.pickup();
      setMessage(state, 'LOCK 3 CLEARED! Fished out HOIST CRANK [7] — flood to L3 Chest to reach Lock 4 Chain-Hoist!', 'good');
      return true;
    }

    case 'chainHoist': {
      if (state.chainHoist.looted) {
        setMessage(state, 'Lock 4 Counterweight Chain-Hoist gate is raised open.', 'info');
        return false;
      }
      if (!state.submersion.hoistReachable) {
        state.sound?.tumblerReset();
        setMessage(state, 'Lock 4 Counterweight Hoist is too high! Flood to L3 Chest so the floating crate lifts you up.', 'warn');
        return false;
      }
      if (!resolveToolForTarget(state.inventory, 'hoistCrank').ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Hoist gear socket is bare. Fish the Hoist Crank [7] from Lock 3 submerged Pressure-Cache.', 'warn');
        return false;
      }
      state.chainHoist.cranked = true;
      state.chainHoist.looted = true;
      markToolDeployed(state.inventory, 'hoistCrank');
      addTool(state.inventory, 'hatchKey', true);
      spawnParticles(state, FIXTURES.chainHoist.x + 60, FIXTURES.chainHoist.y + 44, 14, 'spark');
      state.sound?.lockerPop();
      setMessage(state, 'LOCK 4 CLEARED! Counterweight raised — took HATCH DOG-KEY [8]! Flood to L4 Crown for Lock 5!', 'good');
      return true;
    }

    case 'clueBoard': {
      setMessage(
        state,
        state.clueBoard.codeRevealed
          ? `Plimsoll Marks: L1 Ankle = ${DIAL_CODE.join(' · ')}, L2 Waist = Pin+Cache, L3 Chest = Hoist, L4 Crown = 12 EQ.`
          : 'Stenciled Plimsoll Depth Marks beside sight-tube. Flood to L1 Ankle to align the bobber.',
        state.clueBoard.codeRevealed ? 'good' : 'info',
      );
      state.sound?.dialClick();
      return true;
    }

    case 'bilgeLocker': {
      if (state.bilgeLocker.looted) { setMessage(state, 'Lock 1 Bilge Locker is empty.', 'info'); return false; }
      if (state.submersion.bilgeLockerSubmerged) {
        state.sound?.tumblerReset();
        setMessage(state, 'Bilge Locker is DROWNED! Press [B] Blowdown to drop water back to L1 Ankle.', 'warn');
        return false;
      }
      if (!state.bilgeLocker.unlocked) {
        state.sound?.tumblerReset();
        setMessage(state, state.clueBoard.codeRevealed ? `Enter ${DIAL_CODE.join(' → ')} on the rotary dial to pop Lock 1.` : 'Sealed by rotary dial. Flood to L1 Ankle for sight-tube code.', 'warn');
        return false;
      }
      for (const id of lootBilgeLocker(state.bilgeLocker)) addTool(state.inventory, id, id === 'boltCutter');
      state.sound?.pickup();
      setMessage(state, 'Took BOLT-CUTTER [3] + CORK FLOAT [4]! Snip crate chain and strap on the float.', 'good');
      return true;
    }

    case 'crateChain': {
      if (!state.buoyCrate.chained) return false;
      if (state.submersion.crateChainSubmerged) {
        state.sound?.tumblerReset();
        setMessage(state, 'Crate chain is underwater! Press [B] Blowdown to L1 Ankle to snip it.', 'warn');
        return false;
      }
      if (!resolveToolForTarget(state.inventory, 'boltCutter').ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Heavy iron chain tethers the crate. Get Bolt-Cutter [3] from Lock 1 Bilge Locker.', 'warn');
        return false;
      }
      cutCrateChain(state.buoyCrate);
      markToolDeployed(state.inventory, 'boltCutter');
      spawnParticles(state, FIXTURES.crateBase.cx, 620, 14, 'spark');
      state.sound?.chainSnip();
      setMessage(state, 'Snipped tether chain! Strap Cork Float [4] onto the crate for buoyant lift.', 'good');
      return true;
    }

    case 'buoyCrate': {
      if (state.buoyCrate.looted) {
        setMessage(state, 'Floating Buoy-Crate acts as your platform up to Lock 4 Hoist (L3) and Lock 5 Hatch (L4).', 'info');
        return false;
      }
      if (state.buoyCrate.sheerPinSnapped) {
        for (const id of lootBuoyCrate(state.buoyCrate)) addTool(state.inventory, id, id === 'ironChock');
        state.sound?.pickup();
        setMessage(state, 'Took LONG HOOK [5] + IRON CHOCK [6]! Wedge the Ballast Sled before opening Lock 3 Cache.', 'good');
        return true;
      }
      if (state.buoyCrate.chained) return interactHotspot(state, 'crateChain');
      if (!state.buoyCrate.corkAttached) {
        if (!resolveToolForTarget(state.inventory, 'corkFloat').ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Heavy oak crate sinks without Cork Float [4] from Lock 1.', 'warn');
          return false;
        }
        attachCorkFloat(state.buoyCrate);
        markToolDeployed(state.inventory, 'corkFloat');
        state.sound?.clank();
        setMessage(state, 'Strapped CORK FLOAT [4] to crate! Flood to L2 Waist to snap the sheer-pin.', 'good');
        return true;
      }
      setMessage(state, 'Crate rigged with Cork Float — turn the sea-cock wheel to flood to L2 Waist!', 'info');
      return true;
    }

    case 'crownHatch': {
      if (state.crownHatch.opened) return false;
      if (!state.pressure.equalized || !state.submersion.hatchReachable) {
        state.sound?.tumblerReset();
        setMessage(state, `Lock 5 Crown Hatch pinned by Seal Δ${state.pressure.deltaAtm.toFixed(1)} ATM. Flood to L4 Crown!`, 'warn');
        return false;
      }
      if (!state.crownHatch.dogsUnlocked) {
        if (!resolveToolForTarget(state.inventory, 'hatchKey').ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Crown hatch dogs locked! Get Hatch Dog-Key [8] from Lock 4 Counterweight Hoist at L3 Chest.', 'warn');
          return false;
        }
        unlockHatchDogs(state.crownHatch);
        markToolDeployed(state.inventory, 'hatchKey');
        markToolDeployed(state.inventory, 'longHook');
        state.sound?.clank();
        setMessage(state, 'Hatch dogs released! Spin the Crown Hatch wheel (or set Dial to 12 · EQ) to blow open!', 'good');
        return true;
      }
      completeEscape(state);
      return true;
    }

    default:
      return false;
  }
}

export function totalTimeSeconds(state) {
  return state.elapsed + state.penaltySeconds;
}

export function computeGrade(state) {
  const air = airPercent(state.oxygen);
  const secs = totalTimeSeconds(state);
  if (state.blowdowns === 0 && air >= 20 && secs <= 240) return 'S';
  if (state.blowdowns <= 1 && air >= 12 && secs <= 340) return 'A';
  if (state.blowdowns <= 2 && air >= 6) return 'B';
  return 'C';
}
