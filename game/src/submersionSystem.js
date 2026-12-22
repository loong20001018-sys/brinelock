// Submersion & tilt-block rules: tracks drowned fixtures, hoist/hatch crate reach, and sled blocks.
import { FIXTURES } from './constants.js';
import { depthBelowWater } from './waterSystem.js';

export function createSubmersionSystem() {
  return {
    bilgeLockerSubmerged: false,
    seaCockSubmerged: false,
    crateChainSubmerged: false,
    cacheSubmerged: false,
    cabinetSubmerged: false,
    hoistReachable: false,
    hatchReachable: false,
    cacheBlocked: false,
    seaCockBlocked: false,
  };
}

export function stepSubmersionSystem(sub, water, buoy, tilt) {
  sub.bilgeLockerSubmerged = depthBelowWater(water, FIXTURES.bilgeLocker.y + 10) > 12;
  sub.seaCockSubmerged = depthBelowWater(water, FIXTURES.seaCock.cy) > 16;
  sub.crateChainSubmerged = depthBelowWater(water, FIXTURES.crateBase.floorY - 72) > 18;
  sub.cacheSubmerged = depthBelowWater(water, FIXTURES.pressureCache.y + 12) > 14;
  sub.cabinetSubmerged = depthBelowWater(water, FIXTURES.wallCabinet.y + FIXTURES.wallCabinet.h * 0.5) > 20;

  // Lock 4 Counterweight Chain-Hoist reachable once crate floats up to Level 3 CHEST!
  sub.hoistReachable = buoy.crate.y <= 345;
  // Lock 5 Crown Hatch reachable once crate floats up to Level 4 CROWN!
  sub.hatchReachable = buoy.crate.y <= 255;

  sub.cacheBlocked = Boolean(tilt?.blocksCache);
  sub.seaCockBlocked = Boolean(tilt?.blocksSeaCock);
}
