// Lock 3: Crown escape hatch — pressure-sealed until Level 3, unlocked by Hatch Dog-Key + equalize wheel/dial.

export function createCrownHatch() {
  return {
    dogsUnlocked: false,
    wheelAngle: 0,
    wheelSpinVel: 0,
    opened: false,
    openAnim: 0,
    lightShaftAlpha: 0,
  };
}

export function unlockHatchDogs(hatch) {
  if (hatch.dogsUnlocked) return false;
  hatch.dogsUnlocked = true;
  return true;
}

export function blowCrownHatch(hatch) {
  if (hatch.opened) return false;
  hatch.opened = true;
  hatch.wheelSpinVel = 10.5;
  return true;
}

export function stepCrownHatch(hatch, dt) {
  if (hatch.wheelSpinVel > 0.05) {
    hatch.wheelAngle += hatch.wheelSpinVel * dt;
    hatch.wheelSpinVel *= Math.max(0, 1 - dt * 2.2);
  }
  const targetOpen = hatch.opened ? 1 : 0;
  hatch.openAnim += (targetOpen - hatch.openAnim) * Math.min(1, dt * 4.2);
  const targetLight = hatch.opened ? 1 : 0;
  hatch.lightShaftAlpha += (targetLight - hatch.lightShaftAlpha) * Math.min(1, dt * 2.4);
}
