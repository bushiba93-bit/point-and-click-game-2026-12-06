/* Progressive hints: Tobin answers more plainly the longer the player is stuck.
 * Every failed try (a refusal, a wrong gear, a wrong note, a wrong code) adds to
 * state.stuck; talking to Tobin then appends one hint line, and the hint's level
 * grows with the stuck count: vague first, then direct, then explicit. */

import { firefliesFound, gearsFound } from './state.js';

/* Which puzzle the player is standing in front of, for the hint to answer. */
export function currentStage(state) {
  if (state.scene === 'tower') {
    if (state.melodySolved) return 'bell';
    if (state.clockRunning) return 'melody';
    if (state.gearsPlaced.some((slot) => slot)) return 'gears-place';
    if (gearsFound(state) > 0) return 'gears-place';
    return 'gears-find';
  }
  if (state.chestOpen) return 'stairs';
  if (state.lanternLit) return 'chest-code';
  if (state.noteRead) return 'lantern-match';
  if (state.clockWound) return 'lantern-oil';
  if (state.keyTaken) return 'clock-wind';
  if (state.drawerOpen) return 'clock-key';
  return 'drawer';
}

/* Level 1 hints nudge, level 2 points, level 3 names the exact clicks. */
const HINTS = {
  'drawer': [
    'Tobin (hint): The drawer has been sticking since the winter. Give it a pull — things hide in drawers.',
    'Tobin (hint): That cabinet drawer on the left, friend. Open it and see what glints inside.',
    'Tobin (hint): Click the drawer on the left cabinet. Something brass is waiting in there.',
  ],
  'clock-key': [
    'Tobin (hint): A brass key, warm from the drawer. Keys open clocks, in my experience.',
    'Tobin (hint): Take the key from the open drawer, then click the wall clock with it in your pocket.',
    'Tobin (hint): Click the glinting key inside the open drawer, then click the big wall clock.',
  ],
  'clock-wind': [
    'Tobin (hint): The clock wants winding, and you carry its key. The two were made for each other.',
    'Tobin (hint): Click the wall clock while you carry the brass key.',
    'Tobin (hint): Click the wall clock. You already have the key — just click the clock.',
  ],
  'lantern-oil': [
    'Tobin (hint): The lantern on the shelf is dry as old bread. Oil loosens old things.',
    'Tobin (hint): There is an oil can on the workbench. Take it, then use it on the lantern.',
    'Tobin (hint): Click the oil can on the workbench to take it, select it in your inventory, then click the lantern.',
  ],
  'lantern-match': [
    'Tobin (hint): The lantern is oiled and ready. It only wants a little flame now.',
    'Tobin (hint): You carry matches, friend. Select the matchbox, then click the lantern.',
    'Tobin (hint): Click the matchbox in your inventory to select it, then click the lantern on the shelf.',
  ],
  'chest-code': [
    'Tobin (hint): Three dials, three numbers — and the clock knew a number, did it not?',
    'Tobin (hint): Read the note from the clock again: 472. Set the chest dials to 4, 7, 2.',
    'Tobin (hint): Click the chest, turn the dials to 4, then 7, then 2, and press Try the lock.',
  ],
  'stairs': [
    'Tobin (hint): The Star Lantern\u2019s light found the stairway, up on the right. The tower has waited long enough.',
    'Tobin (hint): Climb the glowing stairway on the right wall. The bell tower is up there.',
    'Tobin (hint): Click the lit stairway door on the right side of the workshop to climb to the tower.',
  ],
  'gears-find': [
    'Tobin (hint): Three gears are missing from the great clock\u2019s train. One lies on the floor; the others hide where birds and bells keep things.',
    'Tobin (hint): Pick up the gear on the tower floor. Then look in the sparrow\u2019s nest — and behind the bell.',
    'Tobin (hint): Click the gear on the floor, click the nest to find the second, then click the bell to find the third.',
  ],
  'gears-place': [
    'Tobin (hint): Gears fit the train by size: big on the left, small on the right. Select one in your inventory, then click the train.',
    'Tobin (hint): Select a gear in your inventory, then click the empty slot of its size on the gear train — big left, medium middle, small right.',
    'Tobin (hint): Click a gear in your inventory to select it, then click the gear train. Big gear left, medium middle, small right.',
  ],
  'melody': [
    'Tobin (hint): Wren knows the tower\u2019s song. Ask her to sing, then play it back on the music box.',
    'Tobin (hint): Open the music box, press Hear Wren sing, listen to the four notes, then click the bells in the same order.',
    'Tobin (hint): Click the music box, press Hear Wren sing, then click the bells in the order she sings: E, A, C, G.',
  ],
  'bell': [
    'Tobin (hint): The tower is awake and the rope hangs ready. Ring the bell, and let the whole town hear it.',
    'Tobin (hint): The bell rope is ready now. Click the big bell at the top right.',
    'Tobin (hint): Click the bell. That is the ending — unless a firefly or two still waits to be caught first.',
  ],
};

/* The hint line for this stage at this stuck level (1-3). */
export function hintFor(state) {
  const stage = currentStage(state);
  const level = Math.min(3, Math.max(1, Math.floor(state.stuck / 2)));
  const lines = HINTS[stage] || HINTS.drawer;
  return lines[level - 1];
}

/* Tobin offers a hint once the player has stumbled twice or more. */
export function shouldHint(state) {
  return state.stuck >= 2;
}

/* Fireflies are the optional collection: three of them unlock the true ending. */
export function fireflyHint(state) {
  const found = firefliesFound(state);
  if (found >= 3) return 'Tobin: Three fireflies! The star map burns bright above us. Ring the bell now — this will be the true ending.';
  if (found === 2) return 'Tobin: Two fireflies caught. One more glows somewhere in the tower — look high, near the bell.';
  if (found === 1) return 'Tobin: One firefly in your pocket. Two more hide in the tower: one behind the curtain, one up in the rafters.';
  return 'Tobin: See those little lights drifting? Fireflies. Catch all three and the tower will show you its star map.';
}
