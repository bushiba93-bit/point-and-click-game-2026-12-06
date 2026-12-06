/* Boot and game loop: one painted frame per animation tick, clicks answered at once. */

import { CANVAS_WIDTH, CANVAS_HEIGHT, OBJECTIVE_TEXT, PALETTE } from './config.js';
import { createState, puzzlesSolved, say } from './state.js';
import { drawChestPanel, useHotspot } from './puzzles.js';
import { drawDialogueBox } from './dialogue.js';
import { drawInventory } from './inventory.js';
import { drawHotspotGlow, drawTooltip, hotspotAt, hotspotList } from './hotspots.js';
import { drawEndingOverlay, drawTitleOverlay, drawWorkshop } from './scenes.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { outlinedText, roundRectPath } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = createState();

/* The page's own test hook: the playtest reads the live state through this. */
window.__gameState = state;

function drawHud() {
  /* Objective and puzzle progress across the top. */
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 5, 0.72)';
  roundRectPath(ctx, 330, 8, 620, 30, 15);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Objective: ${OBJECTIVE_TEXT}`, 640, 24);
  const solved = puzzlesSolved(state);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Puzzles solved: ${solved} / 4`, 1264, 24);
  ctx.restore();
  /* The feedback line, while it lasts. */
  if (state.message && state.time < state.messageUntil) {
    ctx.save();
    ctx.font = 'italic 17px Georgia, serif';
    const width = ctx.measureText(state.message).width + 32;
    const x = Math.max(8, (1280 - width) / 2);
    ctx.fillStyle = 'rgba(20, 12, 5, 0.85)';
    roundRectPath(ctx, x, 46, width, 32, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.message, 640, 62);
    ctx.restore();
  }
}

function drawFrame() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawWorkshop(ctx, state, state.time);
  if (state.screen === 'play') {
    drawHud();
    drawHotspotGlow(ctx, state.hover && state.hover.id ? state.hover : null, state.time);
    const mouse = window.__mouse || { x: 0, y: 0 };
    drawTooltip(ctx, state.hover && state.hover.id ? state.hover : null, mouse.x, mouse.y);
    drawDialogueBox(ctx, state);
    drawChestPanel(ctx, state);
  }
  drawInventory(ctx, state);
  if (state.screen === 'title') drawTitleOverlay(ctx, state, state.time);
  if (state.screen === 'end') drawEndingOverlay(ctx, state);
  /* The status line screen readers announce. */
  if (statusLine) {
    statusLine.textContent = `The Clockmaker's Lantern. Puzzles solved: ${puzzlesSolved(state)} of 4. ${state.message}`;
  }
}

function restart() {
  const fresh = createState();
  const frozen = state.frozen;
  Object.assign(state, fresh);
  state.frozen = frozen;
  state.screen = 'play';
  state.started = true;
  say(state, 'A new evening in the workshop. The clock waits, the chest waits...', 4);
}

attachInput(canvas, state, (id) => {
  if (id === '__restart__') {
    restart();
    return;
  }
  const hotspot = hotspotList(state).find((entry) => entry.id === id) || hotspotAt(state, 0, 0);
  if (hotspot) useHotspot(state, hotspot);
});

/* Track the mouse for the tooltip, even when it is not over a hotspot. */
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  window.__mouse = {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);
/* The loop always runs, so clicks still answer on a staged page; a staged page keeps its
 * time frozen, so its frame never changes and the screenshot stays deterministic. */
let last = performance.now();
const tick = (now) => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!state.frozen) state.time += dt;
  if (state.chestShake > 0 && state.time > state.chestShake) state.chestShake = 0;
  if (state.catPurr > 0 && state.time > state.catPurr) state.catPurr = 0;
  drawFrame();
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
