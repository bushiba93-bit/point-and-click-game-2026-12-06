/* Deterministic screenshot staging: ?shot=tower|play|melody|trueend paints one fixed frame.
 * The cover is the bell tower: Wren, Tobin, the great clock, the gear train, the music
 * box, a firefly, a dialogue line and a full inventory strip, all in one frame. */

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
  if (name === 'tower') {
    /* The cover shot: mid-tower, one gear placed, Wren singing, Tobin talking. */
    state.screen = 'play';
    state.started = true;
    state.scene = 'tower';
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
    state.towerUnlocked = true;
    state.starLanternTaken = true;
    addItem(state, 'starLantern');
    state.chestDials = [4, 7, 2];
    state.towerArrived = true;
    state.gearsTaken.big = true;
    state.gearsTaken.med = true;
    state.nestRevealed = true;
    state.bellRevealed = true;
    addItem(state, 'gearMed');
    state.gearsPlaced = ['gearBig', null, null];
    state.firefliesCaught.a = true;
    addItem(state, 'firefly');
    state.dialogue = [
      'Tobin: One gear seated, and the train already hums. 2 more to go.',
      'Tobin: Big on the left, small on the right — the train only turns when every gear sits in its own slot.',
    ];
    state.dialogueIndex = 1;
    /* No message pill here: it would cover Wren perched on the clock. */
    state.message = '';
    state.messageUntil = 0;
    /* Hover the music box so its glow and tooltip show in the frame. */
    state.hover = { id: 'musicBox', label: 'Music box', verb: 'Play the music box', rect: { x: 955, y: 395, w: 190, h: 130 } };
    window.__mouse = { x: 1050, y: 460 };
    return;
  }
  if (name === 'melody') {
    /* The music-box panel, two notes played right, Wren mid-song. */
    state.screen = 'play';
    state.started = true;
    state.scene = 'tower';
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
    state.towerUnlocked = true;
    state.starLanternTaken = true;
    addItem(state, 'starLantern');
    state.chestDials = [4, 7, 2];
    state.towerArrived = true;
    state.gearsTaken.big = true;
    state.gearsTaken.med = true;
    state.gearsTaken.small = true;
    state.nestRevealed = true;
    state.bellRevealed = true;
    state.gearsPlaced = ['gearBig', 'gearMed', 'gearSmall'];
    state.clockRunning = true;
    state.melodyHeard = true;
    state.melodyProgress = [1, 3];
    state.musicPanel = true;
    state.firefliesCaught.a = true;
    state.firefliesCaught.b = true;
    addItem(state, 'firefly');
    state.message = 'Two notes right! Two more, in Wren\u2019s order...';
    state.messageUntil = 999;
    return;
  }
  if (name === 'trueend') {
    /* The true ending: bell rung, all three fireflies, star map lit, stats filled. */
    state.screen = 'end';
    state.started = true;
    state.scene = 'tower';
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
    state.towerUnlocked = true;
    state.starLanternTaken = true;
    addItem(state, 'starLantern');
    state.chestDials = [4, 7, 2];
    state.towerArrived = true;
    state.gearsTaken.big = true;
    state.gearsTaken.med = true;
    state.gearsTaken.small = true;
    state.nestRevealed = true;
    state.bellRevealed = true;
    state.gearsPlaced = ['gearBig', 'gearMed', 'gearSmall'];
    state.clockRunning = true;
    state.melodyHeard = true;
    state.melodySolved = true;
    state.firefliesCaught = { a: true, b: true, c: true };
    addItem(state, 'firefly');
    state.starMapLit = true;
    state.bellRung = true;
    state.endingType = 'true';
    state.clicks = 87;
    state.hintsUsed = 2;
    state.startedAt = 0;
    state.time = 372;
    state.message = 'The bell rings, the star map burns, and every firefly in the tower lights at once!';
    state.messageUntil = 999;
    return;
  }
  state.screen = 'title';
}
