/* Hotspots: what can be clicked, where it is, and what it says on hover. */

import { PALETTE } from './config.js';
import { roundRectPath } from './render.js';

/* Each hotspot names its rectangle, its hover label and verb, and when it shows. */
export function hotspotList(state) {
  const list = [
    {
      id: 'window',
      label: 'Window',
      verb: 'Look outside',
      rect: { x: 58, y: 43, w: 224, h: 209 },
      show: () => true,
    },
    {
      id: 'clock',
      label: 'Wall clock',
      verb: state.clockWound ? 'Read the note' : 'Wind the clock',
      rect: { x: 554, y: 74, w: 172, h: 172 },
      show: () => true,
    },
    {
      id: 'note',
      label: 'Folded note',
      verb: 'Read the note',
      rect: { x: 616, y: 122, w: 56, h: 76 },
      show: () => state.clockWound && !state.noteRead,
    },
    {
      id: 'lantern',
      label: 'Lantern',
      verb: state.lanternLit ? 'Admire the light' : state.lanternOiled ? 'Light it with a match' : 'Oil the lantern',
      rect: { x: 1020, y: 70, w: 70, h: 90 },
      show: () => true,
    },
    {
      id: 'drawer',
      label: 'Drawer',
      verb: state.drawerOpen ? 'Look inside' : 'Open the drawer',
      rect: { x: 90, y: 420, w: 210, h: 190 },
      show: () => true,
    },
    {
      id: 'key',
      label: 'Brass winding key',
      verb: 'Take the key',
      rect: { x: 170, y: 415, w: 50, h: 50 },
      show: () => state.drawerOpen && !state.keyTaken,
    },
    {
      id: 'oil',
      label: 'Oil can',
      verb: 'Take the oil',
      rect: { x: 972, y: 378, w: 62, h: 54 },
      show: () => !state.oilTaken,
    },
    {
      id: 'chest',
      label: 'Locked chest',
      verb: state.chestOpen ? 'Look inside' : 'Open the chest',
      rect: { x: 880, y: 519, w: 210, h: 122 },
      show: () => true,
    },
    {
      id: 'tobin',
      label: 'Old Tobin',
      verb: 'Talk to Tobin',
      rect: { x: 458, y: 380, w: 130, h: 260 },
      show: () => true,
    },
    {
      id: 'cat',
      label: 'Miso the cat',
      verb: 'Pet the cat',
      rect: { x: 340, y: 560, w: 130, h: 60 },
      show: () => true,
    },
  ];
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
