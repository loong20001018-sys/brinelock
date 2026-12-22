// Simplified, thumbnail-readable HUD (big AIR % + LIST °, unified Depth+Locks strip, 8-slot inventory) & overlays.
import { HEIGHT, HUD_TOP_H, INV_BAR_H, INV_BAR_Y, MSG_BAR_H, MSG_BAR_Y, TOOLS, WATER_LEVELS, WIDTH } from './constants.js';
import { airPercent } from './oxygenSystem.js';
import { computeGrade, getLockStates, totalTimeSeconds } from './gameState.js';

export const HUD_BUTTONS = [
  { id: 'hint', label: 'HINT [H]', x: 938, y: 14, w: 78, h: 34 },
  { id: 'blowdown', label: 'BLOW [B]', x: 1022, y: 14, w: 80, h: 34 },
  { id: 'help', label: 'HELP [?]', x: 1108, y: 14, w: 76, h: 34 },
  { id: 'mute', label: 'SFX [M]', x: 1190, y: 14, w: 78, h: 34 },
];

export function getInventorySlotRects() {
  const slotW = 148;
  const slotH = 88;
  const gap = 8;
  const startX = (WIDTH - (TOOLS.length * slotW + (TOOLS.length - 1) * gap)) / 2;
  const y = INV_BAR_Y + 12;
  return TOOLS.map((tool, index) => ({ index, tool, x: startX + index * (slotW + gap), y, w: slotW, h: slotH }));
}

export function formatClock(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function rbox(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function htxt(ctx, str, x, y, fill, font, align = 'center') {
  ctx.fillStyle = fill;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawHudAndOverlays(ctx, state) {
  drawTopStrip(ctx, state);
  drawMessageBar(ctx, state);
  drawInventoryBar(ctx, state);
  if (state.phase === 'title') drawTitleOverlay(ctx);
  else if (state.phase === 'escaped') drawResultsOverlay(ctx, state);
  else if (state.phase === 'failed') drawFailOverlay(ctx, state);
  else if (state.showHelp) drawHelpOverlay(ctx, state);
}

function drawTopStrip(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, HUD_TOP_H);
  g.addColorStop(0, '#1d242e');
  g.addColorStop(1, '#10151c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HUD_TOP_H);
  ctx.fillStyle = '#996d32';
  ctx.fillRect(0, HUD_TOP_H - 2, WIDTH, 2);

  // 1. Engraved BRINELOCK wordmark + 5 LOCKS · 8 TOOLS · 5 DEPTHS folded cleanly into HUD strip!
  rbox(ctx, 10, 7, 198, 48, 6, '#2b1e10', '#cf9e4c', 2);
  htxt(ctx, 'BRINELOCK', 109, 31, '#ffe092', 'bold 23px "Trebuchet MS", sans-serif');
  htxt(ctx, '5 LOCKS · 8 TOOLS · 5 DEPTHS', 109, 48, '#7ef4ff', 'bold 10px monospace');

  // 2. BIG AIR % gauge (1.6x bigger, pulses red under 50%!).
  const air = airPercent(state.oxygen);
  const lowAir = air < 50 && state.phase !== 'escaped';
  const airPulse = lowAir ? 0.65 + Math.sin(state.simTime * 7.5) * 0.35 : 1;
  const airX = 222;
  rbox(ctx, airX, 7, 212, 48, 6, lowAir ? `rgba(88, 18, 18, ${0.75 * airPulse})` : '#131d27', lowAir ? '#ff6457' : '#4a6b7d', 2);
  htxt(ctx, 'AIR', airX + 12, 26, lowAir ? '#ffaba2' : '#9cc8d8', 'bold 13px monospace', 'left');
  htxt(ctx, `${air}%`, airX + 200, 31, lowAir ? '#ff6d61' : '#7ef7ff', 'bold 28px monospace', 'right');
  ctx.fillStyle = '#0a1218';
  ctx.fillRect(airX + 10, 37, 192, 12);
  const ag = ctx.createLinearGradient(airX + 10, 0, airX + 202, 0);
  ag.addColorStop(0, lowAir ? '#d93228' : '#139ab0');
  ag.addColorStop(1, lowAir ? '#ff8266' : '#6ef7ff');
  ctx.fillStyle = ag;
  ctx.fillRect(airX + 11, 38, Math.round((air / 100) * 190), 10);

  // 3. BIG LIST ° + ATM gauge (1.6x bigger!).
  const lX = 446;
  const deg = state.tilt.listDeg;
  const highList = deg >= 5.0;
  rbox(ctx, lX, 7, 168, 48, 6, '#131d27', highList ? '#ff9f43' : '#5e7080', 2);
  htxt(ctx, `LIST ${deg.toFixed(1)}°`, lX + 84, 31, highList ? '#ffad5c' : '#8ef5ff', 'bold 24px monospace');
  htxt(
    ctx,
    state.pressure.equalized ? '4.2 ATM · EQUALIZED' : `${state.pressure.internalAtm.toFixed(1)} / 4.2 ATM · ${formatClock(totalTimeSeconds(state))}`,
    lX + 84,
    48,
    state.pressure.equalized ? '#73ffae' : '#e5d5b3',
    'bold 11px monospace',
  );

  // 4. Unified DEPTH + LOCKS progress strip (clean 2-row chunky pips).
  const uX = 626;
  const lvl = state.water.targetLevel;
  const locks = getLockStates(state);
  const done = locks.filter(Boolean).length;
  rbox(ctx, uX, 7, 300, 48, 6, '#131d27', '#6c5a38', 1.8);

  htxt(ctx, WATER_LEVELS[lvl].short, uX + 10, 25, '#8ef5ff', 'bold 13px monospace', 'left');
  for (let i = 0; i < WATER_LEVELS.length; i++) {
    const px = uX + 104 + i * 38;
    const active = i <= lvl;
    ctx.fillStyle = active ? (i === 4 ? '#ff7059' : i === 3 ? '#ffaa44' : '#25d0da') : '#1c2630';
    ctx.fillRect(px, 12, 33, 15);
    ctx.strokeStyle = active ? '#c8ffff' : '#465664';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px, 12, 33, 15);
    htxt(ctx, `L${i}`, px + 16.5, 23, active ? '#061a22' : '#7b8d9c', 'bold 10px monospace');
  }

  htxt(ctx, `LOCKS ${done}/5`, uX + 10, 46, '#82ffc0', 'bold 13px monospace', 'left');
  for (let i = 0; i < 5; i++) {
    const px = uX + 104 + i * 38;
    ctx.fillStyle = locks[i] ? '#5ef29e' : '#1e2731';
    ctx.fillRect(px, 34, 33, 15);
    ctx.strokeStyle = locks[i] ? '#c8ffe8' : '#7d6338';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px, 34, 33, 15);
    htxt(ctx, String(i + 1), px + 16.5, 45, locks[i] ? '#072215' : '#bfb092', 'bold 10px monospace');
  }

  // 5. Action buttons.
  const muted = state.sound?.isMuted() ?? false;
  for (const btn of HUD_BUTTONS) {
    const isBlow = btn.id === 'blowdown';
    rbox(ctx, btn.x, btn.y, btn.w, btn.h, 6, isBlow && lvl > 0 ? '#642d24' : '#27313d', isBlow ? '#e07f58' : '#b28442', 1.6);
    htxt(ctx, btn.id === 'mute' && muted ? 'MUTED' : btn.label, btn.x + btn.w / 2, btn.y + 21, '#f7e9c8', 'bold 11px monospace');
  }
}

function drawMessageBar(ctx, state) {
  ctx.fillStyle = 'rgba(13, 21, 30, 0.92)';
  ctx.fillRect(0, MSG_BAR_Y, WIDTH, MSG_BAR_H);
  ctx.fillStyle = 'rgba(164, 120, 56, 0.45)';
  ctx.fillRect(0, MSG_BAR_Y + MSG_BAR_H - 1.5, WIDTH, 1.5);
  const col = state.messageTone === 'good' ? '#86ffbd' : state.messageTone === 'warn' ? '#ffbe76' : '#f2e6c8';
  htxt(ctx, state.message, WIDTH / 2, MSG_BAR_Y + 20, col, 'bold 14px "Trebuchet MS", sans-serif');
}

function drawInventoryBar(ctx, state) {
  const g = ctx.createLinearGradient(0, INV_BAR_Y, 0, HEIGHT);
  g.addColorStop(0, '#222933');
  g.addColorStop(1, '#12171e');
  ctx.fillStyle = g;
  ctx.fillRect(0, INV_BAR_Y, WIDTH, INV_BAR_H);
  ctx.fillStyle = '#9e7034';
  ctx.fillRect(0, INV_BAR_Y, WIDTH, 4);

  for (const s of getInventorySlotRects()) {
    const owned = state.inventory.owned.has(s.tool.id);
    const deployed = state.inventory.deployed.has(s.tool.id);
    const selected = state.inventory.selectedId === s.tool.id;
    const flash = state.inventory.flashTimers[s.tool.id] || 0;

    rbox(ctx, s.x, s.y, s.w, s.h, 7, selected ? '#3e3018' : owned ? '#1d2630' : '#141a21', selected ? '#ffdf78' : flash > 0 ? '#73ffae' : owned ? '#a87d3d' : '#384350', selected ? 3 : 1.6);

    ctx.fillStyle = selected ? '#ffdf78' : '#2f3b47';
    ctx.fillRect(s.x + 6, s.y + 6, 20, 18);
    htxt(ctx, s.tool.key, s.x + 16, s.y + 19, selected ? '#1d1408' : '#d5ccb8', 'bold 11px monospace');

    if (deployed) {
      ctx.fillStyle = 'rgba(72, 214, 138, 0.22)';
      ctx.fillRect(s.x + s.w - 40, s.y + 6, 34, 16);
      htxt(ctx, 'USED', s.x + s.w - 23, s.y + 17, '#73ffae', 'bold 9px monospace');
    }

    drawToolIcon(ctx, s.tool.id, s.x + s.w / 2, s.y + 40, owned);
    htxt(ctx, owned ? s.tool.name : '— LOCKED —', s.x + s.w / 2, s.y + s.h - 10, owned ? (selected ? '#fff2bd' : '#f2e4c2') : '#5d6b78', 'bold 11px monospace');
  }
}

function drawToolIcon(ctx, id, cx, cy, owned) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = owned ? 1 : 0.22;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1d1309';

  if (id === 'wrench') {
    ctx.rotate(-0.45);
    ctx.fillStyle = '#e7b963';
    ctx.fillRect(-20, -4, 34, 7); ctx.strokeRect(-20, -4, 34, 7);
    ctx.beginPath(); ctx.arc(17, 0, 9, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (id === 'valveKey') {
    ctx.fillStyle = '#ffda78';
    ctx.fillRect(-16, -13, 32, 6); ctx.strokeRect(-16, -13, 32, 6);
    ctx.fillRect(-4, -7, 8, 20); ctx.strokeRect(-4, -7, 8, 20);
    ctx.fillRect(-7, 10, 14, 8); ctx.strokeRect(-7, 10, 14, 8);
  } else if (id === 'boltCutter') {
    ctx.strokeStyle = '#d94d3a'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(4, -2); ctx.moveTo(-20, -12); ctx.lineTo(4, 2); ctx.stroke();
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath(); ctx.moveTo(2, -8); ctx.lineTo(20, -3); ctx.lineTo(20, 3); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1b2026'; ctx.lineWidth = 1.5; ctx.stroke();
  } else if (id === 'corkFloat') {
    rbox(ctx, -21, -10, 42, 20, 9, '#de8442', '#1d1309', 2);
    ctx.fillStyle = '#f8ecd0'; ctx.fillRect(-11, -8, 6, 16); ctx.fillRect(5, -8, 6, 16);
  } else if (id === 'longHook') {
    ctx.strokeStyle = '#e8c16b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(12, -7); ctx.arc(17, -2, 7, -2.3, 1.3); ctx.stroke();
  } else if (id === 'ironChock') {
    ctx.fillStyle = '#f2c35a';
    ctx.beginPath(); ctx.moveTo(-20, 11); ctx.lineTo(20, 11); ctx.lineTo(20, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b4550'; ctx.fillRect(5, -2, 10, 10);
  } else if (id === 'hoistCrank') {
    ctx.fillStyle = '#e6b863';
    ctx.beginPath(); ctx.arc(-10, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(-2, -4, 22, 8); ctx.strokeRect(-2, -4, 22, 8);
    ctx.fillStyle = '#d9573b'; ctx.fillRect(16, -13, 7, 16); ctx.strokeRect(16, -13, 7, 16);
  } else if (id === 'hatchKey') {
    ctx.fillStyle = '#6cf2b4';
    ctx.fillRect(-18, -4, 36, 7); ctx.strokeRect(-18, -4, 36, 7);
    ctx.beginPath(); ctx.arc(-16, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(12, -11, 7, 22); ctx.strokeRect(12, -11, 7, 22);
  }
  ctx.restore();
}

function drawTitleOverlay(ctx) {
  const bw = 780;
  const bh = 336;
  const bx = (WIDTH - bw) / 2;
  const by = 212;
  rbox(ctx, bx, by, bw, bh, 14, 'rgba(10, 18, 27, 0.88)', '#d9a753', 3);
  htxt(ctx, 'BRINELOCK', WIDTH / 2, by + 72, '#ffe092', 'bold 60px "Trebuchet MS", sans-serif');
  htxt(ctx, '5 LOCKS  ·  8 TOOLS  ·  5 WATER LEVELS', WIDTH / 2, by + 104, '#7bf5ff', 'bold 15px monospace');
  htxt(ctx, 'Flood the diving bell to float high keys into reach and equalize the crown hatch,', WIDTH / 2, by + 140, '#f2e6cb', '16px "Trebuchet MS", sans-serif');
  htxt(ctx, 'while every inch drowns low locks, tilts the bell, and steals your air.', WIDTH / 2, by + 164, '#f2e6cb', '16px "Trebuchet MS", sans-serif');
  htxt(ctx, 'CLICK fixtures/tools  ·  DRAG dial or A/D  ·  1-8 select tool', WIDTH / 2, by + 202, '#c4b89c', '13px monospace');
  htxt(ctx, 'H hint  ·  ? help  ·  B blowdown  ·  M mute  ·  R reset', WIDTH / 2, by + 222, '#c4b89c', '13px monospace');
  rbox(ctx, WIDTH / 2 - 205, by + 252, 410, 52, 10, '#18a9b8', '#c2ffff', 2);
  htxt(ctx, 'CLICK OR PRESS ENTER TO DIVE', WIDTH / 2, by + 284, '#041820', 'bold 18px "Trebuchet MS", sans-serif');
}

function drawHelpOverlay(ctx, state) {
  const bw = 700;
  const bh = 380;
  const bx = (WIDTH - bw) / 2;
  const by = 182;
  rbox(ctx, bx, by, bw, bh, 12, 'rgba(10, 18, 27, 0.94)', '#d9a753', 2.5);
  htxt(ctx, 'BRINELOCK MANUAL · 5 LOCKS / 8 TOOLS / 5 DEPTHS', WIDTH / 2, by + 42, '#ffe194', 'bold 24px "Trebuchet MS", sans-serif');
  const lines = [
    'GOAL: Open all 5 flooding-physics locks to equalize and blow the Crown Hatch.',
    'BACKLASH: Flooding drowns low locks and lists the bell — rolling the Ballast Sled port.',
    'RECOVERY: Chock the sled with Iron Chock [6], or press [B] Blowdown (-1 level, +15s).',
    '',
    'MOUSE: Click fixtures/tools (auto-uses owned tools) · Click or Drag Rotary Dial',
    'KEYS:  [1-8] Select Tool · [A/D or Arrows] Turn Dial · [Space] Latch Stop',
    '       [H] Hint · [?] Manual · [B] Blowdown · [M] Mute · [R] Reset',
  ];
  lines.forEach((ln, idx) => htxt(ctx, ln, bx + 28, by + 84 + idx * 30, idx < 3 ? '#f3e5c7' : '#85eef7', '14px monospace', 'left'));
  htxt(ctx, state.message, WIDTH / 2, by + bh - 54, '#73ffae', 'bold 13px "Trebuchet MS", sans-serif');
  htxt(ctx, 'CLICK ANYWHERE OR PRESS [?] / ESC TO RESUME', WIDTH / 2, by + bh - 22, '#c5b79a', 'bold 12px monospace');
}

function drawResultsOverlay(ctx, state) {
  const bw = 560;
  const bh = 274;
  const bx = (WIDTH - bw) / 2;
  const by = 336;
  rbox(ctx, bx, by, bw, bh, 14, 'rgba(9, 19, 28, 0.91)', '#6ef7aa', 3);
  htxt(ctx, 'SURFACE ESCAPE!', WIDTH / 2, by + 50, '#82ffc0', 'bold 36px "Trebuchet MS", sans-serif');
  htxt(ctx, 'All 5 locks cleared & Crown Hatch blown — you ascend into open light.', WIDTH / 2, by + 78, '#c8f8ff', '15px "Trebuchet MS", sans-serif');

  const stats = [
    ['TOTAL TIME', formatClock(totalTimeSeconds(state))],
    ['AIR LEFT', `${airPercent(state.oxygen)}%`],
    ['BLOWDOWNS', String(state.blowdowns)],
    ['GRADE', computeGrade(state)],
  ];
  const colW = (bw - 48) / 4;
  stats.forEach(([k, v], i) => {
    const sx = bx + 24 + i * colW;
    rbox(ctx, sx + 4, by + 100, colW - 8, 84, 8, '#152534', i === 3 ? '#ffdf78' : '#3d6375', 1.6);
    htxt(ctx, k, sx + colW / 2, by + 124, '#9ac5d4', 'bold 11px monospace');
    htxt(ctx, v, sx + colW / 2, by + 165, i === 3 ? '#ffe07d' : '#ffffff', i === 3 ? 'bold 36px "Trebuchet MS", sans-serif' : 'bold 25px monospace');
  });

  rbox(ctx, WIDTH / 2 - 190, by + 206, 380, 46, 9, '#20b6c4', '#c2ffff', 1.6);
  htxt(ctx, 'PRESS [R] OR CLICK TO DIVE AGAIN', WIDTH / 2, by + 234, '#051a22', 'bold 16px "Trebuchet MS", sans-serif');
}

function drawFailOverlay(ctx, state) {
  const bw = 540;
  const bh = 250;
  const bx = (WIDTH - bw) / 2;
  const by = 260;
  rbox(ctx, bx, by, bw, bh, 14, 'rgba(24, 10, 12, 0.92)', '#ff6257', 3);
  htxt(ctx, 'AIR DEPLETED', WIDTH / 2, by + 58, '#ff7d73', 'bold 38px "Trebuchet MS", sans-serif');
  htxt(ctx, 'The compressed crown pocket ran dry before the hatch blew open.', WIDTH / 2, by + 96, '#f5d8d0', '16px "Trebuchet MS", sans-serif');
  htxt(ctx, `TIME: ${formatClock(totalTimeSeconds(state))}   ·   BLOWDOWNS: ${state.blowdowns}`, WIDTH / 2, by + 136, '#c4a9a2', '15px monospace');
  rbox(ctx, WIDTH / 2 - 170, by + 172, 340, 48, 9, '#d94b3d', '#ffb5ad', 1.6);
  htxt(ctx, 'PRESS [R] OR CLICK TO RETRY', WIDTH / 2, by + 201, '#fff5f2', 'bold 16px "Trebuchet MS", sans-serif');
}
