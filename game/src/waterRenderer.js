// Renders saturated deep-teal world-horizontal water, bright foam meniscus, porthole light shafts,
// caustic shimmer ribbons, floating debris, and warm compressed air dome inside the leaning bell clip.
import { BELL, HEIGHT, WIDTH } from './constants.js';
import { bellToScreen, worldWaterY } from './tiltSystem.js';

function horizontalSurfaceY(wy, water, x) {
  const nx = (x - 120) / 1040;
  const w1 = Math.sin(nx * Math.PI * 6.0 + water.wavePhase) * water.waveAmp;
  const w2 = Math.cos(nx * Math.PI * 11.0 - water.wavePhase * 1.3) * (water.waveAmp * 0.22);
  return wy + w1 + w2;
}

export function drawWaterLayer(ctx, state) {
  const { water, tilt, buoyancy, simTime } = state;
  if (water.y >= BELL.floorY - 1) return;

  const wy = worldWaterY(water.y, tilt);
  const L = 80;
  const R = WIDTH - 80;
  const B = HEIGHT;

  // 1. Bright warm compressed air-dome glow above the dead-horizontal waterline!
  const domeTop = Math.max(88, wy - 220);
  const airGrad = ctx.createLinearGradient(0, domeTop, 0, wy);
  airGrad.addColorStop(0, water.targetLevel >= 3 ? 'rgba(255, 226, 138, 0.24)' : 'rgba(255, 218, 132, 0.12)');
  airGrad.addColorStop(1, 'rgba(255, 210, 120, 0.02)');
  ctx.fillStyle = airGrad;
  ctx.fillRect(L, domeTop, R - L, Math.max(0, wy - domeTop));

  // 2. Saturated deep-teal water body (darker & richer with depth, NOT a pale flat wash!).
  ctx.beginPath();
  ctx.moveTo(L, B);
  for (let x = L; x <= R; x += 18) ctx.lineTo(x, horizontalSurfaceY(wy, water, x));
  ctx.lineTo(R, horizontalSurfaceY(wy, water, R));
  ctx.lineTo(R, B);
  ctx.closePath();

  const wg = ctx.createLinearGradient(0, wy, 0, Math.min(B, wy + 310));
  wg.addColorStop(0, 'rgba(18, 198, 214, 0.56)');
  wg.addColorStop(0.28, 'rgba(8, 128, 156, 0.72)');
  wg.addColorStop(0.65, 'rgba(4, 74, 104, 0.84)');
  wg.addColorStop(1, 'rgba(2, 36, 58, 0.92)');
  ctx.fillStyle = wg;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // 3. Diagonal turquoise light shafts streaming down from both circular portholes through water!
  for (const ph of [BELL.leftPorthole, BELL.rightPorthole]) {
    const sp = bellToScreen(ph.x, ph.y, tilt);
    const sg = ctx.createLinearGradient(sp.x, sp.y, sp.x + 120, sp.y + 380);
    sg.addColorStop(0, 'rgba(148, 250, 255, 0.26)');
    sg.addColorStop(0.55, 'rgba(54, 214, 232, 0.10)');
    sg.addColorStop(1, 'rgba(10, 90, 120, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sp.x - 16, sp.y);
    ctx.lineTo(sp.x + 24, sp.y);
    ctx.lineTo(sp.x + 170, B);
    ctx.lineTo(sp.x + 65, B);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Undulating underwater caustic shimmer ribbons on submerged fixtures.
  for (let i = 0; i < 8; i++) {
    const cx = 170 + i * 124 + Math.sin(simTime * 1.4 + i * 1.1) * 16;
    const cg = ctx.createLinearGradient(cx, wy, cx + 44, wy + 290);
    cg.addColorStop(0, 'rgba(180, 255, 255, 0.24)');
    cg.addColorStop(0.5, 'rgba(72, 230, 242, 0.08)');
    cg.addColorStop(1, 'rgba(8, 100, 126, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, wy - 4);
    ctx.lineTo(cx + 28, wy - 4);
    ctx.lineTo(cx + 76, B);
    ctx.lineTo(cx + 24, B);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Floating debris bobbing along the horizontal meniscus.
  for (const d of buoyancy.debris) {
    const sp = bellToScreen(d.x, d.y, tilt);
    const sy = Math.max(wy - 2, sp.y);
    ctx.save();
    ctx.translate(sp.x, sy);
    ctx.rotate(d.angle);
    ctx.fillStyle = d.kind === 'cork' ? '#df8642' : '#85582a';
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
    ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
    ctx.restore();
  }
  ctx.restore();

  // 6. Crisp bright seafoam meniscus line + sparkling foam edge (dead horizontal against leaning bell!).
  ctx.beginPath();
  for (let x = L; x <= R; x += 18) {
    const sy = horizontalSurfaceY(wy, water, x);
    if (x === L) ctx.moveTo(x, sy);
    else ctx.lineTo(x, sy);
  }
  ctx.strokeStyle = '#d4ffff';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([28, 18, 12, 22]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  for (let x = L; x <= R; x += 18) {
    const sy = horizontalSurfaceY(wy, water, x) + 7;
    if (x === L) ctx.moveTo(x, sy);
    else ctx.lineTo(x, sy);
  }
  ctx.strokeStyle = 'rgba(104, 244, 255, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
