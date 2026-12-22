// Draws all interactive diving-bell fixtures: Locks 1-5, tools, ballast sled, inclinometer, sight-tube, and dial.
import { BELL, CROWN_LEVEL, DIAL_CODE, DIAL_EQUALIZE_STOP, FIXTURES } from './constants.js';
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

/** Bulkhead gauges + hero brass-helmet diver above water tint. */
export function drawForegroundFixtures(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  drawSightTubeAndClueBoard(ctx, state);
  drawRotaryDial(ctx, state);
  drawInclinometer(ctx, state);
  drawDiver(ctx, state);
  ctx.restore();
}

/** Fixture plaques drawn after water+FX so bubbles/tint never garble labels. */
export function drawForegroundLabels(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();
  drawCrateBadgeAboveWater(ctx, state);
  drawAllFixturePlaques(ctx, state);
  ctx.restore();
  // Lock 5 Crown Hatch plaque drawn outside interior clip & after diver so helmet never occludes it!
  drawCrownHatchBadge(ctx, state);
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
  const rimCol = state.room.seaCockUnlocked ? '#ff5a3d' : '#a84739';
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = 7.5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (sc.r - 4), Math.sin(a) * (sc.r - 4));
    ctx.stroke();
  }
  dot(ctx, 0, 0, sc.r - 3, null, rimCol, 9.5);
  dot(ctx, 0, 0, sc.r - 3, null, '#140806', 2.4);
  dot(ctx, 0, 0, 12, '#ffe082', '#140806', 2);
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
  box(ctx, f.x, f.y + 8, f.w, f.h - 8, '#32485a', pc.opened ? '#6ef7aa' : '#e0ad52', 3.4);
  box(ctx, f.x + 10, f.y + 8, 13, f.h - 8, '#b8843c');
  box(ctx, f.x + f.w - 23, f.y + 8, 13, f.h - 8, '#b8843c');

  const cx = f.x + f.w * 0.5;
  const cy = f.y + 58;
  dot(ctx, cx, cy, 32, pc.opened ? '#227a66' : '#7a582c', '#f2c46a', 3.8);
  dot(ctx, cx, cy, 21, '#10222f', '#b2d4e4', 2);
  const pa = -Math.PI * 0.8 + Math.min(1, state.pressure.internalAtm / 4.2) * Math.PI * 1.6;
  ctx.strokeStyle = pc.opened ? '#7cffb6' : '#ffe082';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(pa) * 16, cy + Math.sin(pa) * 16);
  ctx.stroke();

  ctx.save();
  ctx.translate(f.x, f.y + 10);
  ctx.rotate(-pc.openAnim * 0.72);
  box(ctx, 0, -9, f.w, 11, '#b8843c', '#1b1309', 2.2);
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
  box(ctx, sx - r.sledW / 2, sy, r.sledW, r.sledH, '#566678', '#0e1318', 3);
  box(ctx, sx - r.sledW / 2 + 4, sy + 4, r.sledW - 8, 12, state.tilt.chocked ? '#4cd48e' : '#ffb833');
  for (let i = 0; i < 5; i++) box(ctx, sx - r.sledW / 2 + 10 + i * 22, sy + 4, 9, 12, '#1d2228');
  dot(ctx, sx, sy - 6, 7.5, null, '#ecc068', 3.2);
  box(ctx, sx - r.sledW / 2 + 10, sy + 20, r.sledW - 20, 26, '#364452', '#8ea4b8', 1.6);
  dot(ctx, sx - r.sledW * 0.32, r.y, 9.5, '#a8b8c8', '#12161c', 2.2);
  dot(ctx, sx + r.sledW * 0.32, r.y, 9.5, '#a8b8c8', '#12161c', 2.2);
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
  const pivotY = f.y + f.h - 10;
  const chainLen = Math.max(46, f.chainBotY - pivotY - liftPx);

  // Plumb vertical hanging chain (counter-rotated for gravity).
  ctx.save();
  ctx.translate(chainX, pivotY);
  ctx.rotate(-state.tilt.renderAngleRad);
  ctx.strokeStyle = '#b8c6d4';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.lineTo(-8, chainLen - 32);
  ctx.moveTo(8, 0); ctx.lineTo(8, chainLen - 32);
  ctx.stroke();
  ctx.setLineDash([]);

  dot(ctx, 0, chainLen - 36, 7, null, '#e5b865', 3);
  box(ctx, -24, chainLen - 32, 48, 36, '#4c5966', '#14191f', 2.4);
  box(ctx, -20, chainLen - 28, 40, 8, '#d49d44');
  txt(ctx, '200 KG', 0, chainLen - 6, '#f4e6c6', 'bold 9px monospace');
  ctx.restore();

  // Main overhead brass-framed hoist housing box (dry above L3 waterline!).
  box(ctx, f.x, f.y, f.w, f.h - 12, '#2f3a45', ch.cranked ? '#6ef7aa' : '#d6a452', 2.8);
  const gx = f.x + f.w - 32;
  const gy = f.y + 38;
  dot(ctx, gx, gy, 19, '#d19e4b', '#241709', 2.2);
  box(ctx, gx - 5, gy - 5, 10, 10, ch.cranked ? '#6ef7aa' : '#1b2028');

  // Counterweight gate window + gleaming golden Hatch Dog-Key glinting inside!
  box(ctx, f.x + 12, f.y + 14, 56, 46, '#1c242c', '#1b1208', 2);
  if (!ch.looted) {
    // Gleaming golden Hatch Dog-Key hanging behind vertical brass gate bars.
    const kx = f.x + 40;
    const ky = f.y + 38;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.35);
    box(ctx, -16, -4, 32, 7, '#ffe278', '#2c1a06', 1.6);
    dot(ctx, -15, 0, 7, '#ffe278', '#2c1a06', 1.6);
    box(ctx, 10, -10, 6, 20, '#ffe278', '#2c1a06', 1.6);
    ctx.restore();
    // Bright star glint so the key reads instantly at thumbnail size!
    ctx.strokeStyle = '#fff9d6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(kx + 10, ky - 16); ctx.lineTo(kx + 10, ky - 2);
    ctx.moveTo(kx + 3, ky - 9); ctx.lineTo(kx + 17, ky - 9);
    ctx.stroke();
  }
  // Sliding brass gate bars lifting upward as cranked.
  const gateH = Math.max(8, 46 * (1 - ch.liftAnim * 0.78));
  ctx.strokeStyle = '#c89444';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(f.x + 22 + i * 16, f.y + 14);
    ctx.lineTo(f.x + 22 + i * 16, f.y + 14 + gateH);
    ctx.stroke();
  }
  if (ch.cranked) txt(ctx, 'RAISED ✓', f.x + 40, f.y + 44, '#73ffae', 'bold 10px monospace');
}

  // Hero Mark V diver (~176-204px tall, 72px helmet).
function drawDiver(ctx, state) {
  const c = state.buoyancy.crate;
  const ridingCrate = c.floating && state.water.targetLevel >= 2;
  const atChest = state.water.targetLevel === 3 && ridingCrate;
  const atCrown = state.water.targetLevel >= 4 && ridingCrate;

  // Boots plant flush on crate top (L3) or left-of-center deck (L0/L1); at L4 stays clear above results panel.
  const dx = ridingCrate ? (atChest ? c.x - 22 : c.x - 10) : 464;
  const feetY = ridingCrate ? (atCrown ? 294 : Math.max(280, c.y - c.h * 0.5 + 4)) : BELL.floorY - 4;
  const totalH = ridingCrate ? (atCrown ? 124 : 150) : 204;
  const headR = ridingCrate ? (atCrown ? 25 : 31) : 36;
  const headY = feetY - totalH + headR;
  const torsoY = headY + headR - 2;
  const torsoH = Math.max(44, (feetY - torsoY) * 0.56);
  const hipY = torsoY + torsoH - 4;

  ctx.save();
  // Gentle air-dome umbilical hose.
  ctx.strokeStyle = '#1b2229';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  if (ridingCrate) {
    ctx.moveTo(dx + headR - 6, headY - 8);
    ctx.quadraticCurveTo(dx + headR + 42, headY - 30, 692, BELL.crownY + 12);
  } else {
    ctx.moveTo(dx - 16, headY - headR + 6);
    ctx.quadraticCurveTo(dx - 44, (headY + 234) * 0.5, dx - 28, 234);
  }
  ctx.stroke();
  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Canvas legs & weighted brass boots.
  ctx.strokeStyle = '#b49f79';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(dx - 15, hipY); ctx.lineTo(dx - 22, feetY - 12);
  ctx.moveTo(dx + 15, hipY); ctx.lineTo(dx + 22, feetY - 12);
  ctx.stroke();
  ctx.strokeStyle = '#2b2012';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  box(ctx, dx - 38, feetY - 18, 30, 18, '#c69342', '#221408', 2.4);
  box(ctx, dx + 8, feetY - 18, 30, 18, '#c69342', '#221408', 2.4);
  box(ctx, dx - 38, feetY - 6, 30, 6, '#5a3c17');
  box(ctx, dx + 8, feetY - 6, 30, 6, '#5a3c17');

  // Canvas torso & weight belt.
  const suitG = ctx.createLinearGradient(dx - 32, torsoY, dx + 32, torsoY + torsoH);
  suitG.addColorStop(0, '#d8c59e');
  suitG.addColorStop(0.55, '#b69f76');
  suitG.addColorStop(1, '#7c6745');
  ctx.fillStyle = suitG;
  ctx.strokeStyle = '#24190c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(dx - 31, torsoY, 62, torsoH, 14);
  ctx.fill();
  ctx.stroke();
  box(ctx, dx - 33, hipY - 10, 66, 12, '#3a2b18', '#e6ba68', 1.8);
  box(ctx, dx - 8, hipY - 11, 16, 14, '#e6ba68', '#241608', 1.6);

  // Arms reaching for Lock 4 key at L3.
  ctx.strokeStyle = '#c8b38a';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (atChest) {
    ctx.moveTo(dx - 26, torsoY + 14);
    ctx.lineTo(dx - 64, torsoY + 6);
    ctx.lineTo(FIXTURES.chainHoist.x + FIXTURES.chainHoist.w - 6, FIXTURES.chainHoist.y + 44);
    ctx.moveTo(dx + 26, torsoY + 16);
    ctx.lineTo(dx + 44, torsoY + 42);
  } else if (atCrown) {
    ctx.moveTo(dx - 26, torsoY + 10); ctx.lineTo(dx - 36, headY - 26);
    ctx.moveTo(dx + 26, torsoY + 10); ctx.lineTo(dx + 36, headY - 26);
  } else {
    ctx.moveTo(dx - 26, torsoY + 14); ctx.lineTo(dx - 44, torsoY + 48);
    ctx.moveTo(dx + 26, torsoY + 14); ctx.lineTo(dx + 44, torsoY + 44);
  }
  ctx.stroke();
  // Dark rubber/brass diver mittens at hand tips.
  if (atChest) {
    dot(ctx, FIXTURES.chainHoist.x + FIXTURES.chainHoist.w - 6, FIXTURES.chainHoist.y + 44, 9, '#4c3820', '#1c1208', 2);
    dot(ctx, dx + 44, torsoY + 42, 8.5, '#4c3820', '#1c1208', 2);
  } else if (!atCrown) {
    dot(ctx, dx - 44, torsoY + 48, 8.5, '#4c3820', '#1c1208', 2);
    dot(ctx, dx + 44, torsoY + 44, 8.5, '#4c3820', '#1c1208', 2);
  }

  // Heavy riveted brass shoulder corselet.
  ctx.fillStyle = '#cf9c46';
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(dx, torsoY + 5, 38, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const bx of [-24, -12, 0, 12, 24]) dot(ctx, dx + bx, torsoY + 8, 2.4, '#ffea9c');

  // Iconic 70-72px burnished Mark V brass diving helmet!
  const hg = ctx.createRadialGradient(dx - 11, headY - 12, 4, dx, headY, headR + 2);
  hg.addColorStop(0, '#fff2b2');
  hg.addColorStop(0.52, '#d8a246');
  hg.addColorStop(1, '#5e3c16');
  dot(ctx, dx, headY, headR, hg, '#201307', 3);

  // Big bright cyan helmet porthole faceplate + protective brass crossbars!
  const faceX = atChest ? dx - 9 : dx;
  const faceR = headR * 0.58;
  dot(ctx, faceX, headY + 2, faceR, '#72f4ff', '#3a2510', 3.4);
  dot(ctx, faceX - 6, headY - 5, faceR * 0.34, 'rgba(255, 255, 255, 0.78)');
  ctx.strokeStyle = '#6c481c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(faceX - faceR + 2, headY + 2); ctx.lineTo(faceX + faceR - 2, headY + 2);
  ctx.moveTo(faceX, headY + 2 - faceR + 2); ctx.lineTo(faceX, headY + 2 + faceR - 2);
  ctx.stroke();
  ctx.restore();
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
    ctx.fillStyle = '#f2782c';
    ctx.strokeStyle = '#301706';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-hw - 18, -10, body.w + 36, 36, 15);
    ctx.fill();
    ctx.stroke();
    box(ctx, -hw - 8, -8, 14, 32, '#fff4d8');
    box(ctx, hw - 6, -8, 14, 32, '#fff4d8');
  }

  const wood = ctx.createLinearGradient(-hw, -hh, hw, hh);
  wood.addColorStop(0, '#dca452');
  wood.addColorStop(0.5, '#b67b30');
  wood.addColorStop(1, '#7c4e18');
  box(ctx, -hw, -hh, body.w, body.h, wood, '#221307', 3.2);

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
  const bw = cs.looted ? 152 : 124;
  box(ctx, -bw / 2, badgeY - 12, bw, 24, 'rgba(14, 20, 28, 0.97)', cs.sheerPinSnapped ? '#73ffae' : '#e6b863', 1.8);
  txt(
    ctx,
    cs.looted ? 'LOCK 2 · RIDE UP' : cs.sheerPinSnapped ? 'LOCK 2 · OPEN!' : 'LOCK 2 · CRATE',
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
  box(ctx, h.x + 12, h.y + 8, h.w - 24, 52, '#36414c', '#13181f', 3);

  if (ch.openAnim > 0.04) {
    const glow = ctx.createLinearGradient(h.x, h.y, h.x, h.y + 60);
    glow.addColorStop(0, '#b5ffff');
    glow.addColorStop(1, '#26bfd0');
    box(ctx, h.x + 24, h.y + 8, h.w - 48, 44, glow);
  }

  ctx.save();
  ctx.translate(h.x + 20, h.y + 16);
  ctx.rotate(-ch.openAnim * 0.62);
  const lidW = (h.w - 40) * (1 - ch.openAnim * 0.44);
  const lg = ctx.createLinearGradient(0, 0, lidW, 0);
  lg.addColorStop(0, '#785224');
  lg.addColorStop(0.5, '#d5a351');
  lg.addColorStop(1, '#6c481f');
  ctx.fillStyle = lg;
  ctx.strokeStyle = '#1d1308';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(0, -10, lidW, 24, 8);
  ctx.fill();
  ctx.stroke();

  const shift = ch.dogsUnlocked ? 10 : 0;
  const dogCol = ch.dogsUnlocked ? '#69f2a2' : '#e6b863';
  box(ctx, 8 - shift, 10, 16, 11, dogCol, '#1d1308', 2);
  if (ch.openAnim < 0.5) box(ctx, lidW - 24 + shift, 10, 16, 11, dogCol, '#1d1308', 2);
  ctx.restore();

  if (ch.openAnim < 0.7) {
    ctx.save();
    ctx.translate(h.wheelCx, h.wheelCy + 4);
    ctx.rotate(ch.wheelAngle);
    const wc = ch.dogsUnlocked ? '#6ef7aa' : '#d6a452';
    ctx.strokeStyle = wc;
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.stroke();
    }
    dot(ctx, 0, 0, 22, null, wc, 5);
    dot(ctx, 0, 0, 7, '#22170c');
    ctx.restore();
  }
}

function drawCrownHatchBadge(ctx, state) {
  const h = FIXTURES.crownHatch;
  const ch = state.crownHatch;
  const eq = state.pressure.equalized;
  box(ctx, h.x + 10, h.y + 40, h.w - 20, 22, 'rgba(14, 22, 30, 0.97)', eq ? '#5ef29e' : '#e0ad52', 1.8);
  const bTxt = ch.opened ? 'HATCH OPEN — ESCAPED' : ch.dogsUnlocked ? 'DOGS FREE · SPIN / EQ 12' : eq ? 'LOCK 5 · EQUALIZED!' : `LOCK 5 · SEAL Δ${state.pressure.deltaAtm.toFixed(1)} ATM`;
  txt(ctx, bTxt, h.wheelCx, h.y + 55, ch.opened ? '#b8ffff' : eq ? '#73ffae' : '#ffdf92', 'bold 10px monospace');
}
