// Deterministic screenshot presets for ?shot=cover|dial|menu|results (5 locks / 8 tools / 5 depths).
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

function finalizeShot(state, simTime) {
  state.simTime = simTime;
  state.water.wavePhase = simTime * 2.2;
  stepTiltSystem(state.tilt, state.water, 1 / 60, true);
  state.water.listSlope = state.tilt.visualSlope;
  snapBuoyancyToEquilibrium(state.buoyancy, state.water, state.buoyCrate.corkAttached, state.buoyCrate.chained);
  stepPressureSystem(state.pressure, state.water);
  stepOxygenSystem(state.oxygen, state.water, 0, false, state.phase === 'escaped');
  stepSubmersionSystem(state.submersion, state.water, state.buoyancy, state.tilt);
  stepClueBoard(state.clueBoard, state.buoyancy.bobber.y, 1);
  state.fx.bubbles = [];
  const span = Math.max(24, 642 - state.water.y);
  for (let i = 0; i < 30; i++) {
    state.fx.bubbles.push({
      x: 198 + ((i * 89) % 872),
      y: i < 22 ? state.water.y + 14 + ((i * 53) % span) : 130 + ((i * 71) % 520),
      r: 2.6 + (i % 4) * 1.4, vy: 38, wobble: i * 0.85, inside: i < 22,
    });
  }
  state.fx.particles = [];
}

function setupOpenedEarlyRoom(state) {
  Object.assign(state.room, { wrenchTaken: true, cabinetOpen: true, cabinetAnim: 1, valveKeyTaken: true, intakeCoverOpen: true, seaCockUnlocked: true, seaCockAngle: 1.5 });
}

function setupThroughLock3(state) {
  setupOpenedEarlyRoom(state);
  state.dialLock.lock1Solved = true;
  state.dialLock.enteredStops = [...DIAL_CODE];
  setDialStop(state.dialLock, DIAL_CODE[2], false);
  state.dialLock.angle = state.dialLock.targetAngle;
  Object.assign(state.bilgeLocker, { unlocked: true, openAnim: 1, looted: true });
  Object.assign(state.buoyCrate, { chained: false, corkAttached: true, sheerPinSnapped: true, lidOpenAnim: 1, looted: true });
  chockBallastSled(state.tilt);
  Object.assign(state.pressureCache, { opened: true, openAnim: 1, looted: true });
}

export function applyShotPreset(state, shotName) {
  resetGameState(state, true);
  state.shotMode = shotName;

  if (shotName === 'menu') {
    state.phase = 'title';
    setWaterLevel(state.water, 0, true);
    finalizeShot(state, 1.8);
    return;
  }

  if (shotName === 'dial') {
    setupOpenedEarlyRoom(state);
    for (const id of ['wrench', 'valveKey']) { addTool(state.inventory, id, false); markToolDeployed(state.inventory, id); }
    setWaterLevel(state.water, 1, true);
    state.dialLock.enteredStops = [DIAL_CODE[0], DIAL_CODE[1]];
    setDialStop(state.dialLock, DIAL_CODE[1], false);
    state.dialLock.angle = state.dialLock.targetAngle;
    state.dialLock.highlightCode = true;
    state.dialLock.flashSuccess = 0.55;
    state.elapsed = 44;
    setMessage(state, 'L1 ANKLE (2.5° LIST): Plimsoll code 3 · 8 · 11 aligned — set stop 11 to pop Lock 1 Bilge Locker!', 'good');
    finalizeShot(state, 4.2);
    state.clueBoard.codeRevealed = true;
    state.clueBoard.alignmentGlow = 1;
    return;
  }

  if (shotName === 'cover') {
    setupThroughLock3(state);
    for (const id of ['wrench', 'valveKey', 'boltCutter', 'corkFloat', 'ironChock']) { addTool(state.inventory, id, false); markToolDeployed(state.inventory, id); }
    addTool(state.inventory, 'longHook', false);
    addTool(state.inventory, 'hoistCrank', true);
    setWaterLevel(state.water, 3, true);
    state.water.waveAmp = 1.6;
    state.elapsed = 112;
    setMessage(state, 'L3 CHEST (7.5° LIST · 48% AIR): Diver rides crate on meniscus reaching for Lock 4 Hoist key!', 'good');
    finalizeShot(state, 6.4);
    state.clueBoard.codeRevealed = true;
    return;
  }

  if (shotName === 'results') {
    state.phase = 'escaped';
    setupThroughLock3(state);
    state.dialLock.equalizeTriggered = true;
    setDialStop(state.dialLock, 12, false);
    state.dialLock.angle = state.dialLock.targetAngle;
    Object.assign(state.chainHoist, { cranked: true, liftAnim: 1, looted: true });
    Object.assign(state.crownHatch, { dogsUnlocked: true, opened: true, openAnim: 1, lightShaftAlpha: 1 });
    for (const id of ['wrench', 'valveKey', 'boltCutter', 'corkFloat', 'longHook', 'ironChock', 'hoistCrank', 'hatchKey']) {
      addTool(state.inventory, id, false); markToolDeployed(state.inventory, id);
    }
    setWaterLevel(state.water, CROWN_LEVEL, true);
    state.oxygen.crownConsumed = 0.08;
    state.elapsed = 148;
    setMessage(state, 'LOCK 5 OPEN! All 5 locks cleared & Crown Hatch blown — you ascend into open light.', 'good');
    finalizeShot(state, 9.1);
  }
}
