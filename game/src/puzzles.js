/* The puzzle chain: drawer, key, clock, note, oil, lantern, chest code. */

import { addItem, chestCodeMatches, hasItem, say } from './state.js';
import { playChime, playClunk, playLanternLit, playMatchStrike, playPickup, playPurr, playUnlock } from './audio.js';
import { openDialogue } from './dialogue.js';
import { buttonText, outlinedText, roundRectPath, wrappedText } from './render.js';
import { PALETTE } from './config.js';

export const CHEST_PANEL = { x: 390, y: 150, w: 500, h: 340 };

/* What a click on a hotspot does, given the selected inventory item. */
export function useHotspot(state, hotspot) {
  const selected = state.selected;
  switch (hotspot.id) {
    case 'window': {
      state.windowLooked = true;
      say(state, 'Dusk settles over the rooftops. Somewhere out there, the stars are waking up.', 5);
      return;
    }
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        playPickup();
        say(state, 'The drawer sticks, then slides open. Something brass glints inside!', 4);
      } else if (!state.keyTaken) {
        say(state, 'There is a brass winding key inside the drawer. Take it.', 4);
      } else {
        say(state, 'The drawer is empty now, except for a smell of cedar and old paper.', 4);
      }
      return;
    }
    case 'key': {
      state.keyTaken = true;
      addItem(state, 'key');
      playPickup();
      say(state, 'Taken: a brass winding key, warm from the drawer. It must fit the wall clock.', 5);
      return;
    }
    case 'clock': {
      if (state.clockWound) {
        if (!state.noteRead) {
          say(state, 'The clock face hangs open. A folded note is tucked inside.', 4);
        } else {
          say(state, 'The clock ticks happily, keeping perfect time at last.', 4);
        }
        return;
      }
      if (!hasItem(state, 'key')) {
        state.stuck += 1;
        say(state, 'The clock has stopped. Its winding hole wants a brass key — check the drawer.', 5);
        return;
      }
      state.clockWound = true;
      playChime();
      say(state, 'The key turns! The clock chimes, and its face swings open — a note is hidden inside!', 5);
      return;
    }
    case 'note': {
      state.noteRead = true;
      state.codeKnown = true;
      addItem(state, 'note');
      playPickup();
      say(state, 'The note reads: “472 — the chest’s secret.” The chest has three dials...', 6);
      return;
    }
    case 'oil': {
      state.oilTaken = true;
      addItem(state, 'oil');
      playPickup();
      say(state, 'Taken: a can of fine clock oil. The lantern’s hinge looks stiff and dry.', 5);
      return;
    }
    case 'lantern': {
      if (state.lanternLit) {
        say(state, 'The lantern burns warm and steady. The whole workshop glows.', 4);
        return;
      }
      if (!state.lanternOiled) {
        if (selected === 'oil') {
          state.lanternOiled = true;
          playPickup();
          say(state, 'You oil the lantern’s hinge and wick. Now it needs a flame — a match would do.', 5);
        } else {
          state.stuck += 1;
          say(state, 'The lantern is dry and stiff. It needs oil before it will light.', 4);
        }
        return;
      }
      if (selected === 'matches') {
        state.lanternLit = true;
        playMatchStrike();
        playLanternLit();
        say(state, 'The match catches! Warm light spills across the workshop — and the wall shows a hidden message!', 6);
      } else {
        state.stuck += 1;
        say(state, 'The lantern is oiled and ready. Light it with a match.', 4);
      }
      return;
    }
    case 'chest': {
      if (state.chestOpen) {
        say(state, 'The chest stands open, empty now — its Star Lantern is yours. The stairway glows on the right.', 4);
        return;
      }
      if (!state.codeKnown) {
        state.stuck += 1;
        say(state, 'Locked tight. Three little dials, and no combination yet. The clock may know something.', 5);
        return;
      }
      state.chestPanel = true;
      playClunk();
      return;
    }
    case 'stairs': {
      /* The Star Lantern's light found the way up to the bell tower. */
      state.scene = 'tower';
      playPickup();
      say(state, 'Up the glowing stairway — the bell tower smells of rain, stone and old brass.', 5);
      return;
    }
    case 'tobin': {
      openDialogue(state);
      return;
    }
    case 'cat': {
      state.catPurr = state.time + 3;
      playPurr();
      say(state, 'Miso purrs and kneads the rug, unimpressed by your quest.', 4);
      return;
    }
    default:
      return;
  }
}

/* Clicks inside the chest dial panel: turn a dial, or try the lock. */
export function useChestPanel(state, x, y) {
  const panel = CHEST_PANEL;
  /* Close button. */
  if (x >= panel.x + panel.w - 52 && x <= panel.x + panel.w - 16 && y >= panel.y + 12 && y <= panel.y + 48) {
    state.chestPanel = false;
    return true;
  }
  /* The three dials. */
  for (let i = 0; i < 3; i += 1) {
    const dx = panel.x + 110 + i * 110;
    if (x >= dx - 42 && x <= dx + 42 && y >= panel.y + 130 && y <= panel.y + 210) {
      state.chestDials[i] = (state.chestDials[i] + 1) % 10;
      playPickup();
      return true;
    }
  }
  /* The try-the-lock button. */
  if (x >= panel.x + 150 && x <= panel.x + 350 && y >= panel.y + 250 && y <= panel.y + 300) {
    if (chestCodeMatches(state)) {
      state.chestOpen = true;
      state.chestPanel = false;
      state.towerUnlocked = true;
      state.starLanternTaken = true;
      addItem(state, 'starLantern');
      playUnlock();
      /* No ending yet: the lantern's light reveals the stairway to the bell tower. */
      say(state, 'Click! The chest swings open — the Star Lantern is inside! Its light finds a stairway on the right wall!', 6);
    } else {
      state.chestShake = state.time + 0.6;
      state.stuck += 1;
      playClunk();
      say(state, `The lock rattles and holds. ${state.chestDials.join('')} is not the combination.`, 4);
    }
    return true;
  }
  return true;
}

export function drawChestPanel(ctx, state) {
  if (!state.chestPanel) return;
  const panel = CHEST_PANEL;
  const shake = state.chestShake > state.time ? Math.sin(state.time * 40) * 5 : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 8, 3, 0.6)';
  ctx.fillRect(0, 0, 1280, 640);
  ctx.translate(shake, 0);
  ctx.fillStyle = '#241a12';
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  outlinedText(ctx, 'The Locked Chest', panel.x + panel.w / 2, panel.y + 40, 26, PALETTE.accent, 'center');
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click a dial to turn it. The note in the clock knows the number.', panel.x + panel.w / 2, panel.y + 72);
  for (let i = 0; i < 3; i += 1) {
    const dx = panel.x + 110 + i * 110;
    const dy = panel.y + 170;
    ctx.fillStyle = '#f6ead0';
    roundRectPath(ctx, dx - 42, dy - 40, 84, 80, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    buttonText(ctx, String(state.chestDials[i]), dx, dy + 2, 44, '#241a12', 'center');
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(dx - 10, dy - 52);
    ctx.lineTo(dx + 10, dy - 52);
    ctx.lineTo(dx, dy - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('click to turn', dx, dy + 62);
  }
  ctx.fillStyle = PALETTE.brass;
  roundRectPath(ctx, panel.x + 150, panel.y + 250, 200, 50, 25);
  ctx.fill();
  buttonText(ctx, 'Try the lock', panel.x + 250, panel.y + 276, 22, '#241a12', 'center');
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('✕', panel.x + panel.w - 34, panel.y + 32);
  ctx.restore();
}
