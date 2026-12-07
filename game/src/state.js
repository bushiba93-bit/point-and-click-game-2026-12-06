/* Game state: progress flags, inventory, selection, messages and modal panels. */

import { CHEST_CODE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const SCENE_WORKSHOP = 'workshop';
export const SCENE_TOWER = 'tower';

/* A fresh game: the player already carries a pocket watch and a box of matches. */
export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: SCENE_WORKSHOP,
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
    /* The bell tower, unlocked by the Star Lantern's light. */
    towerUnlocked: false,
    towerArrived: false,
    gearsTaken: { big: false, med: false, small: false },
    nestRevealed: false,
    bellRevealed: false,
    gearsPlaced: [null, null, null],
    clockRunning: false,
    melodyHeard: false,
    melodyPlaying: null,
    melodyProgress: [],
    melodySolved: false,
    musicPanel: false,
    firefliesCaught: { a: false, b: false, c: false },
    starMapLit: false,
    bellRung: false,
    endingType: null,
    /* Play statistics, shown on the ending screen. */
    clicks: 0,
    hintsUsed: 0,
    stuck: 0,
    startedAt: 0,
  };
}

/* How many of the seven chained puzzles are solved. */
export function puzzlesSolved(state) {
  let solved = 0;
  if (state.keyTaken) solved += 1;
  if (state.clockWound) solved += 1;
  if (state.lanternLit) solved += 1;
  if (state.chestOpen) solved += 1;
  if (state.gearsPlaced.every((slot) => slot)) solved += 1;
  if (state.melodySolved) solved += 1;
  if (state.bellRung) solved += 1;
  return solved;
}

export function firefliesFound(state) {
  return Object.values(state.firefliesCaught).filter(Boolean).length;
}

export function gearsFound(state) {
  return Object.values(state.gearsTaken).filter(Boolean).length;
}

/* Seconds of play since the title screen was left. */
export function playSeconds(state) {
  return Math.max(0, state.time - state.startedAt);
}

export function formatPlayTime(state) {
  const total = Math.floor(playSeconds(state));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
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
