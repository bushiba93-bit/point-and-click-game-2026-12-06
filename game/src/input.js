/* Mouse handling: hover tooltips, pointer cursor, and click dispatch. */

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { hotspotAt } from './hotspots.js';
import { itemAt, selectItem } from './inventory.js';
import { advanceDialogue, DIALOGUE_BOX } from './dialogue.js';
import { useChestPanel } from './puzzles.js';
import { playClick } from './audio.js';

/* Map a pointer event to the game's 1280x720 coordinates. */
export function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function inside(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

/* Wire the canvas up: hover tracking, cursor, and clicks. Returns nothing. */
export function attachInput(canvas, state, onHotspot) {
  const hoverState = { x: 0, y: 0 };

  canvas.addEventListener('mousemove', (event) => {
    const pos = toGameCoords(canvas, event);
    hoverState.x = pos.x;
    hoverState.y = pos.y;
    if (state.screen !== 'play') {
      canvas.style.cursor = 'pointer';
      state.hover = null;
      return;
    }
    if (state.chestPanel) {
      canvas.style.cursor = 'pointer';
      state.hover = null;
      return;
    }
    const item = itemAt(state, pos.x, pos.y);
    if (item) {
      state.hover = `item:${item}`;
      canvas.style.cursor = 'pointer';
      return;
    }
    const hotspot = hotspotAt(state, pos.x, pos.y);
    if (hotspot) {
      state.hover = hotspot;
      state.hoverVerb = hotspot.verb;
      canvas.style.cursor = 'pointer';
    } else {
      state.hover = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('click', (event) => {
    const pos = toGameCoords(canvas, event);
    if (state.screen === 'title') {
      state.screen = 'play';
      state.started = true;
      playClick();
      return;
    }
    if (state.screen === 'end') {
      /* The Play again button. */
      if (pos.x >= 540 && pos.x <= 740 && pos.y >= 410 && pos.y <= 466) {
        onHotspot('__restart__');
      }
      return;
    }
    if (state.chestPanel) {
      useChestPanel(state, pos.x, pos.y);
      return;
    }
    if (state.dialogue) {
      if (inside(DIALOGUE_BOX, pos.x, pos.y)) advanceDialogue(state);
      return;
    }
    const item = itemAt(state, pos.x, pos.y);
    if (item) {
      selectItem(state, item);
      return;
    }
    const hotspot = hotspotAt(state, pos.x, pos.y);
    if (hotspot) {
      playClick();
      onHotspot(hotspot.id);
    }
  });

  return hoverState;
}
