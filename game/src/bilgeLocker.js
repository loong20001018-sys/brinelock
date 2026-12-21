// Lock 1: Floor bilge locker linked to rotary brass dial; yields Bolt-Cutter + Cork Float.

export function createBilgeLocker() {
  return {
    unlocked: false,
    openAnim: 0,
    looted: false,
    popPulse: 0,
  };
}

export function unlockBilgeLocker(locker) {
  if (locker.unlocked) return false;
  locker.unlocked = true;
  locker.popPulse = 1.0;
  return true;
}

export function lootBilgeLocker(locker) {
  if (!locker.unlocked || locker.looted) return [];
  locker.looted = true;
  return ['boltCutter', 'corkFloat'];
}

export function stepBilgeLocker(locker, dt) {
  const targetOpen = locker.unlocked ? 1 : 0;
  locker.openAnim += (targetOpen - locker.openAnim) * Math.min(1, dt * 8);
  locker.popPulse = Math.max(0, locker.popPulse - dt * 1.6);
}
