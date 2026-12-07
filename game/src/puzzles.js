// puzzles.js — the puzzle chain and the win rule. Every puzzle is solved
// from the story, never by combining everything with everything: each
// hotspot answers only the item (or the moment) the story asks for.

import { SUKI_LINES, KIKO_LINES, NARRATION } from './data.js';
import { say, toast } from './dialogue.js';

export function newPuzzleState() {
  return {
    yarnTaken: false,
    kikoDistracted: false,
    keyTaken: false,
    pantryOpen: false,
    milkTaken: false,
    bowlFull: false,
    sukiHappy: false,
    fishTaken: false,
    stepsDone: 0,
    won: false,
  };
}

function stepDone(p, dialogue, now, text) {
  p.stepsDone += 1;
  toast(dialogue, text, now);
}

// The single entry point for using a hotspot. `item` is the selected
// inventory id, or null when the player clicked bare-handed.
export function useHotspot(p, id, item, dialogue, now, sfx) {
  switch (id) {
    case 'yarn':
      if (p.yarnTaken) { toast(dialogue, 'The yarn is already in your paws.', now); return 'taken'; }
      p.yarnTaken = true;
      stepDone(p, dialogue, now, NARRATION.yarnTaken);
      sfx.pickup();
      return 'yarn';
    case 'kiko':
      if (!p.yarnTaken) { say(dialogue, 'Kiko', KIKO_LINES.idle, now); toast(dialogue, NARRATION.needYarn, now); return 'talk'; }
      if (item && item !== 'yarn') { toast(dialogue, NARRATION.wrongItem, now); return 'wrong'; }
      if (!p.kikoDistracted) {
        p.kikoDistracted = true;
        p.keyTaken = true;
        stepDone(p, dialogue, now, NARRATION.keyFound);
        say(dialogue, 'Kiko', KIKO_LINES.yarn, now);
        sfx.meow();
        return 'key';
      }
      say(dialogue, 'Kiko', KIKO_LINES.after, now);
      sfx.meow();
      return 'talk';
    case 'suki': {
      if (p.bowlFull && !p.sukiHappy) {
        p.sukiHappy = true;
        stepDone(p, dialogue, now, NARRATION.sukiDrinks);
        say(dialogue, 'Suki', SUKI_LINES.milk, now);
        sfx.purr();
        return 'suki-milk';
      }
      const line = !p.yarnTaken ? SUKI_LINES.start
        : !p.keyTaken ? SUKI_LINES.yarn
        : !p.pantryOpen ? SUKI_LINES.key
        : !p.sukiHappy ? SUKI_LINES.pantry
        : SUKI_LINES.done;
      say(dialogue, 'Suki', line, now);
      sfx.meow();
      return 'talk';
    }
    case 'pantry':
      if (!p.pantryOpen) {
        if (item && item !== 'key') { toast(dialogue, NARRATION.wrongItem, now); return 'wrong'; }
        if (p.keyTaken) {
          p.pantryOpen = true;
          stepDone(p, dialogue, now, NARRATION.pantryOpen);
          sfx.unlock();
          return 'open';
        }
        toast(dialogue, p.keyTaken ? NARRATION.needKey : NARRATION.pantryLocked, now);
        sfx.locked();
        return 'locked';
      }
      toast(dialogue, 'The pantry stands open. Something golden gleams on the top shelf.', now);
      return 'open';
    case 'milk':
      if (p.milkTaken) { toast(dialogue, 'The bottle is already in your paws.', now); return 'taken'; }
      p.milkTaken = true;
      toast(dialogue, NARRATION.milkTaken, now);
      sfx.pickup();
      return 'milk';
    case 'bowl':
      if (p.bowlFull) { toast(dialogue, 'The bowl is full of Moon Milk, glowing faintly blue.', now); return 'full'; }
      if (item && item !== 'milk') { toast(dialogue, NARRATION.wrongItem, now); return 'wrong'; }
      if (p.milkTaken) {
        p.bowlFull = true;
        toast(dialogue, NARRATION.bowlFilled, now); // the milk step completes when Suki drinks, not here
        sfx.pour();
        return 'fill';
      }
      toast(dialogue, NARRATION.bowlEmpty, now);
      return 'empty';
    case 'fish':
      if (!p.pantryOpen) { toast(dialogue, 'You cannot see any fish — the pantry door is closed.', now); return 'hidden'; }
      if (!p.sukiHappy) { say(dialogue, 'Suki', SUKI_LINES.pantry, now); toast(dialogue, NARRATION.fishGuarded, now); return 'guarded'; }
      p.fishTaken = true;
      p.won = true;
      stepDone(p, dialogue, now, NARRATION.fishTaken);
      sfx.win();
      return 'win';
    case 'window':
      say(dialogue, 'Mochi', NARRATION.windowLook, now);
      return 'look';
    default:
      return 'none';
  }
}

// Inventory sync: what Mochi carries follows the puzzle state.
export function syncInventory(p, state) {
  const inv = [];
  if (p.yarnTaken) inv.push('yarn'); // Mochi keeps the yarn after Kiko plays with it
  if (p.keyTaken && !p.pantryOpen) inv.push('key');
  if (p.milkTaken && !p.bowlFull) inv.push('milk');
  state.inventory = inv;
  if (state.selected >= inv.length) state.selected = -1;
}
