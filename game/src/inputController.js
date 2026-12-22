// Pointer (hover, click, tilted dial drag, HUD/inventory) & keyboard controller.
import { FIXTURES, HEIGHT, WIDTH } from './constants.js';
import { angleToStop } from './dialLock.js';
import { screenToBell } from './tiltSystem.js';
import { hitTestHotspot } from './hotspotRegistry.js';
import { HUD_BUTTONS, getInventorySlotRects } from './hudRenderer.js';
import { selectSlotIndex } from './inventoryStore.js';
import { handleDialCommit, handleDialSetStop, handleDialStep, interactHotspot, resetGameState, setMessage, triggerBlowdown, triggerHint } from './gameState.js';

export function attachInputController(canvas, state) {
  let dialDown = false;
  let dialMoved = false;

  const toLogical = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * WIDTH, y: ((ev.clientY - r.top) / r.height) * HEIGHT };
  };
  const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  function dialStopAt(x, y) {
    const p = screenToBell(x, y, state.tilt);
    const dx = p.x - FIXTURES.dial.cx;
    const dy = p.y - FIXTURES.dial.cy;
    return dx * dx + dy * dy < 256 ? null : angleToStop(Math.atan2(dy, dx));
  }

  function updateCursor(x, y) {
    if (state.shotMode) return;
    if (state.phase !== 'playing' || state.showHelp) { canvas.style.cursor = 'pointer'; state.hoveredHotspot = null; return; }
    for (const btn of HUD_BUTTONS) { if (inRect(x, y, btn)) { canvas.style.cursor = 'pointer'; state.hoveredHotspot = null; return; } }
    for (const s of getInventorySlotRects()) {
      if (inRect(x, y, s)) { canvas.style.cursor = state.inventory.owned.has(s.tool.id) ? 'pointer' : 'default'; state.hoveredHotspot = null; return; }
    }
    const hit = hitTestHotspot(state, x, y);
    state.hoveredHotspot = hit;
    canvas.style.cursor = hit ? (hit.id === 'dial' ? 'grab' : 'pointer') : 'default';
  }

  canvas.addEventListener('pointerdown', (ev) => {
    if (state.shotMode) return;
    state.sound?.unlock();
    const { x, y } = toLogical(ev);
    if (state.phase === 'title') { state.phase = 'playing'; state.sound?.clank(); setMessage(state, 'Dry Deck (L0). Take Wrench [1], open cabinet for Valve Key [2], unbolt intake.', 'info'); return; }
    if (state.phase === 'escaped' || state.phase === 'failed') { resetGameState(state, true); state.sound?.clank(); return; }
    if (state.showHelp) { state.showHelp = false; return; }

    for (const btn of HUD_BUTTONS) {
      if (inRect(x, y, btn)) {
        if (btn.id === 'hint') triggerHint(state);
        else if (btn.id === 'blowdown') triggerBlowdown(state);
        else if (btn.id === 'help') state.showHelp = !state.showHelp;
        else if (btn.id === 'mute') setMessage(state, state.sound?.toggleMute() ? 'Audio muted.' : 'Audio enabled.', 'info');
        return;
      }
    }
    for (const s of getInventorySlotRects()) {
      if (inRect(x, y, s)) {
        if (state.inventory.owned.has(s.tool.id)) {
          const sel = selectSlotIndex(state.inventory, s.index);
          state.sound?.dialClick();
          setMessage(state, sel ? `Selected ${s.tool.name}: ${s.tool.desc}` : 'Tool deselected (auto-use stays active).', 'info');
        }
        return;
      }
    }

    const hit = hitTestHotspot(state, x, y);
    if (hit?.id === 'dial') {
      dialDown = true; dialMoved = false; state.dialLock.dragging = true;
      canvas.setPointerCapture?.(ev.pointerId);
      canvas.style.cursor = 'grabbing';
      const stop = dialStopAt(x, y);
      if (stop !== null) handleDialSetStop(state, stop, false);
      return;
    }
    if (hit) interactHotspot(state, hit.id);
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (state.shotMode) return;
    const { x, y } = toLogical(ev);
    if (dialDown && state.phase === 'playing') {
      const stop = dialStopAt(x, y);
      if (stop !== null && stop !== state.dialLock.currentStop) { dialMoved = true; handleDialSetStop(state, stop, false); }
      return;
    }
    updateCursor(x, y);
  });

  function finishDial(ev) {
    if (!dialDown) return;
    dialDown = false; state.dialLock.dragging = false;
    canvas.releasePointerCapture?.(ev.pointerId);
    const { x, y } = toLogical(ev);
    const stop = dialStopAt(x, y);
    if (stop !== null && !dialMoved) handleDialSetStop(state, stop, true);
    else handleDialCommit(state);
    updateCursor(x, y);
  }
  canvas.addEventListener('pointerup', finishDial);
  canvas.addEventListener('pointercancel', finishDial);

  window.addEventListener('keydown', (ev) => {
    if (state.shotMode) return;
    state.sound?.unlock();
    const k = ev.key;
    if (k === 'Enter') {
      if (state.phase === 'title') { state.phase = 'playing'; state.sound?.clank(); setMessage(state, 'Dry Deck (L0). Take Wrench [1], open cabinet for Valve Key [2], unbolt intake.', 'info'); }
      else if (state.phase === 'escaped' || state.phase === 'failed') resetGameState(state, true);
      return;
    }
    if (k === 'Escape' && state.showHelp) { state.showHelp = false; return; }
    if (k === '?' || (k === '/' && ev.shiftKey)) { if (state.phase === 'playing') state.showHelp = !state.showHelp; return; }
    const low = k.toLowerCase();
    if (low === 'r') { resetGameState(state, true); state.sound?.clank(); return; }
    if (low === 'm') { setMessage(state, state.sound?.toggleMute() ? 'Audio muted.' : 'Audio enabled.', 'info'); return; }
    if (state.phase !== 'playing' || state.showHelp) return;
    if (low === 'h') triggerHint(state);
    else if (low === 'b') triggerBlowdown(state);
    else if (low === 'a' || k === 'ArrowLeft') { ev.preventDefault(); handleDialStep(state, -1); }
    else if (low === 'd' || k === 'ArrowRight') { ev.preventDefault(); handleDialStep(state, 1); }
    else if (k === ' ') { ev.preventDefault(); handleDialCommit(state); }
    else if (k >= '1' && k <= '8') {
      if (selectSlotIndex(state.inventory, Number(k) - 1)) { state.sound?.dialClick(); setMessage(state, `Selected slot ${k}.`, 'info'); }
    }
  });
}
