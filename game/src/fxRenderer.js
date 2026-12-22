// Renders vertical bubble columns (sea-cock & diver helmet), water jet, escape light shaft,
// hotspot hover/hint outlines, and low-air red danger vignette.
import { BELL, FIXTURES, HEIGHT, WIDTH } from './constants.js';
import { getRoomHotspots } from './hotspotRegistry.js';
import { bellToScreen, worldWaterY } from './tiltSystem.js';

/** World-space FX rendered inside the tilted bell clip (vertical bubble columns, jet, light shaft). */
export function drawEffectsLayer(ctx, state) {
  const { water, tilt, fx, simTime } = state;
  const wy = worldWaterY(water.y, tilt);

  // Pressurized sea-water jet gushing from intake sea-cock while flooding.
  if (water.inflowRate > 0.05) {
    const sc = bellToScreen(FIXTURES.seaCock.cx, FIXTURES.seaCock.cy, tilt);
    ctx.strokeStyle = `rgba(148, 252, 255, ${0.75 * water.inflowRate})`;
    ctx.lineWidth = 10 * water.inflowRate + 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sc.x + 14, sc.y + 4);
    ctx.quadraticCurveTo(sc.x + 92, sc.y + 14, sc.x + 136, Math.min(BELL.floorY - 6, wy + 18));
    ctx.stroke();
  }

  // Rising ambient bubbles + vertical bubble column from submerged Sea-Cock intake!
  if (water.y < BELL.floorY - 6) {
    const sc = bellToScreen(FIXTURES.seaCock.cx, FIXTURES.seaCock.cy, tilt);
    if (sc.y > wy + 12) {
      drawBubbleColumn(ctx, sc.x + 10, sc.y - 6, wy + 6, simTime, 8, 1);
    }

    // Diver helmet exhaust bubbles (rising cleanly up into crown air dome!).
    const c = state.buoyancy.crate;
    const riding = c.floating && state.water.targetLevel >= 2;
    const diverLocalX = riding ? c.x + 14 : 494;
    const diverLocalY = riding ? Math.max(150, c.y - c.h * 0.5 - 140) : BELL.floorY - 172;
    const dh = bellToScreen(diverLocalX, diverLocalY, tilt);
    drawBubbleColumn(ctx, dh.x, dh.y, Math.max(120, dh.y - 60), simTime + 1.4, 5, 0.78);

    for (const b of fx.bubbles) {
      if (!b.inside) continue;
      const sp = bellToScreen(b.x, b.y, tilt);
      if (sp.y < wy + 4) continue;
      ctx.fillStyle = 'rgba(186, 255, 255, 0.24)';
      ctx.strokeStyle = 'rgba(215, 255, 255, 0.78)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(sp.x + Math.sin(b.wobble) * 4, sp.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Particles (splashes, sparks, steam).
  for (const p of fx.particles) {
    const sp = bellToScreen(p.x, p.y, tilt);
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.kind === 'spark'
      ? `rgba(255, 224, 120, ${alpha})`
      : p.kind === 'steam'
        ? `rgba(218, 246, 252, ${alpha * 0.45})`
        : `rgba(146, 250, 255, ${alpha * 0.85})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dramatic escape sunbeam pouring through open Crown Hatch!
  const alpha = state.crownHatch.lightShaftAlpha;
  if (alpha > 0.02) {
    const top = bellToScreen(640, 118, tilt);
    const shaft = ctx.createLinearGradient(top.x, top.y, top.x, 650);
    shaft.addColorStop(0, `rgba(225, 255, 245, ${0.78 * alpha})`);
    shaft.addColorStop(0.35, `rgba(130, 248, 232, ${0.44 * alpha})`);
    shaft.addColorStop(1, `rgba(60, 210, 220, ${0.06 * alpha})`);
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(top.x - 64, top.y);
    ctx.lineTo(top.x + 64, top.y);
    ctx.lineTo(top.x + 225, 660);
    ctx.lineTo(top.x - 225, 660);
    ctx.closePath();
    ctx.fill();
  }
}

function drawBubbleColumn(ctx, x, bottomY, topY, t, count, scale) {
  const span = Math.max(18, bottomY - topY);
  for (let i = 0; i < count; i++) {
    const frac = ((t * 0.42 + i / count) % 1);
    const by = bottomY - frac * span;
    const bx = x + Math.sin(t * 4 + i * 1.7) * (6 + frac * 6);
    const r = (2.4 + (i % 3) * 1.4) * scale;
    ctx.fillStyle = 'rgba(198, 255, 255, 0.30)';
    ctx.strokeStyle = 'rgba(226, 255, 255, 0.86)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

/** Bell-space hover/hint outlines (screenSpace=false) and screen-space low-air red vignette (screenSpace=true). */
export function drawOverlayFx(ctx, state, screenSpace) {
  if (screenSpace) {
    const w = state.oxygen.warningIntensity;
    if (w <= 0.01) return;
    const pulse = state.shotMode ? 0.85 : 0.55 + Math.sin(state.simTime * 5.6) * 0.45;
    const alpha = w * (0.24 + pulse * 0.24);
    const g = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 300, WIDTH / 2, HEIGHT / 2, 700);
    g.addColorStop(0, 'rgba(255, 42, 36, 0)');
    g.addColorStop(1, `rgba(235, 36, 30, ${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    return;
  }

  if (state.phase !== 'playing' || state.showHelp || state.shotMode) return;
  const hotspots = getRoomHotspots(state);

  if (state.hintTargetId && state.hintPulse > 0) {
    const ht = hotspots.find((h) => h.id === state.hintTargetId);
    if (ht) {
      const pulse = 0.55 + Math.sin(state.simTime * 8) * 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(110, 255, 178, ${pulse * Math.min(1, state.hintPulse * 2)})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      outlineHotspot(ctx, ht, 6);
      ctx.restore();
    }
  }

  if (state.hoveredHotspot) {
    const h = state.hoveredHotspot;
    ctx.save();
    ctx.strokeStyle = '#ffe594';
    ctx.lineWidth = 2.6;
    outlineHotspot(ctx, h, 3);
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const pw = ctx.measureText(h.label).width + 24;
    const cx = h.circle ? h.circle.cx : h.rect.x + h.rect.w / 2;
    const topY = h.circle ? h.circle.cy - h.circle.r - 36 : h.rect.y - 34;
    const py = topY < 104 ? (h.circle ? h.circle.cy + h.circle.r + 10 : h.rect.y + h.rect.h + 8) : topY;
    const px = Math.max(166, Math.min(1110 - pw, cx - pw / 2));
    ctx.fillStyle = 'rgba(15, 22, 30, 0.94)';
    ctx.strokeStyle = '#e5b865';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, 28, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff2cf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, px + pw / 2, py + 15);
    ctx.restore();
  }
}

function outlineHotspot(ctx, h, pad) {
  if (h.circle) {
    ctx.beginPath(); ctx.arc(h.circle.cx, h.circle.cy, h.circle.r + pad, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.roundRect(h.rect.x - pad, h.rect.y - pad, h.rect.w + pad * 2, h.rect.h + pad * 2, 8); ctx.stroke();
  }
}
