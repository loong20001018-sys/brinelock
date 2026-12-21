// Renders bubbles, water inflow jet, splash/steam/spark particles, escape light shaft, hover outline, and low-air vignette.
import { BELL, FIXTURES, HEIGHT, WIDTH } from './constants.js';
import { getRoomHotspots } from './hotspotRegistry.js';
import { traceBellInteriorPath } from './hullRenderer.js';

export function drawEffectsLayer(ctx, state) {
  drawInteriorBubblesAndJet(ctx, state);
  drawParticles(ctx, state);
  drawEscapeLightShaft(ctx, state);
  drawHintAndHover(ctx, state);
  drawLowAirVignette(ctx, state);
}

function drawInteriorBubblesAndJet(ctx, state) {
  const { water, fx } = state;
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  // Pressurized sea-water jet gushing from intake sea-cock while flooding.
  if (water.inflowRate > 0.05) {
    const sc = FIXTURES.seaCock;
    ctx.save();
    ctx.strokeStyle = `rgba(140, 252, 255, ${0.72 * water.inflowRate})`;
    ctx.lineWidth = 10 * water.inflowRate + 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sc.cx + 16, sc.cy + 4);
    ctx.quadraticCurveTo(sc.cx + 95, sc.cy + 14, sc.cx + 140, Math.min(BELL.floorY - 6, water.y + 18));
    ctx.stroke();
    ctx.restore();
  }

  // Underwater rising bubbles inside the flooded chamber.
  if (water.y < BELL.floorY - 6) {
    for (const b of fx.bubbles) {
      if (!b.inside || b.y < water.y + 4) continue;
      const bx = b.x + Math.sin(b.wobble) * 5;
      ctx.fillStyle = 'rgba(186, 255, 255, 0.22)';
      ctx.strokeStyle = 'rgba(210, 255, 255, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.fx.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255, 224, 120, ${alpha})`;
    } else if (p.kind === 'steam') {
      ctx.fillStyle = `rgba(218, 246, 252, ${alpha * 0.45})`;
    } else {
      ctx.fillStyle = `rgba(146, 250, 255, ${alpha * 0.85})`;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawEscapeLightShaft(ctx, state) {
  const alpha = state.crownHatch.lightShaftAlpha;
  if (alpha <= 0.02) return;

  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  const shaft = ctx.createLinearGradient(640, 110, 640, 650);
  shaft.addColorStop(0, `rgba(220, 255, 245, ${0.72 * alpha})`);
  shaft.addColorStop(0.35, `rgba(130, 248, 232, ${0.42 * alpha})`);
  shaft.addColorStop(1, `rgba(60, 210, 220, ${0.06 * alpha})`);
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(576, 115);
  ctx.lineTo(704, 115);
  ctx.lineTo(860, 650);
  ctx.lineTo(420, 650);
  ctx.closePath();
  ctx.fill();

  // Inner golden sunbeam core.
  const core = ctx.createLinearGradient(640, 110, 640, 560);
  core.addColorStop(0, `rgba(255, 246, 198, ${0.65 * alpha})`);
  core.addColorStop(1, 'rgba(255, 236, 165, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.moveTo(605, 115);
  ctx.lineTo(675, 115);
  ctx.lineTo(745, 580);
  ctx.lineTo(535, 580);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHintAndHover(ctx, state) {
  if (state.phase !== 'playing' || state.showHelp || state.shotMode) return;

  const hotspots = getRoomHotspots(state);

  // Pulsing golden ring around active hint target.
  if (state.hintTargetId && state.hintPulse > 0) {
    const ht = hotspots.find((h) => h.id === state.hintTargetId);
    if (ht) {
      const pulse = 0.55 + Math.sin(state.simTime * 8) * 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(110, 255, 178, ${pulse * Math.min(1, state.hintPulse * 2)})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      drawHotspotOutline(ctx, ht, 6);
      ctx.restore();
    }
  }

  // Hovered hotspot highlight + clean cursor label tooltip.
  if (state.hoveredHotspot) {
    const h = state.hoveredHotspot;
    ctx.save();
    ctx.strokeStyle = '#ffe594';
    ctx.lineWidth = 2.6;
    drawHotspotOutline(ctx, h, 3);
    ctx.restore();

    // Floating label pill anchored safely above or below hotspot.
    ctx.save();
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const textW = ctx.measureText(h.label).width;
    const pw = textW + 24;
    const ph = 28;
    const cx = h.circle ? h.circle.cx : h.rect.x + h.rect.w / 2;
    const topY = h.circle ? h.circle.cy - h.circle.r - 36 : h.rect.y - 34;
    const py = topY < 102 ? (h.circle ? h.circle.cy + h.circle.r + 10 : h.rect.y + h.rect.h + 8) : topY;
    const px = Math.max(16, Math.min(WIDTH - pw - 16, cx - pw / 2));

    ctx.fillStyle = 'rgba(15, 22, 30, 0.92)';
    ctx.strokeStyle = '#e5b865';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff2cf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, px + pw / 2, py + ph / 2 + 1);
    ctx.restore();
  }
}

function drawHotspotOutline(ctx, h, pad) {
  if (h.circle) {
    ctx.beginPath();
    ctx.arc(h.circle.cx, h.circle.cy, h.circle.r + pad, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(h.rect.x - pad, h.rect.y - pad, h.rect.w + pad * 2, h.rect.h + pad * 2, 8);
    ctx.stroke();
  }
}

function drawLowAirVignette(ctx, state) {
  const w = state.oxygen.warningIntensity;
  if (w <= 0.01) return;
  const pulse = 0.55 + Math.sin(state.simTime * 5.6) * 0.45;
  const alpha = w * (0.28 + pulse * 0.24);
  const g = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 310, WIDTH / 2, HEIGHT / 2, 710);
  g.addColorStop(0, 'rgba(255, 42, 36, 0)');
  g.addColorStop(1, `rgba(235, 36, 30, ${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}
