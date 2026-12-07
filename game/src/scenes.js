/* The workshop scene: every wall, shelf, clock, character and cat painted in code. */

import { PALETTE, SCENE_HEIGHT } from './config.js';
import { firefliesFound, formatPlayTime, puzzlesSolved } from './state.js';
import { buttonText, groundShadow, outlinedText, radialGlow, roundRectPath, starPath, verticalGradient, vignette } from './render.js';

const WALL_BOTTOM = 560;

function drawWall(ctx, state) {
  ctx.fillStyle = verticalGradient(ctx, 0, 0, WALL_BOTTOM, PALETTE.wallTop, PALETTE.wallBottom);
  ctx.fillRect(0, 0, 1280, WALL_BOTTOM);
  /* Wooden planks and their seams. */
  ctx.strokeStyle = 'rgba(30,16,6,0.35)';
  ctx.lineWidth = 2;
  for (let y = 60; y < WALL_BOTTOM; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  /* Framed picture of a pocket watch, left of the clock. */
  ctx.save();
  ctx.translate(400, 150);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-52, -42, 104, 84);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(-44, -34, 88, 68);
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.clockInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -15);
  ctx.moveTo(0, 0);
  ctx.lineTo(12, 6);
  ctx.stroke();
  ctx.restore();
  /* Warm lamplight wash once the lantern burns. */
  if (state.lanternLit) {
    radialGlow(ctx, 1055, 120, 420, 'rgba(255, 179, 71, 0.35)', 0.55);
  }
}

function drawWindow(ctx, state) {
  const x = 70;
  const y = 55;
  const w = 200;
  const h = 185;
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  roundRectPath(ctx, x - 12, y - 12, w + 24, h + 24, 10);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.duskSky);
  sky.addColorStop(0.7, '#6b3a63');
  sky.addColorStop(1, PALETTE.duskHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  /* Stars and a low moon. */
  ctx.fillStyle = '#ffe9b0';
  const stars = [[30, 30], [80, 18], [130, 42], [165, 22], [55, 70], [150, 80], [105, 60]];
  stars.forEach(([sx, sy]) => {
    starPath(ctx, x + sx, y + sy, 4, 1.6);
    ctx.fill();
  });
  ctx.fillStyle = '#f6ead0';
  ctx.beginPath();
  ctx.arc(x + 158, y + 52, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.duskSky;
  ctx.beginPath();
  ctx.arc(x + 166, y + 46, 17, 0, Math.PI * 2);
  ctx.fill();
  /* Rooftops and a church spire outside. */
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 150);
  ctx.lineTo(x + 60, y + 118);
  ctx.lineTo(x + 120, y + 150);
  ctx.lineTo(x + 150, y + 128);
  ctx.lineTo(x + 158, y + 96);
  ctx.lineTo(x + 166, y + 128);
  ctx.lineTo(x + 200, y + 150);
  ctx.lineTo(x + 200, y + h);
  ctx.closePath();
  ctx.fill();
  /* Window crossbars and a soft glow on the sill. */
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + w / 2 - 5, y, 10, h);
  ctx.fillRect(x, y + h / 2 - 5, w, 10);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x - 16, y + h, w + 32, 12);
  ctx.restore();
}

function drawClock(ctx, state, time) {
  const cx = 640;
  const cy = 160;
  /* Pendulum case below the face. */
  ctx.fillStyle = PALETTE.woodDark;
  roundRectPath(ctx, cx - 42, cy + 78, 84, 130, 8);
  ctx.fill();
  ctx.fillStyle = '#1d1208';
  roundRectPath(ctx, cx - 32, cy + 88, 64, 112, 6);
  ctx.fill();
  /* The pendulum swings gently. */
  const swing = Math.sin(time * 1.1) * 0.22;
  ctx.save();
  ctx.translate(cx, cy + 96);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 82);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(0, 92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  /* Round face with brass rim. */
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.clockInk;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    const x1 = cx + Math.cos(a) * 66;
    const y1 = cy + Math.sin(a) * 66;
    const x2 = cx + Math.cos(a) * 72;
    const y2 = cy + Math.sin(a) * 72;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  /* Hands: ten past ten, the clockmaker's favourite hour. */
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 34, cy - 30);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 40, cy - 34);
  ctx.stroke();
  ctx.fillStyle = PALETTE.clockInk;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  /* Once wound, the face swings open on its hinge and shows the note. */
  if (state.clockWound) {
    ctx.save();
    ctx.translate(cx - 78, cy);
    ctx.rotate(-0.9);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(0, 0, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbb27a';
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.paper;
    ctx.save();
    ctx.translate(cx + 8, cy + 6);
    ctx.rotate(0.06);
    ctx.fillRect(-26, -34, 52, 68);
    ctx.strokeStyle = '#8a6f3f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-26, -34, 52, 68);
    ctx.fillStyle = PALETTE.clockInk;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('4 7 2', 0, 8);
    ctx.restore();
  }
}

function drawShelfAndLantern(ctx, state, time) {
  /* Shelf on the right wall. */
  ctx.fillStyle = PALETTE.woodDark;
  roundRectPath(ctx, 950, 148, 220, 14, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(962, 162, 10, 26);
  ctx.fillRect(1148, 162, 10, 26);
  /* Books and a small gear on the shelf. */
  const books = ['#7a3b2e', '#3f5a52', '#5a4a7a', '#8a6f3f'];
  books.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(962 + i * 16, 118 - (i % 2) * 6, 13, 30 + (i % 2) * 6);
  });
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1150, 130, 14, 0, Math.PI * 2);
  ctx.stroke();
  /* The lantern: brass cage, glass, and a flame once lit. */
  const lx = 1055;
  const ly = 118;
  if (state.lanternLit) {
    const flicker = 1 + Math.sin(time * 9) * 0.06 + Math.sin(time * 23) * 0.04;
    radialGlow(ctx, lx, ly, 150 * flicker, 'rgba(255, 179, 71, 0.5)', 0.8);
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 4, ly - 34, 8, 8);
  ctx.beginPath();
  ctx.arc(lx, ly - 34, 12, Math.PI, 0);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = state.lanternLit ? PALETTE.lanternGlass : '#b8a888';
  roundRectPath(ctx, lx - 20, ly - 26, 40, 44, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx - 20, ly - 14);
  ctx.lineTo(lx + 20, ly - 14);
  ctx.moveTo(lx - 20, ly + 4);
  ctx.lineTo(lx + 20, ly + 4);
  ctx.moveTo(lx, ly - 26);
  ctx.lineTo(lx, ly + 18);
  ctx.stroke();
  if (state.lanternLit) {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 4, 6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 2, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 22, ly + 18, 44, 8);
  if (!state.lanternOiled && !state.lanternLit) {
    /* A faint glint marks the lantern as something to use. */
    ctx.fillStyle = 'rgba(255, 240, 180, 0.9)';
    ctx.beginPath();
    ctx.arc(lx + 12, ly - 20, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDrawerCabinet(ctx, state, time) {
  const x = 90;
  const y = 420;
  ctx.fillStyle = PALETTE.woodDark;
  roundRectPath(ctx, x, y, 210, 190, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x + 10, y + 10, 190, 170, 6);
  ctx.fill();
  /* Two drawer fronts; the top one slides open. */
  const topOpen = state.drawerOpen ? 46 : 0;
  ctx.fillStyle = PALETTE.woodLight;
  roundRectPath(ctx, x + 20, y + 20 - topOpen * 0.4, 170, 70, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 105, y + 55 - topOpen * 0.4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  roundRectPath(ctx, x + 20, y + 102, 170, 66, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 105, y + 135, 8, 0, Math.PI * 2);
  ctx.fill();
  /* The brass winding key waits inside the open drawer. */
  if (state.drawerOpen && !state.keyTaken) {
    const bob = Math.sin(time * 2) * 2;
    ctx.save();
    ctx.translate(x + 105, y + 30 + bob);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -8, 10, 0, Math.PI * 2);
    ctx.moveTo(0, 2);
    ctx.lineTo(0, 22);
    ctx.moveTo(0, 16);
    ctx.lineTo(8, 16);
    ctx.moveTo(0, 22);
    ctx.lineTo(8, 22);
    ctx.stroke();
    ctx.restore();
    radialGlow(ctx, x + 105, y + 30, 40, 'rgba(242, 205, 122, 0.5)', 0.7);
  }
  /* A potted plant on top of the cabinet. */
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(x + 150, y - 4);
  ctx.lineTo(x + 158, y - 34);
  ctx.lineTo(x + 188, y - 34);
  ctx.lineTo(x + 196, y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a7a3f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 173, y - 34);
  ctx.quadraticCurveTo(x + 155, y - 62, x + 150, y - 72);
  ctx.moveTo(x + 173, y - 34);
  ctx.quadraticCurveTo(x + 178, y - 66, x + 192, y - 74);
  ctx.moveTo(x + 173, y - 34);
  ctx.quadraticCurveTo(x + 172, y - 60, x + 173, y - 78);
  ctx.stroke();
}

function drawWorkbench(ctx, state) {
  const x = 700;
  const y = 430;
  /* Bench top and legs. */
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x, y, 480, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 16, y + 26, 18, 150);
  ctx.fillRect(x + 446, y + 26, 18, 150);
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x + 16, y + 120, 448, 14);
  /* Gears, a hammer and a half-built clock scattered on the bench. */
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  [[760, 408, 16], [800, 414, 11]].forEach(([gx, gy, gr]) => {
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
      ctx.lineTo(gx + Math.cos(a) * (gr + 5), gy + Math.sin(a) * (gr + 5));
      ctx.stroke();
    }
  });
  ctx.fillStyle = '#8a6f3f';
  ctx.fillRect(860, 400, 60, 10);
  ctx.fillRect(880, 388, 20, 14);
  /* The oil can, standing on the bench until the player takes it. */
  if (!state.oilTaken) {
    const ox = 980;
    const oy = 396;
    ctx.fillStyle = '#5a5a66';
    roundRectPath(ctx, ox, oy, 34, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#3f3f4a';
    ctx.beginPath();
    ctx.moveTo(ox + 30, oy + 8);
    ctx.lineTo(ox + 52, oy - 6);
    ctx.lineTo(ox + 52, oy + 2);
    ctx.lineTo(ox + 30, oy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e2e38';
    ctx.fillRect(ox + 12, oy - 6, 10, 8);
    ctx.fillStyle = 'rgba(242, 205, 122, 0.9)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', ox + 17, oy + 22);
  }
  /* A small clock face being repaired, and scattered screws. */
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(1100, 412, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  [[1040, 424], [1060, 428], [1020, 420]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawChest(ctx, state, time) {
  const x = 880;
  const y = 545;
  groundShadow(ctx, x + 105, y + 96, 110, 0.5);
  /* Lid: closed, or swung open once the code is right. */
  ctx.fillStyle = PALETTE.woodDark;
  if (state.chestOpen) {
    ctx.save();
    ctx.translate(x + 105, y + 8);
    ctx.rotate(-1.1);
    roundRectPath(ctx, -105, -34, 210, 34, 10);
    ctx.fill();
    ctx.restore();
  } else {
    roundRectPath(ctx, x, y - 26, 210, 40, 12);
    ctx.fill();
  }
  /* Body with iron bands. */
  ctx.fillStyle = PALETTE.woodMid;
  roundRectPath(ctx, x, y + 12, 210, 78, 8);
  ctx.fill();
  ctx.fillStyle = '#3f3f4a';
  ctx.fillRect(x + 30, y + 12, 12, 78);
  ctx.fillRect(x + 168, y + 12, 12, 78);
  /* The lock: three dials while closed, a golden glow once open. */
  if (state.chestOpen) {
    radialGlow(ctx, x + 105, y + 30, 90, 'rgba(255, 217, 138, 0.7)', 0.9);
    ctx.save();
    ctx.translate(x + 105, y + 30);
    const twinkle = 1 + Math.sin(time * 3) * 0.15;
    ctx.scale(twinkle, twinkle);
    ctx.fillStyle = '#ffd98a';
    starPath(ctx, 0, -14, 26, 11);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(-8, 8, 16, 22);
    ctx.restore();
    outlinedText(ctx, 'The Star Lantern!', x + 105, y - 44, 22, PALETTE.accent, 'center');
  } else {
    const shake = state.chestShake > 0 ? Math.sin(time * 40) * 4 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = '#2e2e38';
    roundRectPath(ctx, x + 82, y + 2, 46, 30, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    state.chestDials.forEach((digit, i) => {
      ctx.fillText(String(digit), x + 93 + i * 12, y + 23);
    });
    ctx.restore();
  }
}

function drawRugAndCat(ctx, state, time) {
  /* Round rug under the workbench's light. */
  ctx.fillStyle = PALETTE.rugRed;
  ctx.beginPath();
  ctx.ellipse(420, 612, 190, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(420, 612, 160, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(420, 612, 100, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  /* Miso the cat, curled asleep, tail flicking now and then. */
  const cx = 400;
  const cy = 600;
  const flick = Math.sin(time * 0.7) > 0.92 ? Math.sin(time * 8) * 6 : 0;
  ctx.fillStyle = PALETTE.catGrey;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 34, cy - 8, 16, 0, Math.PI * 2);
  ctx.fill();
  /* Ears. */
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy - 20);
  ctx.lineTo(cx - 38, cy - 32);
  ctx.lineTo(cx - 30, cy - 20);
  ctx.closePath();
  ctx.moveTo(cx - 26, cy - 22);
  ctx.lineTo(cx - 20, cy - 34);
  ctx.lineTo(cx - 14, cy - 21);
  ctx.closePath();
  ctx.fill();
  /* Tail curled around the body. */
  ctx.strokeStyle = PALETTE.catDark;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 40, cy + 6);
  ctx.quadraticCurveTo(cx + 62, cy + 10 + flick, cx + 52, cy - 8 + flick);
  ctx.stroke();
  /* Stripes and a closed, dreaming eye. */
  ctx.strokeStyle = PALETTE.catDark;
  ctx.lineWidth = 2;
  [-20, -8, 4].forEach((dx) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 16);
    ctx.lineTo(cx + dx, cy - 6);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy - 8);
  ctx.quadraticCurveTo(cx - 36, cy - 5, cx - 32, cy - 8);
  ctx.stroke();
  if (state.catPurr > 0) {
    outlinedText(ctx, 'purr...', cx + 10, cy - 34, 15, '#e8dcc8', 'center');
  }
}

function drawTobin(ctx, state, time) {
  const x = 520;
  const feet = 640;
  const breathe = Math.sin(time * 1.4) * 2;
  groundShadow(ctx, x, feet, 70, 0.5);
  /* Long coat and apron. */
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
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 24, feet - 120);
  ctx.lineTo(x - 30, feet - 8);
  ctx.moveTo(x + 24, feet - 120);
  ctx.lineTo(x + 30, feet - 8);
  ctx.stroke();
  /* Arms: one resting, one gesturing toward the bench. */
  ctx.strokeStyle = PALETTE.tobinCoat;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, feet - 180);
  ctx.quadraticCurveTo(x - 58, feet - 140, x - 52, feet - 96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 30, feet - 180);
  ctx.quadraticCurveTo(x + 62, feet - 160, x + 74, feet - 128);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tobinSkin;
  ctx.beginPath();
  ctx.arc(x - 52, feet - 92, 9, 0, Math.PI * 2);
  ctx.arc(x + 76, feet - 126, 9, 0, Math.PI * 2);
  ctx.fill();
  /* Head, beard and flat cap. */
  ctx.fillStyle = PALETTE.tobinSkin;
  ctx.beginPath();
  ctx.arc(x, feet - 218, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.tobinBeard;
  ctx.beginPath();
  ctx.moveTo(x - 28, feet - 210);
  ctx.quadraticCurveTo(x - 30, feet - 168, x, feet - 160);
  ctx.quadraticCurveTo(x + 30, feet - 168, x + 28, feet - 210);
  ctx.quadraticCurveTo(x, feet - 196, x - 28, feet - 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f5a52';
  ctx.beginPath();
  ctx.arc(x, feet - 232, 36, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 40, feet - 236, 80, 8);
  /* Eyes, spectacles and a warm smile. */
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(x - 12, feet - 222, 3, 0, Math.PI * 2);
  ctx.arc(x + 12, feet - 222, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x - 12, feet - 222, 8, 0, Math.PI * 2);
  ctx.arc(x + 12, feet - 222, 8, 0, Math.PI * 2);
  ctx.moveTo(x - 4, feet - 222);
  ctx.lineTo(x + 4, feet - 222);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, feet - 204, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawStairway(ctx, state, time) {
  if (!state.chestOpen) return;
  const x = 1120;
  const y = 470;
  const w = 130;
  const h = 170;
  const glow = 0.5 + Math.sin(time * 2) * 0.15;
  radialGlow(ctx, x + w / 2, y + h / 2, 120, 'rgba(255, 217, 138, 0.5)', glow);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 46);
  ctx.arc(x + w / 2, y + 46, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  /* Golden steps climbing into the light. */
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(x + 20 + i * 6, y + h - 16 - i * 22, w - 40 - i * 12, 10);
  }
  outlinedText(ctx, 'Up to the tower', x + w / 2, y - 18, 16, PALETTE.accent, 'center');
}

function drawHiddenMessage(ctx, state) {
  if (!state.lanternLit || state.screen === 'end') return;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#2c1c08';
  roundRectPath(ctx, 730, 300, 200, 86, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The wall remembers:', 830, 324);
  ctx.fillText('the chest opens to', 830, 346);
  ctx.fillText('the clock\u2019s secret number.', 830, 368);
  ctx.restore();
}

function drawFloor(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, WALL_BOTTOM, SCENE_HEIGHT - WALL_BOTTOM, PALETTE.floorTop, PALETTE.floorBottom);
  ctx.fillRect(0, WALL_BOTTOM, 1280, SCENE_HEIGHT - WALL_BOTTOM);
  ctx.strokeStyle = 'rgba(30,16,6,0.3)';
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
}

/* The whole workshop, painted fresh every frame. */
export function drawWorkshop(ctx, state, time) {
  drawWall(ctx, state);
  drawWindow(ctx, state);
  drawClock(ctx, state, time);
  drawShelfAndLantern(ctx, state, time);
  drawHiddenMessage(ctx, state);
  drawFloor(ctx);
  drawDrawerCabinet(ctx, state, time);
  drawWorkbench(ctx, state);
  drawRugAndCat(ctx, state, time);
  drawChest(ctx, state, time);
  drawStairway(ctx, state, time);
  drawTobin(ctx, state, time);
  /* Dust motes drifting in the lantern light. */
  if (state.lanternLit) {
    ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
    for (let i = 0; i < 12; i += 1) {
      const mx = 950 + ((i * 67 + time * 12) % 260);
      const my = 180 + ((i * 41 + time * 8) % 300);
      ctx.beginPath();
      ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  vignette(ctx, 1280, SCENE_HEIGHT);
}

export function drawTitleOverlay(ctx, state, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 8, 3, 0.55)';
  ctx.fillRect(0, 0, 1280, SCENE_HEIGHT);
  const glow = 0.7 + Math.sin(time * 2) * 0.15;
  radialGlow(ctx, 640, 300, 320, 'rgba(255, 179, 71, 0.4)', glow);
  outlinedText(ctx, 'The Clockmaker\u2019s Lantern', 640, 250, 64, '#ffe9b0', 'center');
  outlinedText(ctx, 'A point-and-click tale of gears, light, one stubborn chest — and the bell tower above', 640, 310, 22, PALETTE.text, 'center');
  ctx.fillStyle = 'rgba(246, 234, 208, 0.9)';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click the things that glow. Talk to Old Tobin. Mind the cat.', 640, 350);
  const pulse = 1 + Math.sin(time * 3) * 0.06;
  ctx.save();
  ctx.translate(640, 430);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = PALETTE.brass;
  roundRectPath(ctx, -140, -30, 280, 60, 30);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.stroke();
  buttonText(ctx, 'Click to begin', 0, 2, 26, '#241a12', 'center');
  ctx.restore();
  ctx.restore();
}

export function drawEndingOverlay(ctx, state) {
  const isTrue = state.endingType === 'true';
  ctx.save();
  ctx.fillStyle = 'rgba(16, 8, 3, 0.6)';
  ctx.fillRect(0, 0, 1280, SCENE_HEIGHT);
  radialGlow(ctx, 640, 320, 340, 'rgba(255, 217, 138, 0.5)', 0.9);
  outlinedText(ctx, isTrue ? 'The True Ending' : 'The End', 640, 210, 72, '#ffe9b0', 'center');
  if (isTrue) {
    outlinedText(ctx, 'The bell rings, the star map burns, and every firefly lights at once.', 640, 282, 22, PALETTE.text, 'center');
    outlinedText(ctx, 'Old Tobin laughs like a boy — the tower has never shone so bright.', 640, 314, 22, PALETTE.text, 'center');
  } else {
    outlinedText(ctx, 'The bell rings out over the rooftops, and the tower sings again.', 640, 282, 22, PALETTE.text, 'center');
    outlinedText(ctx, 'Somewhere above, three fireflies still drift, waiting to light the star map...', 640, 314, 22, PALETTE.text, 'center');
  }
  /* Play statistics: time, clicks, hints, fireflies, puzzles. */
  ctx.fillStyle = 'rgba(246, 234, 208, 0.92)';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center';
  const stats = `Time ${formatPlayTime(state)}   ·   Clicks ${state.clicks}   ·   Hints ${state.hintsUsed}   ·   Fireflies ${firefliesFound(state)}/3   ·   Puzzles ${puzzlesSolved(state)}/7`;
  ctx.fillText(stats, 640, 368);
  ctx.fillStyle = PALETTE.brass;
  roundRectPath(ctx, 540, 410, 200, 56, 28);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.stroke();
  buttonText(ctx, 'Play again', 640, 440, 24, '#241a12', 'center');
  ctx.restore();
}
