/* The bell tower's puzzles: three loose gears for the great clock, Wren's four-note
 * song on the music box, the bell rope, and three hidden fireflies for the true ending. */

import { FIREFLY_TOTAL, GEAR_ORDER, MELODY_NOTES, TOWER_MELODY } from './config.js';
import { addItem, firefliesFound, hasItem, removeItem, say } from './state.js';
import { playBell, playChime, playChirp, playClockWake, playFirefly, playGear, playMelodyNote, playPickup } from './audio.js';
import { buttonText, outlinedText, roundRectPath } from './render.js';
import { PALETTE } from './config.js';

export const MUSIC_PANEL = { x: 340, y: 110, w: 600, h: 420 };
const BELL_COLORS = ['#c94f2e', '#d9a441', '#4a7a3f', '#4a6a8a'];
const GEAR_NAMES = { gearBig: 'Big gear', gearMed: 'Medium gear', gearSmall: 'Small gear' };

/* Wren sings her four notes one after another; the main loop plays them on time. */
export function startWrenSong(state) {
  state.melodyPlaying = { start: state.time, next: 0 };
  state.melodyHeard = true;
  playChirp();
  say(state, 'Wren sings her dusk song — four notes. Listen well, then play them back.', 5);
}

/* Called every frame while a song plays: sound each note as its moment arrives. */
export function updateMelodyPlayback(state) {
  const playing = state.melodyPlaying;
  if (!playing) return;
  const step = Math.floor((state.time - playing.start) / 0.45);
  if (step >= TOWER_MELODY.length) {
    state.melodyPlaying = null;
    return;
  }
  if (step >= playing.next) {
    playMelodyNote(TOWER_MELODY[step]);
    playing.next = step + 1;
  }
}

/* Which bell is lit right now while Wren sings (for the panel's highlight). */
export function singingBellIndex(state) {
  const playing = state.melodyPlaying;
  if (!playing) return -1;
  const step = Math.floor((state.time - playing.start) / 0.45);
  if (step < 0 || step >= TOWER_MELODY.length) return -1;
  return TOWER_MELODY[step];
}

/* The music box is the tower's memory: Wren's song wakes the bell rope. */
export function useMusicBox(state) {
  if (!state.clockRunning) {
    say(state, 'The music box is silent. Its cylinder only turns when the great clock ticks.', 5);
    return;
  }
  state.musicPanel = true;
  playPickup();
}

function ringBell(state) {
  state.bellRung = true;
  state.endingType = firefliesFound(state) >= FIREFLY_TOTAL ? 'true' : 'good';
  state.musicPanel = false;
  playBell();
  state.screen = 'end';
  if (state.endingType === 'true') {
    say(state, 'The bell rings, the star map burns, and every firefly in the tower lights at once!', 6);
  } else {
    say(state, 'The bell rings out over the rooftops — the tower sings again!', 6);
  }
}

function catchFirefly(state, key) {
  state.firefliesCaught[key] = true;
  playFirefly();
  const found = firefliesFound(state);
  if (found >= FIREFLY_TOTAL) {
    state.starMapLit = true;
    addItem(state, 'firefly');
    say(state, 'The third firefly! The tower\u2019s star map blazes above you — the true ending is yours to ring.', 6);
  } else {
    if (!hasItem(state, 'firefly')) addItem(state, 'firefly');
    say(state, `Caught a firefly! (${found} of ${FIREFLY_TOTAL}) It glows warm in your pocket.`, 5);
  }
}

function takeGear(state, size) {
  state.gearsTaken[size] = true;
  addItem(state, size === 'big' ? 'gearBig' : size === 'med' ? 'gearMed' : 'gearSmall');
  playPickup();
  say(state, `Taken: the ${size} gear. It belongs in the great clock\u2019s train — big left, small right.`, 5);
}

/* Fit a selected gear into the train: each size has its own slot. */
function placeGear(state) {
  const selected = state.selected;
  if (!GEAR_ORDER.includes(selected)) {
    say(state, 'The gear train wants a gear. Select one in your inventory first.', 4);
    return;
  }
  const slot = GEAR_ORDER.indexOf(selected);
  if (state.gearsPlaced[slot]) {
    say(state, 'That slot already holds a gear.', 4);
    return;
  }
  state.gearsPlaced[slot] = selected;
  removeItem(state, selected);
  playGear();
  if (state.gearsPlaced.every((placed) => placed)) {
    state.clockRunning = true;
    playClockWake();
    say(state, 'Click-whirr-click! The gears mesh, the pendulum swings, and the great clock ticks again!', 6);
  } else {
    const placedCount = state.gearsPlaced.filter(Boolean).length;
    say(state, `The ${GEAR_NAMES[selected].toLowerCase()} seats home with a brass thunk. (${placedCount} of 3 gears placed)`, 5);
  }
}

/* What a click on a tower hotspot does, given the selected inventory item. */
export function useTowerHotspot(state, hotspot) {
  switch (hotspot.id) {
    case 'greatClock': {
      if (state.clockRunning) {
        say(state, 'The great clock ticks happily, five minutes to midnight and keeping perfect time.', 4);
      } else {
        const missing = 3 - state.gearsPlaced.filter(Boolean).length;
        say(state, `The great clock is silent — its gear train is missing ${missing} gear${missing === 1 ? '' : 's'}.`, 5);
      }
      return;
    }
    case 'gearTrain': {
      if (state.clockRunning) {
        say(state, 'The three gears turn together, brass on brass, sweet as a song.', 4);
      } else {
        placeGear(state);
      }
      return;
    }
    case 'gearFloor': {
      takeGear(state, 'big');
      return;
    }
    case 'gearNest': {
      takeGear(state, 'med');
      return;
    }
    case 'gearBell': {
      takeGear(state, 'small');
      return;
    }
    case 'nest': {
      if (!state.nestRevealed) {
        state.nestRevealed = true;
        playChirp();
        say(state, 'Wren hops aside — a medium gear was tucked in her nest all along!', 5);
      } else if (!state.gearsTaken.med) {
        say(state, 'The medium gear glints in the nest. Take it.', 4);
      } else {
        say(state, 'Wren\u2019s nest: twigs, one blue button, and the smell of rain.', 4);
      }
      return;
    }
    case 'wren': {
      if (!state.clockRunning) {
        say(state, 'Wren the clockwork sparrow tilts her head. She only sings when the clock ticks.', 5);
      } else if (!state.melodyHeard) {
        startWrenSong(state);
      } else {
        say(state, 'Wren chirps her song again — four notes, patient as ever. Open the music box to play them back.', 5);
      }
      return;
    }
    case 'musicBox': {
      useMusicBox(state);
      return;
    }
    case 'bell': {
      if (!state.bellRevealed) {
        state.bellRevealed = true;
        playChirp();
        say(state, 'Something small glints behind the bell — a gear, wedged in the beam!', 5);
        return;
      }
      if (!state.melodySolved) {
        say(state, 'The bell hangs silent. It will only ring once the tower\u2019s song wakes it.', 5);
        return;
      }
      ringBell(state);
      return;
    }
    case 'fireflyA': {
      catchFirefly(state, 'a');
      return;
    }
    case 'fireflyB': {
      catchFirefly(state, 'b');
      return;
    }
    case 'fireflyC': {
      catchFirefly(state, 'c');
      return;
    }
    case 'stairs': {
      state.scene = 'workshop';
      playPickup();
      say(state, 'Down the warm stairs, back to the workshop and its ticking clock.', 4);
      return;
    }
    case 'tobinTower': {
      /* Dialogue is opened by the shared handler, which then marks the meeting. */
      return 'dialogue';
    }
    default:
      return;
  }
}

/* Clicks inside the music-box panel: hear the song, ring a bell, or close. */
export function useMusicPanel(state, x, y) {
  const panel = MUSIC_PANEL;
  /* Close button. */
  if (x >= panel.x + panel.w - 52 && x <= panel.x + panel.w - 16 && y >= panel.y + 12 && y <= panel.y + 48) {
    state.musicPanel = false;
    return true;
  }
  /* Hear Wren sing. */
  if (x >= panel.x + 170 && x <= panel.x + 430 && y >= panel.y + 96 && y <= panel.y + 140) {
    if (!state.melodyPlaying) startWrenSong(state);
    return true;
  }
  /* The four bells. */
  if (state.melodyPlaying) return true;
  for (let i = 0; i < 4; i += 1) {
    const bx = panel.x + 110 + i * 110;
    if (x >= bx - 44 && x <= bx + 44 && y >= panel.y + 190 && y <= panel.y + 280) {
      playMelodyNote(i);
      const expected = TOWER_MELODY[state.melodyProgress.length];
      if (i === expected) {
        state.melodyProgress.push(i);
        if (state.melodyProgress.length === TOWER_MELODY.length) {
          state.melodySolved = true;
          state.musicPanel = false;
          playChime();
          say(state, 'The last note rings true! The music box lid springs open — and the bell rope drops within reach!', 6);
        }
      } else {
        state.melodyProgress = [];
        state.stuck += 1;
        playChirp();
        say(state, 'A wrong note — the music box sighs and the tune starts over. Listen to Wren again.', 5);
      }
      return true;
    }
  }
  return true;
}

export function drawMusicPanel(ctx, state) {
  if (!state.musicPanel) return;
  const panel = MUSIC_PANEL;
  const singing = singingBellIndex(state);
  ctx.save();
  ctx.fillStyle = 'rgba(16, 8, 3, 0.6)';
  ctx.fillRect(0, 0, 1280, 640);
  ctx.fillStyle = '#241a12';
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  outlinedText(ctx, 'The Music Box', panel.x + panel.w / 2, panel.y + 40, 26, PALETTE.accent, 'center');
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Play Wren\u2019s four notes back, in the order she sings them.', panel.x + panel.w / 2, panel.y + 72);
  /* Hear Wren sing button. */
  ctx.fillStyle = state.melodyPlaying ? '#5a4a2f' : PALETTE.brass;
  roundRectPath(ctx, panel.x + 170, panel.y + 96, 260, 44, 22);
  ctx.fill();
  buttonText(ctx, state.melodyPlaying ? 'Wren is singing…' : '♪  Hear Wren sing', panel.x + 300, panel.y + 119, 20, '#241a12', 'center');
  /* Progress dots: one per note played right. */
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i < state.melodyProgress.length ? PALETTE.accent : '#5a4a2f';
    ctx.beginPath();
    ctx.arc(panel.x + 252 + i * 32, panel.y + 168, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  /* The four bells. */
  for (let i = 0; i < 4; i += 1) {
    const bx = panel.x + 110 + i * 110;
    const by = panel.y + 235;
    const lit = singing === i || state.melodyProgress.includes(i);
    ctx.save();
    if (lit) {
      ctx.shadowColor = BELL_COLORS[i];
      ctx.shadowBlur = 24;
    }
    ctx.fillStyle = BELL_COLORS[i];
    ctx.beginPath();
    ctx.arc(bx, by, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(bx, by, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6ead0';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(MELODY_NOTES[i], bx, by + 1);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('click to ring', bx, by + 62);
  }
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Wrong note? The tune starts over — Wren will sing it again.', panel.x + panel.w / 2, panel.y + 380);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('✕', panel.x + panel.w - 34, panel.y + 32);
  ctx.restore();
}
