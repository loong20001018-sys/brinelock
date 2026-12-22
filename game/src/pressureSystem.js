// Hydrostatic pressure model: external sea pressure vs Boyle-compressed internal air pocket.
import { BELL, CACHE_PRESSURE_ATM, EXTERNAL_SEA_ATM, SEA_DEPTH_METERS, WATER_LEVELS } from './constants.js';

export function createPressureSystem() {
  return {
    externalAtm: EXTERNAL_SEA_ATM,
    internalAtm: 1.0,
    deltaAtm: EXTERNAL_SEA_ATM - 1.0,
    cacheDiaphragmOpen: false,
    equalized: false,
    equalizeProgress: 0,
    seaDepthM: SEA_DEPTH_METERS,
  };
}

export function stepPressureSystem(pressure, water) {
  const minPocket = WATER_LEVELS[WATER_LEVELS.length - 1].y - BELL.crownY;
  const maxPocket = BELL.floorY - BELL.crownY;
  const pocket = Math.max(minPocket, water.y - BELL.crownY);
  const ratio = Math.min(1, Math.max(0, (maxPocket - pocket) / (maxPocket - minPocket)));

  pressure.internalAtm = 1.0 + (EXTERNAL_SEA_ATM - 1.0) * Math.pow(ratio, 0.90);
  pressure.deltaAtm = Math.max(0, pressure.externalAtm - pressure.internalAtm);
  pressure.equalizeProgress = Math.max(0, Math.min(1, 1 - pressure.deltaAtm / (EXTERNAL_SEA_ATM - 1.0)));
  pressure.cacheDiaphragmOpen = pressure.internalAtm >= CACHE_PRESSURE_ATM;
  pressure.equalized = pressure.deltaAtm <= 0.14;
}
