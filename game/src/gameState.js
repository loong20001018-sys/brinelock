// Central BRINELOCK simulation coordinator tying physics, puzzles, tools, FX, and scoring together.
import { BLOWDOWN_PENALTY_SECONDS, DIAL_CODE, DIAL_EQUALIZE_STOP, FIXTURES, WATER_LEVELS } from './constants.js';
import { createWaterSystem, setWaterLevel, stepWaterSystem } from './waterSystem.js';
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
    phase: 'title', // 'title' | 'playing' | 'escaped' | 'failed'
    showHelp: false,
    shotMode: null,
    elapsed: 0,
    penaltySeconds: 0,
    blowdowns: 0,
    simTime: 0,
    message: 'Sealed at 32m. Unbolt the sea-cock intake to flood the diving bell and rise toward the crown hatch.',
    messageTone: 'info', // 'info' | 'good' | 'warn'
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
    buoyancy: createBuoyancySystem(),
    pressure: createPressureSystem(),
    oxygen: createOxygenSystem(),
    submersion: createSubmersionSystem(),
    dialLock: createDialLock(),
    bilgeLocker: createBilgeLocker(),
    buoyCrate: createBuoyCrate(),
    crownHatch: createCrownHatch(),
    clueBoard: createClueBoard(),
    inventory: createInventoryStore(),

    fx: {
      bubbles: [],
      particles: [],
      bubbleTimer: 0,
      shake: 0,
    },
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
  state.message = startPlaying
    ? 'Dry Deck (Level 0). Take the Wrench, open the wall cabinet, and unbolt the sea-cock intake.'
    : fresh.message;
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
  stepBuoyancySystem(state.buoyancy, state.water, dt || 1 / 60, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, dt, state.phase === 'playing', state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, dt || 1 / 60);
  state.dialLock.highlightCode = state.clueBoard.codeRevealed && !state.dialLock.lock1Solved;
}

export function stepGameState(state, dt) {
  state.simTime += dt;
  if (state.phase === 'playing' && !state.showHelp) {
    state.elapsed += dt;
  }

  // Room cabinet & valve animations.
  const targetCab = state.room.cabinetOpen ? 1 : 0;
  state.room.cabinetAnim += (targetCab - state.room.cabinetAnim) * Math.min(1, dt * 8);
  if (state.room.seaCockSpinVel > 0.05) {
    state.room.seaCockAngle += state.room.seaCockSpinVel * dt;
    state.room.seaCockSpinVel *= Math.max(0, 1 - dt * 2.6);
  }

  stepWaterSystem(state.water, dt);
  stepBuoyancySystem(state.buoyancy, state.water, dt, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, dt, state.phase === 'playing' && !state.showHelp, state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, dt);
  stepBilgeLocker(state.bilgeLocker, dt);
  stepCrownHatch(state.crownHatch, dt);
  stepInventoryStore(state.inventory, dt);

  state.dialLock.highlightCode = state.clueBoard.codeRevealed && !state.dialLock.lock1Solved;

  stepDialLock(state.dialLock, dt, () => {
    handleDialCommit(state);
  });

  // Check Lock 2 sheer-pin snap from upward buoyancy!
  if (stepBuoyCrate(state.buoyCrate, state.buoyancy.crate, dt)) {
    state.fx.shake = 0.35;
    spawnParticles(state, FIXTURES.sheerPin.x + 58, FIXTURES.sheerPin.y + 18, 16, 'spark');
    spawnParticles(state, state.buoyancy.crate.x, state.water.y, 14, 'splash');
    state.sound?.sheerPinSnap();
    setMessage(state, 'CRACK! Buoyancy slammed the crate into the sheer-pin catch — click the risen crate for tools!', 'good');
  }

  // Check oxygen depletion fail state.
  if (state.phase === 'playing' && state.oxygen.depleted) {
    state.phase = 'failed';
    state.sound?.fail();
    setMessage(state, 'Air pocket exhausted at Crown depth! Press R to retry from Dry Deck.', 'warn');
  }

  // Hint highlight decay.
  if (state.hintPulse > 0) {
    state.hintPulse = Math.max(0, state.hintPulse - dt * 0.32);
    if (state.hintPulse === 0) state.hintTargetId = null;
  }

  // Screen shake decay.
  state.fx.shake = Math.max(0, state.fx.shake - dt * 1.4);

  // Update rising bubbles & particles.
  stepFx(state, dt);
}

function stepFx(state, dt) {
  // Spawn extra inflow bubbles while flooding.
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
        if (b.transient) {
          state.fx.bubbles.splice(i, 1);
          continue;
        }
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
    setMessage(state, 'Bell is already dry (Level 0). Nothing to blow down.', 'warn');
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
  setMessage(
    state,
    `EMERGENCY BLOWDOWN → ${WATER_LEVELS[nextLevel].short} (+${BLOWDOWN_PENALTY_SECONDS}s time penalty).`,
    'warn',
  );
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
    setMessage(state, 'Bilge locker is drowned under water pressure! Press [B] Blowdown to Level 1 first.', 'warn');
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
    setMessage(state, 'LOCK 1 OPEN! Bilge locker popped — click it to take Bolt-Cutter + Cork Float.', 'good');
  } else if (res.kind === 'tumbler_match') {
    state.sound?.tumblerMatch(res.count);
    setMessage(
      state,
      `Dial tumbler ${res.count}/${DIAL_CODE.length} latched at stop ${res.stop}.`,
      'good',
    );
  } else if (res.kind === 'tumbler_reset') {
    state.sound?.tumblerReset();
    setMessage(
      state,
      state.clueBoard.codeRevealed
        ? `Stop ${res.stop} missed! Tumblers reset — align code ${DIAL_CODE.join(' → ')} in order.`
        : `Stop ${res.stop} missed! Flood to Level 1 Ankle so the sight-tube bobber reveals the 3-stop code.`,
      'warn',
    );
  }
  return res;
}

function completeEscape(state) {
  blowCrownHatch(state.crownHatch);
  state.phase = 'escaped';
  state.fx.shake = 0.55;
  spawnParticles(state, 640, 145, 28, 'steam');
  spawnParticles(state, 640, 145, 20, 'splash');
  state.sound?.hatchBlow();
  setMessage(state, 'CROWN HATCH BLOWN OPEN! Light floods the bell — you ascend to the surface!', 'good');
}

/** Executes interaction with a named room hotspot. Forgiving auto-use for owned tools. */
export function interactHotspot(state, hotspotId) {
  if (state.phase !== 'playing') return false;

  switch (hotspotId) {
    case 'wallHook': {
      if (state.room.wrenchTaken) return false;
      state.room.wrenchTaken = true;
      addTool(state.inventory, 'wrench', true);
      state.sound?.pickup();
      setMessage(state, 'Picked up WRENCH [1]. Heavy brass spanner ready for rusted hull bolts.', 'good');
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
        setMessage(state, 'Wall cabinet swung open — a square brass VALVE KEY gleams inside. Click to take it.', 'info');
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
      const check = resolveToolForTarget(state.inventory, 'wrench');
      if (!check.ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'The intake cover is bolted tight. Grab the Wrench from the upper-left hook.', 'warn');
        return false;
      }
      state.room.intakeCoverOpen = true;
      markToolDeployed(state.inventory, 'wrench');
      spawnParticles(state, FIXTURES.seaCock.cx, FIXTURES.seaCock.cy, 12, 'spark');
      state.sound?.clank();
      setMessage(state, 'Unbolted the intake grate with the Wrench! The locked sea-cock wheel is now exposed.', 'good');
      return true;
    }

    case 'seaCock': {
      if (!state.room.seaCockUnlocked) {
        const check = resolveToolForTarget(state.inventory, 'valveKey');
        if (!check.ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Sea-cock wheel is dogged shut. Find the Valve Key in the wall cabinet.', 'warn');
          return false;
        }
        state.room.seaCockUnlocked = true;
        markToolDeployed(state.inventory, 'valveKey');
        state.room.seaCockSpinVel = 4.5;
        state.sound?.clank();
        setMessage(state, 'Unlocked the sea-cock wheel with the Valve Key! Click the wheel to flood the bell.', 'good');
        return true;
      }

      if (state.water.targetLevel >= 3) {
        setMessage(state, 'Bell is already flooded to Level 3 Crown. Equalize and blow the crown hatch!', 'info');
        return false;
      }

      if (state.submersion.seaCockSubmerged) {
        const check = resolveToolForTarget(state.inventory, 'longHook');
        if (!check.ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Sea-cock wheel is submerged beneath the brine! You need the Long Hook from the buoy-crate.', 'warn');
          return false;
        }
        markToolDeployed(state.inventory, 'longHook');
      }

      const nextLevel = state.water.targetLevel + 1;
      setWaterLevel(state.water, nextLevel, false);
      state.room.seaCockSpinVel = 7.5;
      state.fx.shake = 0.22;
      spawnParticles(state, FIXTURES.seaCock.cx + 24, FIXTURES.seaCock.cy, 16, 'splash');
      state.sound?.floodRush();

      if (nextLevel === 1) {
        setMessage(state, 'Flooding to Level 1 ANKLE! Watch the cork bobber rise along the stenciled depth marks.', 'good');
      } else if (nextLevel === 2) {
        const warnBilge = !state.bilgeLocker.looted ? ' Warning: bilge locker is drowning — press [B] Blowdown to recover!' : '';
        setMessage(state, `Flooding to Level 2 WAIST! Low intake valve submerges as buoyant lift rises.${warnBilge}`, warnBilge ? 'warn' : 'good');
      } else if (nextLevel === 3) {
        setMessage(state, 'Flooding to Level 3 CROWN! Air pocket compressing — pressure equalizing at the crown hatch!', 'warn');
      }
      return true;
    }

    case 'clueBoard': {
      if (state.clueBoard.codeRevealed) {
        setMessage(state, `Plimsoll sight-tube aligns at ANKLE: Lock 1 dial code is ${DIAL_CODE.join(' → ')}. Crown equalize mark is ${DIAL_EQUALIZE_STOP} (EQ).`, 'good');
      } else {
        setMessage(state, 'Glass sight-tube beside stenciled bulkhead depth markings. Flood to Level 1 Ankle to align the cork bobber.', 'info');
      }
      state.sound?.dialClick();
      return true;
    }

    case 'bilgeLocker': {
      if (state.bilgeLocker.looted) {
        setMessage(state, 'Floor bilge locker is empty.', 'info');
        return false;
      }
      if (state.submersion.bilgeLockerSubmerged) {
        state.sound?.tumblerReset();
        setMessage(state, 'Bilge locker is DROWNED under sea pressure! Press [B] Blowdown to drop water back to Level 1.', 'warn');
        return false;
      }
      if (!state.bilgeLocker.unlocked) {
        state.sound?.tumblerReset();
        setMessage(
          state,
          state.clueBoard.codeRevealed
            ? `Bilge locker is linked to the brass dial. Enter stops ${DIAL_CODE.join(' → ')} in order.`
            : 'Bilge locker is sealed by the rotary dial. Flood to Level 1 Ankle to read the sight-tube code.',
          'warn',
        );
        return false;
      }
      const gained = lootBilgeLocker(state.bilgeLocker);
      for (const id of gained) addTool(state.inventory, id, id === 'boltCutter');
      state.sound?.pickup();
      setMessage(state, 'Took BOLT-CUTTER [3] and CORK FLOAT [4]! Snip the crate chain and strap on the float.', 'good');
      return true;
    }

    case 'crateChain': {
      if (!state.buoyCrate.chained) return false;
      if (state.submersion.crateChainSubmerged) {
        state.sound?.tumblerReset();
        setMessage(state, 'The iron crate chain is submerged! Press [B] Blowdown to Level 1 to reach it.', 'warn');
        return false;
      }
      const check = resolveToolForTarget(state.inventory, 'boltCutter');
      if (!check.ok) {
        state.sound?.tumblerReset();
        setMessage(state, 'Thick iron chain tethers the crate to the floor. Find the Bolt-Cutter inside Lock 1.', 'warn');
        return false;
      }
      cutCrateChain(state.buoyCrate);
      markToolDeployed(state.inventory, 'boltCutter');
      spawnParticles(state, FIXTURES.crateBase.cx, 620, 14, 'spark');
      state.sound?.chainSnip();
      setMessage(state, 'Snipped the tether chain! The oak crate is still too heavy to float high — strap on the Cork Float.', 'good');
      return true;
    }

    case 'buoyCrate': {
      if (state.buoyCrate.looted) {
        setMessage(state, 'The floating buoy-crate serves as your high-water platform up to the crown hatch.', 'info');
        return false;
      }
      if (state.buoyCrate.sheerPinSnapped) {
        const gained = lootBuoyCrate(state.buoyCrate);
        for (const id of gained) addTool(state.inventory, id, id === 'longHook');
        state.sound?.pickup();
        setMessage(state, 'LOCK 2 CLEARED! Took HATCH DOG-KEY [6] + LONG HOOK [5]. Hook the submerged sea-cock valve!', 'good');
        return true;
      }
      if (state.buoyCrate.chained) {
        return interactHotspot(state, 'crateChain');
      }
      if (!state.buoyCrate.corkAttached) {
        const check = resolveToolForTarget(state.inventory, 'corkFloat');
        if (!check.ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Heavy iron-bound crate sinks without extra buoyancy. Get the Cork Float from the bilge locker.', 'warn');
          return false;
        }
        attachCorkFloat(state.buoyCrate);
        markToolDeployed(state.inventory, 'corkFloat');
        state.sound?.clank();
        setMessage(state, 'Strapped the CORK FLOAT onto the crate! Flood to Level 2 Waist so buoyancy snaps its sheer-pin.', 'good');
        return true;
      }
      setMessage(state, 'Crate is rigged with the Cork Float. Turn the sea-cock wheel to flood to Level 2 Waist!', 'info');
      return true;
    }

    case 'crownHatch': {
      if (state.crownHatch.opened) return false;
      if (!state.pressure.equalized || !state.submersion.hatchReachable) {
        state.sound?.tumblerReset();
        setMessage(
          state,
          `Crown hatch is out of reach and pinned by ${state.pressure.deltaAtm.toFixed(1)} ATM sea pressure. Flood to Level 3 Crown!`,
          'warn',
        );
        return false;
      }
      if (!state.crownHatch.dogsUnlocked) {
        const check = resolveToolForTarget(state.inventory, 'hatchKey');
        if (!check.ok) {
          state.sound?.tumblerReset();
          setMessage(state, 'Crown hatch dogs are locked! Retrieve the Hatch Dog-Key from the buoy-crate.', 'warn');
          return false;
        }
        unlockHatchDogs(state.crownHatch);
        markToolDeployed(state.inventory, 'hatchKey');
        state.sound?.clank();
        setMessage(state, 'Hatch dogs released! Spin the Crown Hatch wheel (or set Rotary Dial to 12 · EQ) to blow open!', 'good');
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
  if (state.blowdowns === 0 && air >= 24 && secs <= 180) return 'S';
  if (state.blowdowns <= 1 && air >= 15 && secs <= 280) return 'A';
  if (state.blowdowns <= 2 && air >= 8) return 'B';
  return 'C';
}
