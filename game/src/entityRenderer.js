// Draws all interactive diving-bell fixtures: Locks 1-5, tools, ballast sled, inclinometer, sight-tube, and dial.
import { CROWN_LEVEL, DIAL_CODE, DIAL_EQUALIZE_STOP, FIXTURES } from './constants.js';
import { DEPTH_MARKINGS } from './clueBoard.js';
import { traceBellInteriorPath } from './hullRenderer.js';

function box(ctx, x, y, w, h, fill, stroke = null, lw = 2) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
}

function txt(ctx, str, x, y, fill, font = 'bold 11px monospace', align = 'center') {
  ctx.fillStyle = fill;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function dot(ctx, x, y, r, fill, stroke = null, lw = 1.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function drawRoomEntities(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  drawWallHook(ctx, state);
  drawWallCabinet(ctx, state);
  drawChainHoist(ctx, state);
  drawIntakeAndSeaCock(ctx, state);
  drawPressureCache(ctx, state);
  drawBallastSled(ctx, state);
  drawSheerPinCatch(ctx, state);
  drawBilgeLocker(ctx, state);
  drawBuoyCrateAndChain(ctx, state);
  ctx.restore();
  drawCrownHatch(ctx, state);
}

/** High-readability bulkhead gauges rendered above water tint (before FX). */
export function drawForegroundFixtures(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  drawSightTubeAndClueBoard(ctx, state);
  drawRotaryDial(ctx, state);
  drawInclinometer(ctx, state);
  ctx.restore();
}

/**
 * Draws ALL fixture plaques & labels AFTER water + FX layers so bubbles and water tint
 * never garble or wash out any label in any shot.
 */
export function drawForegroundLabels(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  drawCrateBadgeAboveWater(ctx, state);
  drawAllFixturePlaques(ctx, state);
  ctx.restore();
}

function drawWallHook(ctx, state) {
  const f = FIXTURES.wallHook;
  box(ctx, f.x + 12, f.y + 8, 44, 22, '#2d333d', '#14171c', 2);
  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.x + 34, f.y + 18);
  ctx.lineTo(f.x + 34, f.y + 36);
  ctx.arc(f.x + 34, f.y + 40, 7, 0, Math.PI, false);
  ctx.stroke();

  if (!state.room.wrenchTaken) {
    ctx.save();
    ctx.translate(f.x + 34, f.y + 38);
    ctx.rotate(0.08);
    ctx.fillStyle = '#e6b863';
    ctx.strokeStyle = '#2e1d0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-6, 6, 12, 46, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 6, 13, 0.35 * Math.PI, 2.15 * Math.PI);
    ctx.lineTo(4, -2);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    dot(ctx, 0, 50, 8, '#e6b863', '#2e1d0b', 2);
    dot(ctx, 0, 50, 3.2, '#3b2611');
    ctx.restore();
  }
}

function drawWallCabinet(ctx, state) {
  const f = FIXTURES.wallCabinet;
  const bg = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
  bg.addColorStop(0, '#4a331c');
  bg.addColorStop(0.55, '#332212');
  bg.addColorStop(1, '#24170c');
  box(ctx, f.x, f.y, f.w, f.h, bg);

  ctx.strokeStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.lineWidth = 1.5;
  for (let px = f.x + 26; px < f.x + f.w - 10; px += 26) {
    ctx.beginPath();
    ctx.moveTo(px, f.y + 4);
    ctx.lineTo(px, f.y + f.h - 4);
    ctx.stroke();
  }
  box(ctx, f.x, f.y, f.w, f.h, null, '#c49246', 4);
  box(ctx, f.x - 2, f.y - 2, f.w + 4, f.h + 4, null, '#251709', 1.5);
  box(ctx, f.x + 5, f.y + 40, f.w - 10, 6, '#7c5528');
  box(ctx, f.x + 5, f.y + 78, f.w - 10, 6, '#7c5528');

  // Atmospheric diving-bell spares (oil can, glass vials, coiled brass tube).
  box(ctx, f.x + 14, f.y + 20, 15, 20, '#9a7038');
  ctx.beginPath();
  ctx.moveTo(f.x + 17, f.y + 20);
  ctx.lineTo(f.x + 21, f.y + 11);
  ctx.lineTo(f.x + 25, f.y + 20);
  ctx.fill();
  box(ctx, f.x + 15, f.y + 58, 9, 20, '#5ca6b0');
  box(ctx, f.x + 28, f.y + 62, 9, 16, '#5ca6b0');
  box(ctx, f.x + 14, f.y + 56, 11, 4, '#c89b4b');
  box(ctx, f.x + 27, f.y + 60, 11, 4, '#c89b4b');
  dot(ctx, f.x + 68, f.y + 96, 10, null, '#b48440', 3);
  dot(ctx, f.x + 68, f.y + 96, 5.5, null, '#b48440', 2.5);

  if (!state.room.valveKeyTaken) {
    ctx.save();
    ctx.translate(f.x + f.w * 0.62, f.y + f.h * 0.45);
    ctx.rotate(-0.18);
    box(ctx, -18, -16, 36, 8, '#ffda78', '#352008', 2);
    box(ctx, -5, -8, 10, 30, '#ffda78', '#352008', 2);
    box(ctx, -8, 16, 16, 10, '#ffda78', '#352008', 2);
    ctx.restore();
  }

  // Twin brass hinges + hinged louvered door.
  box(ctx, f.x - 4, f.y + 18, 8, 15, '#e0b462');
  box(ctx, f.x - 4, f.y + f.h - 33, 8, 15, '#e0b462');
  const open = state.room.cabinetAnim;
  const doorW = Math.max(14, f.w * (1 - open * 0.84));
  const doorX = f.x - open * 15;
  const dg = ctx.createLinearGradient(doorX, f.y, doorX + doorW, f.y + f.h);
  dg.addColorStop(0, '#a37134');
  dg.addColorStop(0.5, '#865a27');
  dg.addColorStop(1, '#5e3d18');
  box(ctx, doorX, f.y + 2, doorW, f.h - 4, dg, '#251709', 2);

  if (open < 0.55) {
    for (let i = 0; i < 3; i++) box(ctx, doorX + 11, f.y + 15 + i * 17, Math.max(2, doorW - 26), 7, '#3a2511');
    box(ctx, doorX + 7, f.y + f.h - 33, Math.max(10, doorW - 20), 19, '#1e242c', '#d4a350', 1.2);
    if (open < 0.25) txt(ctx, 'WALL CABINET', doorX + (doorW - 6) / 2, f.y + f.h - 20, '#f5dc9b', 'bold 9px monospace');
    ctx.fillStyle = '#f7d484';
    ctx.strokeStyle = '#2a1a09';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(doorX + doorW - 13, f.y + f.h * 0.41, 7, 21, 3);
    ctx.fill();
    ctx.stroke();
  }
}

function drawIntakeAndSeaCock(ctx, state) {
  const sc = FIXTURES.seaCock;
  const pg = ctx.createLinearGradient(162, sc.cy - 20, 162, sc.cy + 20);
  pg.addColorStop(0, '#9e7034');
  pg.addColorStop(0.5, '#d5a454');
  pg.addColorStop(1, '#4c3216');
  box(ctx, 162, sc.cy - 17, sc.cx - 150, 34, pg, '#1f1408', 2);
  box(ctx, 198, sc.cy - 25, 16, 50, '#b9853e', '#1f1408', 2);

  ctx.save();
  ctx.translate(sc.cx, sc.cy);
  ctx.rotate(state.room.seaCockAngle);
  const rimCol = state.room.seaCockUnlocked ? '#df4b36' : '#883b31';
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 6.5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (sc.r - 4), Math.sin(a) * (sc.r - 4));
    ctx.stroke();
  }
  dot(ctx, 0, 0, sc.r - 3, null, rimCol, 8.5);
  dot(ctx, 0, 0, sc.r - 3, null, '#260d0a', 2);
  dot(ctx, 0, 0, 11, '#e7bf73', '#260d0a', 2);
  box(ctx, -5, -5, 10, 10, state.room.seaCockUnlocked ? '#2e9e67' : '#1b140d');
  ctx.restore();

  if (state.room.intakeCoverOpen && !state.room.seaCockUnlocked) {
    box(ctx, sc.cx + 15, sc.cy + 13, 19, 17, '#f5cb70', '#261708', 2);
  }

  if (!state.room.intakeCoverOpen) {
    const ic = FIXTURES.intakeCover;
    box(ctx, ic.x + 14, ic.y + 8, ic.w - 14, ic.h - 14, '#5a4326', '#1c1208', 2.5);
    for (let i = 0; i < 4; i++) box(ctx, ic.x + 28, ic.y + 21 + i * 17, ic.w - 42, 7, '#251a0f');
    for (const [bx, by] of [[ic.x + 24, ic.y + 18], [ic.x + ic.w - 10, ic.y + 18], [ic.x + 24, ic.y + ic.h - 16], [ic.x + ic.w - 10, ic.y + ic.h - 16]]) {
      dot(ctx, bx, by, 5, '#e4b868', '#1c1208', 2);
    }
    txt(ctx, 'SEA INTAKE', ic.x + 14 + (ic.w - 14) / 2, ic.y + ic.h - 13, '#f5e2ba', 'bold 11px monospace');
  }
}

function drawPressureCache(ctx, state) {
  const f = FIXTURES.pressureCache;
  const pc = state.pressureCache;
  // Large bolted brass sea-floor pressure vault with central hydrostatic diaphragm dial.
  box(ctx, f.x, f.y + 8, f.w, f.h - 8, '#283846', pc.opened ? '#5ef29e' : '#c69347', 3);
  box(ctx, f.x + 10, f.y + 8, 12, f.h - 8, '#8f642c');
  box(ctx, f.x + f.w - 22, f.y + 8, 12, f.h - 8, '#8f642c');

  const cx = f.x + f.w * 0.5;
  const cy = f.y + 58;
  dot(ctx, cx, cy, 31, pc.opened ? '#1c5448' : '#5e4323', '#e0b05c', 3.5);
  dot(ctx, cx, cy, 21, '#13202b', '#98b4c4', 1.8);
  // Diaphragm pressure gauge needle.
  const pa = -Math.PI * 0.8 + Math.min(1, state.pressure.internalAtm / 4.2) * Math.PI * 1.6;
  ctx.strokeStyle = pc.opened ? '#73ffae' : '#ffcf78';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(pa) * 16, cy + Math.sin(pa) * 16);
  ctx.stroke();

  ctx.save();
  ctx.translate(f.x, f.y + 10);
  ctx.rotate(-pc.openAnim * 0.72);
  box(ctx, 0, -9, f.w, 11, '#9a6d30', '#1b1309', 2);
  ctx.restore();

  if (pc.opened && !pc.looted) {
    box(ctx, cx - 24, f.y - 3, 48, 10, '#ffe384', '#2a1808', 1.6);
    dot(ctx, cx + 24, f.y + 2, 7.5, '#ffe384', '#2a1808', 1.6);
  }
}

function drawBallastSled(ctx, state) {
  const r = FIXTURES.ballastRail;
  const sx = state.tilt.sledX;
  const sy = r.y - r.sledH;
  // Heavy riveted cast-iron counterweight sled with lifting eye, hazard band, and spoked rail wheels.
  box(ctx, sx - r.sledW / 2, sy, r.sledW, r.sledH, '#424e5b', '#12161c', 2.8);
  box(ctx, sx - r.sledW / 2 + 4, sy + 4, r.sledW - 8, 12, state.tilt.chocked ? '#43a876' : '#e6a336');
  for (let i = 0; i < 5; i++) box(ctx, sx - r.sledW / 2 + 10 + i * 22, sy + 4, 9, 12, '#1d2228');
  // Top brass lifting eye & riveted iron ballast plates.
  dot(ctx, sx, sy - 6, 7, null, '#cfa052', 3);
  box(ctx, sx - r.sledW / 2 + 10, sy + 20, r.sledW - 20, 26, '#2b343e', '#6c7c8c', 1.5);
  dot(ctx, sx - r.sledW * 0.32, r.y, 9, '#8c99a8', '#12161c', 2.2);
  dot(ctx, sx + r.sledW * 0.32, r.y, 9, '#8c99a8', '#12161c', 2.2);
  dot(ctx, sx - r.sledW * 0.32, r.y, 3.5, '#222a33');
  dot(ctx, sx + r.sledW * 0.32, r.y, 3.5, '#222a33');

  if (state.tilt.chocked) {
    ctx.fillStyle = '#ffe07d';
    ctx.strokeStyle = '#241508';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - r.sledW / 2 - 18, r.y + 2);
    ctx.lineTo(sx - r.sledW / 2 + 4, r.y + 2);
    ctx.lineTo(sx - r.sledW / 2 + 4, r.y - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawChainHoist(ctx, state) {
  const f = FIXTURES.chainHoist;
  const ch = state.chainHoist;
  const liftPx = ch.liftAnim * 46;
  const chainX = f.x + 32;
  const weightY = f.chainBotY - liftPx;

  // Twin heavy hanging iron chains descending clearly from hoist pulley into chamber.
  ctx.strokeStyle = '#b4c2d0';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.moveTo(chainX - 8, f.y + f.h - 10);
  ctx.lineTo(chainX - 8, weightY - 32);
  ctx.moveTo(chainX + 8, f.y + f.h - 10);
  ctx.lineTo(chainX + 8, weightY - 32);
  ctx.stroke();
  ctx.setLineDash([]);

  // Large hanging riveted iron counterweight block with brass lift ring.
  dot(ctx, chainX, weightY - 36, 7, null, '#e5b865', 3);
  box(ctx, chainX - 24, weightY - 32, 48, 36, '#4c5966', '#14191f', 2.4);
  box(ctx, chainX - 20, weightY - 28, 40, 8, '#d49d44');
  txt(ctx, '200 KG', chainX, weightY - 6, '#f4e6c6', 'bold 9px monospace');

  // Main overhead brass-framed hoist housing box (dry above L3 waterline!).
  box(ctx, f.x, f.y, f.w, f.h - 12, '#2f3a45', ch.cranked ? '#6ef7aa' : '#d6a452', 2.8);
  const gx = f.x + f.w - 32;
  const gy = f.y + 38;
  dot(ctx, gx, gy, 19, '#d19e4b', '#241709', 2.2);
  box(ctx, gx - 5, gy - 5, 10, 10, ch.cranked ? '#6ef7aa' : '#1b2028');

  box(ctx, f.x + 12, f.y + 14 - ch.liftAnim * 16, 56, 46, '#755125', '#1b1208', 2);
  if (ch.cranked) txt(ctx, 'RAISED ✓', f.x + 40, f.y + 42, '#73ffae', 'bold 10px monospace');
}

function drawInclinometer(ctx, state) {
  const inc = FIXTURES.inclinometer;
  const deg = state.tilt.listDeg;
  ctx.save();
  ctx.translate(inc.cx, inc.cy);
  ctx.fillStyle = 'rgba(20, 27, 35, 0.94)';
  ctx.beginPath();
  ctx.roundRect(-62, -26, 124, 52, 8);
  ctx.fill();
  ctx.strokeStyle = deg >= 5 ? '#ff9f43' : '#b48440';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = '#7d92a4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -14, 26, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();

  const a = Math.PI / 2 + (deg / 12) * 0.72;
  ctx.strokeStyle = deg >= 6.5 ? '#ff695e' : '#ffe082';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(Math.cos(a) * 24, -14 + Math.sin(a) * 24);
  ctx.stroke();
  txt(ctx, `LIST ${deg.toFixed(1)}°`, 0, 21, deg >= 6.5 ? '#ff7d70' : '#8ef5ff', 'bold 11px monospace');
  ctx.restore();
}

function drawAllFixturePlaques(ctx, state) {
  // 1. Lock 4 Hoist plaque (crisp above L3 waterline).
  const fh = FIXTURES.chainHoist;
  const ch = state.chainHoist;
  box(ctx, fh.x + 2, fh.y + fh.h - 22, fh.w - 4, 21, 'rgba(15, 22, 30, 0.96)', ch.cranked ? '#6ef7aa' : '#d6a452', 1.6);
  txt(ctx, ch.cranked ? 'LOCK 4 · OPEN' : 'LOCK 4 · HOIST', fh.x + fh.w / 2, fh.y + fh.h - 8, ch.cranked ? '#7cffb6' : state.submersion.hoistReachable ? '#ffe082' : '#f2e4c2', 'bold 11px monospace');

  // 2. Submerged Sea-Cock status plaque.
  const sc = FIXTURES.seaCock;
  if (state.room.intakeCoverOpen && state.submersion.seaCockSubmerged && state.water.targetLevel < CROWN_LEVEL) {
    box(ctx, sc.cx - 48, sc.cy + 40, 96, 19, 'rgba(10, 22, 32, 0.96)', state.submersion.seaCockBlocked ? '#ff7d70' : '#6be9f7', 1.4);
    txt(ctx, state.submersion.seaCockBlocked ? 'SLED JAM [B]' : 'SUBMERGED', sc.cx, sc.cy + 53, state.submersion.seaCockBlocked ? '#ff7d70' : '#8ef5ff', 'bold 10px monospace');
  }

  // 3. Lock 3 Floor Pressure-Cache plaque.
  const pc = FIXTURES.pressureCache;
  const pcS = state.pressureCache;
  box(ctx, pc.x + 4, pc.y + 12, pc.w - 8, 34, 'rgba(13, 22, 31, 0.96)', pcS.looted ? '#688292' : state.submersion.cacheBlocked ? '#ff7d70' : pcS.opened ? '#6ef7aa' : '#c69347', 1.6);
  txt(ctx, 'LOCK 3 · CACHE', pc.x + pc.w / 2, pc.y + 26, pcS.opened ? '#7cffb6' : '#f7dca0', 'bold 11px monospace');
  const sub = pcS.looted ? 'EMPTY ✓' : state.submersion.cacheBlocked ? 'BLOCKED BY SLED' : pcS.opened ? 'UNSEALED · HOOK!' : 'NEEDS ≥2.5 ATM';
  txt(ctx, sub, pc.x + pc.w / 2, pc.y + 40, state.submersion.cacheBlocked ? '#ff8478' : pcS.opened && !pcS.looted ? '#8ef7ff' : '#c5b89d', 'bold 10px monospace');

  // 4. Ballast Sled plaque (drawn AFTER water+bubbles so text is never garbled!).
  const rail = FIXTURES.ballastRail;
  const sx = state.tilt.sledX;
  const sy = rail.y - rail.sledH + 22;
  box(ctx, sx - 54, sy, 108, 22, 'rgba(14, 20, 28, 0.96)', state.tilt.chocked ? '#6ef7aa' : state.submersion.cacheBlocked ? '#ff7d70' : '#d6a552', 1.6);
  txt(ctx, state.tilt.chocked ? 'SLED CHOCKED ✓' : state.submersion.seaCockBlocked ? 'SLED JAMMED!' : 'BALLAST SLED', sx, sy + 14, state.tilt.chocked ? '#7cffb6' : state.submersion.cacheBlocked ? '#ff8478' : '#ffe092', 'bold 10px monospace');

  // 5. Lock 1 Floor Bilge Locker plaque (drawn AFTER water+bubbles so never washed out!).
  const blF = FIXTURES.bilgeLocker;
  const bl = state.bilgeLocker;
  box(ctx, blF.x + 14, blF.y + 36, blF.w - 28, 42, 'rgba(14, 22, 30, 0.96)', bl.unlocked ? '#6ef7aa' : '#c69347', 1.6);
  txt(ctx, 'LOCK 1 · BILGE', blF.x + blF.w / 2, blF.y + 52, bl.unlocked ? '#7cf7b2' : '#f3d48c', 'bold 12px monospace');
  const blSub = state.submersion.bilgeLockerSubmerged && !bl.looted
    ? ['SUBMERGED [B]', '#ff7d70']
    : state.submersion.bilgeLockerSubmerged
      ? ['SUBMERGED', '#8ceef7']
      : bl.looted
        ? ['EMPTY ✓', '#8aa0ac']
        : bl.unlocked
          ? ['OPEN — CLICK!', '#73ffae']
          : ['DIAL LOCKED', '#c8b38b'];
  txt(ctx, blSub[0], blF.x + blF.w / 2, blF.y + 70, blSub[1], 'bold 11px monospace');
}

function drawSheerPinCatch(ctx, state) {
  const sp = FIXTURES.sheerPin;
  const snapped = state.buoyCrate.sheerPinSnapped;
  box(ctx, sp.x + 18, sp.y + 6, sp.w - 36, 16, snapped ? '#587867' : '#b8863d', '#1e1408', 2);
  box(ctx, sp.x + 26, sp.y + 16, 12, 16, '#d9ab5a', '#1e1408', 2);
  box(ctx, sp.x + sp.w - 38, sp.y + 16, 12, 16, '#d9ab5a', '#1e1408', 2);
  txt(ctx, snapped ? 'SHEER-PIN SNAPPED' : 'SHEER-PIN CATCH', sp.x + sp.w / 2, sp.y + 2, snapped ? '#7df2b2' : '#f7dfaa', 'bold 10px monospace');
}

function drawSightTubeAndClueBoard(ctx, state) {
  const st = FIXTURES.sightTube;
  const cb = FIXTURES.clueBoard;
  box(ctx, cb.x, cb.y, cb.w, cb.h, '#1c232c', '#9e7237', 3);
  box(ctx, cb.x + 3, cb.y + 3, cb.w - 6, 22, '#29323e');
  txt(ctx, 'PLIMSOLL DEPTH', cb.x + cb.w / 2, cb.y + 18, '#f2cf84', 'bold 11px monospace');

  if (state.water.y < cb.y + cb.h) {
    const wetTop = Math.max(cb.y + 26, state.water.y);
    box(ctx, cb.x + 3, wetTop, cb.w - 6, cb.y + cb.h - wetTop - 3, 'rgba(20, 182, 198, 0.16)');
  }

  const bobY = state.buoyancy.bobber.y;
  for (const m of DEPTH_MARKINGS) {
    const aligned = Math.abs(bobY - m.y) <= 18;
    const isCode = m.kind === 'code';
    const hi = aligned && m.kind !== 'decoy' && m.kind !== 'dry';
    if (hi) box(ctx, cb.x + 5, m.y - 16, cb.w - 10, 32, isCode ? 'rgba(94, 242, 158, 0.22)' : 'rgba(66, 224, 236, 0.20)', isCode ? '#69f7a8' : '#7ef4ff', 1.6);
    ctx.strokeStyle = hi ? '#fff4cf' : '#c6a56a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cb.x + 4, m.y);
    ctx.lineTo(cb.x + 18, m.y);
    ctx.stroke();
    txt(ctx, m.tag, cb.x + 22, m.y - 3, hi ? '#8df7d0' : '#9098a2', 'bold 9px monospace', 'left');
    txt(ctx, m.stencil, cb.x + 22, m.y + 12, isCode && hi ? '#ffe98c' : hi ? '#d9ffff' : '#e6d8b8', isCode && hi ? 'bold 16px monospace' : 'bold 13px monospace', 'left');
  }

  box(ctx, st.x + 4, st.y + 12, st.w - 8, st.h - 24, 'rgba(14, 34, 46, 0.85)');
  const colTop = Math.max(st.y + 14, Math.min(st.y + st.h - 14, state.water.y));
  const colH = Math.max(0, st.y + st.h - 14 - colTop);
  if (colH > 0) {
    const cg = ctx.createLinearGradient(st.x, colTop, st.x + st.w, colTop);
    cg.addColorStop(0, '#0f8699');
    cg.addColorStop(0.5, '#2ae2ec');
    cg.addColorStop(1, '#0c6878');
    box(ctx, st.x + 6, colTop, st.w - 12, colH, cg);
  }

  ctx.fillStyle = '#d9693b';
  ctx.strokeStyle = '#24130a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(st.x + 7, bobY - 10, st.w - 14, 20, 6);
  ctx.fill();
  ctx.stroke();
  box(ctx, st.x + 8, bobY - 3, st.w - 16, 6, '#f5d89a');

  ctx.fillStyle = state.clueBoard.alignmentGlow > 0.3 ? '#73ffae' : '#f6cf78';
  ctx.beginPath();
  ctx.moveTo(st.x + st.w - 3, bobY - 6);
  ctx.lineTo(cb.x + 11, bobY);
  ctx.lineTo(st.x + st.w - 3, bobY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  box(ctx, st.x + 8, st.y + 14, 5, st.h - 28, 'rgba(220, 250, 255, 0.28)');
  box(ctx, st.x + 4, st.y + 12, st.w - 8, st.h - 24, null, '#99c4cc', 2);
  box(ctx, st.x, st.y, st.w, 15, '#b4823d', '#24170a', 1.6);
  box(ctx, st.x, st.y + st.h - 15, st.w, 15, '#b4823d', '#24170a', 1.6);
}

function drawRotaryDial(ctx, state) {
  const d = FIXTURES.dial;
  const dl = state.dialLock;
  box(ctx, d.cx - 64, d.cy - d.r - 23, 128, 19, '#1e252e', '#b5843e', 2);
  txt(ctx, state.crownHatch.dogsUnlocked ? 'TURN TO 12 · EQ' : 'PRESSURE DIAL', d.cx, d.cy - d.r - 10, state.crownHatch.dogsUnlocked ? '#73ffae' : '#f7d88b');

  ctx.save();
  ctx.translate(d.cx, d.cy);
  const bezel = ctx.createRadialGradient(-20, -20, 10, 0, 0, d.r + 5);
  bezel.addColorStop(0, '#f4cf7e');
  bezel.addColorStop(0.55, '#a87735');
  bezel.addColorStop(1, '#4c3214');
  dot(ctx, 0, 0, d.r + 5, bezel, '#1c1208', 3);

  const face = ctx.createRadialGradient(-10, -12, 8, 0, 0, d.r - 9);
  face.addColorStop(0, '#f8eed6');
  face.addColorStop(0.75, '#dfd0ab');
  face.addColorStop(1, '#b8a276');
  dot(ctx, 0, 0, d.r - 9, face, '#3d2a13', 2.4);

  if (dl.flashError > 0) dot(ctx, 0, 0, d.r - 13, null, `rgba(255, 68, 56, ${dl.flashError * 0.85})`, 6);
  else if (dl.flashSuccess > 0) dot(ctx, 0, 0, d.r - 13, null, `rgba(56, 224, 134, ${dl.flashSuccess * 0.85})`, 6);

  const eqGlow = state.crownHatch.dogsUnlocked && !state.crownHatch.opened;
  ctx.textBaseline = 'middle';
  for (let stop = 1; stop <= 12; stop++) {
    const a = -Math.PI / 2 + ((stop % 12) / 12) * Math.PI * 2;
    const isCode = dl.highlightCode && DIAL_CODE.includes(stop);
    const isEnt = dl.enteredStops.includes(stop);
    const isEq = stop === DIAL_EQUALIZE_STOP;
    const isCur = stop === dl.currentStop;
    ctx.strokeStyle = isEq && eqGlow ? '#0ca37a' : isCode ? '#c93a1f' : '#3a2a17';
    ctx.lineWidth = isCur || isCode || isEq ? 2.8 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (d.r - 20), Math.sin(a) * (d.r - 20));
    ctx.lineTo(Math.cos(a) * (d.r - 11), Math.sin(a) * (d.r - 11));
    ctx.stroke();

    const nx = Math.cos(a) * (d.r - 30);
    const ny = Math.sin(a) * (d.r - 30);
    if (isEnt || (isCode && dl.highlightCode) || (isEq && eqGlow)) {
      dot(ctx, nx, ny, 11.5, isEnt || (isEq && eqGlow) ? 'rgba(46, 198, 122, 0.34)' : 'rgba(218, 92, 34, 0.28)', isEnt || (isEq && eqGlow) ? '#158f55' : '#b83f18', 1.5);
    }
    txt(ctx, String(stop), nx, ny + 0.5, isEq ? '#0e5e68' : isCur ? '#8f2511' : '#1e160d', isCur || isCode ? 'bold 13px monospace' : 'bold 11px monospace');
  }
  txt(ctx, 'EQ', 0, -(d.r - 44), eqGlow ? '#0b8a64' : '#146a76', 'bold 9px monospace');

  ctx.save();
  ctx.rotate(dl.angle);
  ctx.fillStyle = '#20262e';
  ctx.strokeStyle = '#f2cf84';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, -4.5);
  ctx.lineTo(d.r - 22, -2.5);
  ctx.lineTo(d.r - 14, 0);
  ctx.lineTo(d.r - 22, 2.5);
  ctx.lineTo(-16, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const hub = ctx.createRadialGradient(-4, -4, 2, 0, 0, 15);
  hub.addColorStop(0, '#ffe39b');
  hub.addColorStop(0.7, '#a57431');
  hub.addColorStop(1, '#4c3214');
  dot(ctx, 0, 0, 14, hub, '#1f1408', 2);
  ctx.restore();
  ctx.textBaseline = 'alphabetic';

  if (state.water.y < d.cy + d.r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(d.cx, d.cy, d.r + 3, 0, Math.PI * 2);
    ctx.clip();
    const wetTop = Math.max(d.cy - d.r, state.water.y);
    box(ctx, d.cx - d.r - 4, wetTop, (d.r + 4) * 2, d.cy + d.r + 6 - wetTop, 'rgba(28, 206, 220, 0.14)');
    ctx.restore();
  }

  const lampY = d.cy + d.r + 15;
  box(ctx, d.cx - 46, lampY - 9, 92, 18, '#232a33', '#9c7034', 2);
  for (let i = 0; i < 3; i++) {
    dot(ctx, d.cx - 26 + i * 26, lampY, 5.5, dl.lock1Solved || i < dl.enteredStops.length ? '#5ef29e' : '#3d3326', '#14110c', 1.4);
  }
}

function drawBilgeLocker(ctx, state) {
  const f = FIXTURES.bilgeLocker;
  const bl = state.bilgeLocker;
  box(ctx, f.x, f.y + 18, f.w, f.h - 18, '#33404c', '#141a20', 3);
  box(ctx, f.x + 12, f.y + 18, 12, f.h - 18, '#a87836');
  box(ctx, f.x + f.w - 24, f.y + 18, 12, f.h - 18, '#a87836');

  ctx.save();
  ctx.translate(f.x + f.w, f.y + 18);
  ctx.rotate(-bl.openAnim * 1.15);
  box(ctx, -f.w, -16, f.w, 16, '#8b612a', '#1b1309', 2.4);
  ctx.restore();

  if (bl.unlocked && !bl.looted) {
    box(ctx, f.x + 34, f.y + 3, 46, 12, '#f2c15a');
    ctx.fillStyle = '#e8783e';
    ctx.strokeStyle = '#29150b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(f.x + 92, f.y - 2, 46, 18, 7);
    ctx.fill();
    ctx.stroke();
  }
}

function drawBuoyCrateAndChain(ctx, state) {
  const body = state.buoyancy.crate;
  const cs = state.buoyCrate;
  const ax = FIXTURES.crateBase.anchorX;
  const ay = FIXTURES.crateBase.anchorY - 6;

  ctx.strokeStyle = '#6c7785';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(ax, ay, 10, Math.PI, 0);
  ctx.stroke();

  if (cs.chained) {
    const topY = body.y + body.h * 0.45;
    ctx.strokeStyle = '#9aa6b5';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      ctx.beginPath();
      ctx.ellipse(ax + (body.x - ax) * t, ay + (topY - ay) * t, i % 2 === 0 ? 7 : 4, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.angle);
  const hw = body.w / 2;
  const hh = body.h / 2;

  if (cs.corkAttached) {
    ctx.fillStyle = '#d88242';
    ctx.strokeStyle = '#381e0c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-hw - 15, -8, body.w + 30, 30, 13);
    ctx.fill();
    ctx.stroke();
    box(ctx, -hw - 6, -6, 12, 26, '#f8ecd0');
    box(ctx, hw - 6, -6, 12, 26, '#f8ecd0');
  }

  const wood = ctx.createLinearGradient(-hw, -hh, hw, hh);
  wood.addColorStop(0, '#9b6b34');
  wood.addColorStop(0.5, '#7c5124');
  wood.addColorStop(1, '#583716');
  box(ctx, -hw, -hh, body.w, body.h, wood, '#241509', 3);

  ctx.strokeStyle = 'rgba(32, 18, 8, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-hw + 8, -14); ctx.lineTo(hw - 8, -14);
  ctx.moveTo(-hw + 8, 16); ctx.lineTo(hw - 8, 16);
  ctx.moveTo(-hw + 12, -hh + 14); ctx.lineTo(hw - 12, hh - 10);
  ctx.stroke();

  for (const [cx, cy] of [[-hw, -hh], [hw - 15, -hh], [-hw, hh - 15], [hw - 15, hh - 15]]) {
    box(ctx, cx, cy, 15, 15, '#cf9e4c', '#241509', 2);
  }
  if (cs.corkAttached) {
    box(ctx, -hw + 22, -hh + 8, 10, body.h - 14, '#2c353f');
    box(ctx, hw - 32, -hh + 8, 10, body.h - 14, '#2c353f');
  }

  ctx.save();
  ctx.translate(-hw, -hh);
  if (cs.lidOpenAnim > 0.05) {
    const lw = body.w * (1 - cs.lidOpenAnim * 0.52);
    ctx.rotate(-cs.lidOpenAnim * 0.24);
    box(ctx, 0, -9, lw, 10, '#c28d42', '#241509', 2);
    box(ctx, 6, -3, lw - 12, 4, '#6c471d');
  } else {
    box(ctx, 0, -10, body.w, 12, '#b4813c', '#241509', 2);
  }
  ctx.restore();

  if (!cs.sheerPinSnapped) {
    box(ctx, -20, -hh - 14, 40, 8, '#ffe082', '#241509', 2);
  } else if (!cs.looted) {
    box(ctx, -34, -hh - 9, 68, 8, '#ffe384');
    ctx.beginPath();
    ctx.arc(34, -hh - 13, 8, 0, Math.PI * 1.5);
    ctx.strokeStyle = '#ffe384';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrateBadgeAboveWater(ctx, state) {
  const body = state.buoyancy.crate;
  const cs = state.buoyCrate;
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.angle);
  const badgeY = -body.h * 0.5 + 24;
  const bw = cs.looted ? 154 : 120;
  box(ctx, -bw / 2, badgeY - 12, bw, 24, 'rgba(16, 22, 30, 0.96)', cs.sheerPinSnapped ? '#73ffae' : '#d6a552', 1.8);
  txt(
    ctx,
    cs.looted ? 'OPEN CRATE · RIDE UP' : cs.sheerPinSnapped ? 'OPEN CRATE!' : 'LOCK 2 · CRATE',
    0,
    badgeY + 4,
    cs.sheerPinSnapped ? '#7cffb6' : '#fae0a5',
    'bold 11px monospace',
  );
  ctx.restore();
}

function drawCrownHatch(ctx, state) {
  const h = FIXTURES.crownHatch;
  const ch = state.crownHatch;
  const eq = state.pressure.equalized;
  box(ctx, h.x + 12, h.y + 8, h.w - 24, 52, '#36414c', '#13181f', 3);

  if (ch.openAnim > 0.04) {
    const glow = ctx.createLinearGradient(h.x, h.y, h.x, h.y + 60);
    glow.addColorStop(0, '#b5ffff');
    glow.addColorStop(1, '#26bfd0');
    box(ctx, h.x + 24, h.y + 8, h.w - 48, 44, glow);
  }

  ctx.save();
  ctx.translate(h.x + 20, h.y + 16);
  ctx.rotate(-ch.openAnim * 1.18);
  const lg = ctx.createLinearGradient(0, 0, h.w - 40, 0);
  lg.addColorStop(0, '#785224');
  lg.addColorStop(0.5, '#d5a351');
  lg.addColorStop(1, '#6c481f');
  ctx.fillStyle = lg;
  ctx.strokeStyle = '#1d1308';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(0, -10, h.w - 40, 26, 8);
  ctx.fill();
  ctx.stroke();

  const shift = ch.dogsUnlocked ? 12 : 0;
  const dogCol = ch.dogsUnlocked ? '#69f2a2' : '#e6b863';
  box(ctx, 10 - shift, 10, 18, 12, dogCol, '#1d1308', 2);
  box(ctx, h.w - 68 + shift, 10, 18, 12, dogCol, '#1d1308', 2);
  ctx.restore();

  if (ch.openAnim < 0.7) {
    ctx.save();
    ctx.translate(h.wheelCx, h.wheelCy + 6);
    ctx.rotate(ch.wheelAngle);
    const wc = ch.dogsUnlocked ? '#6ef7aa' : '#d6a452';
    ctx.strokeStyle = wc;
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
      ctx.stroke();
    }
    dot(ctx, 0, 0, 23, null, wc, 5);
    dot(ctx, 0, 0, 7, '#22170c');
    ctx.restore();
  }

  box(ctx, h.x + 14, h.y + 52, h.w - 28, 21, '#121a22', eq ? '#5ef29e' : '#c69347', 1.8);
  const bTxt = ch.opened ? 'HATCH OPEN — ESCAPED' : ch.dogsUnlocked ? 'DOGS FREE · SPIN / EQ 12' : eq ? 'LOCK 5 · EQUALIZED!' : `LOCK 5 · SEAL Δ${state.pressure.deltaAtm.toFixed(1)} ATM`;
  txt(ctx, bTxt, h.wheelCx, h.y + 66, ch.opened ? '#b8ffff' : eq ? '#73ffae' : '#ffcf7d', 'bold 10px monospace');
}
