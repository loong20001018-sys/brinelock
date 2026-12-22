// Draws top HUD strip (air, 5 water pips, 5 lock pips, list+pressure, timer, buttons),
// narration bar, 8-slot riveted inventory bar, and Title / Help / Results / Fail overlays.
import { HEIGHT, HUD_TOP_H, INV_BAR_H, INV_BAR_Y, MSG_BAR_H, MSG_BAR_Y, TOOLS, WATER_LEVELS, WIDTH } from './constants.js';
import { airPercent } from './oxygenSystem.js';
import { computeGrade, getLockStates, totalTimeSeconds } from './gameState.js';

export const HUD_BUTTONS = [
  { id: 'hint', label: 'HINT [H]', x: 896, y: 12, w: 86, h: 34 },
  { id: 'blowdown', label: 'BLOW [B]', x: 988, y: 12, w: 88, h: 34 },
  { id: 'help', label: 'HELP [?]', x: 1082, y: 12, w: 86, h: 34 },
  { id: 'mute', label: 'SFX [M]', x: 1174, y: 12, w: 92, h: 34 },
];

export function getInventorySlotRects() {
  const slotW = 148;
  const slotH = 88;
  const gap = 8;
  const totalW = TOOLS.length * slotW + (TOOLS.length - 1) * gap;
  const startX = (WIDTH - totalW) / 2;
  const y = INV_BAR_Y + 12;
  return TOOLS.map((tool, index) => ({ index, tool, x: startX + index * (slotW + gap), y, w: slotW, h: slotH }));
}

export function formatClock(secs) {
  const s = Math.max(0, Math.floor(secs));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function drawHudAndOverlays(ctx, state) {
  drawTopStrip(ctx, state);
  drawMessageBar(ctx, state);
  drawInventoryBar(ctx, state);
  if (state.shotMode === 'cover') drawCoverCornerBanner(ctx);
  if (state.phase === 'title') drawTitleOverlay(ctx);
  else if (state.phase === 'escaped') drawResultsOverlay(ctx, state);
  else if (state.phase === 'failed') drawFailOverlay(ctx, state);
  else if (state.showHelp) drawHelpOverlay(ctx, state);
}

function drawTopStrip(ctx, state) {
  const barGrad = ctx.createLinearGradient(0, 0, 0, HUD_TOP_H);
  barGrad.addColorStop(0, '#1d242e');
  barGrad.addColorStop(1, '#11161d');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, WIDTH, HUD_TOP_H);
  ctx.strokeStyle = '#996d32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_TOP_H - 1);
  ctx.lineTo(WIDTH, HUD_TOP_H - 1);
  ctx.stroke();

  // BRINELOCK wordmark badge.
  ctx.fillStyle = '#2d2010';
  ctx.fillRect(10, 10, 126, 38);
  ctx.strokeStyle = '#cf9e4c';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 126, 38);
  ctx.fillStyle = '#f8d88a';
  ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRINELOCK', 73, 35);

  // AIR % gauge bar.
  const air = airPercent(state.oxygen);
  const airX = 146;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('AIR POCKET', airX, 20);
  ctx.fillStyle = air <= 25 ? '#ff695e' : air <= 50 ? '#ffd166' : '#7ef7ff';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${air}%`, airX + 156, 21);

  ctx.fillStyle = '#0c131a';
  ctx.fillRect(airX, 28, 156, 18);
  ctx.strokeStyle = '#4e6374';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(airX, 28, 156, 18);
  const ag = ctx.createLinearGradient(airX, 0, airX + 156, 0);
  ag.addColorStop(0, air <= 25 ? '#d9382e' : '#139ab0');
  ag.addColorStop(1, air <= 25 ? '#ff7759' : '#6ef7ff');
  ctx.fillStyle = ag;
  ctx.fillRect(airX + 2, 30, Math.round((air / 100) * 152), 14);

  // WATER LEVEL 0-4 pips.
  const wlX = 314;
  const lvl = state.water.targetLevel;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`DEPTH · ${WATER_LEVELS[lvl].short}`, wlX, 20);
  for (let i = 0; i < WATER_LEVELS.length; i++) {
    const px = wlX + i * 40;
    const active = i <= lvl;
    ctx.fillStyle = active ? (i === 4 ? '#ff7759' : i === 3 ? '#ffaa44' : '#25d0da') : '#1c2630';
    ctx.fillRect(px, 28, 35, 18);
    ctx.strokeStyle = active ? '#b8ffff' : '#4a5a68';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(px, 28, 35, 18);
    ctx.fillStyle = active ? '#071c24' : '#7d8e9e';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`L${i}`, px + 17.5, 41);
  }

  // 5-LOCK progress pips.
  const lkX = 524;
  const locks = getLockStates(state);
  const doneCount = locks.filter(Boolean).length;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`LOCKS · ${doneCount}/5`, lkX, 20);
  for (let i = 0; i < 5; i++) {
    const px = lkX + i * 24;
    ctx.fillStyle = locks[i] ? '#5ef29e' : '#1e2731';
    ctx.fillRect(px, 28, 20, 18);
    ctx.strokeStyle = locks[i] ? '#b8ffe0' : '#7d6338';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(px, 28, 20, 18);
    ctx.fillStyle = locks[i] ? '#072215' : '#b8aa8e';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), px + 10, 41);
  }

  // Bell LIST + Pressure dual readout.
  const pX = 654;
  ctx.textAlign = 'left';
  ctx.fillStyle = state.tilt.listDeg >= 6.5 ? '#ff8b78' : '#8ef5ff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`LIST ${state.tilt.listDeg.toFixed(1)}°`, pX, 21);
  ctx.fillStyle = state.pressure.equalized ? '#69f7a8' : '#f4d081';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(
    state.pressure.equalized ? '4.2 ATM EQ' : `${state.pressure.internalAtm.toFixed(1)}/4.2 ATM`,
    pX,
    43,
  );

  // Elapsed + penalty timer.
  const tX = 798;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('TIME', tX, 20);
  ctx.fillStyle = '#f6ebd2';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(formatClock(totalTimeSeconds(state)), tX, 44);

  const muted = state.sound?.isMuted() ?? false;
  for (const btn of HUD_BUTTONS) {
    const isBlow = btn.id === 'blowdown';
    ctx.fillStyle = isBlow && state.water.targetLevel > 0 ? '#5c2c24' : '#27313d';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.strokeStyle = isBlow ? '#d97a54' : '#b28442';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#f7e9c8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(btn.id === 'mute' && muted ? 'MUTED' : btn.label, btn.x + btn.w / 2, btn.y + 21);
  }
}

function drawMessageBar(ctx, state) {
  ctx.fillStyle = 'rgba(13, 21, 30, 0.90)';
  ctx.fillRect(0, MSG_BAR_Y, WIDTH, MSG_BAR_H);
  ctx.strokeStyle = 'rgba(164, 120, 56, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, MSG_BAR_Y + MSG_BAR_H - 0.5);
  ctx.lineTo(WIDTH, MSG_BAR_Y + MSG_BAR_H - 0.5);
  ctx.stroke();
  ctx.fillStyle = state.messageTone === 'good' ? '#86ffbd' : state.messageTone === 'warn' ? '#ffbe76' : '#f2e6c8';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, WIDTH / 2, MSG_BAR_Y + 22);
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

    ctx.fillStyle = selected ? '#3e3018' : owned ? '#1d2630' : '#141a21';
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 7);
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1.6;
    ctx.strokeStyle = selected ? '#ffdf78' : flash > 0 ? '#73ffae' : owned ? '#a87d3d' : '#384350';
    ctx.stroke();

    ctx.fillStyle = selected ? '#ffdf78' : '#2f3b47';
    ctx.fillRect(s.x + 6, s.y + 6, 20, 18);
    ctx.fillStyle = selected ? '#1d1408' : '#d5ccb8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.tool.key, s.x + 16, s.y + 19);

    if (deployed) {
      ctx.fillStyle = 'rgba(72, 214, 138, 0.22)';
      ctx.fillRect(s.x + s.w - 40, s.y + 6, 34, 16);
      ctx.fillStyle = '#73ffae';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('USED', s.x + s.w - 23, s.y + 17);
    }

    drawToolIcon(ctx, s.tool.id, s.x + s.w / 2, s.y + 40, owned);

    ctx.fillStyle = owned ? (selected ? '#fff2bd' : '#f2e4c2') : '#5d6b78';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? s.tool.name : '— LOCKED —', s.x + s.w / 2, s.y + s.h - 10);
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
    ctx.fillRect(-20, -4, 34, 7);
    ctx.strokeRect(-20, -4, 34, 7);
    ctx.beginPath();
    ctx.arc(17, 0, 9, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(11, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'valveKey') {
    ctx.fillStyle = '#ffda78';
    ctx.fillRect(-16, -13, 32, 6);
    ctx.strokeRect(-16, -13, 32, 6);
    ctx.fillRect(-4, -7, 8, 20);
    ctx.strokeRect(-4, -7, 8, 20);
    ctx.fillRect(-7, 10, 14, 8);
    ctx.strokeRect(-7, 10, 14, 8);
  } else if (id === 'boltCutter') {
    ctx.strokeStyle = '#d94d3a';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-20, 12);
    ctx.lineTo(4, -2);
    ctx.moveTo(-20, -12);
    ctx.lineTo(4, 2);
    ctx.stroke();
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.lineTo(20, -3);
    ctx.lineTo(20, 3);
    ctx.lineTo(2, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1b2026';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (id === 'corkFloat') {
    ctx.fillStyle = '#de8442';
    ctx.beginPath();
    ctx.roundRect(-21, -10, 42, 20, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(-11, -8, 6, 16);
    ctx.fillRect(5, -8, 6, 16);
  } else if (id === 'longHook') {
    ctx.strokeStyle = '#e8c16b';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 10);
    ctx.lineTo(12, -7);
    ctx.arc(17, -2, 7, -2.3, 1.3);
    ctx.stroke();
  } else if (id === 'ironChock') {
    ctx.fillStyle = '#f2c35a';
    ctx.beginPath();
    ctx.moveTo(-20, 11);
    ctx.lineTo(20, 11);
    ctx.lineTo(20, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b4550';
    ctx.fillRect(5, -2, 10, 10);
  } else if (id === 'hoistCrank') {
    ctx.fillStyle = '#e6b863';
    ctx.beginPath();
    ctx.arc(-10, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-2, -4, 22, 8);
    ctx.strokeRect(-2, -4, 22, 8);
    ctx.fillStyle = '#d9573b';
    ctx.fillRect(16, -13, 7, 16);
    ctx.strokeRect(16, -13, 7, 16);
  } else if (id === 'hatchKey') {
    ctx.fillStyle = '#6cf2b4';
    ctx.fillRect(-18, -4, 36, 7);
    ctx.strokeRect(-18, -4, 36, 7);
    ctx.beginPath();
    ctx.arc(-16, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(12, -11, 7, 22);
    ctx.strokeRect(12, -11, 7, 22);
  }
  ctx.restore();
}

function drawCoverCornerBanner(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 20, 30, 0.88)';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(14, 100, 240, 68, 8);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5e4be';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('Flood the bell. Float the keys.', 24, 120);
  ctx.fillText("Tame the list. Don't drown locks.", 24, 136);
  ctx.fillStyle = '#7bf4ff';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('5 LOCKS · 8 TOOLS · 5 DEPTHS', 24, 157);
  ctx.restore();
}

function drawTitleOverlay(ctx) {
  const bw = 780;
  const bh = 336;
  const bx = (WIDTH - bw) / 2;
  const by = 212;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 27, 0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a753';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe092';
  ctx.font = 'bold 60px "Trebuchet MS", sans-serif';
  ctx.fillText('BRINELOCK', WIDTH / 2, by + 72);

  ctx.fillStyle = '#7bf5ff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('5 LOCKS  ·  8 TOOLS  ·  5 WATER LEVELS', WIDTH / 2, by + 104);

  ctx.fillStyle = '#f2e6cb';
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('Flood the diving bell to float high keys into reach and equalize the crown hatch,', WIDTH / 2, by + 140);
  ctx.fillText('while every inch drowns low locks, tilts the bell, and steals your air.', WIDTH / 2, by + 164);

  ctx.fillStyle = '#c4b89c';
  ctx.font = '13px monospace';
  ctx.fillText('CLICK fixtures/tools  ·  DRAG dial or A/D  ·  1-8 select tool', WIDTH / 2, by + 202);
  ctx.fillText('H hint  ·  ? help  ·  B blowdown  ·  M mute  ·  R reset', WIDTH / 2, by + 222);

  ctx.fillStyle = '#18a9b8';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 205, by + 252, 410, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#c2ffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#041820';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO DIVE', WIDTH / 2, by + 284);
  ctx.restore();
}

function drawHelpOverlay(ctx, state) {
  const bw = 700;
  const bh = 382;
  const bx = (WIDTH - bw) / 2;
  const by = 182;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 27, 0.94)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a753';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#ffe194';
  ctx.font = 'bold 25px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRINELOCK MANUAL · 5 LOCKS / 8 TOOLS / 5 DEPTHS', WIDTH / 2, by + 42);

  const lines = [
    'GOAL: Open all 5 flooding-physics locks to equalize and blow the Crown Hatch.',
    'BACKLASH: Flooding drowns low locks and lists the bell — rolling the Ballast Sled port.',
    'RECOVERY: Chock the sled with Iron Chock [6], or press [B] Blowdown (-1 level, +15s).',
    '',
    'MOUSE: Click fixtures/tools (auto-uses owned tools) · Click or Drag Rotary Dial',
    'KEYS:  [1-8] Select Tool · [A/D or Arrows] Turn Dial · [Space] Latch Stop',
    '       [H] Hint · [?] Manual · [B] Blowdown · [M] Mute · [R] Reset',
  ];
  ctx.textAlign = 'left';
  ctx.font = '14px monospace';
  lines.forEach((ln, idx) => {
    ctx.fillStyle = idx < 3 ? '#f3e5c7' : '#85eef7';
    ctx.fillText(ln, bx + 28, by + 84 + idx * 30);
  });

  ctx.fillStyle = '#73ffae';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, WIDTH / 2, by + bh - 54);
  ctx.fillStyle = '#c5b79a';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('CLICK ANYWHERE OR PRESS [?] / ESC TO RESUME', WIDTH / 2, by + bh - 22);
  ctx.restore();
}

function drawResultsOverlay(ctx, state) {
  const bw = 560;
  const bh = 290;
  const bx = (WIDTH - bw) / 2;
  const by = 286;
  ctx.save();
  ctx.fillStyle = 'rgba(9, 19, 28, 0.91)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#6ef7aa';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#82ffc0';
  ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
  ctx.fillText('SURFACE ESCAPE!', WIDTH / 2, by + 54);

  ctx.fillStyle = '#c8f8ff';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText('All 5 locks cleared & Crown Hatch blown — you ascend into open light.', WIDTH / 2, by + 84);

  const stats = [
    ['TOTAL TIME', formatClock(totalTimeSeconds(state))],
    ['AIR LEFT', `${airPercent(state.oxygen)}%`],
    ['BLOWDOWNS', String(state.blowdowns)],
    ['GRADE', computeGrade(state)],
  ];
  const colW = (bw - 48) / 4;
  stats.forEach(([k, v], i) => {
    const sx = bx + 24 + i * colW;
    ctx.fillStyle = '#152534';
    ctx.beginPath();
    ctx.roundRect(sx + 4, by + 108, colW - 8, 86, 8);
    ctx.fill();
    ctx.strokeStyle = i === 3 ? '#ffdf78' : '#3d6375';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#9ac5d4';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(k, sx + colW / 2, by + 132);
    ctx.fillStyle = i === 3 ? '#ffe07d' : '#ffffff';
    ctx.font = i === 3 ? 'bold 38px "Trebuchet MS", sans-serif' : 'bold 25px monospace';
    ctx.fillText(v, sx + colW / 2, by + 174);
  });

  ctx.fillStyle = '#20b6c4';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 190, by + 218, 380, 48, 9);
  ctx.fill();
  ctx.strokeStyle = '#c2ffff';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#051a22';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS [R] OR CLICK TO DIVE AGAIN', WIDTH / 2, by + 247);
  ctx.restore();
}

function drawFailOverlay(ctx, state) {
  const bw = 540;
  const bh = 250;
  const bx = (WIDTH - bw) / 2;
  const by = 260;
  ctx.save();
  ctx.fillStyle = 'rgba(24, 10, 12, 0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#ff6257';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff7d73';
  ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
  ctx.fillText('AIR DEPLETED', WIDTH / 2, by + 58);

  ctx.fillStyle = '#f5d8d0';
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('The compressed crown pocket ran dry before the hatch blew open.', WIDTH / 2, by + 96);
  ctx.fillStyle = '#c4a9a2';
  ctx.font = '15px monospace';
  ctx.fillText(`TIME: ${formatClock(totalTimeSeconds(state))}   ·   BLOWDOWNS: ${state.blowdowns}`, WIDTH / 2, by + 136);

  ctx.fillStyle = '#d94b3d';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 170, by + 172, 340, 48, 9);
  ctx.fill();
  ctx.fillStyle = '#fff5f2';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS [R] OR CLICK TO RETRY', WIDTH / 2, by + 201);
  ctx.restore();
}
