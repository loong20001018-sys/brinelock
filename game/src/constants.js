// Shared logical geometry, 5 water levels, 8 tools, and palette for BRINELOCK.

export const WIDTH = 1280;
export const HEIGHT = 800;
export const FIXED_DT = 1 / 60;

export const HUD_TOP_H = 62;
export const MSG_BAR_Y = 62;
export const MSG_BAR_H = 30;
export const INV_BAR_Y = 688;
export const INV_BAR_H = 112;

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
  lampX: 344,
  lampY: 146,
  leftPorthole: { x: 236, y: 204, r: 28 },
  rightPorthole: { x: 1015, y: 196, r: 32 },
};

// Five discrete flood depths: each inch rises air pressure, increases bell port list, and shrinks air.
export const WATER_LEVELS = [
  { level: 0, name: 'DRY', short: 'L0 DRY', y: 648, airFraction: 1.0, pressureAtm: 1.0, listDeg: 0.0 },
  { level: 1, name: 'ANKLE', short: 'L1 ANKLE', y: 576, airFraction: 0.84, pressureAtm: 1.8, listDeg: 2.5 },
  { level: 2, name: 'WAIST', short: 'L2 WAIST', y: 456, airFraction: 0.66, pressureAtm: 2.7, listDeg: 5.0 },
  { level: 3, name: 'CHEST', short: 'L3 CHEST', y: 376, airFraction: 0.48, pressureAtm: 3.5, listDeg: 7.5 },
  { level: 4, name: 'CROWN', short: 'L4 CROWN', y: 216, airFraction: 0.32, pressureAtm: 4.2, listDeg: 9.5 },
];

export const CROWN_LEVEL = WATER_LEVELS.length - 1;
export const EXTERNAL_SEA_ATM = 4.2;
export const CACHE_PRESSURE_ATM = 2.45;
export const SEA_DEPTH_METERS = 32;
export const BLOWDOWN_PENALTY_SECONDS = 15;
export const CROWN_AIR_DRAIN_PER_SEC = 0.32 / 90; // ~90s window at Level 4 Crown

export const DIAL_CODE = [3, 8, 11];
export const DIAL_EQUALIZE_STOP = 12;

export const FIXTURES = {
  wallHook: { x: 180, y: 266, w: 68, h: 98 },
  wallCabinet: { x: 262, y: 256, w: 102, h: 114 },
  chainHoist: { x: 396, y: 186, w: 128, h: 96, chainBotY: 394 },
  intakeCover: { x: 180, y: 466, w: 142, h: 102 },
  seaCock: { cx: 268, cy: 518, r: 40, x: 218, y: 470, w: 100, h: 96 },
  pressureCache: { x: 336, y: 516, w: 148, h: 104 },
  ballastRail: { x1: 318, x2: 562, y: 632, sledW: 118, sledH: 56 },
  crateBase: { cx: 616, w: 192, h: 108, floorY: 650, anchorX: 616, anchorY: 650 },
  sheerPin: { x: 548, y: 352, w: 136, h: 28 },
  sightTube: { x: 724, y: 178, w: 34, h: 464 },
  clueBoard: { x: 762, y: 178, w: 134, h: 464 },
  dial: { cx: 1015, cy: 338, r: 78, x: 932, y: 256, w: 166, h: 186 },
  inclinometer: { cx: 1015, cy: 492, r: 38 },
  bilgeLocker: { x: 922, y: 548, w: 176, h: 102 },
  crownHatch: { x: 542, y: 100, w: 196, h: 76, wheelCx: 640, wheelCy: 140, wheelR: 30 },
};

// Eight real tools in strict inventory slot order (1..8).
export const TOOLS = [
  { id: 'wrench', name: 'WRENCH', key: '1', desc: 'Heavy brass spanner for rusted hull bolts.' },
  { id: 'valveKey', name: 'VALVE KEY', key: '2', desc: 'Square-drive key unlocking the sea-cock wheel.' },
  { id: 'boltCutter', name: 'BOLT-CUTTER', key: '3', desc: 'Long-jaw shears built to snip iron tether chains.' },
  { id: 'corkFloat', name: 'CORK FLOAT', key: '4', desc: 'Banded pontoon buoy adding heavy upward lift.' },
  { id: 'longHook', name: 'LONG HOOK', key: '5', desc: 'Telescoping boat-hook for submerged valves & caches.' },
  { id: 'ironChock', name: 'IRON CHOCK', key: '6', desc: 'Wedges the sliding ballast sled on tilted deck rails.' },
  { id: 'hoistCrank', name: 'HOIST CRANK', key: '7', desc: 'Brass gear-crank for the overhead counterweight hoist.' },
  { id: 'hatchKey', name: 'HATCH KEY', key: '8', desc: 'T-bar dog-key releasing the crown escape hatch.' },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
