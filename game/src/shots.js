// shots.js — stages the four screenshots from the real game code.
// Each shot sets the live game state (never a fake render) and returns
// the state the main loop then paints.

import { SUKI_LINES, KIKO_LINES } from './data.js';
import { say, toast } from './dialogue.js';

// stageShot(state, name, now): put the game in the shot's moment.
//   start  — the title screen over the painted kitchen
//   play   — mid-game: Mochi walking, yarn + key in inventory, Suki talking
//   puzzle — the milk moment: bottle used on the bowl, Suki about to drink
//   end    — the win screen with the Golden Fish
export function stageShot(state, name, now) {
  const p = state.puzzle;
  state.shotMode = true;
  state.highlightHotspots = true;
  if (name === 'start') {
    state.phase = 'title';
    state.x = 180; state.y = 622;
    return;
  }
  if (name === 'play') {
    state.phase = 'play';
    p.yarnTaken = true; p.kikoDistracted = true; p.keyTaken = true;
    p.stepsDone = 2;
    state.x = 700; state.y = 622; state.facing = 1;
    state.walking = true;
    state.walkTarget = { x: 940, y: 622 };
    say(state.dialogue, 'Suki', SUKI_LINES.key, now, 30);
    toast(state.dialogue, 'Kiko bats the yarn away — and a Brass Key clatters out!', now, 30);
    return;
  }
  if (name === 'puzzle') {
    state.phase = 'play';
    p.yarnTaken = true; p.kikoDistracted = true; p.keyTaken = true;
    p.pantryOpen = true; p.milkTaken = true;
    p.stepsDone = 3;
    state.x = 700; state.y = 640; state.facing = 1;
    state.selected = 1; // the Milk Bottle, about to be poured into the bowl
    say(state.dialogue, 'Suki', SUKI_LINES.pantry, now, 30);
    toast(state.dialogue, 'The Milk Bottle is ready. Pour it into the bowl for Suki.', now, 30);
    return;
  }
  if (name === 'end') {
    state.phase = 'play';
    p.yarnTaken = true; p.kikoDistracted = true; p.keyTaken = true;
    p.pantryOpen = true; p.milkTaken = true; p.bowlFull = true;
    p.sukiHappy = true; p.fishTaken = true; p.won = true;
    p.stepsDone = 5;
    state.phase = 'won';
    state.x = 950; state.y = 622; state.facing = -1;
    return;
  }
}
