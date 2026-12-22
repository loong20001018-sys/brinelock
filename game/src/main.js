// BRINELOCK entry point: DPR canvas scaling, fixed-timestep loop, renderer pipeline, and ?shot= capture mode.
import { FIXED_DT, HEIGHT, WIDTH } from './constants.js';
import { createSoundSynth } from './soundSynth.js';
import { createGameState, stepGameState } from './gameState.js';
import { drawOceanAndHull } from './hullRenderer.js';
import { drawForegroundFixtures, drawForegroundLabels, drawRoomEntities } from './entityRenderer.js';
import { drawWaterLayer } from './waterRenderer.js';
import { drawEffectsLayer } from './fxRenderer.js';
import { drawHudAndOverlays } from './hudRenderer.js';
import { attachInputController } from './inputController.js';
import { applyShotPreset } from './shotPresets.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const sound = createSoundSynth();
const state = createGameState(sound);

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(WIDTH * dpr);
  canvas.height = Math.round(HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderFrame() {
  ctx.save();
  if (state.fx.shake > 0.01 && !state.shotMode) {
    const mag = state.fx.shake * 7;
    ctx.translate(
      Math.sin(state.simTime * 55) * mag,
      Math.cos(state.simTime * 68) * mag,
    );
  }
  drawOceanAndHull(ctx, state);
  drawRoomEntities(ctx, state);
  drawWaterLayer(ctx, state);
  drawForegroundFixtures(ctx, state);
  drawEffectsLayer(ctx, state);
  drawForegroundLabels(ctx, state);
  ctx.restore();
  drawHudAndOverlays(ctx, state);
}

let lastAnnounced = '';
function syncLiveRegion() {
  if (!statusEl || state.message === lastAnnounced) return;
  lastAnnounced = state.message;
  statusEl.textContent = state.message;
}

resizeCanvas();
window.addEventListener('resize', () => {
  resizeCanvas();
  renderFrame();
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot && ['cover', 'dial', 'menu', 'results'].includes(shot)) {
  applyShotPreset(state, shot);
  renderFrame();
  syncLiveRegion();
} else {
  attachInputController(canvas, state);
  let lastTs = performance.now();
  let acc = 0;

  function frame(ts) {
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    acc += dt;
    while (acc >= FIXED_DT) {
      stepGameState(state, FIXED_DT);
      acc -= FIXED_DT;
    }
    renderFrame();
    syncLiveRegion();
    requestAnimationFrame(frame);
  }

  renderFrame();
  requestAnimationFrame(frame);
}
