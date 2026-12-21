// Context-aware next-step hint engine with hotspot highlight targeting and anti-softlock Blowdown advice.
import { hasTool } from './inventoryStore.js';

export function computeNextHint(state) {
  if (state.phase === 'escaped') {
    return { targetId: null, text: 'You escaped BRINELOCK! Press R to dive again.' };
  }
  if (state.phase === 'failed') {
    return { targetId: null, text: 'Air depleted. Press R to restart from Dry Deck.' };
  }

  // Dry deck setup: Wrench -> Cabinet/Valve Key -> Intake Cover -> Sea-Cock -> Level 1
  if (!hasTool(state.inventory, 'wrench')) {
    return { targetId: 'wallHook', text: 'HINT: Grab the heavy Wrench from the upper-left wall hook.' };
  }
  if (!hasTool(state.inventory, 'valveKey')) {
    return {
      targetId: 'wallCabinet',
      text: state.room.cabinetOpen
        ? 'HINT: Take the square Valve Key from inside the open wall cabinet.'
        : 'HINT: Open the brass wall cabinet beside the hook to find the Valve Key.',
    };
  }
  if (!state.room.intakeCoverOpen) {
    return { targetId: 'intakeCover', text: 'HINT: Click the bolted lower-left intake cover to unbolt it with the Wrench.' };
  }
  if (!state.room.seaCockUnlocked) {
    return { targetId: 'seaCock', text: 'HINT: Unlock the sea-cock intake wheel using the Valve Key.' };
  }

  // Lock 1: Bilge locker drowned recovery or Level 1 flood + Dial 3 -> 8 -> 11
  if (!state.bilgeLocker.looted) {
    if (state.submersion.bilgeLockerSubmerged) {
      return { targetId: 'bilgeLocker', text: 'HINT: The floor bilge locker is drowned! Press [B] Blowdown to drop back to Level 1 Ankle.' };
    }
    if (state.water.targetLevel < 1) {
      return { targetId: 'seaCock', text: 'HINT: Turn the sea-cock wheel to flood to Level 1 Ankle and float the sight-tube bobber.' };
    }
    if (!state.bilgeLocker.unlocked) {
      return {
        targetId: 'dial',
        text: 'HINT: The bobber aligns with 3 · 8 · 11 on the bulkhead. Click or drag the brass dial to 3, then 8, then 11.',
      };
    }
    return { targetId: 'bilgeLocker', text: 'HINT: Click the open floor bilge locker to take the Bolt-Cutter and Cork Float.' };
  }

  // Lock 2: Cut chain, strap Cork Float, flood to Level 2 Waist, collect Long Hook + Hatch Dog-Key
  if (state.buoyCrate.chained) {
    if (state.submersion.crateChainSubmerged) {
      return { targetId: 'crateChain', text: 'HINT: The crate chain is underwater! Press [B] Blowdown to drop to Level 1 first.' };
    }
    return { targetId: 'crateChain', text: 'HINT: Click the iron chain beneath the crate to snip it with the Bolt-Cutter.' };
  }
  if (!state.buoyCrate.corkAttached) {
    return { targetId: 'buoyCrate', text: 'HINT: Click the buoy-crate to strap the Cork Float onto it for buoyant lift.' };
  }
  if (!state.buoyCrate.sheerPinSnapped) {
    if (state.water.targetLevel < 2) {
      return { targetId: 'seaCock', text: 'HINT: Turn the sea-cock wheel to flood to Level 2 Waist — buoyancy will snap the crate sheer-pin!' };
    }
    return { targetId: 'buoyCrate', text: 'HINT: Wait for buoyancy to slam the crate into the mid-shelf sheer-pin catch.' };
  }
  if (!state.buoyCrate.looted) {
    return { targetId: 'buoyCrate', text: 'HINT: Click the popped buoy-crate to grab the Hatch Dog-Key and Long Hook.' };
  }

  // Lock 3: Use Long Hook on submerged sea-cock -> Level 3 Crown -> Hatch Dog-Key -> Spin wheel / Dial 12 EQ
  if (state.water.targetLevel < 3) {
    return {
      targetId: 'seaCock',
      text: 'HINT: Use the Long Hook on the submerged lower-left sea-cock wheel to flood to Level 3 Crown.',
    };
  }
  if (!state.crownHatch.dogsUnlocked) {
    return {
      targetId: 'crownHatch',
      text: 'HINT: Pressure is equalizing! Click the crown hatch overhead to release its dogs with the Hatch Dog-Key.',
    };
  }
  return {
    targetId: 'crownHatch',
    text: 'HINT: Spin the Crown Hatch wheel (or turn the Rotary Dial to 12 · EQ) to blow the hatch and escape!',
  };
}
