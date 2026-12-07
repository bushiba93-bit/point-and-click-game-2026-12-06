/* Old Tobin's dialogue: he remembers everything the player has done. */

import { PALETTE } from './config.js';
import { playDialogue } from './audio.js';
import { roundRectPath, wrappedText } from './render.js';
import { fireflyHint, hintFor, shouldHint } from './hints.js';

export const DIALOGUE_BOX = { x: 240, y: 452, w: 800, h: 150 };

/* One line set per stage of the story; the game picks the latest the player earned. */
function dialogueLines(state) {
  if (state.scene === 'tower') {
    if (state.melodySolved) {
      return [
        'Tobin: The song is played, the rope hangs ready. Ring the bell, friend — the whole town is listening.',
        'Tobin: And if you caught every firefly first... well. The tower keeps a star map for those who do.',
      ];
    }
    if (state.clockRunning) {
      return [
        'Tobin: Hear that? My great clock, ticking again after twenty silent years!',
        'Tobin: Now Wren will sing. Ask her — then play her four notes back on the music box, in her order.',
        'Tobin: The bells on the box are marked C, E, G and A. Her song is short; your ears are good.',
      ];
    }
    if (state.gearsPlaced.some((slot) => slot)) {
      const placed = state.gearsPlaced.filter(Boolean).length;
      return [
        `Tobin: ${placed} gear${placed === 1 ? '' : 's'} seated, and the train already hums. ${3 - placed} more to go.`,
        'Tobin: Big on the left, small on the right — the train only turns when every gear sits in its own slot.',
      ];
    }
    if (!state.towerArrived) {
      return [
        'Tobin: The bell tower! I have not climbed these stairs since my knees were young.',
        'Tobin: The great clock up there has stood silent since 1903 — three of its gears are missing, scattered where birds and bells keep things.',
        'Tobin: And see those little lights drifting? Fireflies. Catch all three, and the tower will show you something rare.',
      ];
    }
    return [
      'Tobin: Three gears, one song, one bell. That is the whole tower, and it is quite enough.',
      'Tobin: The big gear lies on the floor. The nest and the bell are keeping the other two — go and ask them nicely.',
    ];
  }
  if (state.chestOpen) {
    return [
      'Tobin: There it shines! The Star Lantern, lit at last. You did what forty years of clockmakers could not.',
      'Tobin: And look — its light found the stairway! Up on the right wall, glowing. The bell tower waits above us.',
      'Tobin: Take the lantern, climb the stairs, and mind the gears. The great clock has been silent since 1903.',
    ];
  }
  if (state.lanternLit) {
    return [
      'Tobin: Oh! Oh, look at that light! I had forgotten the wall could remember things.',
      'Tobin: It says the chest opens to the clock\u2019s secret number. And you already read the note in the clock, didn\u2019t you?',
      'Tobin: Three dials, three numbers. Turn them gently — the lock is older than I am.',
    ];
  }
  if (state.noteRead) {
    return [
      'Tobin: A note, you say? In my own clock? I must have hidden it there myself and clean forgotten.',
      'Tobin: 472... yes, that rings a bell, like a chime I lost years ago. That is the chest\u2019s secret, if I am any judge.',
      'Tobin: But the chest is stubborn, and the workshop is dark. Light the lantern first — the wall will show you the rest.',
    ];
  }
  if (state.clockWound) {
    return [
      'Tobin: Did you hear that? My clock, singing again after all these years!',
      'Tobin: Look — its face swung open! There is something tucked inside. Take a look, go on.',
    ];
  }
  if (state.keyTaken) {
    return [
      'Tobin: A brass winding key! You found it in the drawer, did you? Clever hands.',
      'Tobin: That key fits the wall clock, and the clock has not ticked in twenty years. Wind it, and mind the chime.',
    ];
  }
  if (state.drawerOpen) {
    return [
      'Tobin: The drawer! I wedged that drawer shut myself, back when the gears kept escaping.',
      'Tobin: Something brass is glinting in there. Take it — a clockmaker shares his tools.',
    ];
  }
  return [
    'Tobin: Ah, a visitor! Mind the gears underfoot. I am Tobin, keeper of this workshop and its one stubborn clock.',
    'Tobin: The workshop sits dark, the clock sits still, and my old chest sits locked. A shame, on such a fine dusk.',
    'Tobin: Poke around, friend. The drawer, the bench, the lantern on the shelf — everything here has a story, if you ask it nicely.',
  ];
}

export function openDialogue(state) {
  const lines = dialogueLines(state);
  /* A stuck player gets a hint line, plainer the longer they have struggled. */
  if (shouldHint(state)) {
    lines.push(hintFor(state));
    state.hintsUsed += 1;
  }
  /* In the tower, Tobin also keeps count of the fireflies for you. */
  if (state.scene === 'tower' && !state.bellRung) {
    lines.push(fireflyHint(state));
  }
  state.dialogue = lines;
  state.dialogueIndex = 0;
  playDialogue();
}

/* Advance the open dialogue, or close it when the last line is read. */
export function advanceDialogue(state) {
  if (!state.dialogue) return;
  if (state.dialogueIndex < state.dialogue.length - 1) {
    state.dialogueIndex += 1;
    playDialogue();
  } else {
    state.dialogue = null;
    state.dialogueIndex = 0;
  }
}

export function drawDialogueBox(ctx, state) {
  if (!state.dialogue) return;
  const box = DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 5, 0.94)';
  roundRectPath(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Old Tobin', box.x + 24, box.y + 14);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.dialogueIndex < state.dialogue.length - 1 ? 'click to continue ▸' : 'click to close ✕', box.x + box.w - 20, box.y + 16);
  const line = state.dialogue[state.dialogueIndex];
  wrappedText(ctx, line, box.x + 24, box.y + 46, box.w - 48, 19, PALETTE.text, 26);
  ctx.restore();
}
