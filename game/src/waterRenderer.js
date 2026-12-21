// Renders translucent teal brine bisecting the diving bell, animated meniscus waves, caustics, and debris.
import { BELL } from './constants.js';
import { traceBellInteriorPath } from './hullRenderer.js';
import { waterSurfaceAt } from './waterSystem.js';

export function drawWaterLayer(ctx, state) {
  const { water, buoyancy, simTime } = state;
  if (water.y >= BELL.floorY - 1) return;

  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  const L = BELL.innerLeft;
  const R = BELL.innerRight;
  const B = BELL.floorY + 6;
  const step = 16;

  // Build smooth sinusoidal meniscus surface polygon.
  ctx.beginPath();
  ctx.moveTo(L, B);
  for (let x = L; x <= R; x += step) {
    ctx.lineTo(x, waterSurfaceAt(water, x));
  }
  ctx.lineTo(R, waterSurfaceAt(water, R));
  ctx.lineTo(R, B);
  ctx.closePath();

  // Translucent electric-teal brine gradient contrasting dramatically with warm brass interior.
  const wg = ctx.createLinearGradient(0, water.y - 8, 0, B);
  wg.addColorStop(0, 'rgba(42, 224, 232, 0.44)');
  wg.addColorStop(0.28, 'rgba(18, 168, 186, 0.50)');
  wg.addColorStop(0.75, 'rgba(8, 102, 126, 0.58)');
  wg.addColorStop(1, 'rgba(5, 66, 88, 0.68)');
  ctx.fillStyle = wg;
  ctx.fill();

  // Underwater caustic light ribbons shimmering below waterline.
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    const cx = L + 50 + i * 124 + Math.sin(simTime * 1.4 + i * 1.1) * 18;
    const cg = ctx.createLinearGradient(cx, water.y, cx + 45, B);
    cg.addColorStop(0, 'rgba(170, 255, 255, 0.20)');
    cg.addColorStop(0.6, 'rgba(84, 234, 242, 0.06)');
    cg.addColorStop(1, 'rgba(20, 140, 165, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, water.y - 6);
    ctx.lineTo(cx + 34, water.y - 6);
    ctx.lineTo(cx + 76, B);
    ctx.lineTo(cx + 22, B);
    ctx.closePath();
    ctx.fill();
  }

  // Floating debris pieces bobbing right on the meniscus.
  for (const d of buoyancy.debris) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.angle);
    ctx.fillStyle = d.kind === 'cork' ? '#d48244' : '#7a5228';
    ctx.strokeStyle = '#241409';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
    ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
    ctx.restore();
  }
  ctx.restore();

  // Bright luminous seafoam meniscus crest line (instantly legible at thumbnail size!).
  ctx.beginPath();
  for (let x = L; x <= R; x += step) {
    const sy = waterSurfaceAt(water, x);
    if (x === L) ctx.moveTo(x, sy);
    else ctx.lineTo(x, sy);
  }
  ctx.lineTo(R, waterSurfaceAt(water, R));
  ctx.strokeStyle = 'rgba(182, 255, 255, 0.92)';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Secondary lower wave shimmer line.
  ctx.beginPath();
  for (let x = L; x <= R; x += step) {
    const sy = waterSurfaceAt(water, x) + 7;
    if (x === L) ctx.moveTo(x, sy);
    else ctx.lineTo(x, sy);
  }
  ctx.strokeStyle = 'rgba(120, 248, 255, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Thin urgent compressed air pocket highlight band at Level 3 Crown.
  if (water.y <= 255) {
    const airBand = ctx.createLinearGradient(0, BELL.crownY, 0, water.y);
    airBand.addColorStop(0, 'rgba(255, 224, 150, 0.16)');
    airBand.addColorStop(1, 'rgba(255, 224, 150, 0.02)');
    ctx.fillStyle = airBand;
    ctx.fillRect(L, BELL.crownY, R - L, Math.max(0, water.y - BELL.crownY));
  }

  ctx.restore();
}
