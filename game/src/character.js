// character.js — draws the cats and moves Mochi across the floor.
// Each cat reads by silhouette: Mochi the orange tabby, Kiko the small
// grey kitten, Suki the old white cat with a shawl.

import { WALK_SPEED } from './data.js';

export function drawCat(ctx, x, y, opt) {
  const { scale = 1, color = '#e08a3c', belly = '#f7c98a', facing = 1,
    sitting = false, tailUp = true, walkPhase = 0, shawl = false } = opt;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Tail.
  ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  if (tailUp) {
    ctx.moveTo(-30, -8);
    ctx.quadraticCurveTo(-52, -26, -44, -46);
  } else {
    ctx.moveTo(-30, -4);
    ctx.quadraticCurveTo(-52, 2, -58, -8);
  }
  ctx.stroke();
  // Body.
  ctx.fillStyle = color;
  if (sitting) {
    ctx.beginPath(); ctx.ellipse(0, -22, 26, 28, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    const bob = Math.sin(walkPhase) * 2;
    ctx.beginPath(); ctx.ellipse(0, -18 + bob, 34, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Legs, stepping with the walk phase.
    const step = Math.sin(walkPhase) * 7;
    ctx.fillStyle = color;
    ctx.fillRect(-22 + step, -6, 9, 10);
    ctx.fillRect(12 - step, -6, 9, 10);
    ctx.fillRect(-8 - step, -6, 9, 10);
    ctx.fillRect(20 + step, -6, 9, 10);
  }
  // Belly patch.
  ctx.fillStyle = belly;
  ctx.beginPath(); ctx.ellipse(8, -14, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(30, -44, 20, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(16, -58); ctx.lineTo(20, -74); ctx.lineTo(30, -60); ctx.closePath();
  ctx.moveTo(34, -60); ctx.lineTo(40, -74); ctx.lineTo(46, -58); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7b8c8';
  ctx.beginPath();
  ctx.moveTo(20, -60); ctx.lineTo(22, -68); ctx.lineTo(27, -61); ctx.closePath();
  ctx.moveTo(37, -61); ctx.lineTo(40, -68); ctx.lineTo(43, -60); ctx.closePath();
  ctx.fill();
  // Tabby stripes.
  ctx.strokeStyle = 'rgba(120, 60, 10, 0.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -62); ctx.lineTo(24, -52);
  ctx.moveTo(32, -63); ctx.lineTo(32, -53);
  ctx.stroke();
  // Eye, nose, whiskers.
  ctx.fillStyle = '#1a1208';
  ctx.beginPath(); ctx.arc(36, -46, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d94f6a';
  ctx.beginPath();
  ctx.moveTo(47, -40); ctx.lineTo(53, -40); ctx.lineTo(50, -35); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, -38); ctx.lineTo(62, -42);
  ctx.moveTo(44, -35); ctx.lineTo(62, -33);
  ctx.stroke();
  if (shawl) {
    ctx.fillStyle = '#5a2e5a';
    ctx.beginPath();
    ctx.moveTo(2, -30); ctx.quadraticCurveTo(28, -52, 52, -28);
    ctx.quadraticCurveTo(28, -18, 2, -30);
    ctx.fill();
  }
  ctx.restore();
}

// Mochi walks toward a target point, then the queued action runs.
export function updateWalk(state, dt) {
  if (!state.walking) return;
  const dx = state.walkTarget.x - state.x;
  const dy = state.walkTarget.y - state.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    state.walking = false;
    state.walkPhase = 0;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) action();
    return;
  }
  const step = Math.min(dist, WALK_SPEED * dt);
  state.x += (dx / dist) * step;
  state.y += (dy / dist) * step;
  state.facing = dx >= 0 ? 1 : -1;
  state.walkPhase += dt * 11;
}
