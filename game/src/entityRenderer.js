// Draws every interactive fixture inside the diving bell: tools, valves, sight-tube, Plimsoll clue board,
// rotary brass dial, bilge locker, tethered buoy-crate + sheer-pin, and crown escape hatch.
import { DIAL_CODE, DIAL_EQUALIZE_STOP, FIXTURES } from './constants.js';
import { DEPTH_MARKINGS } from './clueBoard.js';
import { traceBellInteriorPath } from './hullRenderer.js';

export function drawRoomEntities(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  drawWallHook(ctx, state);
  drawWallCabinet(ctx, state);
  drawIntakeAndSeaCock(ctx, state);
  drawSheerPinCatch(ctx, state);
  drawBilgeLocker(ctx, state);
  drawBuoyCrateAndChain(ctx, state);

  ctx.restore();

  // Crown hatch straddles the top hull rim so it draws cleanly over the bell crown.
  drawCrownHatch(ctx, state);
}

/**
 * Draws high-readability bulkhead instruments (sight-tube + Plimsoll clue board,
 * rotary pressure dial, and crate label) above the water overlay with a subtle wet sheen
 * below the waterline so numbers and clues never wash out or garble.
 */
export function drawForegroundFixtures(ctx, state) {
  ctx.save();
  traceBellInteriorPath(ctx);
  ctx.clip();

  drawSightTubeAndClueBoard(ctx, state);
  drawRotaryDial(ctx, state);
  drawCrateBadgeAboveWater(ctx, state);

  ctx.restore();
}

function drawWallHook(ctx, state) {
  const f = FIXTURES.wallHook;
  // Iron wall plate + curved brass hook.
  ctx.fillStyle = '#2d333d';
  ctx.fillRect(f.x + 14, f.y + 8, 44, 24);
  ctx.strokeStyle = '#14171c';
  ctx.lineWidth = 2;
  ctx.strokeRect(f.x + 14, f.y + 8, 44, 24);

  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f.x + 36, f.y + 20);
  ctx.lineTo(f.x + 36, f.y + 38);
  ctx.arc(f.x + 36, f.y + 42, 7, 0, Math.PI, false);
  ctx.stroke();

  if (!state.room.wrenchTaken) {
    // Hanging heavy brass wrench.
    ctx.save();
    ctx.translate(f.x + 36, f.y + 40);
    ctx.rotate(0.08);
    ctx.fillStyle = '#e6b863';
    ctx.strokeStyle = '#2e1d0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-6, 6, 12, 48, 4);
    ctx.fill();
    ctx.stroke();
    // Open jaw head.
    ctx.beginPath();
    ctx.arc(0, 6, 14, 0.35 * Math.PI, 2.15 * Math.PI);
    ctx.lineTo(4, -2);
    ctx.lineTo(-4, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hanging ring at bottom.
    ctx.beginPath();
    ctx.arc(0, 52, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b2611';
    ctx.beginPath();
    ctx.arc(0, 52, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWallCabinet(ctx, state) {
  const f = FIXTURES.wallCabinet;
  // Warm shaded brass-and-oak recessed cabinet interior (never a flat black void).
  const backGrad = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
  backGrad.addColorStop(0, '#4a331c');
  backGrad.addColorStop(0.55, '#332212');
  backGrad.addColorStop(1, '#24170c');
  ctx.fillStyle = backGrad;
  ctx.fillRect(f.x, f.y, f.w, f.h);

  // Subtle vertical interior wood paneling seams.
  ctx.strokeStyle = 'rgba(20, 12, 6, 0.45)';
  ctx.lineWidth = 1.5;
  for (let px = f.x + 26; px < f.x + f.w - 10; px += 26) {
    ctx.beginPath();
    ctx.moveTo(px, f.y + 4);
    ctx.lineTo(px, f.y + f.h - 4);
    ctx.stroke();
  }

  // Outer brass cabinet frame & corner rivets.
  ctx.strokeStyle = '#c49246';
  ctx.lineWidth = 4;
  ctx.strokeRect(f.x, f.y, f.w, f.h);
  ctx.strokeStyle = '#251709';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(f.x - 2, f.y - 2, f.w + 4, f.h + 4);

  // Upper and lower brass shelves inside cabinet.
  ctx.fillStyle = '#7c5528';
  ctx.fillRect(f.x + 5, f.y + 42, f.w - 10, 6);
  ctx.fillRect(f.x + 5, f.y + 82, f.w - 10, 6);

  // Atmospheric diving-bell spares on shelves (oil can + pressure gauge + fuse vials).
  ctx.fillStyle = '#9a7038';
  ctx.fillRect(f.x + 14, f.y + 22, 16, 20);
  ctx.beginPath();
  ctx.moveTo(f.x + 18, f.y + 22);
  ctx.lineTo(f.x + 22, f.y + 12);
  ctx.lineTo(f.x + 26, f.y + 22);
  ctx.fill();

  ctx.fillStyle = '#5ca6b0';
  ctx.fillRect(f.x + 16, f.y + 62, 9, 20);
  ctx.fillRect(f.x + 29, f.y + 66, 9, 16);
  ctx.fillStyle = '#c89b4b';
  ctx.fillRect(f.x + 15, f.y + 60, 11, 4);
  ctx.fillRect(f.x + 28, f.y + 64, 11, 4);

  // Coiled brass gauge tube on bottom shelf.
  ctx.strokeStyle = '#b48440';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(f.x + 70, f.y + 100, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(f.x + 70, f.y + 100, 6, 0, Math.PI * 2);
  ctx.stroke();

  // Valve Key resting prominently on middle shelf before taken.
  if (!state.room.valveKeyTaken) {
    const kx = f.x + f.w * 0.62;
    const ky = f.y + f.h * 0.46;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ffda78';
    ctx.strokeStyle = '#352008';
    ctx.lineWidth = 2;
    ctx.fillRect(-20, -18, 40, 9);
    ctx.strokeRect(-20, -18, 40, 9);
    ctx.fillRect(-5, -10, 10, 34);
    ctx.strokeRect(-5, -10, 10, 34);
    ctx.fillRect(-9, 18, 18, 12);
    ctx.strokeRect(-9, 18, 18, 12);
    ctx.restore();
  }

  // Twin brass hinges on left cabinet frame.
  ctx.fillStyle = '#e0b462';
  ctx.fillRect(f.x - 4, f.y + 18, 8, 16);
  ctx.fillRect(f.x - 4, f.y + f.h - 34, 8, 16);

  // Hinged brass louver door swinging left as cabinetAnim -> 1.
  const open = state.room.cabinetAnim;
  const doorW = Math.max(14, f.w * (1 - open * 0.84));
  const doorX = f.x - open * 16;
  const doorGrad = ctx.createLinearGradient(doorX, f.y, doorX + doorW, f.y + f.h);
  doorGrad.addColorStop(0, '#a37134');
  doorGrad.addColorStop(0.5, '#865a27');
  doorGrad.addColorStop(1, '#5e3d18');
  ctx.fillStyle = doorGrad;
  ctx.fillRect(doorX, f.y + 2, doorW, f.h - 4);
  ctx.strokeStyle = '#251709';
  ctx.lineWidth = 2;
  ctx.strokeRect(doorX, f.y + 2, doorW, f.h - 4);

  if (open < 0.55) {
    // Louver slats + brass handle + "WALL CABINET" stencil plate.
    ctx.fillStyle = '#3a2511';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(doorX + 12, f.y + 16 + i * 18, Math.max(2, doorW - 28), 7);
    }
    ctx.fillStyle = '#1e242c';
    ctx.fillRect(doorX + 8, f.y + f.h - 34, Math.max(10, doorW - 22), 20);
    ctx.strokeStyle = '#d4a350';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(doorX + 8, f.y + f.h - 34, Math.max(10, doorW - 22), 20);
    if (open < 0.25) {
      ctx.fillStyle = '#f5dc9b';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WALL CABINET', doorX + (doorW - 6) / 2, f.y + f.h - 21);
    }
    // Brass door pull handle.
    ctx.fillStyle = '#f7d484';
    ctx.strokeStyle = '#2a1a09';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(doorX + doorW - 14, f.y + f.h * 0.42, 7, 22, 3);
    ctx.fill();
    ctx.stroke();
  }
}

function drawIntakeAndSeaCock(ctx, state) {
  const sc = FIXTURES.seaCock;
  // Thick sea-intake elbow pipe entering left inner wall.
  const pipeGrad = ctx.createLinearGradient(162, sc.cy - 22, 162, sc.cy + 22);
  pipeGrad.addColorStop(0, '#9e7034');
  pipeGrad.addColorStop(0.5, '#d5a454');
  pipeGrad.addColorStop(1, '#4c3216');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(162, sc.cy - 18, sc.cx - 162 + 12, 36);
  ctx.strokeStyle = '#1f1408';
  ctx.lineWidth = 2;
  ctx.strokeRect(162, sc.cy - 18, sc.cx - 162 + 12, 36);

  // Brass flange collar.
  ctx.fillStyle = '#b9853e';
  ctx.fillRect(202, sc.cy - 26, 16, 52);
  ctx.strokeRect(202, sc.cy - 26, 16, 52);

  // Spoked sea-cock valve wheel.
  ctx.save();
  ctx.translate(sc.cx, sc.cy);
  ctx.rotate(state.room.seaCockAngle);

  // Wheel spokes.
  ctx.strokeStyle = state.room.seaCockUnlocked ? '#e0533c' : '#8a4033';
  ctx.lineWidth = 7;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (sc.r - 4), Math.sin(a) * (sc.r - 4));
    ctx.stroke();
  }
  // Outer rim.
  ctx.beginPath();
  ctx.arc(0, 0, sc.r - 3, 0, Math.PI * 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = state.room.seaCockUnlocked ? '#df4b36' : '#883b31';
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#260d0a';
  ctx.stroke();

  // Center square key hub.
  ctx.fillStyle = '#e7bf73';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = state.room.seaCockUnlocked ? '#2e9e67' : '#1b140d';
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  // Small brass lock collar if sea-cock is still locked.
  if (state.room.intakeCoverOpen && !state.room.seaCockUnlocked) {
    ctx.fillStyle = '#f5cb70';
    ctx.strokeStyle = '#261708';
    ctx.lineWidth = 2;
    ctx.fillRect(sc.cx + 16, sc.cy + 14, 20, 18);
    ctx.strokeRect(sc.cx + 16, sc.cy + 14, 20, 18);
  } else if (state.room.intakeCoverOpen && state.submersion.seaCockSubmerged && state.water.targetLevel < 3) {
    ctx.fillStyle = 'rgba(8, 28, 38, 0.84)';
    ctx.fillRect(sc.cx - 46, sc.cy + 44, 92, 18);
    ctx.fillStyle = '#8ef5ff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SUBMERGED', sc.cx, sc.cy + 56);
  }

  // Bolted brass intake grate cover (removed once Wrench is used).
  if (!state.room.intakeCoverOpen) {
    const ic = FIXTURES.intakeCover;
    ctx.fillStyle = '#5a4326';
    ctx.fillRect(ic.x + 16, ic.y + 8, ic.w - 16, ic.h - 14);
    ctx.strokeStyle = '#1c1208';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(ic.x + 16, ic.y + 8, ic.w - 16, ic.h - 14);

    // Slotted grate bars.
    ctx.fillStyle = '#251a0f';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(ic.x + 32, ic.y + 22 + i * 18, ic.w - 48, 8);
    }
    // Four heavy hex bolts.
    const bolts = [
      [ic.x + 26, ic.y + 18],
      [ic.x + ic.w - 10, ic.y + 18],
      [ic.x + 26, ic.y + ic.h - 16],
      [ic.x + ic.w - 10, ic.y + ic.h - 16],
    ];
    ctx.fillStyle = '#e4b868';
    for (const [bx, by] of bolts) {
      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f5e2ba';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEA INTAKE', ic.x + 16 + (ic.w - 16) / 2, ic.y + ic.h - 14);
  }
}

function drawSheerPinCatch(ctx, state) {
  const sp = FIXTURES.sheerPin;
  const snapped = state.buoyCrate.sheerPinSnapped;

  // Heavy brass overhang anvil bracket bolted to central girder.
  ctx.fillStyle = snapped ? '#587867' : '#b8863d';
  ctx.fillRect(sp.x + 18, sp.y + 6, sp.w - 36, 16);
  ctx.strokeStyle = '#1e1408';
  ctx.lineWidth = 2;
  ctx.strokeRect(sp.x + 18, sp.y + 6, sp.w - 36, 16);

  // Twin downward catch forks.
  ctx.fillStyle = '#d9ab5a';
  ctx.fillRect(sp.x + 26, sp.y + 16, 12, 16);
  ctx.fillRect(sp.x + sp.w - 38, sp.y + 16, 12, 16);
  ctx.strokeRect(sp.x + 26, sp.y + 16, 12, 16);
  ctx.strokeRect(sp.x + sp.w - 38, sp.y + 16, 12, 16);

  ctx.fillStyle = snapped ? '#7df2b2' : '#f7dfaa';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(snapped ? 'SHEER-PIN SNAPPED' : 'SHEER-PIN CATCH', sp.x + sp.w / 2, sp.y + 2);
}

function drawSightTubeAndClueBoard(ctx, state) {
  const st = FIXTURES.sightTube;
  const cb = FIXTURES.clueBoard;

  // Dark riveted Plimsoll stencil plaque right beside the glass sight-tube.
  ctx.fillStyle = '#1c232c';
  ctx.fillRect(cb.x, cb.y, cb.w, cb.h);
  ctx.strokeStyle = '#9e7237';
  ctx.lineWidth = 3;
  ctx.strokeRect(cb.x, cb.y, cb.w, cb.h);

  // Plaque header separated cleanly above L3 CROWN mark.
  ctx.fillStyle = '#29323e';
  ctx.fillRect(cb.x + 3, cb.y + 3, cb.w - 6, 22);
  ctx.strokeStyle = '#6c532d';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cb.x + 3, cb.y + 25);
  ctx.lineTo(cb.x + cb.w - 3, cb.y + 25);
  ctx.stroke();
  ctx.fillStyle = '#f2cf84';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PLIMSOLL DEPTH', cb.x + cb.w / 2, cb.y + 18);

  // Subtle translucent water tint over submerged lower portion of plaque (keeps text crisp!).
  if (state.water.y < cb.y + cb.h) {
    const wetTop = Math.max(cb.y + 26, state.water.y);
    ctx.fillStyle = 'rgba(20, 182, 198, 0.16)';
    ctx.fillRect(cb.x + 3, wetTop, cb.w - 6, cb.y + cb.h - wetTop - 3);
  }

  // Stenciled depth markings & Plimsoll ticks (visible from second 1!).
  const bobY = state.buoyancy.bobber.y;
  for (const m of DEPTH_MARKINGS) {
    const aligned = Math.abs(bobY - m.y) <= 18;
    const isCode = m.kind === 'code';
    const highlight = aligned && (isCode || m.kind === 'equalize' || m.kind === 'crate');

    if (highlight) {
      ctx.fillStyle = isCode ? 'rgba(94, 242, 158, 0.22)' : 'rgba(66, 224, 236, 0.20)';
      ctx.fillRect(cb.x + 5, m.y - 16, cb.w - 10, 32);
      ctx.strokeStyle = isCode ? '#69f7a8' : '#7ef4ff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cb.x + 5, m.y - 16, cb.w - 10, 32);
    }

    // Horizontal Plimsoll tick mark.
    ctx.strokeStyle = highlight ? '#fff4cf' : '#c6a56a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cb.x + 4, m.y);
    ctx.lineTo(cb.x + 18, m.y);
    ctx.stroke();

    // Depth tag + stenciled numerals.
    ctx.textAlign = 'left';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = highlight ? '#8df7d0' : '#9098a2';
    ctx.fillText(m.tag, cb.x + 22, m.y - 3);

    ctx.font = isCode && highlight ? 'bold 16px monospace' : 'bold 13px monospace';
    ctx.fillStyle = isCode && highlight ? '#ffe98c' : highlight ? '#d9ffff' : '#e6d8b8';
    ctx.fillText(m.stencil, cb.x + 22, m.y + 12);
  }

  // Vertical glass sight-tube frame.
  ctx.fillStyle = 'rgba(14, 34, 46, 0.85)';
  ctx.fillRect(st.x + 4, st.y + 12, st.w - 8, st.h - 24);

  // Internal teal brine column inside sight-tube matching bell water height.
  const colTop = Math.max(st.y + 14, Math.min(st.y + st.h - 14, state.water.y));
  const colH = Math.max(0, st.y + st.h - 14 - colTop);
  if (colH > 0) {
    const cg = ctx.createLinearGradient(st.x, colTop, st.x + st.w, colTop);
    cg.addColorStop(0, '#0f8699');
    cg.addColorStop(0.5, '#2ae2ec');
    cg.addColorStop(1, '#0c6878');
    ctx.fillStyle = cg;
    ctx.fillRect(st.x + 6, colTop, st.w - 12, colH);
  }

  // Floating red-and-cork bobber inside tube with bright brass pointer arrow to stencil board.
  ctx.fillStyle = '#d9693b';
  ctx.strokeStyle = '#24130a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(st.x + 7, bobY - 10, st.w - 14, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5d89a';
  ctx.fillRect(st.x + 8, bobY - 3, st.w - 16, 6);

  // Pointer chevron extending rightward onto the Plimsoll markings.
  ctx.fillStyle = state.clueBoard.alignmentGlow > 0.3 ? '#73ffae' : '#f6cf78';
  ctx.beginPath();
  ctx.moveTo(st.x + st.w - 3, bobY - 6);
  ctx.lineTo(cb.x + 11, bobY);
  ctx.lineTo(st.x + st.w - 3, bobY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1b140b';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Glass highlight + brass end-caps.
  ctx.fillStyle = 'rgba(220, 250, 255, 0.28)';
  ctx.fillRect(st.x + 8, st.y + 14, 5, st.h - 28);
  ctx.strokeStyle = '#99c4cc';
  ctx.lineWidth = 2;
  ctx.strokeRect(st.x + 4, st.y + 12, st.w - 8, st.h - 24);

  ctx.fillStyle = '#b4823d';
  ctx.fillRect(st.x, st.y, st.w, 15);
  ctx.fillRect(st.x, st.y + st.h - 15, st.w, 15);
  ctx.strokeStyle = '#24170a';
  ctx.strokeRect(st.x, st.y, st.w, 15);
  ctx.strokeRect(st.x, st.y + st.h - 15, st.w, 15);
}

function drawRotaryDial(ctx, state) {
  const d = FIXTURES.dial;
  const dl = state.dialLock;

  // Nameplate above dial.
  ctx.fillStyle = '#1e252e';
  ctx.fillRect(d.cx - 66, d.cy - d.r - 24, 132, 20);
  ctx.strokeStyle = '#b5843e';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.cx - 66, d.cy - d.r - 24, 132, 20);
  ctx.fillStyle = state.crownHatch.dogsUnlocked ? '#73ffae' : '#f7d88b';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.crownHatch.dogsUnlocked ? 'TURN TO 12 · EQ' : 'PRESSURE DIAL',
    d.cx,
    d.cy - d.r - 10,
  );

  // Outer machined brass housing.
  ctx.save();
  ctx.translate(d.cx, d.cy);

  const bezel = ctx.createRadialGradient(-22, -22, 12, 0, 0, d.r + 6);
  bezel.addColorStop(0, '#f4cf7e');
  bezel.addColorStop(0.55, '#a87735');
  bezel.addColorStop(1, '#4c3214');
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(0, 0, d.r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1c1208';
  ctx.stroke();

  // Dial face (dark ivory / warm parchment gauge plate for max thumbnail contrast!).
  const face = ctx.createRadialGradient(-10, -14, 8, 0, 0, d.r - 10);
  face.addColorStop(0, '#f8eed6');
  face.addColorStop(0.75, '#dfd0ab');
  face.addColorStop(1, '#b8a276');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, d.r - 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#3d2a13';
  ctx.stroke();

  // Error or success ring flash.
  if (dl.flashError > 0) {
    ctx.strokeStyle = `rgba(255, 68, 56, ${dl.flashError * 0.85})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, d.r - 14, 0, Math.PI * 2);
    ctx.stroke();
  } else if (dl.flashSuccess > 0) {
    ctx.strokeStyle = `rgba(56, 224, 134, ${dl.flashSuccess * 0.85})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, d.r - 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 12 crisp numbered stops around the dial face.
  const eqGlow = state.crownHatch.dogsUnlocked && !state.crownHatch.opened;
  for (let stop = 1; stop <= 12; stop++) {
    const a = -Math.PI / 2 + ((stop % 12) / 12) * Math.PI * 2;
    const isCodeStop = dl.highlightCode && DIAL_CODE.includes(stop);
    const isEntered = dl.enteredStops.includes(stop);
    const isEq = stop === DIAL_EQUALIZE_STOP;
    const isCurrent = stop === dl.currentStop;

    const rOuter = d.r - 12;
    const rInner = d.r - 22;
    ctx.strokeStyle = isEq && eqGlow ? '#0ca37a' : isCodeStop ? '#c93a1f' : '#3a2a17';
    ctx.lineWidth = isCurrent || isCodeStop || isEq ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rInner, Math.sin(a) * rInner);
    ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
    ctx.stroke();

    const nx = Math.cos(a) * (d.r - 33);
    const ny = Math.sin(a) * (d.r - 33);

    // Highlight halo around active code stops when bobber aligns or stop is entered.
    if (isEntered || (isCodeStop && dl.highlightCode) || (isEq && eqGlow)) {
      ctx.fillStyle = isEntered || (isEq && eqGlow)
        ? 'rgba(46, 198, 122, 0.34)'
        : 'rgba(218, 92, 34, 0.28)';
      ctx.beginPath();
      ctx.arc(nx, ny, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isEntered || (isEq && eqGlow) ? '#158f55' : '#b83f18';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.fillStyle = isEq ? '#0e5e68' : isCurrent ? '#8f2511' : '#1e160d';
    ctx.font = isCurrent || isCodeStop ? 'bold 14px monospace' : 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(stop), nx, ny + 0.5);
  }

  // Small "EQ" sub-label under 12.
  ctx.fillStyle = eqGlow ? '#0b8a64' : '#146a76';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EQ', 0, -(d.r - 48));

  // Heavy dark-iron & brass rotary pointer hand.
  ctx.save();
  ctx.rotate(dl.angle);
  ctx.fillStyle = '#20262e';
  ctx.strokeStyle = '#f2cf84';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-18, -5);
  ctx.lineTo(d.r - 24, -2.5);
  ctx.lineTo(d.r - 15, 0);
  ctx.lineTo(d.r - 24, 2.5);
  ctx.lineTo(-18, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Knurled brass center hub knob.
  const hub = ctx.createRadialGradient(-4, -4, 2, 0, 0, 17);
  hub.addColorStop(0, '#ffe39b');
  hub.addColorStop(0.7, '#a57431');
  hub.addColorStop(1, '#4c3214');
  ctx.fillStyle = hub;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f1408';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
  ctx.textBaseline = 'alphabetic';

  // Subtle wet sheen across lower arc of dial when water rises past its rim (numbers stay crisp).
  if (state.water.y < d.cy + d.r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(d.cx, d.cy, d.r + 3, 0, Math.PI * 2);
    ctx.clip();
    const wetTop = Math.max(d.cy - d.r, state.water.y);
    ctx.fillStyle = 'rgba(28, 206, 220, 0.14)';
    ctx.fillRect(d.cx - d.r - 4, wetTop, (d.r + 4) * 2, d.cy + d.r + 6 - wetTop);
    ctx.restore();
  }

  // Three brass tumbler jewel lamps directly below the dial (Lock 1 progress).
  const lampY = d.cy + d.r + 16;
  ctx.fillStyle = '#232a33';
  ctx.fillRect(d.cx - 48, lampY - 10, 96, 20);
  ctx.strokeStyle = '#9c7034';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.cx - 48, lampY - 10, 96, 20);

  for (let i = 0; i < 3; i++) {
    const lx = d.cx - 28 + i * 28;
    const lit = dl.lock1Solved || i < dl.enteredStops.length;
    ctx.beginPath();
    ctx.arc(lx, lampY, 6, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#5ef29e' : '#3d3326';
    ctx.fill();
    ctx.strokeStyle = '#14110c';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawBilgeLocker(ctx, state) {
  const f = FIXTURES.bilgeLocker;
  const bl = state.bilgeLocker;

  // Heavy riveted floor locker chest.
  ctx.fillStyle = '#33404c';
  ctx.fillRect(f.x, f.y + 18, f.w, f.h - 18);
  ctx.strokeStyle = '#141a20';
  ctx.lineWidth = 3;
  ctx.strokeRect(f.x, f.y + 18, f.w, f.h - 18);

  // Brass trim bands.
  ctx.fillStyle = '#a87836';
  ctx.fillRect(f.x + 12, f.y + 18, 12, f.h - 18);
  ctx.fillRect(f.x + f.w - 24, f.y + 18, 12, f.h - 18);

  // Pop-open top lid hinged on the right.
  const openAngle = -bl.openAnim * 1.15;
  ctx.save();
  ctx.translate(f.x + f.w, f.y + 18);
  ctx.rotate(openAngle);
  ctx.fillStyle = '#8b612a';
  ctx.fillRect(-f.w, -16, f.w, 16);
  ctx.strokeStyle = '#1b1309';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-f.w, -16, f.w, 16);
  ctx.restore();

  // Visible gleaming tools inside once popped open (before looted).
  if (bl.unlocked && !bl.looted) {
    // Bolt-Cutter silhouette + orange Cork Float peeking out.
    ctx.fillStyle = '#f2c15a';
    ctx.fillRect(f.x + 34, f.y + 3, 46, 12);
    ctx.fillStyle = '#e8783e';
    ctx.beginPath();
    ctx.roundRect(f.x + 92, f.y - 2, 46, 18, 7);
    ctx.fill();
    ctx.strokeStyle = '#29150b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Front stencil label.
  ctx.fillStyle = bl.unlocked ? '#7cf7b2' : '#f3d48c';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LOCK 1 · BILGE', f.x + f.w / 2, f.y + 52);

  // Status badge (drowned warning when submerged!).
  ctx.font = 'bold 11px monospace';
  if (state.submersion.bilgeLockerSubmerged && !bl.looted) {
    ctx.fillStyle = '#ff7d70';
    ctx.fillText('SUBMERGED [B]', f.x + f.w / 2, f.y + 72);
  } else if (state.submersion.bilgeLockerSubmerged && bl.looted) {
    ctx.fillStyle = '#8ceef7';
    ctx.fillText('SUBMERGED', f.x + f.w / 2, f.y + 72);
  } else if (bl.looted) {
    ctx.fillStyle = '#8aa0ac';
    ctx.fillText('EMPTY', f.x + f.w / 2, f.y + 72);
  } else if (bl.unlocked) {
    ctx.fillStyle = '#73ffae';
    ctx.fillText('OPEN — CLICK!', f.x + f.w / 2, f.y + 72);
  } else {
    ctx.fillStyle = '#c8b38b';
    ctx.fillText('DIAL LOCKED', f.x + f.w / 2, f.y + 72);
  }
}

function drawBuoyCrateAndChain(ctx, state) {
  const body = state.buoyancy.crate;
  const cs = state.buoyCrate;
  const anchorX = FIXTURES.crateBase.anchorX;
  const anchorY = FIXTURES.crateBase.anchorY - 6;

  // Floor iron pad-eye anchor ring.
  ctx.strokeStyle = '#6c7785';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(anchorX, anchorY, 10, Math.PI, 0);
  ctx.stroke();

  // Iron tether chain connecting floor ring to crate bottom while chained.
  if (cs.chained) {
    const topX = body.x;
    const topY = body.y + body.h * 0.45;
    const links = 5;
    ctx.strokeStyle = '#9aa6b5';
    ctx.lineWidth = 4;
    for (let i = 0; i <= links; i++) {
      const t = i / links;
      const lx = anchorX + (topX - anchorX) * t;
      const ly = anchorY + (topY - anchorY) * t;
      ctx.beginPath();
      ctx.ellipse(lx, ly, i % 2 === 0 ? 7 : 4, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Draw floating / resting oak-and-brass buoy-crate with real buoyant tilt angle!
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.angle);

  const hw = body.w / 2;
  const hh = body.h / 2;

  // Attached Cork Float pontoon strapped prominently across the crate!
  if (cs.corkAttached) {
    ctx.fillStyle = '#d88242';
    ctx.strokeStyle = '#381e0c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-hw - 16, -8, body.w + 32, 32, 14);
    ctx.fill();
    ctx.stroke();
    // High-visibility white/ivory maritime buoy stripes.
    ctx.fillStyle = '#f8ecd0';
    ctx.fillRect(-hw - 6, -6, 12, 28);
    ctx.fillRect(hw - 6, -6, 12, 28);
  }

  // Oak wooden crate body.
  const wood = ctx.createLinearGradient(-hw, -hh, hw, hh);
  wood.addColorStop(0, '#9b6b34');
  wood.addColorStop(0.5, '#7c5124');
  wood.addColorStop(1, '#583716');
  ctx.fillStyle = wood;
  ctx.fillRect(-hw, -hh, body.w, body.h);
  ctx.strokeStyle = '#241509';
  ctx.lineWidth = 3;
  ctx.strokeRect(-hw, -hh, body.w, body.h);

  // Horizontal plank seams & diagonal brace.
  ctx.strokeStyle = 'rgba(32, 18, 8, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-hw + 8, -14);
  ctx.lineTo(hw - 8, -14);
  ctx.moveTo(-hw + 8, 16);
  ctx.lineTo(hw - 8, 16);
  ctx.moveTo(-hw + 12, -hh + 14);
  ctx.lineTo(hw - 12, hh - 10);
  ctx.stroke();

  // Brass corner reinforcement brackets.
  ctx.fillStyle = '#cf9e4c';
  const corners = [
    [-hw, -hh],
    [hw - 16, -hh],
    [-hw, hh - 16],
    [hw - 16, hh - 16],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 16, 16);
    ctx.strokeRect(cx, cy, 16, 16);
  }

  // Strapping bands holding cork float on top of crate.
  if (cs.corkAttached) {
    ctx.fillStyle = '#2c353f';
    ctx.fillRect(-hw + 22, -hh + 8, 10, body.h - 14);
    ctx.fillRect(hw - 32, -hh + 8, 10, body.h - 14);
  }

  // Crate top sheer-pin lid: compact foreshortened hinged lid so it never clips SHEER-PIN SNAPPED.
  ctx.save();
  ctx.translate(-hw, -hh);
  if (cs.lidOpenAnim > 0.05) {
    const openLidW = body.w * (1 - cs.lidOpenAnim * 0.44);
    ctx.rotate(-cs.lidOpenAnim * 0.34);
    ctx.fillStyle = '#b98640';
    ctx.fillRect(0, -9, openLidW, 10);
    ctx.strokeStyle = '#241509';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -9, openLidW, 10);
    // Inner lid rim lip for depth.
    ctx.fillStyle = '#6c471d';
    ctx.fillRect(6, -3, openLidW - 12, 4);
  } else {
    ctx.fillStyle = '#b4813c';
    ctx.fillRect(0, -10, body.w, 12);
    ctx.strokeStyle = '#241509';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -10, body.w, 12);
  }
  ctx.restore();

  // Sheer-pin brass shear bar on top (intact before snap).
  if (!cs.sheerPinSnapped) {
    ctx.fillStyle = '#ffe082';
    ctx.fillRect(-20, -hh - 14, 40, 8);
    ctx.strokeRect(-20, -hh - 14, 40, 8);
  } else if (!cs.looted) {
    // Gleaming Long Hook + Hatch Dog-Key visible inside popped crate!
    ctx.fillStyle = '#ffe384';
    ctx.fillRect(-34, -hh - 9, 68, 8);
    ctx.beginPath();
    ctx.arc(34, -hh - 13, 8, 0, Math.PI * 1.5);
    ctx.strokeStyle = '#ffe384';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.restore();
}

/** Draws the crate's high-contrast nameplate above the waterline so it is never obscured. */
function drawCrateBadgeAboveWater(ctx, state) {
  const body = state.buoyancy.crate;
  const cs = state.buoyCrate;
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.angle);

  // Position badge cleanly in the upper dry band of the crate (above waterline at L1 & L2).
  const badgeY = -body.h * 0.5 + 22;
  const bw = 112;
  const bh = 24;
  ctx.fillStyle = 'rgba(20, 26, 33, 0.94)';
  ctx.fillRect(-bw / 2, badgeY - bh / 2, bw, bh);
  ctx.strokeStyle = cs.sheerPinSnapped ? '#73ffae' : '#d6a552';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-bw / 2, badgeY - bh / 2, bw, bh);

  ctx.fillStyle = cs.sheerPinSnapped ? '#7cffb6' : '#fae0a5';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    cs.looted ? 'PLATFORM' : cs.sheerPinSnapped ? 'OPEN CRATE!' : 'LOCK 2 · CRATE',
    0,
    badgeY + 4,
  );
  ctx.restore();
}

function drawCrownHatch(ctx, state) {
  const h = FIXTURES.crownHatch;
  const ch = state.crownHatch;
  const eq = state.pressure.equalized;

  // Heavy domed steel & brass crown hatch coaming.
  ctx.fillStyle = '#36414c';
  ctx.fillRect(h.x + 12, h.y + 8, h.w - 24, 52);
  ctx.strokeStyle = '#13181f';
  ctx.lineWidth = 3;
  ctx.strokeRect(h.x + 12, h.y + 8, h.w - 24, 52);

  // Open sea aperture revealed when hatch blows open!
  if (ch.openAnim > 0.04) {
    const glow = ctx.createLinearGradient(h.x, h.y, h.x, h.y + 60);
    glow.addColorStop(0, '#b5ffff');
    glow.addColorStop(1, '#26bfd0');
    ctx.fillStyle = glow;
    ctx.fillRect(h.x + 24, h.y + 8, h.w - 48, 44);
  }

  // Hinged circular hatch lid swinging upward when opened.
  ctx.save();
  ctx.translate(h.x + 20, h.y + 16);
  ctx.rotate(-ch.openAnim * 1.18);

  const lidGrad = ctx.createLinearGradient(0, 0, h.w - 40, 0);
  lidGrad.addColorStop(0, '#785224');
  lidGrad.addColorStop(0.5, '#d5a351');
  lidGrad.addColorStop(1, '#6c481f');
  ctx.fillStyle = lidGrad;
  ctx.beginPath();
  ctx.roundRect(0, -10, h.w - 40, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#1d1308';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Four locking dogs along hatch rim (retract outward when Hatch Dog-Key is used).
  const dogShift = ch.dogsUnlocked ? 12 : 0;
  ctx.fillStyle = ch.dogsUnlocked ? '#69f2a2' : '#e6b863';
  ctx.fillRect(10 - dogShift, 10, 18, 12);
  ctx.fillRect(h.w - 68 + dogShift, 10, 18, 12);
  ctx.strokeRect(10 - dogShift, 10, 18, 12);
  ctx.strokeRect(h.w - 68 + dogShift, 10, 18, 12);
  ctx.restore();

  // Central brass hatch wheel underneath the lid.
  if (ch.openAnim < 0.7) {
    ctx.save();
    ctx.translate(h.wheelCx, h.wheelCy + 6);
    ctx.rotate(ch.wheelAngle);
    ctx.strokeStyle = ch.dogsUnlocked ? '#6ef7aa' : '#d6a452';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#22170c';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crown Hatch pressure badge (high-contrast pill right on the crown rim).
  ctx.fillStyle = '#121a22';
  ctx.fillRect(h.x + 22, h.y + 52, h.w - 44, 21);
  ctx.strokeStyle = eq ? '#5ef29e' : '#c69347';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(h.x + 22, h.y + 52, h.w - 44, 21);

  ctx.fillStyle = ch.opened ? '#b8ffff' : eq ? '#73ffae' : '#ffcf7d';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  const badgeText = ch.opened
    ? 'HATCH OPEN — ESCAPED'
    : ch.dogsUnlocked
      ? 'DOGS FREE · SPIN / EQ 12'
      : eq
        ? 'LOCK 3 · EQUALIZED!'
        : `LOCK 3 · ${state.pressure.deltaAtm.toFixed(1)} ATM SEAL`;
  ctx.fillText(badgeText, h.wheelCx, h.y + 66);
}
