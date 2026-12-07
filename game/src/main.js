// main.js — the game loop, input, HUD and screens for Mochi and the
// Midnight Pantry. Click a hotspot and Mochi walks there and uses it at
// once; click an inventory item first to use it on a hotspot.

import { GAME_TITLE, CANVAS_W, CANVAS_H, HOTSPOTS, VERB_CURSORS,
  TOTAL_STEPS, OBJECTIVE_TEXT, WIN_TITLE, WIN_TEXT } from './data.js';
import { drawScene } from './scene.js';
import { drawCat, updateWalk } from './character.js';
import { makeDialogue, drawDialogue, say, toast } from './dialogue.js';
import { drawInventory, inventoryHit, ITEM_DEFS } from './inventory.js';
import { newPuzzleState, useHotspot, syncInventory } from './puzzles.js';
import { ensureAudio, makeSfx, setMuted, isMuted } from './sound.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = makeSfx();

const state = {
  phase: 'title', // title | play | paused | won
  phaseBeforePause: 'play',
  x: 180, y: 622, facing: 1, walkPhase: 0,
  walking: false, walkTarget: { x: 180, y: 622 }, pendingAction: null,
  puzzle: newPuzzleState(),
  inventory: [], selected: -1,
  dialogue: makeDialogue(),
  hovered: null, mouse: { x: 0, y: 0 },
  shotMode: false, highlightHotspots: false,
  startedAt: performance.now(),
};

function nowSeconds() { return (performance.now() - state.startedAt) / 1000; }

function updateHud() {
  document.getElementById('objective').textContent =
    `${OBJECTIVE_TEXT} — ${state.puzzle.stepsDone}/${TOTAL_STEPS} steps`;
  document.getElementById('progress').textContent =
    `Steps ${state.puzzle.stepsDone}/${TOTAL_STEPS}` +
    (state.puzzle.won ? ' — Golden Fish found!' : '');
  document.getElementById('muteBtn').textContent = isMuted() ? 'Sound: Off' : 'Sound: On';
  document.getElementById('pauseBtn').textContent = state.phase === 'paused' ? 'Resume' : 'Pause';
}

function visibleHotspots() {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'fish') return state.puzzle.pantryOpen;
    if (h.id === 'milk') return !state.puzzle.milkTaken;
    if (h.id === 'yarn') return !state.puzzle.yarnTaken;
    return true;
  });
}

function hotspotAt(px, py) {
  let best = null, bestD = Infinity;
  for (const h of visibleHotspots()) {
    const d = Math.hypot(px - h.x, py - h.y);
    if (d <= h.r + 14 && d < bestD) { best = h; bestD = d; }
  }
  return best;
}

function walkToAndUse(hotspot) {
  const item = state.selected >= 0 ? state.inventory[state.selected] : null;
  state.walkTarget = { x: hotspot.walkX, y: hotspot.walkY };
  state.walking = true;
  state.pendingAction = () => {
    const result = useHotspot(state.puzzle, hotspot.id, item, state.dialogue, nowSeconds(), sfx);
    if (result === 'win') state.phase = 'won';
    state.selected = -1;
    syncInventory(state.puzzle, state);
    updateHud();
  };
  sfx.click();
}

function onCanvasClick(e) {
  ensureAudio();
  if (state.phase === 'title') { state.phase = 'play'; updateHud(); sfx.meow(); return; }
  if (state.phase === 'won') return;
  if (state.phase === 'paused') return;
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (CANVAS_W / rect.width);
  const py = (e.clientY - rect.top) * (CANVAS_H / rect.height);
  const slot = inventoryHit(state, px, py);
  if (slot >= 0) {
    if (state.inventory[slot]) {
      state.selected = state.selected === slot ? -1 : slot;
      sfx.click();
    }
    return;
  }
  const h = hotspotAt(px, py);
  if (h) { walkToAndUse(h); return; }
  // Clicked empty floor: walk there, nothing more.
  state.walkTarget = { x: Math.max(60, Math.min(CANVAS_W - 60, px)), y: 622 };
  state.walking = true;
  state.pendingAction = null;
}

function onMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (CANVAS_W / rect.width);
  const py = (e.clientY - rect.top) * (CANVAS_H / rect.height);
  state.mouse = { x: px, y: py };
  state.hovered = state.phase === 'play' ? hotspotAt(px, py) : null;
  if (state.hovered) {
    canvas.style.cursor = VERB_CURSORS[state.hovered.verb] || 'pointer';
  } else if (inventoryHit(state, px, py) >= 0) {
    canvas.style.cursor = 'pointer';
  } else {
    canvas.style.cursor = 'default';
  }
}

function drawHotspotOverlays(t) {
  for (const h of visibleHotspots()) {
    const hovered = state.hovered && state.hovered.id === h.id;
    const pulse = state.highlightHotspots || hovered
      ? 0.55 + 0.3 * Math.sin(t * 3 + h.x) : 0;
    if (pulse > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(232, 193, 90, ${pulse})`;
      ctx.lineWidth = hovered ? 3.5 : 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 4 + 2 * Math.sin(t * 3), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (hovered || state.highlightHotspots) {
      ctx.save();
      const label = `${h.verb[0].toUpperCase() + h.verb.slice(1)} ${h.label}`;
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(CANVAS_W - w - 8, h.x - w / 2));
      const ly = Math.max(8, h.y - h.r - 34);
      ctx.fillStyle = 'rgba(18, 14, 28, 0.92)';
      ctx.beginPath(); ctx.roundRect(lx, ly, w, 26, 8); ctx.fill();
      ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(lx, ly, w, 26, 8); ctx.stroke();
      ctx.fillStyle = '#f7efdd';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + w / 2, ly + 18);
      ctx.restore();
    }
  }
}

function drawTitle(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#f7efdd';
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Mochi and the', CANVAS_W / 2, 210);
  ctx.fillText('Midnight Pantry', CANVAS_W / 2, 272);
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click tale of one hungry cat', CANVAS_W / 2, 316);
  ctx.fillStyle = '#f7efdd';
  ctx.font = '19px Georgia, serif';
  ctx.fillText(OBJECTIVE_TEXT, CANVAS_W / 2, 372);
  ctx.fillText(`Five steps stand between Mochi and the Golden Fish.`, CANVAS_W / 2, 402);
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'bold 21px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.globalAlpha = blink;
  ctx.fillText('— Click anywhere to begin —', CANVAS_W / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click a hotspot: Mochi walks over and uses it. Click an item, then a hotspot, to use the item.', CANVAS_W / 2, 520);
  ctx.restore();
}

function drawWin(t) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 20, 0.62)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffd95e';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(WIN_TITLE, CANVAS_W / 2, 250);
  ctx.fillStyle = '#f7efdd';
  ctx.font = '20px Georgia, serif';
  const words = WIN_TEXT.split(' ');
  let line = '', yy = 310;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > 820 && line) { ctx.fillText(line, CANVAS_W / 2, yy); line = w; yy += 30; }
    else line = test;
  }
  if (line) ctx.fillText(line, CANVAS_W / 2, yy);
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`All 5 steps complete — the pantry is conquered.`, CANVAS_W / 2, yy + 56);
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to play again', CANVAS_W / 2, yy + 92);
  ctx.restore();
}

function drawPaused() {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#f7efdd';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Paused', CANVAS_W / 2, 340);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press P or the Resume button to keep playing.', CANVAS_W / 2, 384);
  ctx.restore();
}

function render(t) {
  const now = nowSeconds();
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawScene(ctx, state.puzzle, t);
  // Kiko the kitten, playing on the rug (or with the yarn).
  const kikoBounce = state.puzzle.kikoDistracted ? Math.abs(Math.sin(t * 6)) * 8 : Math.sin(t * 2) * 1.5;
  drawCat(ctx, 500, 606 - kikoBounce, {
    scale: 0.62, color: '#8a8f9e', belly: '#d8dce8', facing: -1,
    sitting: !state.puzzle.kikoDistracted, walkPhase: t * 6, tailUp: true,
  });
  // Suki the old cat on her cushion, watching the pantry.
  drawCat(ctx, 872, 552, {
    scale: 0.95, color: '#f2efe8', belly: '#ffffff', facing: -1,
    sitting: true, tailUp: false, shawl: true,
  });
  // Mochi, the player.
  drawCat(ctx, state.x, state.y, {
    scale: 1, color: '#e08a3c', belly: '#f7c98a', facing: state.facing,
    sitting: false, walkPhase: state.walkPhase, tailUp: true,
  });
  if (state.phase === 'play' || state.phase === 'paused') {
    drawHotspotOverlays(t);
    drawDialogue(ctx, state.dialogue, now);
  }
  drawInventory(ctx, state);
  // Small in-canvas progress badge (top-left, clear of the dialogue box).
  if (state.phase === 'play' || state.phase === 'paused' || state.phase === 'won') {
    ctx.save();
    ctx.font = 'bold 15px Georgia, serif';
    const label = `Steps ${state.puzzle.stepsDone}/${TOTAL_STEPS}`;
    const w = ctx.measureText(label).width + 24;
    ctx.fillStyle = 'rgba(18, 14, 28, 0.85)';
    ctx.beginPath(); ctx.roundRect(12, 10, w, 28, 8); ctx.fill();
    ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(12, 10, w, 28, 8); ctx.stroke();
    ctx.fillStyle = '#ffd95e';
    ctx.textAlign = 'left';
    ctx.fillText(label, 24, 29);
    ctx.restore();
  }
  if (state.phase === 'title') drawTitle(t);
  if (state.phase === 'won') drawWin(t);
  if (state.phase === 'paused') drawPaused();
}

let last = performance.now();
function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  const t = nowMs / 1000;
  if (state.phase === 'play') updateWalk(state, dt);
  render(t);
  requestAnimationFrame(loop);
}

function togglePause() {
  if (state.phase === 'play') { state.phaseBeforePause = 'play'; state.phase = 'paused'; }
  else if (state.phase === 'paused') { state.phase = state.phaseBeforePause; }
  updateHud();
}

function resetGame() {
  state.puzzle = newPuzzleState();
  state.inventory = [];
  state.selected = -1;
  state.x = 180; state.y = 622; state.facing = 1;
  state.walking = false; state.pendingAction = null;
  state.dialogue = makeDialogue();
  state.phase = 'title';
  updateHud();
}

canvas.addEventListener('click', onCanvasClick);
canvas.addEventListener('mousemove', onMouseMove);
document.getElementById('muteBtn').addEventListener('click', () => {
  ensureAudio();
  setMuted(!isMuted());
  updateHud();
});
document.getElementById('pauseBtn').addEventListener('click', () => {
  if (state.phase === 'won') return;
  togglePause();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); updateHud(); }
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    if (state.phase === 'play' || state.phase === 'paused') togglePause();
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 5 && state.inventory[n - 1]) {
    state.selected = state.selected === n - 1 ? -1 : n - 1;
  }
  if (e.key === 'Enter' && state.phase === 'won') resetGame();
});
canvas.addEventListener('click', () => {
  if (state.phase === 'won') resetGame();
});

// Screenshot staging: ?shot=start|play|puzzle|end stages the real game.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  syncInventory(state.puzzle, state);
  stageShot(state, shot, nowSeconds());
  syncInventory(state.puzzle, state);
  updateHud();
}

updateHud();
window.__mochi = state; // playtest hook: read phase, steps, inventory live
requestAnimationFrame(loop);
