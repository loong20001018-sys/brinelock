// Hydrostatic pressure model: external sea pressure vs Boyle-compressed internal air pocket.
import { BELL, EXTERNAL_SEA_ATM, SEA_DEPTH_METERS } from './constants.js';

export function createPressureSystem() {
  return {
    externalAtm: EXTERNAL_SEA_ATM,
    internalAtm: 1.0,
    deltaAtm: EXTERNAL_SEA_ATM - 1.0,
    equalized: false,
    equalizeProgress: 0,
    seaDepthM: SEA_DEPTH_METERS,
  };
}

export function stepPressureSystem(pressure, water) {
  // Air pocket height shrinks as water rises; Boyle compression raises internal ATM up to sea pressure.
  const maxPocket = BELL.floorY - BELL.crownY;
  const pocket = Math.max(92, water.y - BELL.crownY);
  const compressionRatio = Math.min(1, Math.max(0, (maxPocket - pocket) / (maxPocket - 92)));

  // Smooth nonlinear Boyle curve from 1.0 ATM (dry) to 4.2 ATM (Level 3 Crown).
  pressure.internalAtm = 1.0 + (EXTERNAL_SEA_ATM - 1.0) * Math.pow(compressionRatio, 0.88);
  pressure.deltaAtm = Math.max(0, pressure.externalAtm - pressure.internalAtm);
  pressure.equalizeProgress = Math.max(0, Math.min(1, 1 - pressure.deltaAtm / (EXTERNAL_SEA_ATM - 1.0)));
  pressure.equalized = pressure.deltaAtm <= 0.14;
}
