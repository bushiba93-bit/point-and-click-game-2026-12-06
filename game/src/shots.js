/* Deterministic screenshot staging: ?shot=start|play|end paints one fixed frame. */

import { createState } from './state.js';
import { addItem } from './state.js';

/* Set `state` to the named scene, synchronously, so the frame never changes. */
export function stageShot(name, state) {
  const fresh = createState();
  Object.assign(state, fresh);
  state.frozen = true;
  state.time = 1.0;
  if (name === 'play') {
    state.screen = 'play';
    state.started = true;
    state.drawerOpen = true;
    state.keyTaken = true;
    addItem(state, 'key');
    state.clockWound = true;
    state.noteRead = true;
    state.codeKnown = true;
    addItem(state, 'note');
    state.oilTaken = true;
    addItem(state, 'oil');
    state.dialogue = [
      'Tobin: A note, you say? In my own clock? I must have hidden it there myself and clean forgotten.',
      'Tobin: 472... yes, that rings a bell, like a chime I lost years ago. That is the chest\u2019s secret, if I am any judge.',
      'Tobin: But the chest is stubborn, and the workshop is dark. Light the lantern first — the wall will show you the rest.',
    ];
    state.dialogueIndex = 1;
    state.message = 'The note reads: “472 — the chest’s secret.” The chest has three dials...';
    state.messageUntil = 999;
    return;
  }
  if (name === 'end') {
    state.screen = 'end';
    state.started = true;
    state.drawerOpen = true;
    state.keyTaken = true;
    addItem(state, 'key');
    state.clockWound = true;
    state.noteRead = true;
    state.codeKnown = true;
    addItem(state, 'note');
    state.oilTaken = true;
    addItem(state, 'oil');
    state.lanternOiled = true;
    state.lanternLit = true;
    state.chestOpen = true;
    addItem(state, 'starLantern');
    state.chestDials = [4, 7, 2];
    state.message = 'Click! The chest swings open — the Star Lantern is inside, glowing like a captured star!';
    state.messageUntil = 999;
    return;
  }
  state.screen = 'title';
}
