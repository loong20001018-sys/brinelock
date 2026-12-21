// Deterministic screenshot scene presets for ?shot=cover|dial|menu|results (zero randomness).
import { DIAL_CODE } from './constants.js';
import { setWaterLevel } from './waterSystem.js';
import { snapBuoyancyToEquilibrium } from './buoyancySystem.js';
import { stepPressureSystem } from './pressureSystem.js';
import { stepOxygenSystem } from './oxygenSystem.js';
import { stepSubmersionSystem } from './submersionSystem.js';
import { stepClueBoard } from './clueBoard.js';
import { setDialStop } from './dialLock.js';
import { addTool, markToolDeployed } from './inventoryStore.js';
import { resetGameState, setMessage } from './gameState.js';

function seedDeterministicBubbles(state, waterY) {
  state.fx.bubbles = [];
  for (let i = 0; i < 28; i++) {
    const inside = i < 20;
    const span = Math.max(24, 642 - waterY);
    state.fx.bubbles.push({
      x: 205 + ((i * 89) % 865),
      y: inside ? waterY + 14 + ((i * 53) % span) : 130 + ((i * 71) % 520),
      r: 2.6 + (i % 4) * 1.4,
      vy: 38,
      wobble: i * 0.85,
      inside,
    });
  }
  state.fx.particles = [];
}

function finalizeShotPhysics(state, simTime) {
  state.simTime = simTime;
  state.water.wavePhase = simTime * 2.2;
  snapBuoyancyToEquilibrium(state.buoyancy, state.water, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, 0, false, state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, 1);
  seedDeterministicBubbles(state, state.water.y);
}

/** Configures state into a frozen, deterministic contest screenshot scene. */
export function applyShotPreset(state, shotName) {
  resetGameState(state, true);
  state.shotMode = shotName;

  if (shotName === 'menu') {
    state.phase = 'title';
    setWaterLevel(state.water, 0, true);
    state.elapsed = 0;
    finalizeShotPhysics(state, 1.8);
    return;
  }

  if (shotName === 'dial') {
    // Level 1 Ankle: bobber aligned with 3 · 8 · 11 markings, dial readable with stops highlighted, locker closed.
    state.phase = 'playing';
    state.room.wrenchTaken = true;
    state.room.cabinetOpen = true;
    state.room.cabinetAnim = 1;
    state.room.valveKeyTaken = true;
    state.room.intakeCoverOpen = true;
    state.room.seaCockUnlocked = true;

    addTool(state.inventory, 'wrench', false);
    markToolDeployed(state.inventory, 'wrench');
    addTool(state.inventory, 'valveKey', false);
    markToolDeployed(state.inventory, 'valveKey');

    setWaterLevel(state.water, 1, true);
    state.dialLock.enteredStops = [DIAL_CODE[0], DIAL_CODE[1]];
    setDialStop(state.dialLock, DIAL_CODE[1], false);
    state.dialLock.angle = state.dialLock.targetAngle;
    state.dialLock.highlightCode = true;
    state.dialLock.flashSuccess = 0.55;
    state.elapsed = 42;
    setMessage(state, 'CLUE ALIGNED AT ANKLE: Plimsoll code 3 · 8 · 11 — dial stops 3 & 8 latched, set 11 to pop the bilge locker!', 'good');
    finalizeShotPhysics(state, 4.2);
    state.clueBoard.codeRevealed = true;
    state.clueBoard.alignmentGlow = 1;
    return;
  }

  if (shotName === 'cover') {
    // Level 2 Waist mid-run: crate floating at meniscus center, locker & valve submerged, 5 tools visible, AIR 62%.
    state.phase = 'playing';
    state.room.wrenchTaken = true;
    state.room.cabinetOpen = true;
    state.room.cabinetAnim = 1;
    state.room.valveKeyTaken = true;
    state.room.intakeCoverOpen = true;
    state.room.seaCockUnlocked = true;
    state.room.seaCockAngle = 1.4;

    state.dialLock.lock1Solved = true;
    state.dialLock.enteredStops = [...DIAL_CODE];
    setDialStop(state.dialLock, DIAL_CODE[2], false);
    state.dialLock.angle = state.dialLock.targetAngle;

    state.bilgeLocker.unlocked = true;
    state.bilgeLocker.openAnim = 1;
    state.bilgeLocker.looted = true;

    state.buoyCrate.chained = false;
    state.buoyCrate.corkAttached = true;
    state.buoyCrate.sheerPinSnapped = true;
    state.buoyCrate.lidOpenAnim = 1;
    state.buoyCrate.looted = false;

    addTool(state.inventory, 'wrench', false);
    markToolDeployed(state.inventory, 'wrench');
    addTool(state.inventory, 'valveKey', false);
    markToolDeployed(state.inventory, 'valveKey');
    addTool(state.inventory, 'boltCutter', false);
    markToolDeployed(state.inventory, 'boltCutter');
    addTool(state.inventory, 'corkFloat', true);
    markToolDeployed(state.inventory, 'corkFloat');
    state.inventory.selectedId = 'boltCutter';

    setWaterLevel(state.water, 2, true);
    state.water.waveAmp = 5.4;
    state.elapsed = 86;
    setMessage(state, 'WAIST DEPTH: Buoyancy snapped the sheer-pin! Click the floating crate — bilge locker & intake are submerged.', 'good');
    finalizeShotPhysics(state, 6.4);
    state.clueBoard.codeRevealed = true;
    return;
  }

  if (shotName === 'results') {
    // Escaped at Level 3 Crown: hatch blown open with bright light shaft, full 6-tool inventory, stats card.
    state.phase = 'escaped';
    state.room.wrenchTaken = true;
    state.room.cabinetOpen = true;
    state.room.cabinetAnim = 1;
    state.room.valveKeyTaken = true;
    state.room.intakeCoverOpen = true;
    state.room.seaCockUnlocked = true;

    state.dialLock.lock1Solved = true;
    state.dialLock.enteredStops = [...DIAL_CODE];
    state.dialLock.equalizeTriggered = true;
    setDialStop(state.dialLock, 12, false);
    state.dialLock.angle = state.dialLock.targetAngle;

    state.bilgeLocker.unlocked = true;
    state.bilgeLocker.openAnim = 1;
    state.bilgeLocker.looted = true;

    state.buoyCrate.chained = false;
    state.buoyCrate.corkAttached = true;
    state.buoyCrate.sheerPinSnapped = true;
    state.buoyCrate.lidOpenAnim = 1;
    state.buoyCrate.looted = true;

    state.crownHatch.dogsUnlocked = true;
    state.crownHatch.opened = true;
    state.crownHatch.openAnim = 1;
    state.crownHatch.lightShaftAlpha = 1;

    for (const id of ['wrench', 'valveKey', 'boltCutter', 'corkFloat', 'longHook', 'hatchKey']) {
      addTool(state.inventory, id, false);
      markToolDeployed(state.inventory, id);
    }

    setWaterLevel(state.water, 3, true);
    state.oxygen.crownConsumed = 0.09; // 29% Air Left -> Grade S!
    state.elapsed = 114;
    state.blowdowns = 0;
    setMessage(state, 'CROWN HATCH BLOWN OPEN! Pressure equalized — you ascend into open ocean light.', 'good');
    finalizeShotPhysics(state, 9.1);
    return;
  }
}
