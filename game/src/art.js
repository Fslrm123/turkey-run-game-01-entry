// Canvas-drawn cartoon sprites: turkey, farmer, scenery pieces. Flat vector style, bold outlines.
import { COLORS } from './config.js';

function limb(ctx, x, y, len, ang, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); ctx.stroke();
}

// Turkey facing right. runPhase drives legs/wings; squash scales body.
export function drawTurkey(ctx, x, y, runPhase, squash = 1, crouch = false, hurtFlash = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, squash);
  const body = hurtFlash ? '#ff9a8a' : '#a06a3a', dark = '#7a4a24', wing = '#8a5a33';
  // tail fan: two-tone feathers with pale tips + center quills
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.rotate(i * 0.28 - 0.5);
    ctx.fillStyle = i % 2 ? '#7a4a24' : '#6e4520';
    ctx.beginPath(); ctx.ellipse(-30, -18, 12, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9b078'; ctx.beginPath(); ctx.ellipse(-30, -42, 8, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-30, 8); ctx.lineTo(-30, -40); ctx.stroke();
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
    ctx.restore();
  }
  // body with belly highlight
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -6, 34, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,190,0.5)'; ctx.beginPath(); ctx.ellipse(8, 2, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  // wing flap with feather arcs
  const flap = Math.sin(runPhase * 2) * 0.5 - 0.2;
  ctx.save(); ctx.translate(-2, -14); ctx.rotate(flap);
  ctx.fillStyle = wing; ctx.beginPath(); ctx.ellipse(4, 8, 10, 22, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6e4520'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(2 + i * 2, 2 + i * 6, 6 + i * 2, 0.3, 2.2); ctx.stroke(); }
  ctx.restore();
  // neck + head
  ctx.fillStyle = '#c65b4a'; ctx.beginPath(); ctx.ellipse(26, -26, 9, 16, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(33, -40, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // beak + wattle + eye
  ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(42, -42); ctx.lineTo(56, -38); ctx.lineTo(42, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d63b2f'; ctx.beginPath(); ctx.ellipse(40, -28, 4, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(36, -43, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#201408'; ctx.beginPath(); ctx.arc(38, -43, 2.4, 0, Math.PI * 2); ctx.fill();
  // legs
  const legSwing = crouch ? 0.2 : Math.sin(runPhase * 2) * 0.7;
  limb(ctx, -6, 16, 20, Math.PI / 2 + legSwing, 5, '#e89a2a');
  limb(ctx, 10, 16, 20, Math.PI / 2 - legSwing, 5, '#e89a2a');
  ctx.restore();
}

// Bearded farmer in blue overalls + cap, facing right. alert shows "!" bubble.
export function drawFarmer(ctx, x, y, runPhase, alert = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 3;
  const swing = Math.sin(runPhase * 2) * 0.6;
  // legs (overalls) + boots
  limb(ctx, -6, -34, 32, Math.PI / 2 + swing, 11, COLORS.overalls);
  limb(ctx, 8, -34, 32, Math.PI / 2 - swing, 11, COLORS.overalls);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(-14 + Math.sin(swing) * 8, -4, 16, 7); ctx.fillRect(2 - Math.sin(swing) * 8, -4, 16, 7);
  // torso: shirt + overalls bib
  ctx.fillStyle = COLORS.shirt; ctx.beginPath(); ctx.roundRect(-18, -78, 38, 46, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLORS.overalls; ctx.beginPath(); ctx.roundRect(-14, -66, 30, 34, 5); ctx.fill(); ctx.stroke();
  // arms
  limb(ctx, -14, -70, 26, Math.PI / 2 - swing, 9, COLORS.shirt);
  limb(ctx, 16, -70, 26, Math.PI / 2 + swing, 9, COLORS.shirt);
  // head, beard, cap
  ctx.fillStyle = COLORS.skin; ctx.beginPath(); ctx.arc(2, -92, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e4520'; ctx.beginPath(); ctx.ellipse(6, -82, 11, 10, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#2f6fb4'; ctx.beginPath(); ctx.arc(2, -100, 16, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(8, -102, 20, 5);
  ctx.fillStyle = '#201408'; ctx.beginPath(); ctx.arc(10, -94, 2.2, 0, Math.PI * 2); ctx.fill();
  if (alert) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(26, -122, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d63b2f'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('!', 26, -115);
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x * 0.05) * 4;
  ctx.save(); ctx.translate(x, y + bob);
  // soft pickup glow + sparkle so corn reads as collectible
  const pulse = 0.5 + Math.sin(t * 4 + x * 0.1) * 0.5;
  const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
  cg.addColorStop(0, `rgba(255,210,62,${0.35 + pulse * 0.2})`); cg.addColorStop(1, 'rgba(255,210,62,0)');
  ctx.fillStyle = cg; ctx.fillRect(-32, -32, 64, 64);
  ctx.fillStyle = COLORS.corn; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 16, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a91c';
  for (let r = -2; r <= 2; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(c * 5 + r * 1.5, r * 6, 1.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#7ec850'; ctx.beginPath(); ctx.ellipse(-8, 10, 6, 12, 0.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawKnife(ctx, x, y, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = '#cfd6de'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(6, 4); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-3, 4, 6, 14); ctx.strokeRect(-3, 4, 6, 14);
  ctx.restore();
}
