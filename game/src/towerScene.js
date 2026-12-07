/* The bell tower: the second scene, painted in code — stone, moonlight, the great
 * clock, its gear train, Wren's nest, the music box and the bell. */

import { PALETTE, SCENE_HEIGHT } from './config.js';
import { groundShadow, outlinedText, radialGlow, roundRectPath, starPath, verticalGradient, vignette } from './render.js';

const WALL_BOTTOM = 560;

/* The three fireflies drift around these anchor points. */
export const FIREFLY_SPOTS = {
  a: { x: 95, y: 305 },
  b: { x: 705, y: 70 },
  c: { x: 975, y: 185 },
};

function drawStoneWall(ctx, state) {
  ctx.fillStyle = verticalGradient(ctx, 0, 0, WALL_BOTTOM, PALETTE.stoneTop, PALETTE.stoneBottom);
  ctx.fillRect(0, 0, 1280, WALL_BOTTOM);
  /* Stone courses and their seams. */
  ctx.strokeStyle = 'rgba(12, 8, 16, 0.4)';
  ctx.lineWidth = 2;
  for (let y = 70; y < WALL_BOTTOM; y += 78) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let row = 0; row < 7; row += 1) {
    const y = 70 + row * 78;
    const offset = row % 2 === 0 ? 90 : 210;
    for (let x = offset; x < 1280; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 78);
      ctx.stroke();
    }
  }
  /* A shaft of moonlight from the arched window. */
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = PALETTE.moonlight;
  ctx.beginPath();
  ctx.moveTo(120, 60);
  ctx.lineTo(300, 60);
  ctx.lineTo(560, WALL_BOTTOM);
  ctx.lineTo(300, WALL_BOTTOM);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  /* Warm lantern light once the workshop below is lit. */
  if (state.lanternLit) {
    radialGlow(ctx, 120, 560, 300, 'rgba(255, 179, 71, 0.18)', 0.6);
  }
}

function drawArchedWindow(ctx) {
  const x = 110;
  const y = 55;
  const w = 190;
  const h = 220;
  ctx.save();
  ctx.fillStyle = PALETTE.stoneLine;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.nightSky);
  sky.addColorStop(0.75, '#2c2450');
  sky.addColorStop(1, PALETTE.nightHorizon);
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h);
  ctx.lineTo(x + 10, y + 62);
  ctx.arc(x + w / 2, y + 62, w / 2 - 10, Math.PI, 0);
  ctx.lineTo(x + w - 10, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  [[150, 100], [200, 80], [250, 120], [180, 150], [240, 170], [215, 105]].forEach(([sx, sy]) => {
    starPath(ctx, sx, sy, 4, 1.6);
    ctx.fill();
  });
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.arc(245, 105, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.nightSky;
  ctx.beginPath();
  ctx.arc(252, 100, 15, 0, Math.PI * 2);
  ctx.fill();
  /* Rooftops far below, and the window's iron crossbars. */
  ctx.fillStyle = '#171226';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h);
  ctx.lineTo(x + 10, y + 230);
  ctx.lineTo(x + 70, y + 200);
  ctx.lineTo(x + 120, y + 230);
  ctx.lineTo(x + 150, y + 210);
  ctx.lineTo(x + 180, y + 230);
  ctx.lineTo(x + w - 10, y + 230);
  ctx.lineTo(x + w - 10, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneLine;
  ctx.fillRect(x + w / 2 - 5, y + 10, 10, h - 10);
  ctx.fillRect(x, y + 150, w, 10);
  ctx.restore();
}

function drawToothedGear(ctx, x, y, r, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGearTrain(ctx, state, time) {
  const x = 150;
  const y = 280;
  const w = 260;
  const h = 170;
  ctx.fillStyle = '#221c28';
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  outlinedText(ctx, 'THE GREAT CLOCK', x + w / 2, y + 24, 15, PALETTE.textDim, 'center');
  const slots = [
    { x: x + 48, y: y + 96, r: 34 },
    { x: x + 130, y: y + 96, r: 26 },
    { x: x + 208, y: y + 96, r: 18 },
  ];
  slots.forEach((slot, i) => {
    const placed = state.gearsPlaced[i];
    if (placed) {
      const spin = state.clockRunning ? time * (1.6 - i * 0.4) * (i % 2 === 0 ? 1 : -1) : 0;
      drawToothedGear(ctx, slot.x, slot.y, slot.r, spin, PALETTE.gearBrass);
    } else {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(slot.x, slot.y, slot.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(246, 234, 208, 0.55)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(i === 0 ? 'big' : i === 1 ? 'medium' : 'small', slot.x, slot.y + slot.r + 16);
    }
  });
  if (!state.clockRunning) {
    /* A gentle sparkle marks the train as the next thing to fix. */
    const twinkle = 0.4 + Math.sin(time * 3) * 0.3;
    ctx.fillStyle = `rgba(255, 233, 176, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(x + w - 18, y + 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGreatClock(ctx, state, time) {
  const cx = 640;
  const cy = 150;
  /* Stone arch around the face. */
  ctx.fillStyle = '#3a3340';
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.fill();
  /* Roman numerals, small and neat. */
  ctx.fillStyle = PALETTE.clockInk;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((mark, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    ctx.fillText(mark, cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
  });
  /* Hands: stuck at five to midnight until the gears turn, then alive. */
  const minuteAngle = state.clockRunning
    ? -Math.PI / 2 + (time * 0.35) % (Math.PI * 2)
    : -Math.PI / 2 - 0.26;
  const hourAngle = state.clockRunning
    ? -Math.PI / 2 + (time * 0.03) % (Math.PI * 2)
    : -Math.PI / 2 - 0.05;
  ctx.strokeStyle = PALETTE.clockInk;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 42, cy + Math.sin(hourAngle) * 42);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 66, cy + Math.sin(minuteAngle) * 66);
  ctx.stroke();
  ctx.fillStyle = PALETTE.clockInk;
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  /* The pendulum swings below the face — only once the clock runs. */
  const swing = state.clockRunning ? Math.sin(time * 1.6) * 0.3 : 0;
  ctx.save();
  ctx.translate(cx, cy + 108);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 74);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(0, 84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  /* A small brass plaque under the face. */
  ctx.fillStyle = PALETTE.brassDark;
  roundRectPath(ctx, cx - 70, cy + 108, 140, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#f6ead0';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(state.clockRunning ? 'It ticks again!' : 'Silent since 1903', cx, cy + 120);
}

function drawNest(ctx, state, time) {
  const x = 350;
  const y = 96;
  /* The beam the nest sits on, clear of the window and the clock. */
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(300, 76, 220, 16);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(300, 76, 220, 5);
  /* The nest: woven twigs, and a glint when the gear is inside. */
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * 3, 52 - i * 4, 14, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#3c2718';
  ctx.beginPath();
  ctx.ellipse(x, y, 48, 12, 0, 0, Math.PI);
  ctx.fill();
  if (state.nestRevealed && !state.gearsTaken.med) {
    const bob = Math.sin(time * 2) * 1.5;
    ctx.save();
    ctx.translate(x, y - 12 + bob);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 24);
    ctx.stroke();
    ctx.restore();
    radialGlow(ctx, x, y - 12, 34, 'rgba(242, 205, 122, 0.5)', 0.7);
  }
}

function drawWren(ctx, state, time) {
  const bob = Math.sin(time * 2.2) * 2;
  const x = 640;
  const y = 52 + bob;
  const singing = state.melodyPlaying !== null;
  ctx.save();
  ctx.translate(x, y);
  /* Tail, body, wing, head. */
  ctx.fillStyle = PALETTE.wrenBrown;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.quadraticCurveTo(-34, 16, -38, 28);
  ctx.quadraticCurveTo(-24, 26, -12, 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 8, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenBelly;
  ctx.beginPath();
  ctx.ellipse(2, 12, 13, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-6, 6, 11, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenBrown;
  ctx.beginPath();
  ctx.arc(14, -8, 11, 0, Math.PI * 2);
  ctx.fill();
  /* Eye and beak: open wide while she sings. */
  ctx.fillStyle = '#1a0f06';
  ctx.beginPath();
  ctx.arc(17, -10, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(24, -10);
  ctx.lineTo(33, singing ? -14 : -8);
  ctx.lineTo(24, -5);
  ctx.closePath();
  ctx.fill();
  /* Little feet gripping the clock's rim. */
  ctx.strokeStyle = '#3c2718';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 22);
  ctx.lineTo(-4, 28);
  ctx.moveTo(6, 22);
  ctx.lineTo(6, 28);
  ctx.stroke();
  ctx.restore();
  if (singing) {
    /* Musical notes float up while Wren sings her song. */
    ctx.fillStyle = 'rgba(255, 233, 176, 0.9)';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    const noteIndex = state.melodyPlaying ? Math.floor((time - state.melodyPlaying.start) / 0.45) : 0;
    const notes = ['♪', '♫', '♪', '♫'];
    ctx.fillText(notes[noteIndex % 4], x + 44, y - 18 - ((time * 30) % 20));
  }
}

function drawBell(ctx, state, time) {
  const x = 1080;
  const y = 110;
  const sway = state.bellRung ? Math.sin(time * 2) * 0.08 : Math.sin(time * 0.8) * 0.015;
  /* The beam and the rope. */
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(960, 30, 260, 14);
  ctx.strokeStyle = '#8a6f3f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 44);
  ctx.lineTo(x, y - 42);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y - 40);
  ctx.rotate(sway);
  /* The bell itself: brass, with a bright rim. */
  const bell = ctx.createLinearGradient(-46, 0, 46, 0);
  bell.addColorStop(0, '#9c6f1e');
  bell.addColorStop(0.5, '#f2cd7a');
  bell.addColorStop(1, '#9c6f1e');
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.moveTo(-14, -42);
  ctx.quadraticCurveTo(-40, 10, -48, 34);
  ctx.lineTo(48, 34);
  ctx.quadraticCurveTo(40, 10, 14, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-52, 30, 104, 10);
  ctx.beginPath();
  ctx.arc(0, 44, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  /* A small gear glints behind the bell until the player finds it. */
  if (state.bellRevealed && !state.gearsTaken.small) {
    const bob = Math.sin(time * 2) * 1.5;
    ctx.save();
    ctx.translate(x - 62, y + 40 + bob);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    radialGlow(ctx, x - 62, y + 40, 30, 'rgba(242, 205, 122, 0.5)', 0.7);
  }
  /* The rope hangs within reach once the music box wakes the tower. */
  if (state.melodySolved) {
    const ropeSway = Math.sin(time * 1.2) * 3;
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + 40);
    ctx.quadraticCurveTo(x + ropeSway, y + 130, x + ropeSway, y + 210);
    ctx.stroke();
    ctx.fillStyle = '#c9b48a';
    ctx.beginPath();
    ctx.arc(x + ropeSway, y + 216, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMusicBoxTable(ctx, state, time) {
  const x = 950;
  const y = 470;
  /* A small round table with a cloth. */
  ctx.fillStyle = '#3f5a52';
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 90, 110, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.ellipse(x + 100, y + 78, 100, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 92, y + 90, 16, 60);
  /* The music box: open lid, brass cylinder, four coloured bells on top. */
  const bx = x + 100;
  const by = y + 40;
  ctx.fillStyle = PALETTE.woodDark;
  roundRectPath(ctx, bx - 55, by - 10, 110, 48, 6);
  ctx.fill();
  ctx.save();
  ctx.translate(bx - 55, by - 10);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, -26, 110, 26);
  ctx.restore();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(bx - 40, by + 6, 80, 16);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(bx - 32 + i * 13, by + 6);
    ctx.lineTo(bx - 32 + i * 13, by + 22);
    ctx.stroke();
  }
  const bellColors = ['#c94f2e', '#d9a441', '#4a7a3f', '#4a6a8a'];
  bellColors.forEach((color, i) => {
    const twinkle = state.melodySolved ? 0.5 + Math.sin(time * 3 + i) * 0.3 : 0.9;
    ctx.fillStyle = color;
    ctx.globalAlpha = twinkle;
    ctx.beginPath();
    ctx.arc(bx - 36 + i * 24, by - 16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
  if (!state.melodySolved) {
    const twinkle = 0.4 + Math.sin(time * 3) * 0.3;
    ctx.fillStyle = `rgba(255, 233, 176, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(bx + 62, by - 26, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStairsDoor(ctx, state, time) {
  const x = 55;
  const y = 465;
  const w = 135;
  const h = 175;
  ctx.save();
  /* Warm light spills up from the workshop below. */
  const glow = 0.5 + Math.sin(time * 2) * 0.1;
  radialGlow(ctx, x + w / 2, y + h, 130, 'rgba(255, 179, 71, 0.4)', glow);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 50);
  ctx.arc(x + w / 2, y + 50, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  /* Stone steps descending into the glow. */
  ctx.fillStyle = '#5a3d2b';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x + 18 + i * 6, y + h - 14 - i * 22, w - 36 - i * 12, 12);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('down to the', x + w / 2, y + 34);
  ctx.fillText('workshop', x + w / 2, y + 52);
  ctx.restore();
}

function drawTobinTower(ctx, state, time) {
  const x = 560;
  const feet = 640;
  const breathe = Math.sin(time * 1.4) * 2;
  const lookUp = state.clockRunning ? -0.06 : 0;
  groundShadow(ctx, x, feet, 70, 0.5);
  ctx.fillStyle = PALETTE.tobinCoat;
  ctx.beginPath();
  ctx.moveTo(x - 46, feet);
  ctx.quadraticCurveTo(x - 52, feet - 150, x - 30, feet - 196 + breathe);
  ctx.lineTo(x + 30, feet - 196 + breathe);
  ctx.quadraticCurveTo(x + 52, feet - 150, x + 46, feet);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tobinApron;
  ctx.beginPath();
  ctx.moveTo(x - 24, feet - 120);
  ctx.lineTo(x + 24, feet - 120);
  ctx.lineTo(x + 30, feet - 8);
  ctx.lineTo(x - 30, feet - 8);
  ctx.closePath();
  ctx.fill();
  /* One arm raised toward the great clock. */
  ctx.strokeStyle = PALETTE.tobinCoat;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, feet - 180);
  ctx.quadraticCurveTo(x - 58, feet - 140, x - 52, feet - 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 30, feet - 180);
  ctx.quadraticCurveTo(x + 66, feet - 196, x + 78, feet - 226);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tobinSkin;
  ctx.beginPath();
  ctx.arc(x - 52, feet - 92, 9, 0, Math.PI * 2);
  ctx.arc(x + 80, feet - 228, 9, 0, Math.PI * 2);
  ctx.fill();
  /* Head tilted up, beard and flat cap. */
  ctx.save();
  ctx.translate(x, feet - 218);
  ctx.rotate(lookUp);
  ctx.fillStyle = PALETTE.tobinSkin;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.tobinBeard;
  ctx.beginPath();
  ctx.moveTo(-28, 8);
  ctx.quadraticCurveTo(-30, 50, 0, 58);
  ctx.quadraticCurveTo(30, 50, 28, 8);
  ctx.quadraticCurveTo(0, 22, -28, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f5a52';
  ctx.beginPath();
  ctx.arc(0, -14, 36, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-40, -18, 80, 8);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-12, -4, 3, 0, Math.PI * 2);
  ctx.arc(12, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-12, -4, 8, 0, Math.PI * 2);
  ctx.arc(12, -4, 8, 0, Math.PI * 2);
  ctx.moveTo(-4, -4);
  ctx.lineTo(4, -4);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 14, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawFireflies(ctx, state, time) {
  Object.entries(FIREFLY_SPOTS).forEach(([key, spot], i) => {
    if (state.firefliesCaught[key]) return;
    const driftX = Math.sin(time * 0.7 + i * 2.1) * 10;
    const driftY = Math.cos(time * 0.9 + i * 1.3) * 8;
    const pulse = 0.55 + Math.sin(time * 3 + i * 2) * 0.35;
    const fx = spot.x + driftX;
    const fy = spot.y + driftY;
    radialGlow(ctx, fx, fy, 26, 'rgba(200, 255, 122, 0.55)', pulse);
    ctx.fillStyle = PALETTE.firefly;
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(fx - 1, fy - 1, 1.6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawStarMap(ctx, state, time) {
  if (!state.starMapLit) return;
  /* The constellation burns on the wall right of Tobin, clear of the clock and bell. */
  const stars = [
    [700, 330], [750, 305], [810, 335], [860, 305], [915, 335],
    [965, 310], [720, 385], [800, 395], [880, 385], [940, 410],
  ];
  const twinkle = 0.7 + Math.sin(time * 2) * 0.25;
  ctx.save();
  ctx.globalAlpha = twinkle;
  ctx.strokeStyle = 'rgba(255, 233, 176, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(700, 330);
  ctx.lineTo(750, 305);
  ctx.lineTo(810, 335);
  ctx.lineTo(860, 305);
  ctx.lineTo(915, 335);
  ctx.lineTo(965, 310);
  ctx.moveTo(750, 305);
  ctx.lineTo(720, 385);
  ctx.lineTo(800, 395);
  ctx.lineTo(880, 385);
  ctx.lineTo(940, 410);
  ctx.lineTo(965, 310);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  stars.forEach(([sx, sy]) => {
    starPath(ctx, sx, sy, 6, 2.4);
    ctx.fill();
  });
  ctx.restore();
  /* The caption only while playing; the ending screen has its own words. */
  if (state.screen === 'play') {
    outlinedText(ctx, 'The tower\u2019s star map burns bright — the true ending waits.', 830, 275, 17, PALETTE.accent, 'center');
  }
}

function drawTowerFloor(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, WALL_BOTTOM, SCENE_HEIGHT - WALL_BOTTOM, '#3a3238', '#241f26');
  ctx.fillRect(0, WALL_BOTTOM, 1280, SCENE_HEIGHT - WALL_BOTTOM);
  ctx.strokeStyle = 'rgba(12, 8, 16, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 120; x < 1280; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, WALL_BOTTOM);
    ctx.lineTo(x - 40, SCENE_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, WALL_BOTTOM + 30);
  ctx.lineTo(1280, WALL_BOTTOM + 30);
  ctx.stroke();
  /* The big loose gear, waiting on the floor. */
  /* (drawn by drawLooseGear below, once the floor is down) */
}

function drawLooseGear(ctx, state, time) {
  if (state.gearsTaken.big) return;
  const bob = Math.sin(time * 2) * 2;
  drawToothedGear(ctx, 460, 582 + bob, 22, time * 0.2, PALETTE.gearBrass);
  radialGlow(ctx, 460, 582, 40, 'rgba(242, 205, 122, 0.45)', 0.6);
}

/* The whole bell tower, painted fresh every frame. */
export function drawTower(ctx, state, time) {
  drawStoneWall(ctx, state);
  drawArchedWindow(ctx);
  drawGreatClock(ctx, state, time);
  drawGearTrain(ctx, state, time);
  drawNest(ctx, state, time);
  drawWren(ctx, state, time);
  drawBell(ctx, state, time);
  drawMusicBoxTable(ctx, state, time);
  drawStarMap(ctx, state, time);
  drawTowerFloor(ctx);
  drawLooseGear(ctx, state, time);
  drawStairsDoor(ctx, state, time);
  drawTobinTower(ctx, state, time);
  drawFireflies(ctx, state, time);
  /* Dust motes drifting in the moonlight. */
  ctx.fillStyle = 'rgba(207, 216, 255, 0.45)';
  for (let i = 0; i < 12; i += 1) {
    const mx = 120 + ((i * 97 + time * 10) % 1100);
    const my = 90 + ((i * 53 + time * 7) % 420);
    ctx.beginPath();
    ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  vignette(ctx, 1280, SCENE_HEIGHT);
}
