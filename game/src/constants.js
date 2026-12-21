// Shared logical geometry, water levels, tool catalog, and palette for BRINELOCK.

export const WIDTH = 1280;
export const HEIGHT = 800;
export const FIXED_DT = 1 / 60;

export const HUD_TOP_H = 58;
export const MSG_BAR_Y = 58;
export const MSG_BAR_H = 36;
export const INV_BAR_Y = 688;
export const INV_BAR_H = 112;

// Bell interior cutaway bounds (single fixed frame, never scrolls).
export const BELL = {
  cx: 640,
  outerLeft: 132,
  outerRight: 1148,
  innerLeft: 162,
  innerRight: 1118,
  floorY: 650,
  crownY: 132,
  shoulderY: 238,
  hatchX: 552,
  hatchW: 176,
  hatchY: 102,
  hatchH: 66,
  lampX: 364,
  lampY: 150,
  leftPorthole: { x: 468, y: 236, r: 42 },
  rightPorthole: { x: 1015, y: 204, r: 36 },
};

// Four discrete flood targets with continuous interpolation between them.
export const WATER_LEVELS = [
  { level: 0, name: 'DRY', short: 'L0 DRY', y: 648, airFraction: 1.0, pressureAtm: 1.0, depthM: 0.0 },
  { level: 1, name: 'ANKLE', short: 'L1 ANKLE', y: 576, airFraction: 0.82, pressureAtm: 1.9, depthM: 0.7 },
  { level: 2, name: 'WAIST', short: 'L2 WAIST', y: 408, airFraction: 0.62, pressureAtm: 3.1, depthM: 2.3 },
  { level: 3, name: 'CROWN', short: 'L3 CROWN', y: 224, airFraction: 0.38, pressureAtm: 4.2, depthM: 4.1 },
];

export const EXTERNAL_SEA_ATM = 4.2;
export const SEA_DEPTH_METERS = 32;
export const BLOWDOWN_PENALTY_SECONDS = 15;
export const CROWN_AIR_DRAIN_PER_SEC = 0.38 / 90; // ~90s generous window at Level 3

// Lock 1 code revealed by sight-tube bobber at Level 1 Ankle; 12 is Lock 3 EQ mark.
export const DIAL_CODE = [3, 8, 11];
export const DIAL_EQUALIZE_STOP = 12;

// Fixed spatial zones of every interactive fixture inside the diving bell.
export const FIXTURES = {
  wallHook: { x: 186, y: 290, w: 72, h: 102 },
  wallCabinet: { x: 278, y: 276, w: 106, h: 118 },
  intakeCover: { x: 186, y: 466, w: 146, h: 106 },
  seaCock: { cx: 278, cy: 520, r: 42, x: 226, y: 472, w: 104, h: 98 },
  crateBase: { cx: 605, w: 162, h: 104, floorY: 650, anchorX: 605, anchorY: 650 },
  sheerPin: { x: 540, y: 292, w: 130, h: 28 },
  sightTube: { x: 724, y: 186, w: 34, h: 456 },
  clueBoard: { x: 762, y: 186, w: 132, h: 456 },
  dial: { cx: 1015, cy: 350, r: 80, x: 930, y: 266, w: 170, h: 192 },
  bilgeLocker: { x: 922, y: 546, w: 176, h: 104 },
  crownHatch: { x: 542, y: 100, w: 196, h: 78, wheelCx: 640, wheelCy: 142, wheelR: 32 },
};

// Six real tools in strict inventory slot order (1..6).
export const TOOLS = [
  { id: 'wrench', name: 'WRENCH', key: '1', desc: 'Heavy brass spanner for rusted hull bolts.' },
  { id: 'valveKey', name: 'VALVE KEY', key: '2', desc: 'Square-drive key unlocking the sea-cock intake wheel.' },
  { id: 'boltCutter', name: 'BOLT-CUTTER', key: '3', desc: 'Long-jaw shears built to snip iron tether chains.' },
  { id: 'corkFloat', name: 'CORK FLOAT', key: '4', desc: 'Banded pontoon buoy adding heavy upward lift.' },
  { id: 'longHook', name: 'LONG HOOK', key: '5', desc: 'Telescoping brass boat-hook for submerged valves.' },
  { id: 'hatchKey', name: 'HATCH DOG-KEY', key: '6', desc: 'T-bar dog-key releasing the crown escape hatch.' },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

export const PALETTE = {
  oceanTop: '#081b2c',
  oceanBot: '#030b14',
  brassDark: '#3f2a15',
  brassMid: '#7d5629',
  brassLight: '#cfa054',
  brassBright: '#f6d488',
  ironDark: '#1b2028',
  ironMid: '#2e3744',
  tealWater: '#19c2cc',
  tealDeep: '#095e72',
  tealFoam: '#b8ffff',
  danger: '#ff5247',
  ok: '#5ef29e',
  text: '#f5e8cc',
  muted: '#a49b87',
};
