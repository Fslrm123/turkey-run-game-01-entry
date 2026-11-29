// Farmer AI: patrol / chase / search, with a sweeping flashlight in the cornfield.
import { FARMER, VIEW } from './config.js';

export function createFarmer(x) {
  return { x, y: VIEW.groundY, vx: 0, state: 'patrol', dir: 1, runPhase: 0, alertT: 0, lastSeenX: x, searchT: 0, sweep: 0 };
}

// Returns events: 'spotted' when the farmer first sees the turkey, 'caught' on grab.
export function updateFarmer(f, player, stage, dt, events) {
  const dx = player.x - f.x;
  const dist = Math.abs(dx);
  const hidden = player.hidden;
  const canSee = !hidden && dist < FARMER.sightRange && Math.abs(player.y - f.y) < 190;

  if (stage.id === 'cornfield') f.sweep = Math.sin(performance.now() / 1400) * 0.5;

  if (canSee) {
    if (f.state !== 'chase') { events.push('spotted'); f.alertT = 0.8; }
    f.state = 'chase'; f.lastSeenX = player.x; f.searchT = 0;
  } else if (f.state === 'chase') {
    f.state = 'search'; f.searchT = 2.4;
  }

  let speed = FARMER.patrolSpeed;
  if (f.state === 'chase') { f.dir = dx >= 0 ? 1 : -1; speed = FARMER.chaseSpeed; }
  else if (f.state === 'search') {
    const tx = f.lastSeenX - f.x;
    f.dir = tx >= 0 ? 1 : -1; speed = FARMER.searchSpeed;
    f.searchT -= dt; if (f.searchT <= 0 || Math.abs(tx) < 12) f.state = 'patrol';
  } else {
    // patrol: walk right behind the turkey, bounce near stage bounds
    if (f.x < player.x - 620) f.dir = 1; else if (f.x > player.x + 240) f.dir = -1;
  }
  f.vx = f.dir * speed;
  f.x += f.vx * dt;
  f.x = Math.max(30, Math.min(stage.length - 40, f.x));
  f.runPhase += dt * (speed / 60);
  if (f.alertT > 0) f.alertT -= dt;

  if (dist < FARMER.catchRadius && Math.abs(player.y - f.y) < 110 && !hidden) events.push('caught');
  return f;
}

// Is the player inside the cornfield flashlight cone right now?
export function inFlashlight(f, player) {
  const dx = player.x - f.x, dy = (player.y - 40) - (f.y - 92);
  const dist = Math.hypot(dx, dy);
  if (dist > 560 || dist < 30) return false;
  const ang = Math.atan2(dy, dx);
  const coneAng = (f.dir > 0 ? 0 : Math.PI) + f.sweep * 0.7;
  let diff = Math.abs(ang - coneAng);
  while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);
  return diff < 0.32;
}

export function drawFlashlight(ctx, f, camX, alert = 0) {
  const x = f.x - camX, y = f.y - 92;
  const coneAng = (f.dir > 0 ? 0 : Math.PI) + f.sweep * 0.7;
  const len = 560, spread = 0.32;
  // cone warms from pale yellow (calm) through orange to red (detected)
  const a = Math.max(0, Math.min(1, alert));
  const r = Math.round(255), gr = Math.round(240 - a * 150), b = Math.round(170 - a * 130);
  const g = ctx.createRadialGradient(x, y, 10, x, y, len);
  g.addColorStop(0, `rgba(${r},${gr},${b},${0.5 + a * 0.2})`); g.addColorStop(1, `rgba(${r},${gr},${b},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(coneAng - spread) * len, y + Math.sin(coneAng - spread) * len);
  ctx.lineTo(x + Math.cos(coneAng + spread) * len, y + Math.sin(coneAng + spread) * len);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + f.dir * 14, y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
