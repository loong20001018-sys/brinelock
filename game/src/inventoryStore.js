// Six-slot tool inventory with select-to-use and auto-use forgiveness.
import { TOOLS } from './constants.js';

export function createInventoryStore() {
  return {
    owned: new Set(),
    deployed: new Set(),
    selectedId: null,
    flashTimers: Object.fromEntries(TOOLS.map((t) => [t.id, 0])),
  };
}

export function addTool(inv, toolId, autoSelect = true) {
  if (inv.owned.has(toolId)) return false;
  inv.owned.add(toolId);
  inv.flashTimers[toolId] = 1.0;
  if (autoSelect) inv.selectedId = toolId;
  return true;
}

export function markToolDeployed(inv, toolId) {
  inv.deployed.add(toolId);
  if (inv.selectedId === toolId) inv.selectedId = null;
}

export function hasTool(inv, toolId) {
  return inv.owned.has(toolId);
}

export function selectSlotIndex(inv, idx) {
  const tool = TOOLS[idx];
  if (!tool || !inv.owned.has(tool.id)) return null;
  inv.selectedId = inv.selectedId === tool.id ? null : tool.id;
  return inv.selectedId;
}

/**
 * Forgiving tool resolution: if the player selected the right tool OR owns the right tool
 * (without selecting a different conflicting tool? Even better: auto-use owned tool whenever
 * none or the matching tool is selected, AND also allow auto-use if owned so clicks always feel good!).
 */
export function resolveToolForTarget(inv, requiredToolId) {
  if (!inv.owned.has(requiredToolId)) return { ok: false, wrongSelected: false };
  return { ok: true, autoUsed: inv.selectedId !== requiredToolId };
}

export function stepInventoryStore(inv, dt) {
  for (const t of TOOLS) {
    if (inv.flashTimers[t.id] > 0) {
      inv.flashTimers[t.id] = Math.max(0, inv.flashTimers[t.id] - dt * 1.6);
    }
  }
}
