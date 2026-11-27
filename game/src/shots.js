// Deterministic screenshot staging: ?shot=title|farm|cornfield|kitchen&seed=1
import { VIEW, PLAYER } from './config.js';

export function stageShot(G, name, api) {
  G.t = 2.4;
  if (name === 'title') { G.mode = 'title'; return; }
  api.startGame();
  G.mode = 'play';
  if (name === 'farm') {
    G.player.x = 1150; G.player.runPhase = 3.1; G.farmer.x = 760; G.farmer.state = 'chase'; G.farmer.alertT = 0.6;
    G.corn = 6; G.score = 1250; G.hearts = 3; G.camX = 620;
    for (const c of G.stage.corns.slice(0, 4)) c.taken = true;
  } else if (name === 'cornfield') {
    api.loadStage(1);
    G.player.x = 1400; G.player.crouch = true; G.player.hidden = true; G.player.runPhase = 1.2;
    G.farmer.x = 880; G.farmer.dir = 1; G.farmer.sweep = 0.25; G.farmer.state = 'patrol';
    G.corn = 9; G.score = 2100; G.hearts = 2; G.spotted = 0.35; G.camX = 780;
  } else if (name === 'kitchen') {
    api.loadStage(2);
    G.player.x = 1500; G.player.runPhase = 4.4; G.farmer.x = 1080; G.farmer.state = 'chase'; G.farmer.alertT = 0.7;
    G.corn = 14; G.score = 3400; G.hearts = 3; G.camX = 920;
    G.knives = [{ x: 1720, y: 300, vy: 0, scored: false }, { x: 1960, y: 140, vy: 0, scored: false }];
    for (const c of G.stage.corns.slice(0, 6)) c.taken = true;
  }
  G.player.y = VIEW.groundY - PLAYER.h;
}
