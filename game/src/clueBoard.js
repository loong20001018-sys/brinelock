// Stenciled bulkhead Plimsoll depth markings (all 5 water levels + Lock 1 code in plain sight).
import { DIAL_CODE, FIXTURES, WATER_LEVELS } from './constants.js';

export const DEPTH_MARKINGS = [
  { y: 224, level: 4, tag: 'L4 CROWN', stencil: 'EQ · 12', kind: 'equalize' },
  { y: WATER_LEVELS[3].y, level: 3, tag: 'L3 CHEST', stencil: 'L4 HOIST', kind: 'hoist' },
  { y: WATER_LEVELS[2].y, level: 2, tag: 'L2 WAIST', stencil: 'PIN + L3', kind: 'crate' },
  { y: 506, level: -1, tag: 'CAL-A', stencil: '1 · 5 · 9', kind: 'decoy' },
  { y: WATER_LEVELS[1].y, level: 1, tag: 'L1 ANKLE', stencil: DIAL_CODE.join(' · '), kind: 'code' },
  { y: FIXTURES.sightTube.y + FIXTURES.sightTube.h - 16, level: 0, tag: 'L0 DRY', stencil: '00 · DRY', kind: 'dry' },
];

export function createClueBoard() {
  return {
    alignedMark: DEPTH_MARKINGS[DEPTH_MARKINGS.length - 1],
    codeRevealed: false,
    alignmentGlow: 0,
  };
}

export function stepClueBoard(clue, bobberY, dt) {
  let closest = DEPTH_MARKINGS[DEPTH_MARKINGS.length - 1];
  let bestDist = Infinity;
  for (const m of DEPTH_MARKINGS) {
    const d = Math.abs(bobberY - m.y);
    if (d < bestDist) {
      bestDist = d;
      closest = m;
    }
  }
  clue.alignedMark = closest;
  const onCode = closest.kind === 'code' && bestDist <= 18;
  if (onCode) clue.codeRevealed = true;
  const targetGlow = onCode ? 1 : 0;
  clue.alignmentGlow += (targetGlow - clue.alignmentGlow) * Math.min(1, dt * 6);
}
