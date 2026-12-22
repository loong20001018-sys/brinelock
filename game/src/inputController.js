// Unified pointer (hover, click, rotary dial drag, HUD/inventory) and keyboard controller.
import { FIXTURES, HEIGHT, WIDTH } from './constants.js';
import { angleToStop } from './dialLock.js';
import { hitTestHotspot } from './hotspotRegistry.js';
import { HUD_BUTTONS, getInventorySlotRects } from './hudRenderer.js';
import { selectSlotIndex } from './inventoryStore.js';
import {
  handleDialCommit,
  handleDialSetStop,
  handleDialStep,
  interactHotspot,
  resetGameState,
  setMessage,
  triggerBlowdown,
  triggerHint,
} from './gameState.js';

export function attachInputController(canvas, state) {
  let pointerDownOnDial = false;
  let dialDragMoved = false;

  function toLogical(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * WIDTH,
      y: ((ev.clientY - rect.top) / rect.height) * HEIGHT,
    };
  }

  function pointInRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function dialStopAtPoint(x, y) {
    const d = FIXTURES.dial;
    const dx = x - d.cx;
    const dy = y - d.cy;
    if (dx * dx + dy * dy < 16 * 16) return null; // center hub
    return angleToStop(Math.atan2(dy, dx));
  }

  function updateCursor(x, y) {
    if (state.shotMode) return;
    if (state.phase !== 'playing' || state.showHelp) {
      canvas.style.cursor = 'pointer';
      state.hoveredHotspot = null;
      return;
    }

    for (const btn of HUD_BUTTONS) {
      if (pointInRect(x, y, btn)) {
        canvas.style.cursor = 'pointer';
        state.hoveredHotspot = null;
        return;
      }
    }
    for (const slot of getInventorySlotRects()) {
      if (pointInRect(x, y, slot)) {
        canvas.style.cursor = state.inventory.owned.has(slot.tool.id) ? 'pointer' : 'default';
        state.hoveredHotspot = null;
        return;
      }
    }

    const hit = hitTestHotspot(state, x, y);
    state.hoveredHotspot = hit;
    canvas.style.cursor = hit ? (hit.id === 'dial' ? 'grab' : 'pointer') : 'default';
  }

  canvas.addEventListener('pointerdown', (ev) => {
    if (state.shotMode) return;
    state.sound?.unlock();
    const { x, y } = toLogical(ev);

    if (state.phase === 'title') {
      state.phase = 'playing';
      state.sound?.clank();
      setMessage(state, 'Dry Deck (Level 0). Take the Wrench, open the wall cabinet, and unbolt the sea-cock intake.', 'info');
      return;
    }
    if (state.phase === 'escaped' || state.phase === 'failed') {
      resetGameState(state, true);
      state.sound?.clank();
      return;
    }
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }

    // Top HUD buttons.
    for (const btn of HUD_BUTTONS) {
      if (pointInRect(x, y, btn)) {
        if (btn.id === 'hint') triggerHint(state);
        else if (btn.id === 'blowdown') triggerBlowdown(state);
        else if (btn.id === 'help') state.showHelp = !state.showHelp;
        else if (btn.id === 'mute') {
          const muted = state.sound?.toggleMute();
          setMessage(state, muted ? 'Audio muted.' : 'Audio enabled.', 'info');
        }
        return;
      }
    }

    // Bottom 6-slot inventory bar.
    for (const slot of getInventorySlotRects()) {
      if (pointInRect(x, y, slot)) {
        if (state.inventory.owned.has(slot.tool.id)) {
          const sel = selectSlotIndex(state.inventory, slot.index);
          state.sound?.dialClick();
          setMessage(
            state,
            sel ? `Selected ${slot.tool.name}: ${slot.tool.desc}` : 'Tool deselected (clicking targets still auto-uses owned tools).',
            'info',
          );
        }
        return;
      }
    }

    // Rotary brass dial drag / direct stop click.
    const hit = hitTestHotspot(state, x, y);
    if (hit && hit.id === 'dial') {
      pointerDownOnDial = true;
      dialDragMoved = false;
      state.dialLock.dragging = true;
      canvas.setPointerCapture?.(ev.pointerId);
      canvas.style.cursor = 'grabbing';
      const stop = dialStopAtPoint(x, y);
      if (stop !== null) handleDialSetStop(state, stop, false);
      return;
    }

    if (hit) {
      interactHotspot(state, hit.id);
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (state.shotMode) return;
    const { x, y } = toLogical(ev);
    if (pointerDownOnDial && state.phase === 'playing') {
      const stop = dialStopAtPoint(x, y);
      if (stop !== null && stop !== state.dialLock.currentStop) {
        dialDragMoved = true;
        handleDialSetStop(state, stop, false);
      }
      return;
    }
    updateCursor(x, y);
  });

  function finishDialPointer(ev) {
    if (!pointerDownOnDial) return;
    pointerDownOnDial = false;
    state.dialLock.dragging = false;
    canvas.releasePointerCapture?.(ev.pointerId);
    const { x, y } = toLogical(ev);
    const stop = dialStopAtPoint(x, y);
    if (stop !== null && !dialDragMoved) {
      handleDialSetStop(state, stop, true);
    } else {
      handleDialCommit(state);
    }
    updateCursor(x, y);
  }

  canvas.addEventListener('pointerup', finishDialPointer);
  canvas.addEventListener('pointercancel', finishDialPointer);

  window.addEventListener('keydown', (ev) => {
    if (state.shotMode) return;
    state.sound?.unlock();
    const key = ev.key;

    if (key === 'Enter') {
      if (state.phase === 'title') {
        state.phase = 'playing';
        state.sound?.clank();
        setMessage(state, 'Dry Deck (Level 0). Take the Wrench, open the wall cabinet, and unbolt the sea-cock intake.', 'info');
      } else if (state.phase === 'escaped' || state.phase === 'failed') {
        resetGameState(state, true);
      }
      return;
    }

    if (key === 'Escape' && state.showHelp) {
      state.showHelp = false;
      return;
    }

    if (key === '?' || (key === '/' && ev.shiftKey)) {
      if (state.phase === 'playing') state.showHelp = !state.showHelp;
      return;
    }

    const low = key.toLowerCase();
    if (low === 'r') {
      resetGameState(state, true);
      state.sound?.clank();
      return;
    }
    if (low === 'm') {
      const muted = state.sound?.toggleMute();
      setMessage(state, muted ? 'Audio muted.' : 'Audio enabled.', 'info');
      return;
    }

    if (state.phase !== 'playing' || state.showHelp) return;

    if (low === 'h') {
      triggerHint(state);
      return;
    }
    if (low === 'b') {
      triggerBlowdown(state);
      return;
    }
    if (low === 'a' || key === 'ArrowLeft') {
      ev.preventDefault();
      handleDialStep(state, -1);
      return;
    }
    if (low === 'd' || key === 'ArrowRight') {
      ev.preventDefault();
      handleDialStep(state, 1);
      return;
    }
    if (key === ' ') {
      ev.preventDefault();
      handleDialCommit(state);
      return;
    }
    if (key >= '1' && key <= '8') {
      const idx = Number(key) - 1;
      const sel = selectSlotIndex(state.inventory, idx);
      if (sel) {
        state.sound?.dialClick();
        setMessage(state, `Selected slot ${key}.`, 'info');
      }
    }
  });
}
