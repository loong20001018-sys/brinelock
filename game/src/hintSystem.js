// Context-aware 5-lock hint engine with tilt/sled jam & drowning Blowdown recovery guidance.
import { CROWN_LEVEL } from './constants.js';
import { hasTool } from './inventoryStore.js';

export function computeNextHint(state) {
  if (state.phase === 'escaped') return { targetId: null, text: 'Escaped BRINELOCK! Press R to dive again.' };
  if (state.phase === 'failed') return { targetId: null, text: 'Air depleted. Press R to restart from Dry Deck.' };

  if (!hasTool(state.inventory, 'wrench')) return { targetId: 'wallHook', text: 'HINT: Take the Wrench [1] from the upper-left wall hook.' };
  if (!hasTool(state.inventory, 'valveKey')) {
    return {
      targetId: 'wallCabinet',
      text: state.room.cabinetOpen ? 'HINT: Take Valve Key [2] inside the open wall cabinet.' : 'HINT: Open the wall cabinet beside the hook for Valve Key [2].',
    };
  }
  if (!state.room.intakeCoverOpen) return { targetId: 'intakeCover', text: 'HINT: Click the bolted lower-left intake cover to unbolt it with Wrench [1].' };
  if (!state.room.seaCockUnlocked) return { targetId: 'seaCock', text: 'HINT: Unlock the sea-cock intake wheel with Valve Key [2].' };

  // Emergency tilt-jam recovery takes top priority!
  if (state.submersion.seaCockBlocked) {
    return { targetId: 'ballastSled', text: 'HINT: Bell list jammed the Ballast Sled into the sea-cock! Press [B] Blowdown to ease tilt, then wedge sled with Iron Chock [6].' };
  }

  // Lock 1: Bilge locker (L1 Ankle)
  if (!state.bilgeLocker.looted) {
    if (state.submersion.bilgeLockerSubmerged) return { targetId: 'bilgeLocker', text: 'HINT: Lock 1 Bilge Locker is drowned! Press [B] Blowdown to drop back to L1 Ankle.' };
    if (state.water.targetLevel < 1) return { targetId: 'seaCock', text: 'HINT: Turn the sea-cock wheel to flood to L1 Ankle and align the sight-tube bobber.' };
    if (!state.bilgeLocker.unlocked) return { targetId: 'dial', text: 'HINT: Bobber aligns with 3 · 8 · 11. Set the rotary dial to 3, 8, then 11 to pop Lock 1.' };
    return { targetId: 'bilgeLocker', text: 'HINT: Click the open Lock 1 Bilge Locker for Bolt-Cutter [3] and Cork Float [4].' };
  }

  // Lock 2: Buoy-crate (L2 Waist)
  if (state.buoyCrate.chained) {
    if (state.submersion.crateChainSubmerged) return { targetId: 'crateChain', text: 'HINT: Crate chain is submerged! Press [B] Blowdown to L1 Ankle first.' };
    return { targetId: 'crateChain', text: 'HINT: Click the iron chain beneath the crate to snip it with Bolt-Cutter [3].' };
  }
  if (!state.buoyCrate.corkAttached) return { targetId: 'buoyCrate', text: 'HINT: Click the buoy-crate to strap on Cork Float [4].' };
  if (!state.buoyCrate.sheerPinSnapped) {
    if (state.water.targetLevel < 2) return { targetId: 'seaCock', text: 'HINT: Flood to L2 Waist — upward buoyancy will snap the crate sheer-pin!' };
    return { targetId: 'buoyCrate', text: 'HINT: Let buoyancy slam the crate into the mid-shelf sheer-pin catch.' };
  }
  if (!state.buoyCrate.looted) return { targetId: 'buoyCrate', text: 'HINT: Click the popped buoy-crate for Long Hook [5] and Iron Chock [6].' };

  // Bell List Backlash: chock sliding ballast sled before Lock 3 / L3 Chest!
  if (!state.tilt.chocked) {
    return { targetId: 'ballastSled', text: 'HINT: Bell list rolled the Ballast Sled over Lock 3 Cache! Click the sled to wedge it clear with Iron Chock [6].' };
  }

  // Lock 3: Submerged Floor Pressure-Cache (L2 Waist+ >= 2.45 ATM)
  if (!state.pressureCache.looted) {
    if (!state.pressure.cacheDiaphragmOpen) return { targetId: 'seaCock', text: 'HINT: Flood to L2 Waist (≥2.5 ATM) to unseal Lock 3 Floor Pressure-Cache.' };
    return { targetId: 'pressureCache', text: 'HINT: Click the unsealed Lock 3 Floor Cache to fish out Hoist Crank [7] with Long Hook [5].' };
  }

  // Lock 4: Overhead Counterweight Chain-Hoist (L3 Chest)
  if (!state.chainHoist.looted) {
    if (state.water.targetLevel < 3) return { targetId: 'seaCock', text: 'HINT: Hook the submerged sea-cock wheel to flood to L3 Chest so the crate reaches Lock 4 Hoist.' };
    return { targetId: 'chainHoist', text: 'HINT: Click Lock 4 Counterweight Hoist (upper-left) to crank it with Hoist Crank [7] for Hatch Dog-Key [8].' };
  }

  // Lock 5: Crown Escape Hatch (L4 Crown)
  if (state.water.targetLevel < CROWN_LEVEL) return { targetId: 'seaCock', text: 'HINT: Hook the submerged sea-cock wheel to flood to L4 Crown and equalize hatch pressure!' };
  if (!state.crownHatch.dogsUnlocked) return { targetId: 'crownHatch', text: 'HINT: Pressure equalized! Click Lock 5 Crown Hatch to release dogs with Hatch Dog-Key [8].' };
  return { targetId: 'crownHatch', text: 'HINT: Spin the Crown Hatch wheel (or turn Dial to 12 · EQ) to blow open and escape!' };
}
