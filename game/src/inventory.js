// inventory.js — the inventory strip along the bottom of the screen:
// the objects Mochi carries, drawn as small painted icons, one of them
// selectable to use on a hotspot.

export const ITEM_DEFS = {
  yarn: { name: 'Yarn Ball', color: '#c0392b' },
  key: { name: 'Brass Key', color: '#e8c15a' },
  milk: { name: 'Milk Bottle', color: '#eef4f8' },
};

export function drawItemIcon(ctx, id, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'yarn') {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8e2418'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0.4, 2.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 3.4, 5.2); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-6, -4, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(14, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(14, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(17, 7); ctx.stroke();
  } else if (id === 'milk') {
    ctx.fillStyle = '#eef4f8';
    ctx.beginPath(); ctx.roundRect(-8, -12, 16, 26, 5); ctx.fill();
    ctx.fillStyle = '#7fb2e0';
    ctx.fillRect(-5, -17, 10, 6);
    ctx.fillStyle = '#3d6ea8';
    ctx.fillRect(-8, 0, 16, 10);
  }
  ctx.restore();
}

// Slots sit in a fixed strip: slot i is centred at this x.
export function slotRect(i) {
  return { x: 560 + i * 64, y: 668, w: 52, h: 44 };
}

export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 12, 26, 0.9)';
  ctx.beginPath();
  ctx.roundRect(40, 656, 1200, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a45a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(40, 656, 1200, 56, 10);
  ctx.stroke();
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 60, 690);
  ctx.fillStyle = '#b9aec4';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click an item, then click a hotspot to use it.', 60, 706);
  for (let i = 0; i < 5; i++) {
    const s = slotRect(i);
    ctx.fillStyle = state.selected === i ? 'rgba(232, 193, 90, 0.35)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 7);
    ctx.fill();
    ctx.strokeStyle = state.selected === i ? '#e8c15a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = state.selected === i ? 2.5 : 1;
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 7);
    ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(ctx, id, s.x + s.w / 2, s.y + s.h / 2, 13);
      ctx.fillStyle = '#f7efdd';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[id].name, s.x + s.w / 2, s.y + s.h - 2);
    }
  }
  ctx.restore();
}

export function inventoryHit(state, px, py) {
  for (let i = 0; i < 5; i++) {
    const s = slotRect(i);
    if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) return i;
  }
  return -1;
}
