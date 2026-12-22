// Renders the deep ocean backdrop, fish silhouettes, light rays, and riveted brass diving bell cutaway hull.
import { BELL, FIXTURES, HEIGHT, HUD_TOP_H, INV_BAR_Y, WIDTH } from './constants.js';

/** Defines the curved inner chamber clip path of the diving bell. */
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

/** Defines the outer heavy riveted hull silhouette of the diving bell. */
function traceBellOuterPath(ctx) {
  const { outerLeft: L, outerRight: R, floorY, crownY: T, shoulderY: S } = BELL;
  const B = floorY + 28;
  ctx.beginPath();
  ctx.moveTo(L - 12, B);
  ctx.lineTo(L, S + 16);
  ctx.quadraticCurveTo(L, T - 10, L + 175, T - 20);
  ctx.lineTo(R - 175, T - 20);
  ctx.quadraticCurveTo(R, T - 10, R, S + 16);
  ctx.lineTo(R + 12, B);
  ctx.closePath();
}

export function drawOceanAndHull(ctx, state) {
  drawOceanBackdrop(ctx, state.simTime, state.fx.bubbles);
  drawBellExterior(ctx);
  drawBellInterior(ctx, state);
}

function drawOceanBackdrop(ctx, t, bubbles) {
  const bg = ctx.createLinearGradient(0, HUD_TOP_H, 0, INV_BAR_Y);
  bg.addColorStop(0, '#0a2942');
  bg.addColorStop(0.45, '#061a2c');
  bg.addColorStop(1, '#030d17');
  ctx.fillStyle = bg;
  ctx.fillRect(0, HUD_TOP_H, WIDTH, INV_BAR_Y - HUD_TOP_H);

  // Diagonal surface sunbeams cutting through the abyssal flanks.
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const baseX = -40 + i * 255 + Math.sin(t * 0.28 + i) * 14;
    const grad = ctx.createLinearGradient(baseX, HUD_TOP_H, baseX + 140, INV_BAR_Y);
    grad.addColorStop(0, 'rgba(94, 218, 232, 0.14)');
    grad.addColorStop(0.55, 'rgba(54, 168, 194, 0.05)');
    grad.addColorStop(1, 'rgba(10, 40, 62, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(baseX, HUD_TOP_H);
    ctx.lineTo(baseX + 86, HUD_TOP_H);
    ctx.lineTo(baseX + 215, INV_BAR_Y);
    ctx.lineTo(baseX + 95, INV_BAR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant seabed ridge at bottom flanks.
  ctx.fillStyle = '#04101a';
  ctx.beginPath();
  ctx.moveTo(0, INV_BAR_Y);
  ctx.lineTo(0, 646);
  ctx.quadraticCurveTo(64, 632, 130, 654);
  ctx.lineTo(1150, 654);
  ctx.quadraticCurveTo(1215, 630, WIDTH, 648);
  ctx.lineTo(WIDTH, INV_BAR_Y);
  ctx.closePath();
  ctx.fill();

  // Silhouetted deep-sea fish gliding outside left/right flanks.
  const fishes = [
    { x: ((t * 14 + 35) % 160) - 20, y: 204, s: 1.0, dir: 1 },
    { x: 1290 - ((t * 11 + 60) % 175), y: 278, s: 0.85, dir: -1 },
    { x: ((t * 9 + 80) % 150) - 25, y: 458, s: 0.72, dir: 1 },
    { x: 1285 - ((t * 15 + 20) % 160), y: 526, s: 0.95, dir: -1 },
  ];
  for (const f of fishes) drawFishSilhouette(ctx, f.x, f.y, f.s, f.dir);

  // Exterior ambient bubbles rising outside the hull.
  ctx.strokeStyle = 'rgba(148, 238, 250, 0.32)';
  ctx.lineWidth = 1.2;
  for (const b of bubbles) {
    if (b.inside) continue;
    const bx = b.x < 640 ? 22 + (b.x % 92) : 1168 + (b.x % 92);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(b.wobble) * 3, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Heavy anchor chains mooring the diving bell to the sea floor.
  drawMooringLeg(ctx, 146, 650, 88, 686);
  drawMooringLeg(ctx, 1134, 650, 1192, 686);

  // Exterior sea-intake pipe piercing the left hull wall.
  ctx.fillStyle = '#32424d';
  ctx.fillRect(92, 502, 74, 34);
  ctx.fillStyle = '#5c4327';
  ctx.fillRect(114, 496, 18, 46);
  ctx.strokeStyle = '#182128';
  ctx.lineWidth = 2;
  ctx.strokeRect(92, 502, 74, 34);
}

function drawFishSilhouette(ctx, x, y, s, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.fillStyle = 'rgba(12, 56, 78, 0.72)';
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

function drawMooringLeg(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = '#2b323b';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = '#5c6672';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawBellExterior(ctx) {
  ctx.save();
  traceBellOuterPath(ctx);
  const rimGrad = ctx.createLinearGradient(BELL.outerLeft, BELL.crownY, BELL.outerRight, BELL.floorY);
  rimGrad.addColorStop(0, '#5a3d1e');
  rimGrad.addColorStop(0.25, '#a8783a');
  rimGrad.addColorStop(0.5, '#6a4822');
  rimGrad.addColorStop(0.75, '#b68342');
  rimGrad.addColorStop(1, '#412b14');
  ctx.fillStyle = rimGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1d140a';
  ctx.stroke();

  // Outer brass hull rivets spaced cleanly along perimeter flange.
  ctx.fillStyle = '#e7bd6f';
  ctx.strokeStyle = '#2d1c0b';
  ctx.lineWidth = 1.2;
  const rivetPts = [];
  for (let y = BELL.shoulderY + 24; y <= BELL.floorY + 12; y += 34) {
    rivetPts.push([BELL.outerLeft + 13, y], [BELL.outerRight - 13, y]);
  }
  for (let x = BELL.outerLeft + 185; x <= BELL.outerRight - 185; x += 48) {
    rivetPts.push([x, BELL.crownY - 7]);
  }
  for (let x = BELL.outerLeft + 14; x <= BELL.outerRight - 14; x += 44) {
    rivetPts.push([x, BELL.floorY + 14]);
  }
  for (const [rx, ry] of rivetPts) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBellInterior(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  // Warm riveted brass & copper interior wall gradient.
  const wallGrad = ctx.createRadialGradient(BELL.lampX + 90, 240, 40, 640, 410, 640);
  wallGrad.addColorStop(0, '#8f6331');
  wallGrad.addColorStop(0.42, '#5c3e1d');
  wallGrad.addColorStop(0.78, '#382512');
  wallGrad.addColorStop(1, '#24170c');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(BELL.innerLeft, BELL.crownY, BELL.innerRight - BELL.innerLeft, BELL.floorY - BELL.crownY);

  // Riveted horizontal and vertical hull plate seams.
  ctx.strokeStyle = 'rgba(20, 12, 5, 0.55)';
  ctx.lineWidth = 2;
  const rows = [235, 365, 495];
  for (const ry of rows) {
    ctx.beginPath();
    ctx.moveTo(BELL.innerLeft, ry);
    ctx.lineTo(BELL.innerRight, ry);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232, 186, 108, 0.14)';
    ctx.beginPath();
    ctx.moveTo(BELL.innerLeft, ry + 2);
    ctx.lineTo(BELL.innerRight, ry + 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20, 12, 5, 0.55)';
  }
  const cols = [265, 425, 585, 710, 902];
  for (const cx of cols) {
    ctx.beginPath();
    ctx.moveTo(cx, BELL.crownY);
    ctx.lineTo(cx, BELL.floorY);
    ctx.stroke();
  }

  // Interior seam rivets.
  ctx.fillStyle = 'rgba(208, 158, 84, 0.34)';
  for (const ry of rows) {
    for (let x = BELL.innerLeft + 24; x < BELL.innerRight - 16; x += 38) {
      ctx.beginPath();
      ctx.arc(x, ry - 7, 2.5, 0, Math.PI * 2);
      ctx.arc(x, ry + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Warm overhead hanging lamp light cone.
  const flicker = 0.94 + Math.sin(state.simTime * 7.2) * 0.03;
  const lampCone = ctx.createRadialGradient(BELL.lampX, BELL.lampY + 46, 12, BELL.lampX + 55, 340, 460);
  lampCone.addColorStop(0, `rgba(255, 224, 140, ${0.42 * flicker})`);
  lampCone.addColorStop(0.35, `rgba(255, 190, 95, ${0.18 * flicker})`);
  lampCone.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = lampCone;
  ctx.fillRect(BELL.innerLeft, BELL.crownY, BELL.innerRight - BELL.innerLeft, BELL.floorY - BELL.crownY);

  // Two riveted brass portholes revealing dark sea + drifting light outside.
  drawPorthole(ctx, BELL.leftPorthole.x, BELL.leftPorthole.y, BELL.leftPorthole.r, state.simTime, 0);
  drawPorthole(ctx, BELL.rightPorthole.x, BELL.rightPorthole.y, BELL.rightPorthole.r, state.simTime, 2.1);

  // Structural iron girder for Lock 2 sheer-pin catch.
  ctx.fillStyle = '#2c323b';
  ctx.fillRect(516, FIXTURES.sheerPin.y - 4, 198, 13);
  ctx.strokeStyle = '#12161c';
  ctx.lineWidth = 2;
  ctx.strokeRect(516, FIXTURES.sheerPin.y - 4, 198, 13);

  // Lower-deck brass intake manifold pipe & bilge sump valves running along floor to sea-cock & bilge locker.
  const pipeG = ctx.createLinearGradient(0, 588, 0, 610);
  pipeG.addColorStop(0, '#9e7034');
  pipeG.addColorStop(0.5, '#cf9e4c');
  pipeG.addColorStop(1, '#4c3216');
  ctx.fillStyle = pipeG;
  ctx.fillRect(256, 592, 668, 16);
  ctx.strokeStyle = '#1b1208';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(256, 592, 668, 16);
  // Vertical drop from sea-cock into floor manifold + flange collars.
  ctx.fillRect(258, 536, 18, 60);
  ctx.strokeRect(258, 536, 18, 60);
  for (const fx of [318, 496, 618, 760, 882]) {
    ctx.fillStyle = '#b9853e';
    ctx.fillRect(fx, 588, 10, 24);
    ctx.strokeRect(fx, 588, 10, 24);
  }

  // Center bilge sump grating & twin vertical brass guide-columns beneath the buoy-crate.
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

  // Full-deck steel ballast rails with bolted iron sleepers spanning lower deck.
  const rail = FIXTURES.ballastRail;
  for (let sx = 314; sx <= 908; sx += 36) {
    ctx.fillStyle = '#1d242c';
    ctx.fillRect(sx, rail.y + 4, 14, 14);
    ctx.strokeStyle = '#485462';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, rail.y + 4, 14, 14);
  }
  ctx.fillStyle = '#2d3742';
  ctx.fillRect(306, rail.y, 610, 12);
  ctx.fillStyle = '#808e9e';
  ctx.fillRect(308, rail.y, 606, 3.5);
  ctx.strokeStyle = '#10151b';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(306, rail.y, 610, 12);
  // Heavy rail end buffer stops for ballast sled travel zone.
  ctx.fillStyle = '#c46a3b';
  ctx.fillRect(rail.x1 - 8, rail.y - 16, 10, 26);
  ctx.fillRect(rail.x2, rail.y - 16, 10, 26);
  ctx.strokeRect(rail.x1 - 8, rail.y - 16, 10, 26);
  ctx.strokeRect(rail.x2, rail.y - 16, 10, 26);

  // Heavy grated iron bilge floor deck.
  const floorGrad = ctx.createLinearGradient(0, BELL.floorY - 14, 0, BELL.floorY);
  floorGrad.addColorStop(0, '#3a414a');
  floorGrad.addColorStop(1, '#1e2329');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(BELL.innerLeft, BELL.floorY - 12, BELL.innerRight - BELL.innerLeft, 14);
  ctx.strokeStyle = '#6c7785';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(BELL.innerLeft, BELL.floorY - 12);
  ctx.lineTo(BELL.innerRight, BELL.floorY - 12);
  ctx.stroke();

  // Hanging brass cage lamp swings visibly toward gravity as bell lists!
  drawHangingLamp(ctx, BELL.lampX, BELL.lampY, flicker, state.tilt.lampSwingRad);

  // Brass linkage pipe connecting rotary dial down to Lock 1 floor bilge locker.
  drawLinkageRod(ctx, state.dialLock.lock1Solved);

  // Inner chamber rim shadow.
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(12, 8, 4, 0.55)';
  traceBellInteriorPath(ctx);
  ctx.stroke();

  ctx.restore();
}

function drawPorthole(ctx, cx, cy, r, t, seed) {
  // Deep ocean glass.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, r);
  g.addColorStop(0, '#1c6d87');
  g.addColorStop(0.65, '#09344c');
  g.addColorStop(1, '#041624');
  ctx.fillStyle = g;
  ctx.fill();

  ctx.clip();
  // Diagonal outside ray & small distant fish silhouette inside porthole.
  ctx.fillStyle = 'rgba(130, 236, 248, 0.16)';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx - 4, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - 14, cy + r);
  ctx.closePath();
  ctx.fill();

  const fx = cx - r + (((t * 12 + seed * 35) % (r * 2 + 28)) - 14);
  drawFishSilhouette(ctx, fx, cy + 8, 0.52, 1);

  // Specular glass highlight arc.
  ctx.strokeStyle = 'rgba(210, 250, 255, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, -2.5, -1.2);
  ctx.stroke();
  ctx.restore();

  // Heavy bolted brass porthole bezel.
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#9e7034';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2a1a0a';
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = '#f2cc7c';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), 2.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHangingLamp(ctx, x, y, flicker, swingRad = 0) {
  ctx.save();
  ctx.translate(x, BELL.crownY + 6);
  ctx.rotate(swingRad);
  const dy = y - (BELL.crownY + 6);
  ctx.strokeStyle = '#1b1712';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, dy + 18);
  ctx.stroke();

  ctx.fillStyle = '#9c6e32';
  ctx.beginPath();
  ctx.moveTo(-20, dy + 32);
  ctx.quadraticCurveTo(0, dy + 10, 20, dy + 32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const bulb = ctx.createRadialGradient(0, dy + 42, 2, 0, dy + 42, 20);
  bulb.addColorStop(0, '#fff9db');
  bulb.addColorStop(0.5, `rgba(255, 210, 112, ${0.95 * flicker})`);
  bulb.addColorStop(1, 'rgba(255, 175, 65, 0)');
  ctx.fillStyle = bulb;
  ctx.beginPath();
  ctx.arc(0, dy + 42, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#5a3d1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, dy + 41, 11, 0, Math.PI);
  ctx.stroke();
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
  // Brass conduit collars.
  ctx.fillStyle = '#c8974b';
  ctx.fillRect(x - 10, topY + 20, 20, 7);
  ctx.fillRect(x - 10, topY + h - 22, 20, 7);
}
