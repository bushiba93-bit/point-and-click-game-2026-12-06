/* The Clockmaker's Lantern: shared constants and the painted palette. */

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const SCENE_HEIGHT = 640;
export const INVENTORY_Y = 648;
export const INVENTORY_HEIGHT = 64;

/* The chest's secret number, printed on the folded note inside the clock. */
export const CHEST_CODE = [4, 7, 2];

/* Wren's dusk song: the order of the four music-box bells (0-3, left to right). */
export const TOWER_MELODY = [1, 3, 0, 2];
export const MELODY_NOTES = ['C', 'E', 'G', 'A'];
export const MELODY_FREQS = [523, 659, 784, 880];

/* The tower's three loose gears, big to small, and the slots they belong in. */
export const GEAR_ORDER = ['gearBig', 'gearMed', 'gearSmall'];
export const FIREFLY_TOTAL = 3;

/* Cursor per interaction kind, so the pointer says what will answer. */
export const CURSORS = {
  talk: 'pointer',
  take: 'grab',
  use: 'crosshair',
  look: 'help',
};

export const PALETTE = {
  wallTop: '#5a3d2b',
  wallBottom: '#3c2718',
  floorTop: '#6b4a2f',
  floorBottom: '#4a2f1c',
  woodDark: '#2e1c10',
  woodMid: '#7a5233',
  woodLight: '#a97c50',
  brass: '#d9a441',
  brassDark: '#9c6f1e',
  brassLight: '#f2cd7a',
  clockFace: '#f6ead0',
  clockInk: '#2c2118',
  lanternGlass: '#ffd98a',
  lanternGlow: '#ffb347',
  duskSky: '#2b2a55',
  duskHorizon: '#e07840',
  rugRed: '#8e2f32',
  rugGold: '#d9a441',
  catGrey: '#8d8578',
  catDark: '#5f584d',
  tobinCoat: '#3f5a52',
  tobinApron: '#c9b48a',
  tobinSkin: '#e8b98a',
  tobinBeard: '#e8e0d0',
  /* The bell tower: cold stone, moonlight and brass. */
  stoneTop: '#4a4450',
  stoneBottom: '#2c2833',
  stoneLine: '#1e1a24',
  moonlight: '#cfd8ff',
  nightSky: '#141a38',
  nightHorizon: '#3a2a55',
  gearBrass: '#c9973f',
  wrenBrown: '#8a5a34',
  wrenBelly: '#e8c88a',
  bellGold: '#d9a441',
  firefly: '#c8ff7a',
  ink: '#241a12',
  paper: '#f6ead0',
  panel: '#1d130c',
  panelEdge: '#d9a441',
  text: '#f6ead0',
  textDim: '#cbb693',
  accent: '#ffd98a',
};

export const OBJECTIVE_TEXT = 'Find a way to light the workshop';

/* What the top bar says once the player climbs to the bell tower. */
export function towerObjective(state) {
  if (!state.gearsPlaced.every((slot) => slot)) return 'Repair the great clock: fit its three gears';
  if (!state.melodySolved) return 'Learn Wren\u2019s song, then play it on the music box';
  if (!state.bellRung) return 'Ring the tower bell';
  return 'The tower sings again';
}
