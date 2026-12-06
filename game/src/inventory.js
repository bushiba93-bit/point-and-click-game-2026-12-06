/* The inventory strip: always visible at the bottom, icons drawn in code. */

import { INVENTORY_Y, PALETTE } from './config.js';
import { playClick } from './audio.js';
import { outlinedText, roundRectPath, starPath } from './render.js';

export const ITEMS = {
  watch: { name: 'Pocket watch', hint: 'Tobin\u2019s old pocket watch' },
  matches: { name: 'Box of matches', hint: 'Strike one to light the lantern' },
  key: { name: 'Brass winding key', hint: 'Fits the wall clock' },
  oil: { name: 'Clock oil', hint: 'Oil the lantern with this' },
  note: { name: 'Folded note', hint: 'Reads: 472 — the chest\u2019s secret' },
  starLantern: { name: 'Star Lantern', hint: 'The prize of the workshop' },
};

const SLOT_SIZE = 48;
const SLOT_GAP = 12;
const STRIP_X = 24;

/* Draw one item's icon inside its slot. */
export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 48;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'watch') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(24, 26, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6ead0';
    ctx.beginPath();
    ctx.arc(24, 26, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 26);
    ctx.lineTo(24, 16);
    ctx.moveTo(24, 26);
    ctx.lineTo(32, 28);
    ctx.stroke();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(24, 8, 5, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8e2f32';
    roundRectPath(ctx, 8, 14, 32, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f6ead0';
    ctx.fillRect(12, 20, 24, 10);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 20);
    ctx.lineTo(16, 30);
    ctx.moveTo(24, 20);
    ctx.lineTo(24, 30);
    ctx.moveTo(32, 20);
    ctx.lineTo(32, 30);
    ctx.stroke();
    ctx.fillStyle = '#c94f2e';
    ctx.beginPath();
    ctx.arc(16, 18, 2.5, 0, Math.PI * 2);
    ctx.arc(24, 18, 2.5, 0, Math.PI * 2);
    ctx.arc(32, 18, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#f2cd7a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(20, 18, 9, 0, Math.PI * 2);
    ctx.moveTo(20, 27);
    ctx.lineTo(20, 42);
    ctx.moveTo(20, 37);
    ctx.lineTo(28, 37);
    ctx.moveTo(20, 42);
    ctx.lineTo(28, 42);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#5a5a66';
    roundRectPath(ctx, 10, 18, 24, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#3f3f4a';
    ctx.beginPath();
    ctx.moveTo(32, 22);
    ctx.lineTo(42, 14);
    ctx.lineTo(42, 20);
    ctx.lineTo(32, 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 22, 34);
  } else if (id === 'note') {
    ctx.fillStyle = '#f6ead0';
    ctx.save();
    ctx.translate(24, 24);
    ctx.rotate(-0.08);
    ctx.fillRect(-13, -16, 26, 32);
    ctx.strokeStyle = '#8a6f3f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-13, -16, 26, 32);
    ctx.fillStyle = '#2c2118';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('472', 0, 4);
    ctx.restore();
  } else if (id === 'starLantern') {
    ctx.fillStyle = '#ffd98a';
    starPath(ctx, 24, 20, 14, 6);
    ctx.fill();
    ctx.strokeStyle = '#9c6f1e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(18, 32, 12, 10);
  }
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1d130c';
  ctx.fillRect(0, INVENTORY_Y, 1280, 72);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, INVENTORY_Y, 1280, 3);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', STRIP_X, INVENTORY_Y + 36);
  state.inventory.forEach((id, i) => {
    const x = 140 + i * (SLOT_SIZE + SLOT_GAP);
    const y = INVENTORY_Y + 8;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2a14' : '#2e1c10';
    roundRectPath(ctx, x, y, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#6b4a2f';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, x, y, SLOT_SIZE);
    if (state.hover === `item:${id}`) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(ITEMS[id].name, x, y - 2);
    }
  });
  /* The selected item's hint, on the right of the strip. */
  if (state.selected && ITEMS[state.selected]) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Selected: ${ITEMS[state.selected].name} — ${ITEMS[state.selected].hint}`, 1256, INVENTORY_Y + 36);
  } else {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item to select it, then click where to use it', 1256, INVENTORY_Y + 36);
  }
  ctx.restore();
}

/* Which inventory slot, if any, holds these coordinates. */
export function itemAt(state, x, y) {
  if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 8 + SLOT_SIZE) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 140 + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_SIZE) return state.inventory[i];
  }
  return null;
}

export function selectItem(state, id) {
  state.selected = state.selected === id ? null : id;
  playClick();
}
