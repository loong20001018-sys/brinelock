// Draws top status strip, narration bar, 6-slot riveted inventory bar, and Title / Help / Results / Fail overlays.
import { HEIGHT, HUD_TOP_H, INV_BAR_H, INV_BAR_Y, MSG_BAR_H, MSG_BAR_Y, TOOLS, WATER_LEVELS, WIDTH } from './constants.js';
import { airPercent } from './oxygenSystem.js';
import { computeGrade, totalTimeSeconds } from './gameState.js';

export const HUD_BUTTONS = [
  { id: 'hint', label: 'HINT [H]', x: 938, y: 12, w: 80, h: 34 },
  { id: 'blowdown', label: 'BLOW [B]', x: 1024, y: 12, w: 84, h: 34 },
  { id: 'help', label: 'HELP [?]', x: 1114, y: 12, w: 76, h: 34 },
  { id: 'mute', label: 'SFX [M]', x: 1196, y: 12, w: 70, h: 34 },
];

export function getInventorySlotRects() {
  const slotW = 188;
  const slotH = 88;
  const gap = 14;
  const totalW = TOOLS.length * slotW + (TOOLS.length - 1) * gap;
  const startX = (WIDTH - totalW) / 2;
  const y = INV_BAR_Y + 12;
  return TOOLS.map((tool, index) => ({
    index,
    tool,
    x: startX + index * (slotW + gap),
    y,
    w: slotW,
    h: slotH,
  }));
}

export function formatClock(secs) {
  const s = Math.max(0, Math.floor(secs));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function drawHudAndOverlays(ctx, state) {
  drawTopStrip(ctx, state);
  drawMessageBar(ctx, state);
  drawInventoryBar(ctx, state);

  // Small non-intrusive BRINELOCK banner on cover shot only (top-left of ocean flank, hiding nothing).
  if (state.shotMode === 'cover') {
    drawCoverCornerBanner(ctx);
  }

  if (state.phase === 'title') {
    drawTitleOverlay(ctx);
  } else if (state.phase === 'escaped') {
    drawResultsOverlay(ctx, state);
  } else if (state.phase === 'failed') {
    drawFailOverlay(ctx, state);
  } else if (state.showHelp) {
    drawHelpOverlay(ctx, state);
  }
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

  // Engraved BRINELOCK brass wordmark left.
  ctx.fillStyle = '#2d2010';
  ctx.fillRect(14, 10, 152, 38);
  ctx.strokeStyle = '#cf9e4c';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 10, 152, 38);
  ctx.fillStyle = '#f8d88a';
  ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BRINELOCK', 90, 36);

  // AIR % gauge bar.
  const air = airPercent(state.oxygen);
  const airX = 182;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('AIR POCKET', airX, 20);
  ctx.fillStyle = air <= 25 ? '#ff695e' : air <= 45 ? '#ffd166' : '#7ef7ff';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${air}%`, airX + 206, 21);

  ctx.fillStyle = '#0c131a';
  ctx.fillRect(airX, 28, 206, 18);
  ctx.strokeStyle = '#4e6374';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(airX, 28, 206, 18);
  const fillW = Math.round((air / 100) * 202);
  const ag = ctx.createLinearGradient(airX, 0, airX + 206, 0);
  if (air <= 25) {
    ag.addColorStop(0, '#d9382e');
    ag.addColorStop(1, '#ff7759');
  } else {
    ag.addColorStop(0, '#139ab0');
    ag.addColorStop(1, '#6ef7ff');
  }
  ctx.fillStyle = ag;
  ctx.fillRect(airX + 2, 30, fillW, 14);

  // WATER LEVEL 0-3 pips.
  const wlX = 408;
  const lvl = state.water.targetLevel;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`WATER · ${WATER_LEVELS[lvl].short}`, wlX, 20);

  for (let i = 0; i < 4; i++) {
    const px = wlX + i * 58;
    const active = i <= lvl;
    ctx.fillStyle = active ? (i === 3 ? '#ff9f43' : '#25d0da') : '#1c2630';
    ctx.fillRect(px, 28, 50, 18);
    ctx.strokeStyle = active ? '#b8ffff' : '#4a5a68';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(px, 28, 50, 18);
    ctx.fillStyle = active ? '#071c24' : '#7d8e9e';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`L${i}`, px + 25, 41);
  }

  // Pressure differential badge.
  const pX = 656;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PRESSURE', pX, 20);
  ctx.fillStyle = state.pressure.equalized ? '#69f7a8' : '#f4d081';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(
    state.pressure.equalized
      ? '4.2 ATM · EQ'
      : `${state.pressure.internalAtm.toFixed(1)}/${state.pressure.externalAtm.toFixed(1)} ATM`,
    pX,
    43,
  );

  // Elapsed + penalty timer.
  const tX = 816;
  ctx.fillStyle = '#a8b7c4';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('TIME', tX, 20);
  ctx.fillStyle = '#f6ebd2';
  ctx.font = 'bold 19px monospace';
  ctx.fillText(formatClock(totalTimeSeconds(state)), tX, 44);

  // Top action buttons.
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
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    const lbl = btn.id === 'mute' && muted ? 'MUTE' : btn.label;
    ctx.fillText(lbl, btn.x + btn.w / 2, btn.y + 21);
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

  const color = state.messageTone === 'good'
    ? '#86ffbd'
    : state.messageTone === 'warn'
      ? '#ffbe76'
      : '#f2e6c8';
  ctx.fillStyle = color;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, WIDTH / 2, MSG_BAR_Y + 23);
}

function drawInventoryBar(ctx, state) {
  const g = ctx.createLinearGradient(0, INV_BAR_Y, 0, HEIGHT);
  g.addColorStop(0, '#222933');
  g.addColorStop(1, '#12171e');
  ctx.fillStyle = g;
  ctx.fillRect(0, INV_BAR_Y, WIDTH, INV_BAR_H);

  // Brass top trim with rivets.
  ctx.fillStyle = '#9e7034';
  ctx.fillRect(0, INV_BAR_Y, WIDTH, 4);

  const slots = getInventorySlotRects();
  for (const s of slots) {
    const owned = state.inventory.owned.has(s.tool.id);
    const deployed = state.inventory.deployed.has(s.tool.id);
    const selected = state.inventory.selectedId === s.tool.id;
    const flash = state.inventory.flashTimers[s.tool.id] || 0;

    // Slot recessed brass plate.
    ctx.fillStyle = selected ? '#3e3018' : owned ? '#1d2630' : '#141a21';
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 8);
    ctx.fill();

    ctx.lineWidth = selected ? 3 : 1.8;
    ctx.strokeStyle = selected
      ? '#ffdf78'
      : flash > 0
        ? '#73ffae'
        : owned
          ? '#a87d3d'
          : '#384350';
    ctx.stroke();

    // Key badge [1..6].
    ctx.fillStyle = selected ? '#ffdf78' : '#2f3b47';
    ctx.fillRect(s.x + 7, s.y + 7, 22, 20);
    ctx.fillStyle = selected ? '#1d1408' : '#d5ccb8';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.tool.key, s.x + 18, s.y + 21);

    // Deployed check badge.
    if (deployed) {
      ctx.fillStyle = 'rgba(72, 214, 138, 0.22)';
      ctx.fillRect(s.x + s.w - 46, s.y + 7, 39, 18);
      ctx.fillStyle = '#73ffae';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('USED', s.x + s.w - 26, s.y + 19);
    }

    // Tool procedural icon centered in slot.
    drawToolIcon(ctx, s.tool.id, s.x + s.w / 2, s.y + 39, owned);

    // Tool label.
    ctx.fillStyle = owned ? (selected ? '#fff2bd' : '#f2e4c2') : '#5d6b78';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(owned ? s.tool.name : '— LOCKED —', s.x + s.w / 2, s.y + s.h - 11);
  }
}

function drawToolIcon(ctx, id, cx, cy, owned) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = owned ? 1 : 0.22;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#1d1309';

  if (id === 'wrench') {
    ctx.rotate(-0.45);
    ctx.fillStyle = '#e7b963';
    ctx.fillRect(-24, -4, 42, 8);
    ctx.strokeRect(-24, -4, 42, 8);
    ctx.beginPath();
    ctx.arc(20, 0, 10, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'valveKey') {
    ctx.fillStyle = '#ffda78';
    ctx.fillRect(-18, -15, 36, 7);
    ctx.strokeRect(-18, -15, 36, 7);
    ctx.fillRect(-4, -8, 8, 24);
    ctx.strokeRect(-4, -8, 8, 24);
    ctx.fillRect(-8, 12, 16, 9);
    ctx.strokeRect(-8, 12, 16, 9);
  } else if (id === 'boltCutter') {
    ctx.strokeStyle = '#d94d3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-24, 14);
    ctx.lineTo(4, -2);
    ctx.moveTo(-24, -14);
    ctx.lineTo(4, 2);
    ctx.stroke();
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath();
    ctx.moveTo(2, -9);
    ctx.lineTo(24, -3);
    ctx.lineTo(24, 3);
    ctx.lineTo(2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1b2026';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (id === 'corkFloat') {
    ctx.fillStyle = '#de8442';
    ctx.beginPath();
    ctx.roundRect(-24, -12, 48, 24, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(-13, -10, 7, 20);
    ctx.fillRect(6, -10, 7, 20);
  } else if (id === 'longHook') {
    ctx.strokeStyle = '#e8c16b';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.lineTo(14, -8);
    ctx.arc(19, -3, 8, -2.3, 1.3);
    ctx.stroke();
  } else if (id === 'hatchKey') {
    ctx.fillStyle = '#6cf2b4';
    ctx.fillRect(-20, -4, 40, 8);
    ctx.strokeRect(-20, -4, 40, 8);
    ctx.beginPath();
    ctx.arc(-18, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(14, -13, 8, 26);
    ctx.strokeRect(14, -13, 8, 26);
  }
  ctx.restore();
}

function drawCoverCornerBanner(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 20, 30, 0.86)';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(14, 102, 232, 68, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5e4be';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('Flood the bell. Float the keys.', 24, 122);
  ctx.fillText("Don't drown the locks.", 24, 138);

  ctx.fillStyle = '#7bf4ff';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('3 LOCKS · 6 TOOLS · 4 DEPTHS', 24, 159);
  ctx.restore();
}

function drawTitleOverlay(ctx) {
  // Translucent dark-brass center banner keeping the live diving bell interior visible all around!
  const bw = 760;
  const bh = 332;
  const bx = (WIDTH - bw) / 2;
  const by = 214;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 27, 0.86)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = '#d9a753';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Corner brass rivets.
  ctx.fillStyle = '#f5cf7f';
  for (const [rx, ry] of [[bx + 16, by + 16], [bx + bw - 16, by + 16], [bx + 16, by + bh - 16], [bx + bw - 16, by + bh - 16]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe092';
  ctx.font = 'bold 62px "Trebuchet MS", sans-serif';
  ctx.fillText('BRINELOCK', WIDTH / 2, by + 74);

  ctx.fillStyle = '#7bf5ff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('3 LOCKS  ·  6 TOOLS  ·  4 WATER LEVELS', WIDTH / 2, by + 105);

  ctx.fillStyle = '#f2e6cb';
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText('Flood the riveted diving bell to float high keys into reach and equalize the crown hatch,', WIDTH / 2, by + 141);
  ctx.fillText('while every rising inch drowns low locks and compresses your shrinking air pocket.', WIDTH / 2, by + 165);

  ctx.fillStyle = '#c4b89c';
  ctx.font = '13px monospace';
  ctx.fillText('CLICK hotspots/items  ·  DRAG dial or A/D  ·  1-6 tools', WIDTH / 2, by + 202);
  ctx.fillText('H hint  ·  ? help  ·  B blowdown  ·  M mute  ·  R reset', WIDTH / 2, by + 222);

  // Start button pill with generous horizontal padding.
  ctx.fillStyle = '#18a9b8';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 205, by + 250, 410, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#c2ffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#041820';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO DIVE', WIDTH / 2, by + 282);
  ctx.restore();
}

function drawHelpOverlay(ctx, state) {
  const bw = 680;
  const bh = 370;
  const bx = (WIDTH - bw) / 2;
  const by = 188;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 27, 0.93)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a753';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#ffe194';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DIVING BELL MANUAL & CONTROLS', WIDTH / 2, by + 44);

  const lines = [
    'GOAL: Open 3 locks to reach and equalize the Crown Hatch before your air runs out.',
    'FLOODING: Rising brine floats keys & crates up, but drowns low locks and valves.',
    'RECOVERY: Press [B] Emergency Blowdown anytime to drop 1 water level (+15s penalty).',
    '',
    'MOUSE: Click fixtures/tools (auto-uses owned tools) · Click or Drag Rotary Dial',
    'KEYS:  [1-6] Select Tool · [A/D or Arrows] Turn Dial · [Space] Latch Stop',
    '       [H] Next-Step Hint · [?] Close Manual · [B] Blowdown · [M] Mute · [R] Reset',
  ];
  ctx.textAlign = 'left';
  ctx.font = '15px monospace';
  lines.forEach((ln, idx) => {
    ctx.fillStyle = idx < 3 ? '#f3e5c7' : '#85eef7';
    ctx.fillText(ln, bx + 32, by + 88 + idx * 30);
  });

  ctx.fillStyle = '#73ffae';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, WIDTH / 2, by + bh - 56);

  ctx.fillStyle = '#c5b79a';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CLICK ANYWHERE OR PRESS [?] / ESC TO RESUME', WIDTH / 2, by + bh - 22);
  ctx.restore();
}

function drawResultsOverlay(ctx, state) {
  const bw = 540;
  const bh = 286;
  const bx = (WIDTH - bw) / 2;
  const by = 290;

  ctx.save();
  ctx.fillStyle = 'rgba(9, 19, 28, 0.90)';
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
  ctx.fillText('Crown hatch equalized & blown open — you ascend into open light.', WIDTH / 2, by + 84);

  const grade = computeGrade(state);
  const stats = [
    ['TOTAL TIME', formatClock(totalTimeSeconds(state))],
    ['AIR LEFT', `${airPercent(state.oxygen)}%`],
    ['BLOWDOWNS', String(state.blowdowns)],
    ['GRADE', grade],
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
    ctx.font = i === 3 ? 'bold 38px "Trebuchet MS", sans-serif' : 'bold 26px monospace';
    ctx.fillText(v, sx + colW / 2, by + 174);
  });

  ctx.fillStyle = '#20b6c4';
  ctx.beginPath();
  ctx.roundRect(WIDTH / 2 - 190, by + 216, 380, 48, 9);
  ctx.fill();
  ctx.strokeStyle = '#c2ffff';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#051a22';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS [R] OR CLICK TO DIVE AGAIN', WIDTH / 2, by + 245);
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
