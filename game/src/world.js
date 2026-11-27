// Stage layouts + scenery rendering: farmyard day, cornfield night, kitchen.
import { VIEW, STAGES, COLORS } from './config.js';

// Builds one stage's entities with the seeded random source.
export function buildStage(index, rand) {
  const def = STAGES[index];
  const s = { index, id: def.id, name: def.name, length: def.length, platforms: [], obstacles: [], corns: [], hideZones: [], flameZones: [], exitX: def.length - 160 };
  const gy = VIEW.groundY;
  if (def.id === 'farm') {
    for (let x = 700; x < def.length - 500; x += 620 + rand() * 260) {
      if (rand() < 0.5) s.obstacles.push({ kind: 'fence', x, y: gy - 64, w: 26, h: 64 });
      else s.platforms.push({ kind: 'hay', x, y: gy - 74, w: 130, h: 74 });
    }
    for (let x = 420; x < def.length - 300; x += 330 + rand() * 200) s.corns.push({ x, y: gy - 90 - rand() * 90, taken: false });
  } else if (def.id === 'cornfield') {
    for (let x = 500; x < def.length - 400; x += 480 + rand() * 300) s.hideZones.push({ x, w: 190 });
    for (let x = 900; x < def.length - 500; x += 700 + rand() * 300) s.obstacles.push({ kind: 'rock', x, y: gy - 40, w: 70, h: 40 });
    for (let x = 380; x < def.length - 300; x += 420 + rand() * 220) s.corns.push({ x, y: gy - 80 - rand() * 60, taken: false });
  } else {
    for (let x = 800; x < def.length - 700; x += 760 + rand() * 260) s.flameZones.push({ x, w: 150 });
    for (let x = 650; x < def.length - 500; x += 640 + rand() * 240) s.platforms.push({ kind: 'counter', x, y: gy - 96, w: 170, h: 96 });
    for (let x = 400; x < def.length - 300; x += 380 + rand() * 200) s.corns.push({ x, y: gy - 110 - rand() * 90, taken: false });
  }
  return s;
}

function fence(ctx, x, gy) {
  ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  ctx.fillRect(x, gy - 64, 26, 64); ctx.strokeRect(x, gy - 64, 26, 64);
  ctx.fillRect(x - 34, gy - 52, 94, 10); ctx.strokeRect(x - 34, gy - 52, 94, 10);
  ctx.fillRect(x - 34, gy - 26, 94, 10); ctx.strokeRect(x - 34, gy - 26, 94, 10);
}

function hayBale(ctx, p) {
  ctx.fillStyle = '#e8b64a'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 12); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c08a2a'; ctx.beginPath(); ctx.moveTo(p.x + 14, p.y + 16); ctx.lineTo(p.x + p.w - 14, p.y + 16);
  ctx.moveTo(p.x + 14, p.y + p.h - 16); ctx.lineTo(p.x + p.w - 14, p.y + p.h - 16); ctx.stroke();
}

function cornStalk(ctx, x, gy, h, dark) {
  ctx.strokeStyle = dark ? '#2e6b2e' : '#4da33d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - h); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 1; i <= 3; i++) {
    const yy = gy - (h / 4) * i;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - 26, yy - 12, x - 34, yy - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 26, yy - 12, x + 34, yy - 30); ctx.stroke();
  }
  ctx.fillStyle = COLORS.corn; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + 10, gy - h * 0.55, 7, 13, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function oven(ctx, x, gy, t) {
  ctx.fillStyle = COLORS.oven; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, gy - 210, 190, 210, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#15151c'; ctx.fillRect(x + 18, gy - 150, 154, 110); ctx.strokeRect(x + 18, gy - 150, 154, 110);
  // flames
  for (let i = 0; i < 5; i++) {
    const fx = x + 34 + i * 30, fh = 40 + Math.sin(t * 9 + i * 1.7) * 14;
    ctx.fillStyle = i % 2 ? '#ffb020' : COLORS.flame;
    ctx.beginPath(); ctx.moveTo(fx, gy - 44); ctx.quadraticCurveTo(fx + 9, gy - 44 - fh, fx + 18, gy - 44); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3d3d48'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 40 + i * 55, gy - 182, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
}

export function drawStage(ctx, stage, camX, t, rand) {
  const gy = VIEW.groundY, W = VIEW.w;
  if (stage.id === 'farm') {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, COLORS.skyDay); g.addColorStop(1, COLORS.skyDayLow);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, VIEW.h);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1120 - camX * 0.05 % 1400, 110, 46, 0, Math.PI * 2); ctx.fill();
    // barn silhouette
    const bx = 900 - camX * 0.3;
    ctx.fillStyle = '#c0392b'; ctx.fillRect(bx, gy - 190, 220, 190); ctx.strokeStyle = COLORS.outline; ctx.strokeRect(bx, gy - 190, 220, 190);
    ctx.fillStyle = '#8e2a20'; ctx.beginPath(); ctx.moveTo(bx - 14, gy - 190); ctx.lineTo(bx + 110, gy - 262); ctx.lineTo(bx + 234, gy - 190); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COLORS.grass; ctx.fillRect(0, gy, W, VIEW.h - gy);
    ctx.fillStyle = COLORS.dirt; ctx.fillRect(0, gy, W, 16);
    for (const o of stage.obstacles) if (o.kind === 'fence') fence(ctx, o.x - camX, gy);
    for (const p of stage.platforms) hayBale(ctx, { ...p, x: p.x - camX });
  } else if (stage.id === 'cornfield') {
    ctx.fillStyle = COLORS.night; ctx.fillRect(0, 0, W, VIEW.h);
    ctx.fillStyle = '#f5f0d0'; ctx.beginPath(); ctx.arc(1080, 96, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 173 - camX * 0.2) % W, (i * 97) % 260, 3, 3);
    ctx.fillStyle = '#1d2f1d'; ctx.fillRect(0, gy, W, VIEW.h - gy);
    for (let x = -((camX * 0.6) % 90); x < W + 90; x += 90) cornStalk(ctx, x, gy + 6, 250 + ((x * 7) % 60), true);
    for (const z of stage.hideZones) { ctx.fillStyle = 'rgba(80,180,80,0.16)'; ctx.fillRect(z.x - camX, gy - 230, z.w, 230); }
    for (const o of stage.obstacles) if (o.kind === 'rock') { ctx.fillStyle = '#5a5a66'; ctx.strokeStyle = COLORS.outline; ctx.beginPath(); ctx.roundRect(o.x - camX, o.y, o.w, o.h, 14); ctx.fill(); ctx.stroke(); }
    for (let x = -((camX * 1.1) % 70); x < W + 70; x += 70) cornStalk(ctx, x, gy + 16, 300 + ((x * 11) % 70), false);
  } else {
    ctx.fillStyle = '#f7e8c8'; ctx.fillRect(0, 0, W, VIEW.h);
    ctx.strokeStyle = 'rgba(200,160,90,0.5)'; ctx.lineWidth = 8;
    for (let x = -(camX % 90); x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, gy); ctx.stroke(); }
    // cabinets + hanging pans
    ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
    for (let x = -(camX % 340); x < W; x += 340) { ctx.fillRect(x + 20, 60, 150, 110); ctx.strokeRect(x + 20, 60, 150, 110); }
    ctx.fillStyle = '#6b6b76'; for (let x = -(camX % 260); x < W; x += 260) { ctx.beginPath(); ctx.arc(x + 90, 250, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#a8763e'; ctx.fillRect(0, gy, W, VIEW.h - gy);
    ctx.strokeStyle = '#7a5326'; ctx.lineWidth = 3; for (let x = -(camX % 160); x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, VIEW.h); ctx.stroke(); }
    for (const p of stage.platforms) { ctx.fillStyle = '#b98a52'; ctx.strokeStyle = COLORS.outline; ctx.beginPath(); ctx.roundRect(p.x - camX, p.y, p.w, p.h, 8); ctx.fill(); ctx.stroke(); }
    for (const f of stage.flameZones) oven(ctx, f.x - camX, gy, t);
    // exit window
    const ex = stage.exitX - camX;
    ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4;
    ctx.fillRect(ex, gy - 240, 130, 170); ctx.strokeRect(ex, gy - 240, 130, 170);
    ctx.beginPath(); ctx.moveTo(ex + 65, gy - 240); ctx.lineTo(ex + 65, gy - 70); ctx.stroke();
    ctx.fillStyle = '#2e7d32'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('ESCAPE!', ex + 65, gy - 256);
  }
  if (stage.id !== 'kitchen') {
    const ex = stage.exitX - camX;
    ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
    ctx.fillRect(ex, gy - 150, 16, 150); ctx.strokeRect(ex, gy - 150, 16, 150);
    ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(ex + 16, gy - 150); ctx.lineTo(ex + 74, gy - 132); ctx.lineTo(ex + 16, gy - 114); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
