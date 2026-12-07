// dialogue.js — the dialogue box and the toast line: the words the
// player reads after every click, and the memory of the NPCs.

export function makeDialogue() {
  return { speaker: '', text: '', until: 0, toast: '', toastUntil: 0 };
}

export function say(dialogue, speaker, text, now, seconds = 5) {
  dialogue.speaker = speaker;
  dialogue.text = text;
  dialogue.until = now + seconds;
}

export function toast(dialogue, text, now, seconds = 4) {
  dialogue.toast = text;
  dialogue.toastUntil = now + seconds;
}

export function drawDialogue(ctx, dialogue, now) {
  const W = 1280, H = 720;
  // Toast line: a short narration high on the wall, clear of the cats.
  if (dialogue.toast && now < dialogue.toastUntil) {
    ctx.save();
    ctx.font = 'italic 17px Georgia, serif';
    const w = ctx.measureText(dialogue.toast).width + 28;
    ctx.fillStyle = 'rgba(20, 16, 30, 0.88)';
    ctx.beginPath();
    ctx.roundRect((W - w) / 2, 176, w, 32, 9);
    ctx.fill();
    ctx.fillStyle = '#f2e6c8';
    ctx.textAlign = 'center';
    ctx.fillText(dialogue.toast, W / 2, 197);
    ctx.restore();
  }
  if (!dialogue.text || now >= dialogue.until) return;
  // Dialogue box across the top: the cats below stay visible.
  ctx.save();
  ctx.fillStyle = 'rgba(18, 14, 28, 0.92)';
  ctx.beginPath();
  ctx.roundRect(320, 56, 640, 110, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a45a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(320, 56, 640, 110, 12);
  ctx.stroke();
  ctx.fillStyle = '#e8c15a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(dialogue.speaker, 344, 84);
  ctx.fillStyle = '#f7efdd';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, dialogue.text, 344, 110, 592, 22);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}
