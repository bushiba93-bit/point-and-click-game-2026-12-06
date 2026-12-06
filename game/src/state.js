/* Game state: progress flags, inventory, selection, messages and modal panels. */

import { CHEST_CODE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/* A fresh game: the player already carries a pocket watch and a box of matches. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    time: 0,
    frozen: false,
    drawerOpen: false,
    keyTaken: false,
    clockWound: false,
    noteRead: false,
    oilTaken: false,
    lanternOiled: false,
    lanternLit: false,
    chestOpen: false,
    starLanternTaken: false,
    codeKnown: false,
    inventory: ['watch', 'matches'],
    selected: null,
    message: '',
    messageUntil: 0,
    dialogue: null,
    dialogueIndex: 0,
    chestPanel: false,
    chestDials: [0, 0, 0],
    chestShake: 0,
    hover: null,
    hoverVerb: '',
    catPurr: 0,
    windowLooked: false,
    started: false,
  };
}

/* How many of the four chained puzzles are solved. */
export function puzzlesSolved(state) {
  let solved = 0;
  if (state.keyTaken) solved += 1;
  if (state.clockWound) solved += 1;
  if (state.lanternLit) solved += 1;
  if (state.chestOpen) solved += 1;
  return solved;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/* Show a short feedback line at the top of the scene for a few seconds. */
export function say(state, text, seconds) {
  state.message = text;
  state.messageUntil = state.time + (seconds || 4);
}

export function chestCodeMatches(state) {
  return state.chestDials[0] === CHEST_CODE[0]
    && state.chestDials[1] === CHEST_CODE[1]
    && state.chestDials[2] === CHEST_CODE[2];
}
