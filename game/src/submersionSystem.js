// Submersion rules: tracks which fixtures are drowned below the brine and how reachability changes.
import { FIXTURES } from './constants.js';
import { depthBelowWater } from './waterSystem.js';

export function createSubmersionSystem() {
  return {
    bilgeLockerSubmerged: false,
    seaCockSubmerged: false,
    crateChainSubmerged: false,
    cabinetSubmerged: false,
    dialSubmerged: false,
    hatchReachable: false,
  };
}

export function stepSubmersionSystem(sub, water, buoy) {
  // Bilge locker lid sits at y=546: dry at Level 0 (648) & Level 1 (576), drowned at Level 2 (408).
  sub.bilgeLockerSubmerged = depthBelowWater(water, FIXTURES.bilgeLocker.y + 10) > 12;

  // Sea-cock intake wheel center sits at y=520: dry at Level 0 & 1, submerged at Level 2+.
  sub.seaCockSubmerged = depthBelowWater(water, FIXTURES.seaCock.cy) > 16;

  // Floor chain anchor at y=650: submerged once water rises to Level 2 (408); at Level 1 (576) chain top on crate is reachable.
  sub.crateChainSubmerged = depthBelowWater(water, FIXTURES.crateBase.floorY - 72) > 18;

  // Wall cabinet & dial sit higher on the bulkhead (submerged only at Level 3 Crown).
  sub.cabinetSubmerged = depthBelowWater(water, FIXTURES.wallCabinet.y + FIXTURES.wallCabinet.h * 0.5) > 20;
  sub.dialSubmerged = depthBelowWater(water, FIXTURES.dial.cy) > 25;

  // Crown hatch is reachable when floating crate rides near the top (Level 3 Crown).
  sub.hatchReachable = buoy.crate.y <= 275;
}
