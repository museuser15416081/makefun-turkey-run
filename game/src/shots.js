// Deterministic poses for the three hand-in screenshots. Each one sets real
// game state, so the picture is still a render of the game's own code.

import { GROUND_Y, PLAYER_X, STAGES } from './config.js';

function clearAround(game, x, radius) {
  const keep = [];
  for (const f of game.track.features) {
    if (f.kind === 'gate' || f.kind === 'oven') {
      keep.push(f);
      continue;
    }
    if (f.x + f.w < x - radius || f.x > x + radius) keep.push(f);
  }
  game.track.features = keep;
}

function setupStart(game) {
  game.startTitle();
  game.titleT = 1.35;
  game.best = 0;
}

function setupPlay(game) {
  game.beginRun();
  game.stageIndex = 2;
  const oven = game.track.ovens[0];
  oven.offset = 0;

  const px = oven.x - 460;
  game.player.worldX = px;
  game.player.y = GROUND_Y;
  game.player.vy = 0;
  game.player.onGround = true;
  game.player.ducking = false;
  game.player.hiding = false;
  game.player.runPhase = 2.4;
  game.player.dashCd = 1.2;
  game.player.dashT = 0;
  game.player.invuln = 0;
  clearAround(game, px, 300);

  // a knife caught mid-fall, right in the turkey's path
  let knife = game.track.knives.find((k) => k.x > px + 120);
  if (!knife) {
    knife = { kind: 'knife', x: 0, w: 34, state: 'idle', timer: 0, y: -80, spin: 0 };
    game.track.features.push(knife);
    game.track.knives.push(knife);
  }
  knife.x = px + 336;
  knife.state = 'fall';
  knife.timer = 0.12;
  knife.spin = 0.5;
  knife.y = -70 + (GROUND_Y + 52) * (1 - 0.12 / 0.32);
  for (const k of game.track.knives) if (k !== knife) k.state = 'done';

  // a few kernels falling toward the apron
  const corn = [];
  for (let i = 0; i < 4; i++) {
    corn.push({ x: px + 150 + i * 36, y: GROUND_Y - 78 - Math.sin((i / 3) * Math.PI) * 34, taken: false, phase: i });
  }
  game.track.corn = corn;

  game.gap = 23;
  game.lives = 3;
  game.score = 4260;
  game.distanceScore = 3265;
  game.cornCount = 43;
  game.featherCount = 1;
  game.runTime = 48.2;
  game.cameraX = px - PLAYER_X;
  game.clock = 2.45;
  game.player.dashCd = 1.15;
  game.farmer.anim = 1.6;
  game.banner = null;
  game.toast = null;
  game.mode = 'shot';

  for (let i = 0; i < 10; i++) {
    game.particles.push({
      x: px - 34 - Math.random() * 30,
      y: GROUND_Y - 4 - Math.random() * 20,
      vx: -40 - Math.random() * 50,
      vy: -20 - Math.random() * 40,
      life: 0.6 + Math.random() * 0.5,
      max: 1.1,
      size: 3 + Math.random() * 4,
      color: 'rgba(220, 176, 110, 0.55)',
      gravity: 90,
    });
  }
  for (let i = 0; i < 14; i++) {
    game.particles.push({
      x: oven.x + 120 + Math.random() * 260,
      y: GROUND_Y - 40 - Math.random() * 180,
      vx: (Math.random() - 0.5) * 24,
      vy: -30 - Math.random() * 50,
      life: 0.8 + Math.random() * 0.7,
      max: 1.5,
      size: 2 + Math.random() * 3,
      color: i % 2 ? 'rgba(255, 170, 70, 0.8)' : 'rgba(255, 224, 140, 0.7)',
      gravity: -12,
    });
  }
}

function setupEnd(game) {
  game.beginRun();
  game.mode = 'escaped';
  game.endT = 0.85;
  game.stageIndex = 2;
  game.player.worldX = STAGES[2].end - 34;
  game.cameraX = game.player.worldX - PLAYER_X;
  game.lives = 2;
  game.gap = 88;
  game.stageName = 'THROUGH THE WOODS';
  const endStats = {
    distance: 622,
    corn: 46,
    feathers: 3,
    livesLeft: 3,
    distancePoints: 1240,
    cornPoints: 1150,
    featherPoints: 1500,
    lifeBonus: 750,
    escapeBonus: 1000,
    total: 5640,
    score: 4640,
    time: 54.2,
  };
  game.endStats = endStats;
  game.score = endStats.total;
  game.best = endStats.total;
  game.newBest = true;
}

export function applyShot(game, kind) {
  if (kind === 'start') setupStart(game);
  else if (kind === 'play') setupPlay(game);
  else if (kind === 'end') setupEnd(game);
}
