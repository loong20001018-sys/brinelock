// BRINELOCK entry point: DPR canvas scaling, visible bell-tilt render pipeline, and ?shot= freeze mode.
import { FIXED_DT, HEIGHT, WIDTH } from './constants.js';
import { createSoundSynth } from './soundSynth.js';
import { createGameState, stepGameState } from './gameState.js';
import { applyBellTransform, applyInverseBellTransform } from './tiltSystem.js';
import { drawBellHull, drawOceanBackdrop, traceBellInteriorPath } from './hullRenderer.js';
import { drawForegroundFixtures, drawForegroundLabels, drawRoomEntities } from './entityRenderer.js';
import { drawWaterLayer } from './waterRenderer.js';
import { drawEffectsLayer, drawOverlayFx } from './fxRenderer.js';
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
    ctx.translate(Math.sin(state.simTime * 55) * mag, Math.cos(state.simTime * 68) * mag);
  }

  // 1. Deep ocean world backdrop (stays dead level with gravity).
  drawOceanBackdrop(ctx, state);

  // 2. Tilted diving bell hull, interior walls, fixtures, and brass-helmet diver.
  ctx.save();
  applyBellTransform(ctx, state.tilt);
  drawBellHull(ctx, state);
  drawRoomEntities(ctx, state);

  // 3. Dead-horizontal world-space water + porthole shafts + bubble columns clipped inside the tilted bell!
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  applyInverseBellTransform(ctx, state.tilt);
  drawWaterLayer(ctx, state);
  drawEffectsLayer(ctx, state);
  ctx.restore();

  // 4. Crisp foreground instruments, plaques, and hover outlines in tilted bell space (never washed out).
  drawForegroundFixtures(ctx, state);
  drawForegroundLabels(ctx, state);
  drawOverlayFx(ctx, state, false);
  ctx.restore();

  // 5. Screen-space danger vignette + simplified HUD + overlays.
  ctx.restore();
  drawOverlayFx(ctx, state, true);
  drawHudAndOverlays(ctx, state);
}

let lastAnnounced = '';
function syncLiveRegion() {
  if (!statusEl || state.message === lastAnnounced) return;
  lastAnnounced = state.message;
  statusEl.textContent = state.message;
}

resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); renderFrame(); });

const shot = new URLSearchParams(window.location.search).get('shot');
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
    while (acc >= FIXED_DT) { stepGameState(state, FIXED_DT); acc -= FIXED_DT; }
    renderFrame();
    syncLiveRegion();
    requestAnimationFrame(frame);
  }
  renderFrame();
  requestAnimationFrame(frame);
}
