// Renders abyssal ocean backdrop (god rays, kelp, fish), riveted leaning brass hull, and rich interior wall details.
import { BELL, FIXTURES, HUD_TOP_H, INV_BAR_Y, WIDTH } from './constants.js';

export function traceBellInteriorPath(ctx) {
  const { innerLeft: L, innerRight: R, floorY: B, crownY: T, shoulderY: S } = BELL;
  ctx.beginPath();
  ctx.moveTo(L, B);
  ctx.lineTo(L, S + 18);
  ctx.quadraticCurveTo(L, T + 18, L + 165, T + 8);
  ctx.lineTo(R - 165, T + 8);
  ctx.quadraticCurveTo(R, T + 18, R, S + 18);
  ctx.lineTo(R, B);
  ctx.closePath();
}

function traceBellOuterPath(ctx) {
  const { outerLeft: L, outerRight: R, floorY, crownY: T, shoulderY: S } = BELL;
  const B = floorY + 26;
  ctx.beginPath();
  ctx.moveTo(L - 10, B);
  ctx.lineTo(L, S + 16);
  ctx.quadraticCurveTo(L, T - 10, L + 175, T - 18);
  ctx.lineTo(R - 175, T - 18);
  ctx.quadraticCurveTo(R, T - 10, R, S + 16);
  ctx.lineTo(R + 10, B);
  ctx.closePath();
}

export function drawOceanBackdrop(ctx, state) {
  const t = state.simTime;
  const bg = ctx.createLinearGradient(0, HUD_TOP_H, 0, INV_BAR_Y);
  bg.addColorStop(0, '#0a304d');
  bg.addColorStop(0.45, '#051b2e');
  bg.addColorStop(1, '#020b14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, HUD_TOP_H, WIDTH, INV_BAR_Y - HUD_TOP_H);

  // Diagonal surface sunbeams.
  for (let i = 0; i < 6; i++) {
    const bx = -40 + i * 255 + Math.sin(t * 0.28 + i) * 14;
    const g = ctx.createLinearGradient(bx, HUD_TOP_H, bx + 140, INV_BAR_Y);
    g.addColorStop(0, 'rgba(96, 224, 240, 0.16)');
    g.addColorStop(0.55, 'rgba(48, 168, 198, 0.06)');
    g.addColorStop(1, 'rgba(10, 40, 62, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(bx, HUD_TOP_H);
    ctx.lineTo(bx + 84, HUD_TOP_H);
    ctx.lineTo(bx + 210, INV_BAR_Y);
    ctx.lineTo(bx + 94, INV_BAR_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Swaying kelp fronds.
  for (const [kx, kh, ph] of [[24, 150, 0], [56, 118, 1.2], [90, 96, 2.3], [1188, 128, 0.8], [1222, 165, 1.9], [1254, 110, 3.1]]) {
    ctx.strokeStyle = 'rgba(14, 72, 74, 0.72)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, INV_BAR_Y);
    ctx.quadraticCurveTo(kx + Math.sin(t * 0.9 + ph) * 16, INV_BAR_Y - kh * 0.5, kx + Math.sin(t * 0.9 + ph + 1) * 10, INV_BAR_Y - kh);
    ctx.stroke();
  }

  // Seabed ridge & silhouetted fish schools.
  ctx.fillStyle = '#04111c';
  ctx.beginPath();
  ctx.moveTo(0, INV_BAR_Y);
  ctx.lineTo(0, 646);
  ctx.quadraticCurveTo(64, 632, 136, 654);
  ctx.lineTo(1144, 654);
  ctx.quadraticCurveTo(1215, 630, WIDTH, 648);
  ctx.lineTo(WIDTH, INV_BAR_Y);
  ctx.closePath();
  ctx.fill();

  const fishes = [
    [((t * 14 + 35) % 150) - 20, 198, 1.0, 1],
    [((t * 14 + 62) % 150) - 20, 220, 0.7, 1],
    [1290 - ((t * 11 + 60) % 175), 268, 0.9, -1],
    [((t * 9 + 80) % 150) - 25, 448, 0.76, 1],
    [1285 - ((t * 15 + 20) % 160), 518, 0.98, -1],
    [1285 - ((t * 15 + 54) % 160), 540, 0.68, -1],
  ];
  for (const [fx, fy, s, dir] of fishes) drawFish(ctx, fx, fy, s, dir);

  ctx.strokeStyle = 'rgba(148, 238, 250, 0.34)';
  ctx.lineWidth = 1.2;
  for (const b of state.fx.bubbles) {
    if (b.inside) continue;
    const bx = b.x < 640 ? 22 + (b.x % 88) : 1170 + (b.x % 88);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(b.wobble) * 3, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFish(ctx, x, y, s, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.fillStyle = 'rgba(14, 72, 98, 0.78)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 7.5, 0, 0, Math.PI * 2);
  ctx.moveTo(-14, 0);
  ctx.lineTo(-27, -9);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-27, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawBellHull(ctx, state) {
  // Mooring legs & exterior intake flange attached to the bell silhouette.
  for (const [x1, x2] of [[146, 98], [1134, 1182]]) {
    ctx.strokeStyle = '#2b323b';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, 650);
    ctx.lineTo(x2, 682);
    ctx.stroke();
    ctx.strokeStyle = '#606b78';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = '#32424d';
  ctx.fillRect(98, 502, 68, 32);
  ctx.fillStyle = '#6b4d2b';
  ctx.fillRect(114, 496, 16, 44);

  // Heavy riveted outer brass hull rim.
  ctx.save();
  traceBellOuterPath(ctx);
  const rimGrad = ctx.createLinearGradient(BELL.outerLeft, BELL.crownY, BELL.outerRight, BELL.floorY);
  rimGrad.addColorStop(0, '#5a3d1e');
  rimGrad.addColorStop(0.25, '#b2803e');
  rimGrad.addColorStop(0.5, '#6a4822');
  rimGrad.addColorStop(0.75, '#bf8c47');
  rimGrad.addColorStop(1, '#412b14');
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#181008';
  ctx.stroke();

  ctx.fillStyle = '#ecc272';
  ctx.strokeStyle = '#2d1c0b';
  ctx.lineWidth = 1.2;
  for (let y = BELL.shoulderY + 24; y <= BELL.floorY + 12; y += 34) {
    for (const rx of [BELL.outerLeft + 13, BELL.outerRight - 13]) {
      ctx.beginPath(); ctx.arc(rx, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  for (let x = BELL.outerLeft + 185; x <= BELL.outerRight - 185; x += 48) {
    ctx.beginPath(); ctx.arc(x, BELL.crownY - 6, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  for (let x = BELL.outerLeft + 16; x <= BELL.outerRight - 16; x += 44) {
    ctx.beginPath(); ctx.arc(x, BELL.floorY + 13, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  drawBellInteriorWalls(ctx, state);
}

function drawBellInteriorWalls(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  // Warm riveted brass interior gradient with bright crown air-dome illumination.
  const wallGrad = ctx.createRadialGradient(BELL.lampX + 120, 210, 36, 640, 410, 640);
  wallGrad.addColorStop(0, '#a67438');
  wallGrad.addColorStop(0.38, '#694620');
  wallGrad.addColorStop(0.76, '#3e2914');
  wallGrad.addColorStop(1, '#24170c');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(BELL.innerLeft, BELL.crownY, BELL.innerRight - BELL.innerLeft, BELL.floorY - BELL.crownY);

  // Staggered beveled hull plates & rivets.
  const rows = [132, 240, 358, 476, 594, 650];
  const cols = [162, 268, 392, 526, 706, 904, 1118];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = 0; c < cols.length - 1; c++) {
      const px = cols[c];
      const py = rows[r];
      const pw = cols[c + 1] - px;
      const ph = rows[r + 1] - py;
      ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255, 208, 128, 0.045)' : 'rgba(18, 10, 4, 0.09)';
      ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
      ctx.strokeStyle = 'rgba(22, 13, 6, 0.56)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(238, 194, 116, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
      ctx.fillStyle = 'rgba(218, 168, 90, 0.36)';
      for (const [rx, ry] of [[px + 8, py + 8], [px + pw - 8, py + 8], [px + 8, py + ph - 8], [px + pw - 8, py + ph - 8]]) {
        ctx.beginPath(); ctx.arc(rx, ry, 2.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // Background steam pipes.
  ctx.strokeStyle = '#6d4b24';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(162, 412); ctx.lineTo(548, 412); ctx.lineTo(548, 330);
  ctx.moveTo(896, 256); ctx.lineTo(936, 256); ctx.lineTo(936, 548);
  ctx.moveTo(162, 232); ctx.lineTo(392, 232);
  ctx.stroke();
  ctx.strokeStyle = '#b4823e';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Nautical Depth Chart (contours, depths, bell, red X).
  ctx.fillStyle = '#e5d4ab';
  ctx.fillRect(402, 390, 108, 78);
  ctx.strokeStyle = '#3a2612';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(402, 390, 108, 78);
  // Blue bathymetry sea contour bands.
  ctx.fillStyle = 'rgba(26, 98, 132, 0.24)';
  ctx.fillRect(405, 412, 102, 42);
  ctx.strokeStyle = '#1d5a7a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(406, 422); ctx.quadraticCurveTo(436, 414, 466, 424); ctx.quadraticCurveTo(488, 430, 506, 420);
  ctx.moveTo(406, 438); ctx.quadraticCurveTo(440, 446, 474, 434); ctx.quadraticCurveTo(492, 428, 506, 438);
  ctx.moveTo(406, 452); ctx.quadraticCurveTo(450, 444, 506, 452);
  ctx.stroke();
  // Depth numbers + tiny diving bell silhouette + bold red X at 32m!
  ctx.fillStyle = '#183c52';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('10m', 408, 420);
  ctx.fillText('20m', 408, 435);
  ctx.fillText('32m', 408, 451);
  ctx.fillStyle = '#4e3318';
  ctx.beginPath(); ctx.arc(466, 446, 6, Math.PI, 0); ctx.lineTo(472, 453); ctx.lineTo(460, 453); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d93026';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(476, 438); ctx.lineTo(488, 450);
  ctx.moveTo(488, 438); ctx.lineTo(476, 450);
  ctx.stroke();
  ctx.fillStyle = '#3a220c';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DEPTH CHART · 32m', 456, 404);

  // Hanging rope coil & bulkhead gauges.
  ctx.strokeStyle = 'rgba(196, 154, 88, 0.55)';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(214, 414 + i * 5, 16, 7, 0.1, 0, Math.PI * 2); ctx.stroke();
  }
  for (const [gx, gy] of [[566, 224], [612, 224], [912, 474]]) {
    ctx.fillStyle = '#251a0f'; ctx.beginPath(); ctx.arc(gx, gy, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b4823d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#e8d8b4'; ctx.beginPath(); ctx.arc(gx, gy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8f2511'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 6, gy - 5); ctx.stroke();
  }

  // Overhead lamp glow.
  const flicker = 0.95 + Math.sin(state.simTime * 7.2) * 0.03;
  const lampCone = ctx.createRadialGradient(BELL.lampX + 120, 210, 20, 600, 280, 480);
  lampCone.addColorStop(0, `rgba(255, 232, 154, ${0.46 * flicker})`);
  lampCone.addColorStop(0.4, `rgba(255, 196, 102, ${0.20 * flicker})`);
  lampCone.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = lampCone;
  ctx.fillRect(BELL.innerLeft, BELL.crownY, BELL.innerRight - BELL.innerLeft, BELL.floorY - BELL.crownY);

  // Two riveted brass portholes with fish & kelp outside.
  drawPorthole(ctx, BELL.leftPorthole.x, BELL.leftPorthole.y, BELL.leftPorthole.r, state.simTime, 0);
  drawPorthole(ctx, BELL.rightPorthole.x, BELL.rightPorthole.y, BELL.rightPorthole.r, state.simTime, 2.1);

  // Sheer-pin structural iron girder.
  ctx.fillStyle = '#2c323b';
  ctx.fillRect(516, FIXTURES.sheerPin.y - 4, 198, 13);
  ctx.strokeStyle = '#12161c';
  ctx.lineWidth = 2;
  ctx.strokeRect(516, FIXTURES.sheerPin.y - 4, 198, 13);

  // Lower-deck intake manifold & bilge grating.
  const pipeG = ctx.createLinearGradient(0, 588, 0, 610);
  pipeG.addColorStop(0, '#9e7034');
  pipeG.addColorStop(0.5, '#cf9e4c');
  pipeG.addColorStop(1, '#4c3216');
  ctx.fillStyle = pipeG;
  ctx.fillRect(256, 592, 668, 16);
  ctx.strokeStyle = '#1b1208';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(256, 592, 668, 16);
  ctx.fillRect(258, 536, 18, 60);
  ctx.strokeRect(258, 536, 18, 60);
  for (const fx of [318, 496, 618, 760, 882]) {
    ctx.fillStyle = '#b9853e'; ctx.fillRect(fx, 588, 10, 24); ctx.strokeRect(fx, 588, 10, 24);
  }

  ctx.fillStyle = '#242d37';
  ctx.fillRect(558, 546, 120, 92);
  ctx.strokeStyle = '#5a6878';
  ctx.lineWidth = 2;
  ctx.strokeRect(558, 546, 120, 92);
  ctx.fillStyle = '#151c24';
  for (let gx = 568; gx < 670; gx += 16) ctx.fillRect(gx, 554, 8, 74);
  ctx.fillStyle = '#8b632c';
  ctx.fillRect(552, 412, 8, 224);
  ctx.fillRect(676, 412, 8, 224);

  // Full-deck steel ballast rails with sleepers & end buffers.
  const rail = FIXTURES.ballastRail;
  for (let sx = 314; sx <= 908; sx += 36) {
    ctx.fillStyle = '#1d242c'; ctx.fillRect(sx, rail.y + 4, 14, 14);
    ctx.strokeStyle = '#485462'; ctx.lineWidth = 1; ctx.strokeRect(sx, rail.y + 4, 14, 14);
  }
  ctx.fillStyle = '#2d3742'; ctx.fillRect(306, rail.y, 610, 12);
  ctx.fillStyle = '#808e9e'; ctx.fillRect(308, rail.y, 606, 3.5);
  ctx.strokeStyle = '#10151b'; ctx.lineWidth = 1.8; ctx.strokeRect(306, rail.y, 610, 12);
  ctx.fillStyle = '#c46a3b';
  ctx.fillRect(rail.x1 - 8, rail.y - 16, 10, 26); ctx.strokeRect(rail.x1 - 8, rail.y - 16, 10, 26);
  ctx.fillRect(rail.x2, rail.y - 16, 10, 26); ctx.strokeRect(rail.x2, rail.y - 16, 10, 26);

  // Floor deck grating.
  ctx.fillStyle = '#2c333c';
  ctx.fillRect(BELL.innerLeft, BELL.floorY - 12, BELL.innerRight - BELL.innerLeft, 14);
  ctx.strokeStyle = '#6c7785';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(BELL.innerLeft, BELL.floorY - 12); ctx.lineTo(BELL.innerRight, BELL.floorY - 12); ctx.stroke();

  drawHangingLamp(ctx, BELL.lampX, BELL.lampY, flicker, state.tilt.lampSwingRad);
  drawLinkageRod(ctx, state.dialLock.lock1Solved);

  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(12, 8, 4, 0.55)';
  traceBellInteriorPath(ctx);
  ctx.stroke();
  ctx.restore();
}

function drawPorthole(ctx, cx, cy, r, t, seed) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - 8, cy - 10, 3, cx, cy, r);
  g.addColorStop(0, '#2287a4');
  g.addColorStop(0.65, '#093c56');
  g.addColorStop(1, '#041624');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = 'rgba(130, 240, 252, 0.22)';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx - 2, cy - r);
  ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - 14, cy + r);
  ctx.closePath();
  ctx.fill();
  // Kelp & fish silhouette inside porthole!
  ctx.strokeStyle = 'rgba(10, 88, 76, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(cx + r * 0.45, cy + r); ctx.quadraticCurveTo(cx + r * 0.2, cy + 4, cx + r * 0.5, cy - 8); ctx.stroke();
  const fx = cx - r + (((t * 12 + seed * 35) % (r * 2 + 24)) - 12);
  drawFish(ctx, fx, cy + 6, 0.48, 1);

  ctx.strokeStyle = 'rgba(210, 250, 255, 0.38)';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, -2.5, -1.2); ctx.stroke();
  ctx.restore();

  ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
  ctx.lineWidth = 9; ctx.strokeStyle = '#9e7034'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#2a1a0a'; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = '#f2cc7c';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), 2.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHangingLamp(ctx, x, y, flicker, swingRad = 0) {
  ctx.save();
  ctx.translate(x, BELL.crownY + 6);
  ctx.rotate(swingRad);
  const dy = y - (BELL.crownY + 6);
  ctx.strokeStyle = '#1b1712';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, dy + 18); ctx.stroke();
  ctx.fillStyle = '#9c6e32';
  ctx.beginPath(); ctx.moveTo(-19, dy + 31); ctx.quadraticCurveTo(0, dy + 10, 19, dy + 31); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#241608'; ctx.lineWidth = 1.5; ctx.stroke();
  const bulb = ctx.createRadialGradient(0, dy + 41, 2, 0, dy + 41, 20);
  bulb.addColorStop(0, '#fff9db');
  bulb.addColorStop(0.5, `rgba(255, 210, 112, ${0.95 * flicker})`);
  bulb.addColorStop(1, 'rgba(255, 175, 65, 0)');
  ctx.fillStyle = bulb;
  ctx.beginPath(); ctx.arc(0, dy + 41, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3d1a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, dy + 40, 10, 0, Math.PI); ctx.stroke();
  ctx.restore();
}

function drawLinkageRod(ctx, unlocked) {
  const x = FIXTURES.dial.cx;
  const topY = FIXTURES.dial.cy + FIXTURES.dial.r + 22;
  const h = FIXTURES.bilgeLocker.y + 4 - topY;
  ctx.fillStyle = unlocked ? '#59c98d' : '#7b582c';
  ctx.fillRect(x - 6, topY, 12, h);
  ctx.strokeStyle = '#1f1409';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, topY, 12, h);
  ctx.fillStyle = '#c8974b';
  ctx.fillRect(x - 10, topY + 20, 20, 7);
  ctx.fillRect(x - 10, topY + h - 22, 20, 7);
}
