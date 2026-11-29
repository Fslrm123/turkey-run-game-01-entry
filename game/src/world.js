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
  // background rows are paler/bluer and thinner so foreground cover reads clearly
  ctx.strokeStyle = dark ? '#3d5a52' : '#4da33d'; ctx.lineWidth = dark ? 4 : 6; ctx.lineCap = 'round';
  if (dark) ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - h); ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 1; i <= 3; i++) {
    const yy = gy - (h / 4) * i;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - 26, yy - 12, x - 34, yy - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 26, yy - 12, x + 34, yy - 30); ctx.stroke();
  }
  ctx.fillStyle = dark ? '#8a8a5a' : COLORS.corn; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + 10, gy - h * 0.55, 7, 13, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
}

function oven(ctx, x, gy, t) {
  // heat glow so the danger zone reads instantly
  const glow = ctx.createRadialGradient(x + 95, gy - 90, 20, x + 95, gy - 90, 240);
  glow.addColorStop(0, 'rgba(255,122,26,0.35)'); glow.addColorStop(1, 'rgba(255,122,26,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 150, gy - 330, 490, 340);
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
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.55, COLORS.skyDay); g.addColorStop(1, COLORS.skyDayLow);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, VIEW.h);
    // sun with soft glow + drifting clouds (parallax)
    const sx = 1120 - (camX * 0.05 % 1400);
    const sg = ctx.createRadialGradient(sx, 110, 30, sx, 110, 150);
    sg.addColorStop(0, 'rgba(255,243,196,0.9)'); sg.addColorStop(1, 'rgba(255,243,196,0)');
    ctx.fillStyle = sg; ctx.fillRect(sx - 160, -40, 320, 300);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sx, 110, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 430 + 180 - camX * 0.12) % (W + 300) + W + 300) % (W + 300) - 150, cy = 70 + (i % 3) * 46;
      ctx.beginPath(); ctx.ellipse(cx, cy, 58, 20, 0, 0, Math.PI * 2); ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2); ctx.ellipse(cx - 42, cy + 8, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
    }
    // distant rolling hills
    ctx.fillStyle = '#9ed67e';
    ctx.beginPath(); ctx.moveTo(0, gy);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, gy - 70 - Math.sin((x + camX * 0.25) * 0.008) * 34);
    ctx.lineTo(W, gy); ctx.closePath(); ctx.fill();
    // barn silhouette
    const bx = 900 - camX * 0.3;
    ctx.fillStyle = '#c0392b'; ctx.fillRect(bx, gy - 190, 220, 190); ctx.strokeStyle = COLORS.outline; ctx.strokeRect(bx, gy - 190, 220, 190);
    ctx.fillStyle = '#8e2a20'; ctx.beginPath(); ctx.moveTo(bx - 14, gy - 190); ctx.lineTo(bx + 110, gy - 262); ctx.lineTo(bx + 234, gy - 190); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COLORS.grass; ctx.fillRect(0, gy, W, VIEW.h - gy);
    ctx.fillStyle = COLORS.dirt; ctx.fillRect(0, gy, W, 16);
    // grass tufts + speckles scrolling with the world
    ctx.strokeStyle = '#5da53d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let x = -((camX * 1) % 110); x < W; x += 110) {
      ctx.beginPath(); ctx.moveTo(x + 20, gy + 26); ctx.lineTo(x + 14, gy + 10); ctx.moveTo(x + 30, gy + 28); ctx.lineTo(x + 30, gy + 12); ctx.moveTo(x + 40, gy + 26); ctx.lineTo(x + 46, gy + 10); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90,60,30,0.5)';
    for (let x = -((camX * 1) % 90); x < W; x += 90) ctx.fillRect(x + 34, gy + 5, 10, 4);
    for (const o of stage.obstacles) if (o.kind === 'fence') fence(ctx, o.x - camX, gy);
    for (const p of stage.platforms) hayBale(ctx, { ...p, x: p.x - camX });
  } else if (stage.id === 'cornfield') {
    ctx.fillStyle = COLORS.night; ctx.fillRect(0, 0, W, VIEW.h);
    ctx.fillStyle = '#f5f0d0'; ctx.beginPath(); ctx.arc(1080, 96, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 173 - camX * 0.2) % W, (i * 97) % 260, 3, 3);
    ctx.fillStyle = '#1d2f1d'; ctx.fillRect(0, gy, W, VIEW.h - gy);
    // pale mist band behind the back rows for depth
    const mist = ctx.createLinearGradient(0, gy - 280, 0, gy + 20);
    mist.addColorStop(0, 'rgba(150,180,220,0)'); mist.addColorStop(1, 'rgba(150,180,220,0.16)');
    ctx.fillStyle = mist; ctx.fillRect(0, gy - 280, W, 300);
    for (let x = -((camX * 0.6) % 90); x < W + 90; x += 90) cornStalk(ctx, x, gy + 6, 250 + ((x * 7) % 60), true);
    // fireflies
    ctx.fillStyle = 'rgba(255,240,150,0.8)';
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 211 + Math.sin(t * 0.7 + i) * 30 - camX * 0.8) % W + W) % W, fy = gy - 60 - ((i * 53) % 180) + Math.cos(t + i * 1.3) * 10;
      ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    for (const z of stage.hideZones) { ctx.fillStyle = 'rgba(80,180,80,0.16)'; ctx.fillRect(z.x - camX, gy - 230, z.w, 230); }
    for (const o of stage.obstacles) if (o.kind === 'rock') { ctx.fillStyle = '#5a5a66'; ctx.strokeStyle = COLORS.outline; ctx.beginPath(); ctx.roundRect(o.x - camX, o.y, o.w, o.h, 14); ctx.fill(); ctx.stroke(); }
    for (let x = -((camX * 1.1) % 70); x < W + 70; x += 70) cornStalk(ctx, x, gy + 16, 300 + ((x * 11) % 70), false);
  } else {
    ctx.fillStyle = '#f7e8c8'; ctx.fillRect(0, 0, W, VIEW.h);
    ctx.strokeStyle = 'rgba(200,160,90,0.5)'; ctx.lineWidth = 8;
    for (let x = -(camX % 90); x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, gy); ctx.stroke(); }
    // cabinets (door split + knobs + shadow) + hanging pans (handle + highlight)
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
    for (let x = -(camX % 340); x < W; x += 340) {
      ctx.fillStyle = 'rgba(90,60,30,0.25)'; ctx.fillRect(x + 26, 68, 150, 110);
      ctx.fillStyle = '#8a5f36'; ctx.fillRect(x + 20, 60, 150, 110); ctx.strokeRect(x + 20, 60, 150, 110);
      ctx.strokeStyle = '#6e4520'; ctx.beginPath(); ctx.moveTo(x + 95, 62); ctx.lineTo(x + 95, 168); ctx.stroke();
      ctx.fillStyle = '#e8c87a'; ctx.beginPath(); ctx.arc(x + 86, 118, 4, 0, Math.PI * 2); ctx.arc(x + 104, 118, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COLORS.outline;
    }
    for (let x = -(camX % 260); x < W; x += 260) {
      ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 90, 196); ctx.lineTo(x + 90, 224); ctx.stroke();
      ctx.fillStyle = '#6b6b76'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + 90, 250, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x + 80, 240, 9, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#a8763e'; ctx.fillRect(0, gy, W, VIEW.h - gy);
    ctx.strokeStyle = '#7a5326'; ctx.lineWidth = 3; for (let x = -(camX % 160); x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, VIEW.h); ctx.stroke(); }
    for (const p of stage.platforms) {
      const px = p.x - camX;
      ctx.fillStyle = 'rgba(90,60,30,0.3)'; ctx.beginPath(); ctx.roundRect(px + 6, p.y + 8, p.w, p.h, 8); ctx.fill(); // soft shadow
      ctx.fillStyle = '#b98a52'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(px, p.y, p.w, p.h, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9b078'; ctx.fillRect(px + 4, p.y + 4, p.w - 8, 12); // countertop highlight
      ctx.strokeStyle = 'rgba(122,83,38,0.6)'; ctx.lineWidth = 2; // wood grain
      for (let gy2 = p.y + 30; gy2 < p.y + p.h - 10; gy2 += 18) { ctx.beginPath(); ctx.moveTo(px + 10, gy2); ctx.quadraticCurveTo(px + p.w / 2, gy2 + 4, px + p.w - 10, gy2); ctx.stroke(); }
    }
    for (const f of stage.flameZones) oven(ctx, f.x - camX, gy, t);
    // exit window
    const ex = stage.exitX - camX;
    ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 4;
    ctx.fillRect(ex, gy - 240, 130, 170); ctx.strokeRect(ex, gy - 240, 130, 170);
    ctx.beginPath(); ctx.moveTo(ex + 65, gy - 240); ctx.lineTo(ex + 65, gy - 70); ctx.stroke();
    ctx.fillStyle = '#2e7d32'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('ESCAPE!', ex + 65, gy - 256);
  }
  if (stage.id !== 'kitchen') {
    // glowing window = the goal, with a pulsing arrow so it reads from afar
    const ex = stage.exitX - camX, pulse = 0.5 + Math.sin(t * 4) * 0.5;
    const wg = ctx.createRadialGradient(ex + 60, gy - 160, 10, ex + 60, gy - 160, 150);
    wg.addColorStop(0, `rgba(191,232,255,${0.45 + pulse * 0.25})`); wg.addColorStop(1, 'rgba(191,232,255,0)');
    ctx.fillStyle = wg; ctx.fillRect(ex - 100, gy - 320, 320, 320);
    ctx.fillStyle = '#8a5f36'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
    ctx.fillRect(ex, gy - 150, 16, 150); ctx.strokeRect(ex, gy - 150, 16, 150);
    ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(ex + 16, gy - 150); ctx.lineTo(ex + 74, gy - 132); ctx.lineTo(ex + 16, gy - 114); ctx.closePath(); ctx.fill(); ctx.stroke();
    // window frame beside the flag
    ctx.fillStyle = '#bfe8ff'; ctx.lineWidth = 4;
    ctx.fillRect(ex + 90, gy - 230, 96, 120); ctx.strokeRect(ex + 90, gy - 230, 96, 120);
    ctx.beginPath(); ctx.moveTo(ex + 138, gy - 230); ctx.lineTo(ex + 138, gy - 110); ctx.moveTo(ex + 90, gy - 170); ctx.lineTo(ex + 186, gy - 170); ctx.stroke();
    ctx.fillStyle = '#2e7d32'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('EXIT ➜', ex + 138, gy - 248);
    ctx.textAlign = 'left';
  }
}
