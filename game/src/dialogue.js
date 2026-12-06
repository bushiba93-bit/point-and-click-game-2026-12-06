/* Old Tobin's dialogue: he remembers everything the player has done. */

import { PALETTE } from './config.js';
import { playDialogue } from './audio.js';
import { roundRectPath, wrappedText } from './render.js';

export const DIALOGUE_BOX = { x: 240, y: 452, w: 800, h: 150 };

/* One line set per stage of the story; the game picks the latest the player earned. */
function dialogueLines(state) {
  if (state.chestOpen) {
    return [
      'Tobin: There it shines! The Star Lantern, lit at last. You did what forty years of clockmakers could not.',
      'Tobin: Take it, friend. A workshop that glows is a workshop that lives. Come back for tea any dusk you like.',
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
  state.dialogue = dialogueLines(state);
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
