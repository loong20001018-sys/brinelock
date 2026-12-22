// Deterministic screenshot scene presets for ?shot=cover|dial|menu|results (5 locks / 8 tools / 5 depths).
import { CROWN_LEVEL, DIAL_CODE } from './constants.js';
import { setWaterLevel } from './waterSystem.js';
import { chockBallastSled, stepTiltSystem } from './tiltSystem.js';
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
  for (let i = 0; i < 30; i++) {
    const inside = i < 22;
    const span = Math.max(24, 642 - waterY);
    state.fx.bubbles.push({
      x: 198 + ((i * 89) % 872),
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
  stepTiltSystem(state.tilt, state.water, 1 / 60, true);
  state.water.listSlope = state.tilt.visualSlope;
  snapBuoyancyToEquilibrium(state.buoyancy, state.water, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, 0, false, state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy, state.tilt);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, 1);
  seedDeterministicBubbles(state, state.water.y);
}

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
    // Level 1 Ankle: bobber aligned with 3 · 8 · 11, dial stops 3 & 8 latched, locker dry & closed.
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
    state.elapsed = 44;
    setMessage(state, 'L1 ANKLE (2.5° LIST): Plimsoll code 3 · 8 · 11 aligned — set stop 11 to pop Lock 1 Bilge Locker!', 'good');
    finalizeShotPhysics(state, 4.2);
    state.clueBoard.codeRevealed = true;
    state.clueBoard.alignmentGlow = 1;
    return;
  }

  if (shotName === 'cover') {
    // Level 3 CHEST mid-late showcase: 7.5° tilted waterline, crate riding meniscus beside Lock 4 Hoist,
    // Lock 3 Pressure-Cache + chocked Ballast Sled + submerged Sea-Cock + Bilge Locker filling lower half,
    // 3/5 locks cleared, 7/8 tools in bar (Hoist Crank [7] selected!), AIR 48%, compressed air pocket visible.
    state.phase = 'playing';
    state.room.wrenchTaken = true;
    state.room.cabinetOpen = true;
    state.room.cabinetAnim = 1;
    state.room.valveKeyTaken = true;
    state.room.intakeCoverOpen = true;
    state.room.seaCockUnlocked = true;
    state.room.seaCockAngle = 1.6;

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
    state.buoyCrate.looted = true;

    chockBallastSled(state.tilt);
    state.pressureCache.opened = true;
    state.pressureCache.openAnim = 1;
    state.pressureCache.looted = true;

    for (const id of ['wrench', 'valveKey', 'boltCutter', 'corkFloat', 'ironChock']) {
      addTool(state.inventory, id, false);
      markToolDeployed(state.inventory, id);
    }
    addTool(state.inventory, 'longHook', false);
    addTool(state.inventory, 'hoistCrank', true);

    setWaterLevel(state.water, 3, true);
    state.water.waveAmp = 1.7;
    state.elapsed = 112;
    setMessage(state, 'L3 CHEST (7.5° LIST · 48% AIR): Ballast chocked & Lock 3 cleared — crank Lock 4 Hoist with Hoist Crank [7]!', 'good');
    finalizeShotPhysics(state, 6.4);
    state.clueBoard.codeRevealed = true;
    return;
  }

  if (shotName === 'results') {
    // Escaped at Level 4 CROWN: hatch blown open with sunbeam, all 5 locks & all 8 tools completed, Grade S.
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

    chockBallastSled(state.tilt);
    state.pressureCache.opened = true;
    state.pressureCache.openAnim = 1;
    state.pressureCache.looted = true;

    state.chainHoist.cranked = true;
    state.chainHoist.liftAnim = 1;
    state.chainHoist.looted = true;

    state.crownHatch.dogsUnlocked = true;
    state.crownHatch.opened = true;
    state.crownHatch.openAnim = 1;
    state.crownHatch.lightShaftAlpha = 1;

    for (const id of ['wrench', 'valveKey', 'boltCutter', 'corkFloat', 'longHook', 'ironChock', 'hoistCrank', 'hatchKey']) {
      addTool(state.inventory, id, false);
      markToolDeployed(state.inventory, id);
    }

    setWaterLevel(state.water, CROWN_LEVEL, true);
    state.oxygen.crownConsumed = 0.08; // 24% Air Left -> Grade S
    state.elapsed = 148;
    state.blowdowns = 0;
    setMessage(state, 'LOCK 5 OPEN! All 5 locks cleared & Crown Hatch blown — you ascend into open light.', 'good');
    finalizeShotPhysics(state, 9.1);
    return;
  }
}
