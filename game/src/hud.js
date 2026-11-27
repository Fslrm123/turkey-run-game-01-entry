// HUD, title screen and end screens.
import { VIEW, COLORS } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(40,24,10,0.82)'; ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
}

export function drawHud(ctx, g) {
  panel(ctx, 14, 12, 560, 58);
  ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
  // hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < g.hearts ? '#ff5a4a' : 'rgba(255,255,255,0.25)';
    const hx = 40 + i * 36, hy = 34;
    ctx.beginPath(); ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 14, hy - 6, hx - 4, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 4, hy - 16, hx + 14, hy - 6, hx, hy + 10); ctx.fill();
  }
  ctx.fillStyle = '#ffd23e'; ctx.fillText('🌽 ' + g.corn, 160, 50);
  ctx.fillStyle = '#fff'; ctx.fillText('SCORE ' + g.score, 300, 50);
  // stamina
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(40, 56, 180, 8);
  ctx.fillStyle = '#7ec850'; ctx.fillRect(40, 56, 180 * (g.stamina / 100), 8);
  // stage + progress
  panel(ctx, VIEW.w - 430, 12, 416, 58);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui'; ctx.fillText(g.stageName, VIEW.w - 412, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(VIEW.w - 412, 48, 380, 10);
  ctx.fillStyle = '#ffb020'; ctx.fillRect(VIEW.w - 412, 48, 380 * Math.min(1, g.progress), 10);
  if (g.spotted > 0) {
    ctx.fillStyle = '#d63b2f'; ctx.font = 'bold 24px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', VIEW.w / 2, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(VIEW.w / 2 - 90, 60, 180, 10);
    ctx.fillStyle = '#d63b2f'; ctx.fillRect(VIEW.w / 2 - 90, 60, 180 * Math.min(1, g.spotted), 10);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, t, drawTurkeyFn, drawFarmerFn) {
  // warm farm backdrop
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#ffe3a3'); g.addColorStop(1, '#ffb36b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(920, 300, 240, 200);
  ctx.fillStyle = '#8e2a20'; ctx.beginPath(); ctx.moveTo(900, 300); ctx.lineTo(1040, 210); ctx.lineTo(1180, 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7ec850'; ctx.fillRect(0, 500, VIEW.w, 220);
  // fence
  ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  for (let x = 40; x < VIEW.w; x += 150) { ctx.fillRect(x, 440, 20, 110); ctx.strokeRect(x, 440, 20, 110); }
  ctx.fillRect(0, 462, VIEW.w, 14); ctx.fillRect(0, 506, VIEW.w, 14);
  // banner
  ctx.fillStyle = '#ff7a1a'; ctx.strokeStyle = '#7a2d00'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(240, 60, 800, 150, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff7d6'; ctx.font = '900 84px system-ui'; ctx.textAlign = 'center';
  ctx.strokeStyle = '#7a2d00'; ctx.lineWidth = 10; ctx.strokeText('TOO HOT TO TROT!', VIEW.w / 2, 168);
  ctx.fillText('TOO HOT TO TROT!', VIEW.w / 2, 168);
  ctx.fillStyle = '#5a3410'; ctx.font = 'bold 26px system-ui';
  ctx.fillText('Escape the farmer, dodge the oven — reach the window!', VIEW.w / 2, 252);
  drawTurkeyFn(ctx, 430, 470, t * 6, 1 + Math.sin(t * 6) * 0.06, false, false);
  drawFarmerFn(ctx, 830, 560, t * 5, true);
  // PLAY button
  const bx = VIEW.w / 2 - 130, by = 580, bw = 260, bh = 72;
  ctx.fillStyle = '#37b24d'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 40px system-ui'; ctx.fillText('▶ PLAY', VIEW.w / 2, by + 50);
  ctx.fillStyle = '#5a3410'; ctx.font = '20px system-ui';
  ctx.fillText('←→ / A D move · ↑ / W / Space jump · ↓ / S hide · Shift sprint · P pause', VIEW.w / 2, 700);
  ctx.textAlign = 'left';
  return { x: bx, y: by, w: bw, h: bh };
}

export function drawEnd(ctx, g) {
  ctx.fillStyle = 'rgba(20,10,4,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, VIEW.w / 2 - 320, 170, 640, 340);
  ctx.textAlign = 'center';
  ctx.fillStyle = g.escaped ? '#7ec850' : '#ff5a4a'; ctx.font = '900 64px system-ui';
  ctx.fillText(g.escaped ? 'ESCAPED! 🎉' : 'CAUGHT!', VIEW.w / 2, 270);
  ctx.fillStyle = '#fff'; ctx.font = '26px system-ui';
  ctx.fillText(g.escaped ? 'The turkey flew out the window. No dinner tonight!' : 'The farmer got the turkey. The oven wins… this time.', VIEW.w / 2, 320);
  ctx.fillText('Score: ' + g.score + '   ·   Corn: ' + g.corn + '   ·   Best: ' + g.best, VIEW.w / 2, 370);
  const bx = VIEW.w / 2 - 130, by = 410, bw = 260, bh = 64;
  ctx.fillStyle = '#37b24d'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 34px system-ui'; ctx.fillText('↻ RESTART', VIEW.w / 2, by + 44);
  ctx.textAlign = 'left';
  return { x: bx, y: by, w: bw, h: bh };
}
