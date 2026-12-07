// scene.js — paints the midnight kitchen: wall, moonlit window, counter,
// stove, rug and the tall pantry. Everything is drawn with canvas shapes,
// no images, so the scene is fully original and fully offline.

import { CANVAS_W, CANVAS_H, makeRng } from './data.js';

const rng = makeRng(7);
const STARS = Array.from({ length: 26 }, () => ({
  x: 108 + rng() * 176, y: 104 + rng() * 150, r: 0.8 + rng() * 1.4, tw: rng() * 6.28,
}));
const MOTES = Array.from({ length: 14 }, () => ({
  x: 60 + rng() * 1160, y: 120 + rng() * 420, r: 1 + rng() * 2, s: 4 + rng() * 7,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawWindow(ctx, t, pantryOpen) {
  // Night sky, moon and stars behind the panes.
  ctx.save();
  ctx.fillStyle = '#101c3d';
  ctx.fillRect(96, 96, 200, 200);
  ctx.fillStyle = '#f7e8b0';
  ctx.beginPath(); ctx.arc(248, 142, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8d48a';
  ctx.beginPath(); ctx.arc(238, 134, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(258, 152, 5, 0, Math.PI * 2); ctx.fill();
  for (const s of STARS) {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.2 + s.tw);
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Frame and crossbars.
  ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 12;
  ctx.strokeRect(96, 96, 200, 200);
  ctx.beginPath();
  ctx.moveTo(196, 96); ctx.lineTo(196, 296);
  ctx.moveTo(96, 196); ctx.lineTo(296, 196);
  ctx.stroke();
  // Curtains.
  ctx.fillStyle = '#7a2e3d';
  ctx.fillRect(78, 84, 34, 224);
  ctx.fillRect(280, 84, 34, 224);
  ctx.fillStyle = '#8f3a4a';
  ctx.fillRect(84, 84, 10, 224);
  ctx.fillRect(286, 84, 10, 224);
}

function drawPantry(ctx, open, fishTaken) {
  // Tall cupboard, the scene's focal point on the right.
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, 928, 84, 252, 480, 10); ctx.fill();
  ctx.fillStyle = '#5d3d24';
  roundRect(ctx, 940, 96, 228, 456, 8); ctx.fill();
  if (!open) {
    // Closed double doors with brass knobs and a keyhole.
    ctx.fillStyle = '#6b4a2c';
    roundRect(ctx, 952, 108, 100, 432, 6); ctx.fill();
    roundRect(ctx, 1064, 108, 92, 432, 6); ctx.fill();
    ctx.strokeStyle = '#3d2716'; ctx.lineWidth = 3;
    ctx.strokeRect(952, 108, 100, 432);
    ctx.strokeRect(1064, 108, 92, 432);
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(1044, 330, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1072, 330, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath(); ctx.arc(1058, 372, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1056, 372, 4, 10);
  } else {
    // Open: shelves inside, jars, and the Golden Fish glowing on top.
    ctx.fillStyle = '#2e1c0e';
    ctx.fillRect(952, 108, 204, 432);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(952, 220, 204, 10);
    ctx.fillRect(952, 340, 204, 10);
    ctx.fillRect(952, 452, 204, 10);
    // Jars and tins on the lower shelves.
    ctx.fillStyle = '#a86f3c'; ctx.fillRect(972, 282, 34, 56); ctx.fillRect(1020, 292, 30, 46);
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(1080, 276, 40, 62); ctx.fillRect(1120, 300, 26, 38);
    ctx.fillStyle = '#c98f4e'; ctx.fillRect(972, 396, 44, 54); ctx.fillRect(1030, 406, 36, 44);
    // Golden Fish on the top shelf, glowing — until Mochi takes it.
    if (!fishTaken) {
      const g = ctx.createRadialGradient(1058, 178, 6, 1058, 178, 90);
      g.addColorStop(0, 'rgba(255, 214, 90, 0.55)');
      g.addColorStop(1, 'rgba(255, 214, 90, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(968, 88, 180, 180);
      drawGoldenFish(ctx, 1058, 178, 1);
    }
    // Open doors swung out.
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(906, 108, 40, 432);
    ctx.fillRect(1162, 108, 40, 432);
  }
  // Little sign above the pantry.
  ctx.fillStyle = '#2a1a0e';
  roundRect(ctx, 968, 52, 172, 26, 8); ctx.fill();
  ctx.fillStyle = '#f2d492';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('P A N T R Y', 1054, 70);
}

export function drawGoldenFish(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#f5b81e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-48, -13); ctx.lineTo(-48, 13); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd95e';
  ctx.beginPath(); ctx.ellipse(-4, -6, 16, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1208';
  ctx.beginPath(); ctx.arc(20, -3, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c98f12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(2, 0, 9, -1.2, 1.2); ctx.stroke();
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  // Wall and wainscot.
  ctx.fillStyle = '#232c4a';
  ctx.fillRect(0, 0, CANVAS_W, 560);
  ctx.fillStyle = '#2c3757';
  ctx.fillRect(0, 0, CANVAS_W, 8);
  ctx.fillStyle = '#1a2138';
  ctx.fillRect(0, 470, CANVAS_W, 90);
  ctx.fillStyle = '#2e3a5e';
  for (let x = 0; x < CANVAS_W; x += 64) ctx.fillRect(x, 470, 2, 90);
  // Warm lamp glow from above the counter.
  const lamp = ctx.createRadialGradient(640, 120, 20, 640, 120, 420);
  lamp.addColorStop(0, 'rgba(255, 205, 120, 0.20)');
  lamp.addColorStop(1, 'rgba(255, 205, 120, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(200, 0, 880, 560);
  // Floor planks.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(0, 560, CANVAS_W, 160);
  ctx.fillStyle = '#5a3a1e';
  for (let y = 560; y < CANVAS_H; y += 40) ctx.fillRect(0, y, CANVAS_W, 34);
  ctx.fillStyle = '#3a2412';
  for (let y = 560; y < CANVAS_H; y += 40) ctx.fillRect(0, y + 34, CANVAS_W, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let x = 120; x < CANVAS_W; x += 240) ctx.fillRect(x, 560, 3, 160);

  drawWindow(ctx, t, state.pantryOpen);

  // Stove, left of centre, with a kettle.
  ctx.fillStyle = '#2f2f38';
  roundRect(ctx, 330, 400, 150, 160, 8); ctx.fill();
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(344, 414, 122, 60);
  ctx.fillStyle = '#3d3d48';
  ctx.beginPath(); ctx.arc(375, 444, 18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(435, 444, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8ccd8';
  ctx.beginPath(); ctx.ellipse(405, 396, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9aa0b0';
  ctx.fillRect(396, 372, 18, 14);

  // Counter with the milk bottle, centre.
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(520, 430, 340, 18);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(528, 448, 324, 112);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(528, 448, 324, 8);
  if (!state.milkTaken) {
    // Glass milk bottle with a blue cap.
    ctx.fillStyle = '#eef4f8';
    roundRect(ctx, 628, 372, 26, 58, 8); ctx.fill();
    ctx.fillStyle = '#7fb2e0';
    ctx.fillRect(632, 362, 18, 12);
    ctx.fillStyle = '#3d6ea8';
    ctx.fillRect(628, 396, 26, 20);
  }

  // Round rug in the middle of the floor.
  ctx.fillStyle = '#7a2e3d';
  ctx.beginPath(); ctx.ellipse(520, 640, 210, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8f3a4a';
  ctx.beginPath(); ctx.ellipse(520, 640, 170, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a84a5a';
  ctx.beginPath(); ctx.ellipse(520, 640, 120, 24, 0, 0, Math.PI * 2); ctx.fill();

  // Yarn ball on the rug, until taken.
  if (!state.yarnTaken) {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(380, 618, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8e2418'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(380, 618, 14, 0.4, 2.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(380, 618, 17, 3.4, 5.2); ctx.stroke();
    ctx.strokeStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(398, 626); ctx.quadraticCurveTo(430, 640, 452, 632); ctx.stroke();
  }

  // Milk bowl on the floor by the counter.
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath(); ctx.ellipse(758, 648, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8b0a0';
  ctx.beginPath(); ctx.ellipse(758, 644, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (state.bowlFull) {
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath(); ctx.ellipse(758, 644, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Suki's cushion under the pantry.
  ctx.fillStyle = '#5a2e5a';
  roundRect(ctx, 820, 560, 120, 26, 12); ctx.fill();
  ctx.fillStyle = '#6e3a6e';
  roundRect(ctx, 828, 552, 104, 18, 9); ctx.fill();

  drawPantry(ctx, state.pantryOpen, state.fishTaken);

  // Dust motes drifting in the lamplight.
  ctx.fillStyle = 'rgba(255, 230, 170, 0.5)';
  for (const m of MOTES) {
    const yy = 120 + ((m.y + t * m.s) % 420);
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t + m.x);
    ctx.beginPath(); ctx.arc(m.x, yy, m.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
