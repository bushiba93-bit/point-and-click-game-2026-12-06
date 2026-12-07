/* Hotspots: what can be clicked, where it is, and what it says on hover. */

import { CURSORS, PALETTE } from './config.js';
import { roundRectPath } from './render.js';

/* Each hotspot names its rectangle, its hover label and verb, its cursor kind,
 * and when it shows. The workshop list is the original game; the tower list is new. */
function workshopHotspots(state) {
  return [
    {
      id: 'window',
      label: 'Window',
      verb: 'Look outside',
      cursor: 'look',
      rect: { x: 58, y: 43, w: 224, h: 209 },
      show: () => true,
    },
    {
      id: 'clock',
      label: 'Wall clock',
      verb: state.clockWound ? 'Read the note' : 'Wind the clock',
      cursor: 'use',
      rect: { x: 554, y: 74, w: 172, h: 172 },
      show: () => true,
    },
    {
      id: 'note',
      label: 'Folded note',
      verb: 'Read the note',
      cursor: 'take',
      rect: { x: 616, y: 122, w: 56, h: 76 },
      show: () => state.clockWound && !state.noteRead,
    },
    {
      id: 'lantern',
      label: 'Lantern',
      verb: state.lanternLit ? 'Admire the light' : state.lanternOiled ? 'Light it with a match' : 'Oil the lantern',
      cursor: 'use',
      rect: { x: 1020, y: 70, w: 70, h: 90 },
      show: () => true,
    },
    {
      id: 'drawer',
      label: 'Drawer',
      verb: state.drawerOpen ? 'Look inside' : 'Open the drawer',
      cursor: 'use',
      rect: { x: 90, y: 420, w: 210, h: 190 },
      show: () => true,
    },
    {
      id: 'key',
      label: 'Brass winding key',
      verb: 'Take the key',
      cursor: 'take',
      rect: { x: 170, y: 415, w: 50, h: 50 },
      show: () => state.drawerOpen && !state.keyTaken,
    },
    {
      id: 'oil',
      label: 'Oil can',
      verb: 'Take the oil',
      cursor: 'take',
      rect: { x: 972, y: 378, w: 62, h: 54 },
      show: () => !state.oilTaken,
    },
    {
      id: 'chest',
      label: 'Locked chest',
      verb: state.chestOpen ? 'Look inside' : 'Open the chest',
      cursor: 'use',
      rect: { x: 880, y: 519, w: 210, h: 122 },
      show: () => true,
    },
    {
      id: 'stairs',
      label: 'Glowing stairway',
      verb: 'Climb to the bell tower',
      cursor: 'use',
      rect: { x: 1120, y: 470, w: 130, h: 170 },
      show: () => state.chestOpen,
    },
    {
      id: 'tobin',
      label: 'Old Tobin',
      verb: 'Talk to Tobin',
      cursor: 'talk',
      rect: { x: 458, y: 380, w: 130, h: 260 },
      show: () => true,
    },
    {
      id: 'cat',
      label: 'Miso the cat',
      verb: 'Pet the cat',
      cursor: 'talk',
      rect: { x: 340, y: 560, w: 130, h: 60 },
      show: () => true,
    },
  ];
}

function towerHotspots(state) {
  return [
    {
      id: 'greatClock',
      label: 'The great clock',
      verb: state.clockRunning ? 'Admire the ticking' : 'Look at the silent clock',
      cursor: 'look',
      rect: { x: 545, y: 55, w: 190, h: 190 },
      show: () => true,
    },
    {
      id: 'gearTrain',
      label: 'Gear train',
      verb: state.clockRunning ? 'Watch the gears turn' : 'Fit a gear',
      cursor: 'use',
      rect: { x: 150, y: 280, w: 260, h: 170 },
      show: () => true,
    },
    {
      id: 'gearFloor',
      label: 'Big gear',
      verb: 'Take the big gear',
      cursor: 'take',
      rect: { x: 430, y: 555, w: 60, h: 55 },
      show: () => !state.gearsTaken.big,
    },
    {
      id: 'nest',
      label: 'Sparrow\u2019s nest',
      verb: state.nestRevealed ? 'Look in the nest' : 'Peek in the nest',
      cursor: 'look',
      rect: { x: 290, y: 55, w: 120, h: 85 },
      show: () => true,
    },
    {
      id: 'gearNest',
      label: 'Medium gear',
      verb: 'Take the medium gear',
      cursor: 'take',
      rect: { x: 320, y: 60, w: 60, h: 50 },
      show: () => state.nestRevealed && !state.gearsTaken.med,
    },
    {
      id: 'wren',
      label: 'Wren the sparrow',
      verb: state.clockRunning ? 'Ask Wren to sing' : 'Talk to Wren',
      cursor: 'talk',
      rect: { x: 595, y: 25, w: 90, h: 75 },
      show: () => true,
    },
    {
      id: 'bell',
      label: 'The tower bell',
      verb: state.melodySolved ? 'Ring the bell!' : 'Look at the bell',
      cursor: 'use',
      rect: { x: 1000, y: 35, w: 160, h: 150 },
      show: () => true,
    },
    {
      id: 'gearBell',
      label: 'Small gear',
      verb: 'Take the small gear',
      cursor: 'take',
      rect: { x: 995, y: 128, w: 46, h: 44 },
      show: () => state.bellRevealed && !state.gearsTaken.small,
    },
    {
      id: 'musicBox',
      label: 'Music box',
      verb: state.clockRunning ? 'Play the music box' : 'Look at the music box',
      cursor: 'use',
      rect: { x: 955, y: 395, w: 190, h: 130 },
      show: () => true,
    },
    {
      id: 'fireflyA',
      label: 'Firefly',
      verb: 'Catch the firefly',
      cursor: 'take',
      rect: { x: 70, y: 280, w: 50, h: 50 },
      show: () => !state.firefliesCaught.a,
    },
    {
      id: 'fireflyB',
      label: 'Firefly',
      verb: 'Catch the firefly',
      cursor: 'take',
      rect: { x: 680, y: 45, w: 50, h: 50 },
      show: () => !state.firefliesCaught.b,
    },
    {
      id: 'fireflyC',
      label: 'Firefly',
      verb: 'Catch the firefly',
      cursor: 'take',
      rect: { x: 950, y: 160, w: 50, h: 50 },
      show: () => !state.firefliesCaught.c,
    },
    {
      id: 'stairs',
      label: 'Stairs down',
      verb: 'Go back to the workshop',
      cursor: 'use',
      rect: { x: 55, y: 465, w: 135, h: 175 },
      show: () => true,
    },
    {
      id: 'tobinTower',
      label: 'Old Tobin',
      verb: 'Talk to Tobin',
      cursor: 'talk',
      rect: { x: 495, y: 380, w: 130, h: 260 },
      show: () => true,
    },
  ];
}

export function hotspotList(state) {
  const list = state.scene === 'tower' ? towerHotspots(state) : workshopHotspots(state);
  return list.filter((hotspot) => hotspot.show());
}

export function hotspotAt(state, x, y) {
  const list = hotspotList(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const rect = list[i].rect;
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return list[i];
  }
  return null;
}

/* The cursor says what the hotspot will do: talk, take, use or look. */
export function cursorForHotspot(hotspot) {
  if (!hotspot) return 'default';
  return CURSORS[hotspot.cursor] || 'pointer';
}

/* A warm glowing outline around the hotspot under the mouse. */
export function drawHotspotGlow(ctx, hotspot, time) {
  if (!hotspot) return;
  const rect = hotspot.rect;
  const pulse = 0.55 + Math.sin(time * 4) * 0.2;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  ctx.shadowColor = PALETTE.lanternGlow;
  ctx.shadowBlur = 14;
  roundRectPath(ctx, rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 12);
  ctx.stroke();
  ctx.restore();
}

/* The floating label that names the hotspot and its verb. */
export function drawTooltip(ctx, hotspot, x, y) {
  if (!hotspot) return;
  const text = `${hotspot.verb} — ${hotspot.label}`;
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const width = ctx.measureText(text).width + 24;
  const tx = Math.max(8, Math.min(1280 - width - 8, x + 14));
  const ty = Math.max(8, y - 38);
  ctx.fillStyle = 'rgba(20, 12, 5, 0.92)';
  roundRectPath(ctx, tx, ty, width, 30, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, tx + 12, ty + 16);
  ctx.restore();
}
