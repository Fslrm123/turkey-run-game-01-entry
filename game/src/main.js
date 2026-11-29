// TOO HOT TO TROT! — main loop, player physics, stage flow, particles.
import { VIEW, GRAVITY, PLAYER, STAGES, SCORE } from './config.js';
import { makeRandom, seedFromQuery } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawTurkey, drawFarmer, drawCorn, drawKnife } from './art.js';
import { buildStage, drawStage } from './world.js';
import { createFarmer, updateFarmer, inFlashlight, drawFlashlight } from './farmer.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w; canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const statusEl = document.getElementById('status');
const rand = makeRandom(seedFromQuery());
const shotName = new URLSearchParams(location.search).get('shot');

const G = {
  mode: 'title', stageIndex: 0, stage: null, camX: 0, t: 0, shake: 0,
  score: 0, corn: 0, hearts: PLAYER.maxHearts, stamina: 100, spotted: 0,
  best: Number(localStorage.getItem('thtt-best') || 0), escaped: false, heartT: 0, stepT: 0,
  player: null, farmer: null, particles: [], knives: [], knifeTimer: 0, hurtT: 0, playBtn: null, endBtn: null, paused: false,
};

function newPlayer(x) {
  return { x, y: VIEW.groundY - PLAYER.h, vx: 0, vy: 0, grounded: true, coyote: 0, jumpBuf: 0, runPhase: 0, squash: 1, crouch: false, hidden: false, face: 1 };
}

function loadStage(i) {
  G.stageIndex = i;
  G.stage = buildStage(i, rand);
  G.player = newPlayer(140);
  G.farmer = createFarmer(60);
  G.camX = 0; G.knives = []; G.knifeTimer = 1.2; G.spotted = 0;
  statusEl.textContent = G.stage.name;
}

function startGame() {
  G.score = 0; G.corn = 0; G.hearts = PLAYER.maxHearts; G.stamina = 100; G.escaped = false; G.paused = false;
  loadStage(0); G.mode = 'play'; audio.unlock(); audio.startLoop(); audio.gobble();
}

function endGame(escaped) {
  G.escaped = escaped; G.mode = 'end'; audio.stopLoop();
  if (escaped) { G.score += SCORE.escape; audio.escape(); } else audio.caught();
  if (G.score > G.best) { G.best = G.score; localStorage.setItem('thtt-best', String(G.best)); }
  statusEl.textContent = escaped ? 'Escaped!' : 'Caught!';
}

function burst(x, y, color, n = 10) {
  for (let i = 0; i < n; i++) G.particles.push({ x, y, vx: (rand() - 0.5) * 320, vy: -rand() * 260, life: 0.6 + rand() * 0.4, color, size: 3 + rand() * 5 });
}

function hurtPlayer(knockX) {
  if (G.hurtT > 0) return;
  G.hearts--; G.hurtT = 1.2; G.shake = 0.35; audio.hurt(); audio.gobble();
  burst(G.player.x, G.player.y, '#e8dcc8', 12);
  G.player.vx = knockX; G.player.vy = -420;
  if (G.hearts <= 0) endGame(false);
}

function groundAt(x, stage) {
  let gy = VIEW.groundY;
  for (const p of stage.platforms) if (x > p.x && x < p.x + p.w) gy = Math.min(gy, p.y);
  return gy;
}

function updatePlayer(dt) {
  const p = G.player, stage = G.stage;
  const wantSprint = input.down('sprint') && G.stamina > 1;
  const speed = wantSprint ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
  let move = 0;
  if (input.down('left')) move -= 1;
  if (input.down('right')) move += 1;
  p.crouch = input.down('crouch') && p.grounded;
  if (p.crouch) move = 0;
  p.vx = move * speed;
  if (move !== 0) { p.face = move; p.runPhase += dt * (wantSprint ? 13 : 9); if (wantSprint) G.stamina = Math.max(0, G.stamina - PLAYER.staminaDrain * dt); }
  else G.stamina = Math.min(PLAYER.staminaMax, G.stamina + PLAYER.staminaRegen * dt);
  if (p.grounded) p.coyote = PLAYER.coyoteTime; else p.coyote -= dt;
  if (input.hit('jump')) p.jumpBuf = PLAYER.jumpBuffer; else p.jumpBuf -= dt;
  if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = -PLAYER.jumpVel; p.grounded = false; p.jumpBuf = 0; p.coyote = 0; p.squash = 1.18; audio.jump(); }
  p.vy += GRAVITY * dt;
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.x = Math.max(20, Math.min(stage.length - 30, p.x));
  const gy = groundAt(p.x + PLAYER.w / 2, stage);
  if (p.y + PLAYER.h >= gy) {
    if (!p.grounded && p.vy > 500) { p.squash = 0.78; audio.land(); }
    p.y = gy - PLAYER.h; p.vy = 0; p.grounded = true;
  } else p.grounded = false;
  p.squash += (1 - p.squash) * Math.min(1, dt * 10);
  // solid obstacles: fences/rocks block, must jump
  for (const o of stage.obstacles) {
    if (p.x + PLAYER.w > o.x && p.x < o.x + o.w && p.y + PLAYER.h > o.y + 6) {
      if (p.vx > 0) p.x = o.x - PLAYER.w; else if (p.vx < 0) p.x = o.x + o.w;
    }
  }
  // hidden: crouched inside a corn hide zone, or tucked behind a hay bale / counter
  const cx = p.x + PLAYER.w / 2;
  p.hidden = p.crouch && (
    (stage.id === 'cornfield' && stage.hideZones.some((z) => cx > z.x && cx < z.x + z.w)) ||
    stage.platforms.some((pl) => cx > pl.x - 10 && cx < pl.x + pl.w + 10)
  );
  // sprint kicks up dust — visible noise that gives the turkey away
  if (wantSprint && move !== 0 && p.grounded && rand() < 0.5) {
    G.particles.push({ x: p.x + 32 - move * 24, y: p.y + PLAYER.h - 4, vx: -move * 60, vy: -40 - rand() * 50, life: 0.45, color: '#d9c8a8', size: 4 + rand() * 4 });
  }
  // corn pickups
  for (const c of stage.corns) {
    if (!c.taken && Math.abs(c.x - (p.x + 32)) < 44 && Math.abs(c.y - (p.y + 30)) < 54) {
      c.taken = true; G.corn++; G.score += SCORE.corn; G.stamina = Math.min(PLAYER.staminaMax, G.stamina + 25); audio.corn(); burst(c.x, c.y, '#ffd23e', 8);
    }
  }
  // kitchen flame zones burn unless on a counter
  if (stage.id === 'kitchen' && p.grounded && gy === VIEW.groundY) {
    for (const f of stage.flameZones) if (p.x + 32 > f.x + 30 && p.x + 32 < f.x + 170) hurtPlayer(p.x < f.x + 100 ? -260 : 260);
  }
  // exit
  if (p.x > stage.exitX) {
    G.score += SCORE.stageClear;
    if (G.stageIndex < STAGES.length - 1) { loadStage(G.stageIndex + 1); audio.gobble(); }
    else endGame(true);
  }
}

function updateKnives(dt) {
  const stage = G.stage;
  if (stage.id !== 'kitchen') return;
  G.knifeTimer -= dt;
  if (G.knifeTimer <= 0) {
    G.knifeTimer = 0.9 + rand() * 0.7;
    G.knives.push({ x: G.player.x + 160 + rand() * 520, y: -30, vy: 60, scored: false });
  }
  for (const k of G.knives) {
    k.vy += 900 * dt; k.y += k.vy * dt;
    const p = G.player;
    if (Math.abs(k.x - (p.x + 32)) < 26 && k.y > p.y && k.y < p.y + PLAYER.h) { hurtPlayer(p.x < k.x ? -240 : 240); k.y = VIEW.h + 99; }
    else if (!k.scored && k.y > VIEW.groundY - 10) {
      k.scored = true;
      if (Math.abs(k.x - (p.x + 32)) < 110) { G.score += SCORE.nearMiss; G.shake = Math.max(G.shake, 0.18); }
    }
  }
  G.knives = G.knives.filter((k) => k.y < VIEW.h + 60);
}

function update(dt) {
  G.t += dt;
  if (input.hit('pause') && G.mode === 'play') G.paused = !G.paused;
  if (G.mode === 'title') {
    if ((input.mouse.clicked && G.playBtn && inRect(input.mouse, G.playBtn)) || input.hit('confirm')) startGame();
    return;
  }
  if (G.mode === 'end') {
    if ((input.mouse.clicked && G.endBtn && inRect(input.mouse, G.endBtn)) || input.hit('confirm')) startGame();
    return;
  }
  if (G.paused) return;
  if (G.hurtT > 0) G.hurtT -= dt;
  updatePlayer(dt);
  const events = [];
  updateFarmer(G.farmer, G.player, G.stage, dt, events);
  for (const e of events) {
    if (e === 'spotted') { audio.spot(); G.spotted = Math.max(G.spotted, 0.45); }
    if (e === 'caught') hurtPlayer(G.player.x < G.farmer.x ? -300 : 300);
  }
  // cornfield flashlight builds the spotted meter
  if (G.stage.id === 'cornfield') {
    if (inFlashlight(G.farmer, G.player) && !G.player.hidden) G.spotted = Math.min(1, G.spotted + dt * 0.55);
    else G.spotted = Math.max(0, G.spotted - dt * 0.4);
    if (G.spotted >= 1) { G.farmer.state = 'chase'; G.farmer.lastSeenX = G.player.x; }
  } else G.spotted = Math.max(0, G.spotted - dt);
  // heartbeat warning while nearly spotted + soft footsteps while running
  G.heartT -= dt;
  if (G.spotted > 0.55 && G.heartT <= 0) { audio.heartbeat(); G.heartT = 0.85 - G.spotted * 0.3; }
  G.stepT -= dt;
  if (G.player.grounded && Math.abs(G.player.vx) > 10 && G.stepT <= 0) { audio.step(); G.stepT = Math.abs(G.player.vx) > 400 ? 0.22 : 0.3; }
  updateKnives(dt);
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 700 * dt; pt.life -= dt; }
  G.particles = G.particles.filter((pt) => pt.life > 0);
  G.camX = Math.max(0, Math.min(G.stage.length - VIEW.w, G.player.x - VIEW.w * 0.38));
  if (G.shake > 0) G.shake -= dt;
}

function inRect(m, r) { return m.x > r.x && m.x < r.x + r.w && m.y > r.y && m.y < r.y + r.h; }

function render() {
  ctx.save();
  if (G.shake > 0) ctx.translate((rand() - 0.5) * 14 * G.shake, (rand() - 0.5) * 10 * G.shake);
  if (G.mode === 'title') { G.playBtn = drawTitle(ctx, G.t, drawTurkey, drawFarmer); ctx.restore(); return; }
  const stage = G.stage, p = G.player, f = G.farmer;
  drawStage(ctx, stage, G.camX, G.t, rand);
  for (const c of stage.corns) if (!c.taken) drawCorn(ctx, c.x - G.camX, c.y, G.t);
  for (const k of G.knives) drawKnife(ctx, k.x - G.camX, k.y, 0.15);
  // farmer (flip by direction)
  ctx.save(); ctx.translate(f.x - G.camX, 0); ctx.scale(f.dir, 1); ctx.translate(-(f.x - G.camX), 0);
  drawFarmer(ctx, f.x - G.camX, f.y, f.runPhase, f.alertT > 0); ctx.restore();
  if (stage.id === 'cornfield') drawFlashlight(ctx, f, G.camX, G.spotted);
  ctx.save(); ctx.translate(p.x - G.camX + 32, 0); ctx.scale(p.face, 1); ctx.translate(-(p.x - G.camX + 32), 0);
  drawTurkey(ctx, p.x - G.camX + 32, p.y + PLAYER.h - 26, p.runPhase, p.squash, p.crouch, G.hurtT > 0 && Math.floor(G.t * 14) % 2 === 0);
  ctx.restore();
  for (const pt of G.particles) { ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life); ctx.fillRect(pt.x - G.camX, pt.y, pt.size, pt.size); }
  ctx.globalAlpha = 1;
  if (stage.id === 'cornfield') { ctx.fillStyle = 'rgba(6,10,30,0.28)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  ctx.restore();
  drawHud(ctx, { hearts: G.hearts, corn: G.corn, score: G.score, stamina: G.stamina, stageName: stage.name, progress: p.x / stage.length, spotted: G.spotted });
  if (G.paused) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h); ctx.fillStyle = '#fff'; ctx.font = '900 54px system-ui'; ctx.textAlign = 'center'; ctx.fillText('PAUSED', VIEW.w / 2, 360); ctx.textAlign = 'left'; }
  if (G.mode === 'end') G.endBtn = drawEnd(ctx, G);
}

if (shotName) stageShot(G, shotName, { loadStage, startGame, rand });
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shotName) update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
