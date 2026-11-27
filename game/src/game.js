// The run itself: states, scoring, the farmer's pressure, collisions, stage
// changes and the two endings. Drawing is delegated to art/hud/screens so this
// file can stay about rules and feel.

import {
  VIEW,
  GROUND_Y,
  PLAYER_X,
  STAGES,
  FINISH_X,
  TUNING,
  PHYSICS,
  FONTS,
  COLORS,
} from './config.js';
import * as art from './art.js';
import { drawHud, drawBanner, drawToast, drawDangerVignette } from './hud.js';
import { drawTitle, drawPaused, drawEscaped, drawCaught } from './screens.js';
import {
  generateTrack,
  stageIndexAt,
  updateHazards,
  ovenPhase,
  contact,
  pickups,
  safeRespawn,
  resetDynamic,
} from './world.js';
import { Turkey, startX } from './turkey.js';
import { Farmer } from './farmer.js';

const BEST_KEY = 'gobble-dash-best';

function readBest() {
  try {
    const n = Number(window.localStorage.getItem(BEST_KEY));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.floor(value)));
  } catch {
    // private mode or blocked storage: the game still plays
  }
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export class Game {
  constructor(ctx, controls, sound, seed = 1) {
    this.ctx = ctx;
    this.controls = controls;
    this.sound = sound;
    this.seed = seed;
    this.best = readBest();
    this.frozen = false;
    this.vw = 1280;
    this.vh = 800;
    this.dpr = 1;
    this.shake = 0;
    this.startTitle();
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get stagePalette() {
    return this.stage.palette;
  }

  resize(width, height, dpr) {
    this.vw = width;
    this.vh = height;
    this.dpr = dpr;
    const canvas = this.ctx.canvas;
    canvas.width = Math.max(320, Math.floor(width * dpr));
    canvas.height = Math.max(200, Math.floor(height * dpr));
  }

  startTitle() {
    this.mode = 'title';
    this.titleT = 0;
    this.endT = 0;
    this.clock = 0;
    this.track = generateTrack(this.seed);
    this.stageIndex = 0;
    this.stageName = STAGES[0].name;
    this.player = new Turkey(startX());
    this.farmer = new Farmer();
    this.cameraX = 0;
    this.score = 0;
    this.distanceScore = 0;
    this.cornCount = 0;
    this.featherCount = 0;
    this.lives = TUNING.lives;
    this.gap = TUNING.startGap;
    this.particles = [];
    this.floaters = [];
    this.banner = null;
    this.toast = null;
    this.hitFlash = 0;
    this.burnFlash = 0;
    this.lastScoreTick = 0;
    this.lastScoreGain = 0;
    this.shake = 0;
    this.slowed = false;
    this.cornStreak = 0;
    this.newBest = false;
    this.endStats = null;
    this.frozen = false;
  }

  beginRun() {
    this.track = generateTrack(this.seed);
    this.player = new Turkey(startX());
    this.farmer = new Farmer();
    this.cameraX = this.player.worldX - PLAYER_X;
    this.stageIndex = 0;
    this.stageName = STAGES[0].name;
    this.score = 0;
    this.distanceScore = 0;
    this.cornCount = 0;
    this.featherCount = 0;
    this.lives = TUNING.lives;
    this.gap = TUNING.startGap;
    this.runTime = 0;
    this.clock = 0;
    this.particles = [];
    this.floaters = [];
    this.hitFlash = 0;
    this.burnFlash = 0;
    this.lastScoreTick = 0;
    this.lastScoreGain = 0;
    this.shake = 0;
    this.slowed = false;
    this.cornStreak = 0;
    this.newBest = false;
    this.endStats = null;
    this.toast = null;
    this.mode = 'playing';
    this.frozen = false;
    this.banner = {
      kicker: 'STAGE 1 OF 3',
      title: STAGES[0].name,
      sub: STAGES[0].tagline,
      t: 0,
      life: 2.8,
    };
    this.sound.gobble();
  }

  runSpeed() {
    const stage = this.stage;
    const t = clamp((this.player.worldX - stage.start) / (stage.end - stage.start), 0, 1);
    return stage.baseSpeed + stage.ramp * t;
  }

  near(x, range) {
    return Math.abs(this.player.worldX - x) < range;
  }

  update(dt) {
    if (this.frozen) return;
    this.clock += dt;
    this.shake = Math.max(0, this.shake - dt * 46);
    this.hitFlash = Math.max(0, this.hitFlash - dt * 2.2);
    this.burnFlash = Math.max(0, this.burnFlash - dt * 1.4);
    this.lastScoreTick = Math.max(0, this.lastScoreTick - dt * 1.8);
    this.updateParticles(dt);
    this.updateFloaters(dt);
    if (this.banner) {
      this.banner.t += dt;
      if (this.banner.t > this.banner.life) this.banner = null;
    }
    if (this.toast) {
      this.toast.t += dt;
      if (this.toast.t > this.toast.life) this.toast = null;
    }

    switch (this.mode) {
      case 'title':
        this.titleT += dt;
        if (this.controls.takeAnyStart()) {
          this.sound.click();
          this.beginRun();
        }
        break;
      case 'playing':
        if (this.controls.consume('KeyP', 'Escape')) {
          this.mode = 'paused';
          this.sound.click();
          break;
        }
        this.updateRun(dt);
        break;
      case 'paused':
        if (this.controls.consume('KeyP', 'Escape')) {
          this.mode = 'playing';
          this.sound.click();
        } else if (this.controls.consume('KeyR')) {
          this.beginRun();
        } else if (this.controls.consume('KeyQ')) {
          this.startTitle();
        }
        break;
      case 'caughtAnim':
        this.catchT += dt;
        this.endT += dt;
        this.farmer.update(dt, this);
        this.player.runPhase += dt * 6;
        if (this.catchT > 1.25) this.resolveCatch();
        break;
      case 'escaped':
        this.endT += dt;
        if (this.controls.takeAnyStart()) {
          this.sound.click();
          this.beginRun();
        } else if (this.controls.consume('Escape', 'Backspace')) {
          this.startTitle();
        }
        break;
      case 'caught':
        this.endT += dt;
        if (this.controls.takeAnyStart()) {
          this.sound.click();
          this.beginRun();
        } else if (this.controls.consume('Escape', 'Backspace')) {
          this.startTitle();
        }
        break;
      default:
        break;
    }
  }

  updateRun(dt) {
    this.runTime += dt;
    const player = this.player;

    player.update(dt, this, this.controls, this.track);
    this.farmer.update(dt, this);
    updateHazards(this.track, this, dt);

    const nextStage = stageIndexAt(player.worldX);
    if (nextStage > this.stageIndex) {
      this.stageIndex = nextStage;
      this.stageName = STAGES[nextStage].name;
      this.gap = clamp(this.gap + 8, 0, TUNING.maxGap);
      this.banner = {
        kicker: `STAGE ${nextStage + 1} OF ${STAGES.length}`,
        title: STAGES[nextStage].name,
        sub: STAGES[nextStage].tagline,
        t: 0,
        life: 2.8,
      };
      this.sound.gobble();
      if (STAGES[nextStage].id === 'kitchen') {
        this.toast = { text: 'The oven is awake. Keep moving.', t: 0, life: 2.6, color: '#ffcfa0' };
      }
    }

    const hit = contact(this.track, player);
    if (hit.solid) this.stumble(TUNING.stumbleGapLoss, 'BONK! — ' + (hit.solid.kind === 'hay' ? 'hay bale' : hit.solid.kind === 'fence' ? 'fence' : 'kitchen mess'));
    else if (hit.overhang) this.stumble(TUNING.stumbleGapLoss, 'WATCH YOUR HEAD!');

    this.slowed = false;
    if (hit.slow && player.onGround && !player.hiding) {
      this.slowed = true;
      player.speedMul = TUNING.mudSlow;
      if (Math.random() < dt * 8) {
        this.puff(player.worldX - 12, GROUND_Y - 2, 2, 'rgba(110, 72, 38, 0.7)');
      }
    } else {
      player.speedMul += (1 - player.speedMul) * Math.min(1, dt * 5);
    }

    if (hit.knife && player.invuln <= 0 && player.dashT <= 0) {
      hit.knife.state = 'done';
      this.stumble(TUNING.knifeGapLoss, 'CARVING KNIFE!', '#ffb08a');
      this.spark(player.worldX, GROUND_Y - 60, 10, '#d8e0e5');
    }

    if (hit.oven) {
      const phase = ovenPhase(hit.oven, this.clock);
      if (phase === 2 && player.invuln <= 0 && player.dashT <= 0) this.burn(hit.oven);
    }

    const got = pickups(this.track, player);
    if (got.corn > 0) {
      const gained = got.corn * TUNING.cornPoints;
      this.score += gained;
      this.cornCount += got.corn;
      this.lastScoreGain = gained;
      this.lastScoreTick = 1;
      this.sound.corn(this.cornStreak);
      this.cornStreak = Math.min(this.cornStreak + 1, 5);
      this.spark(player.worldX, player.y - 55, 5, '#ffd05a');
    } else if (this.cornStreak > 0 && dt > 0.2) {
      this.cornStreak = Math.max(0, this.cornStreak - 1);
    }
    if (got.feather > 0) {
      this.score += TUNING.featherPoints;
      this.featherCount += got.feather;
      player.boostT = TUNING.featherBoostTime;
      player.invuln = Math.max(player.invuln, TUNING.featherInvuln);
      this.lastScoreGain = TUNING.featherPoints;
      this.lastScoreTick = 1.4;
      this.toast = { text: 'GOLDEN FEATHER!  +500  SPEED BURST', t: 0, life: 2.4, color: '#ffe08a' };
      this.sound.feather();
      this.spark(player.worldX, player.y - 70, 22, '#ffd75e');
      this.shake = Math.max(this.shake, 5);
    }

    let gapRate = this.stage.cleanGain;
    if (player.hiding) gapRate = TUNING.hideGapGain;
    else if (this.slowed) gapRate = -TUNING.mudGapLoss;
    this.gap = clamp(this.gap + gapRate * dt, 0, player.hiding ? TUNING.hideGapCap : TUNING.maxGap);

    const travel = this.runSpeed() * player.speedMul * (player.dashT > 0 ? PHYSICS.dashBoost : 1);
    this.distanceScore += travel * TUNING.scorePerPixel * dt;
    this.score += travel * TUNING.scorePerPixel * dt;

    const target = player.worldX - PLAYER_X;
    this.cameraX += (target - this.cameraX) * Math.min(1, dt * 8);
    if (Math.abs(target - this.cameraX) > 380) this.cameraX = target;

    if (this.gap <= 0 && this.mode === 'playing') {
      this.gap = 0;
      this.startCatch();
      return;
    }
    if (player.worldX >= FINISH_X - 50) this.finishEscape();
  }

  stumble(loss, label, color = '#ffd36e') {
    const player = this.player;
    if (this.mode !== 'playing' || player.invuln > 0 || player.dashT > 0) return;
    player.invuln = 1.15;
    player.bounce(34);
    player.speedMul = 0.72;
    this.gap -= loss;
    this.hitFlash = 0.6;
    this.shake = Math.max(this.shake, 13);
    this.sound.hit();
    this.addFloater(player.worldX, player.y - 108, label, color);
    this.puff(player.worldX, player.y - 12, 12, 'rgba(210, 170, 110, 0.7)');
    if (this.gap <= 0) {
      this.gap = 0;
      this.startCatch();
    }
  }

  burn(oven) {
    const player = this.player;
    player.invuln = 1.5;
    player.vy = -340;
    player.onGround = false;
    player.ducking = false;
    this.gap -= TUNING.ovenGapLoss;
    this.hitFlash = 0.4;
    this.burnFlash = 1;
    this.shake = Math.max(this.shake, 17);
    this.sound.burn();
    this.addFloater(player.worldX, player.y - 112, 'TOO HOT!', '#ffb36b');
    this.spark(oven.x + 160, GROUND_Y - 90, 18, '#ffab45');
    if (this.gap <= 0) {
      this.gap = 0;
      this.startCatch();
    }
  }

  startCatch() {
    if (this.mode !== 'playing' && this.mode !== 'shot') return;
    this.mode = 'caughtAnim';
    this.catchT = 0;
    this.endT = 0;
    this.gap = 0;
    this.shake = 20;
    this.addFloater(this.player.worldX, this.player.y - 120, 'GOTCHA!', '#ff8a70');
    this.sound.caught();
  }

  resolveCatch() {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.finishCaught();
      return;
    }
    const wanted = this.player.worldX - TUNING.catchPushBack;
    const safe = safeRespawn(this.track, wanted);
    this.player.worldX = safe;
    this.player.y = GROUND_Y;
    this.player.vy = 0;
    this.player.onGround = true;
    this.player.hiding = false;
    this.player.ducking = false;
    this.player.speedMul = 1;
    this.player.dashT = 0;
    this.player.invuln = 2.4;
    resetDynamic(this.track, safe);
    this.cameraX = safe - PLAYER_X;
    this.gap = TUNING.respawnGap;
    this.mode = 'playing';
    this.hitFlash = 0.2;
    this.shake = 4;
    this.farmer.reset();
    this.banner = {
      kicker: `${this.lives} DRUMSTICK${this.lives === 1 ? '' : 'S'} LEFT`,
      title: 'HE DRAGGED YOU BACK',
      sub: 'Shake him off. The gate is still ahead.',
      t: 0,
      life: 2.4,
    };
    this.toast = { text: 'INVINCIBLE FOR A MOMENT — GO', t: 0, life: 1.8, color: '#b9d272' };
  }

  finishCaught() {
    const score = Math.floor(this.score);
    this.endStats = {
      distance: Math.min(999, Math.floor(this.player.worldX / TUNING.distancePerMeter)),
      score,
    };
    this.stageName = this.stage.name;
    this.mode = 'caught';
    this.endT = 0;
    this.newBest = score > this.best;
    if (this.newBest) {
      this.best = score;
      writeBest(score);
    }
  }

  finishEscape() {
    if (this.mode !== 'playing') return;
    const distance = Math.round(FINISH_X / TUNING.distancePerMeter);
    const distancePoints = Math.floor(this.distanceScore);
    const cornPoints = this.cornCount * TUNING.cornPoints;
    const featherPoints = this.featherCount * TUNING.featherPoints;
    const lifeBonus = this.lives * 250;
    const escapeBonus = 1000;
    const total = distancePoints + cornPoints + featherPoints + lifeBonus + escapeBonus;
    this.endStats = {
      distance,
      corn: this.cornCount,
      feathers: this.featherCount,
      livesLeft: this.lives,
      distancePoints,
      cornPoints,
      featherPoints,
      lifeBonus,
      escapeBonus,
      total,
      score: total,
      time: this.runTime,
    };
    this.score = total;
    this.stageName = 'THROUGH THE WOODS';
    this.mode = 'escaped';
    this.endT = 0;
    this.gap = 100;
    this.newBest = total > this.best;
    if (this.newBest) {
      this.best = total;
      writeBest(total);
    }
    this.sound.fanfare();
    this.shake = 7;
    this.spark(this.player.worldX, GROUND_Y - 80, 30, '#ffd75e');
  }

  // ---------------------------------------------------------------- feedback hooks

  onJump() {
    this.sound.jump();
    this.puff(this.player.worldX - 8, GROUND_Y - 2, 5, 'rgba(220, 188, 132, 0.6)');
  }

  onLand(impact) {
    if (impact > 430) {
      this.sound.land();
      this.puff(this.player.worldX, GROUND_Y - 2, 7, 'rgba(210, 176, 120, 0.55)');
    }
  }

  onDash() {
    this.sound.dash();
    this.puff(this.player.worldX - 14, GROUND_Y - 26, 9, 'rgba(255, 236, 190, 0.6)');
    this.spark(this.player.worldX - 20, this.player.y - 50, 4, '#ffe8a8');
  }

  onFootstep() {
    this.sound.step();
  }

  onHide() {
    this.sound.tone(420, 0.18, { type: 'triangle', volume: 0.09, slide: -140 });
    this.toast = { text: 'HIDDEN — his eyes pass right over you', t: 0, life: 2.2, color: '#b9d272' };
    this.addFloater(this.player.worldX, this.player.y - 92, 'SHH...', '#d8e8ac');
    this.spark(this.player.worldX, GROUND_Y - 20, 8, '#a9c25e');
  }

  onUnhide() {
    this.toast = { text: 'GO! GO! GO!', t: 0, life: 1.3, color: '#ffd36e' };
  }

  onFarmerTrip() {
    this.sound.hit();
    this.addFloater(this.player.worldX - 150, GROUND_Y - 150, 'OOF!', '#ffd36e');
    this.puff(this.player.worldX - 150, GROUND_Y - 10, 8, 'rgba(220, 180, 110, 0.5)');
  }

  onFarmerShout() {
    this.sound.shout();
    this.shake = Math.max(this.shake, 4);
  }

  onKnifeWarn(knife) {
    this.sound.knifeWarn();
  }

  onKnifeDrop(knife) {
    this.sound.knifeDrop();
  }

  onKnifeLand(knife) {
    this.shake = Math.max(this.shake, 5);
    this.spark(knife.x, GROUND_Y - 14, 4, '#cad4da');
  }

  onOvenFlare(oven) {
    this.sound.ovenRoar();
    this.shake = Math.max(this.shake, 5);
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, t: 0, life: 1.1 });
  }

  spark(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 60 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 80,
        life: 0.4 + Math.random() * 0.6,
        max: 1,
        size: 2 + Math.random() * 3,
        color,
        gravity: 500,
      });
    }
  }

  puff(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: -20 - Math.random() * 90,
        vy: -20 - Math.random() * 60,
        life: 0.35 + Math.random() * 0.45,
        max: 0.8,
        size: 2.5 + Math.random() * 4,
        color,
        gravity: 120,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  updateFloaters(dt) {
    for (const f of this.floaters) {
      f.t += dt;
      f.y -= dt * 42;
    }
    this.floaters = this.floaters.filter((f) => f.t < f.life);
  }

  // ---------------------------------------------------------------- drawing

  render() {
    const ctx = this.ctx;
    const canvas = ctx.canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#160f0b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    const ox = (canvas.width - VIEW.width * scale) / 2;
    const oy = (canvas.height - VIEW.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);

    if (this.mode === 'title') {
      drawTitle(ctx, this);
      return;
    }
    if (this.mode === 'escaped') {
      drawEscaped(ctx, this);
      return;
    }
    if (this.mode === 'caught') {
      drawCaught(ctx, this);
      return;
    }

    this.renderWorld(ctx);
    if (this.mode === 'paused') drawPaused(ctx, this);
  }

  renderWorld(ctx) {
    const cam = this.cameraX;
    const shakeX = this.shake > 0 ? Math.sin(this.clock * 91) * this.shake * 0.55 : 0;
    const shakeY = this.shake > 0 ? Math.cos(this.clock * 77) * this.shake * 0.4 : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    art.drawBackdrop(ctx, this);
    art.drawGround(ctx, this);
    art.drawScenery(ctx, this.track.scenery, cam);
    this.drawFeatures(ctx, cam);
    this.drawPickups(ctx, cam);

    // runner shadow
    ctx.fillStyle = 'rgba(50, 28, 14, 0.25)';
    ctx.beginPath();
    ctx.ellipse(PLAYER_X, GROUND_Y + 4, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.player.dashT > 0) {
      ctx.strokeStyle = 'rgba(255, 236, 186, 0.5)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const y = GROUND_Y - 20 - i * 14;
        ctx.beginPath();
        ctx.moveTo(PLAYER_X - 70 - i * 12, y);
        ctx.lineTo(PLAYER_X - 170 - i * 20, y);
        ctx.stroke();
      }
    }

    this.drawParticles(ctx, cam, false);
    const farmerX = this.farmer.screenX(this);
    if (farmerX > -120) {
      ctx.fillStyle = 'rgba(50, 28, 14, 0.28)';
      ctx.beginPath();
      ctx.ellipse(farmerX + 8, GROUND_Y + 5, 40, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    this.farmer.draw(ctx, this, art);
    this.drawTurkey(ctx);
    this.drawParticles(ctx, cam, true);
    this.drawFloaters(ctx, cam);
    ctx.restore();

    drawDangerVignette(ctx, this);
    drawHud(ctx, this);
    drawBanner(ctx, this.banner);
    drawToast(ctx, this.toast);
    if (this.mode === 'caughtAnim') this.drawCatchOverlay(ctx);
  }

  drawTurkey(ctx) {
    const player = this.player;
    const panic = this.gap < 34 ? clamp((34 - this.gap) / 34, 0, 1) : 0;
    const blink = player.invuln > 0 && Math.floor(this.clock * 14) % 2 === 0;
    art.drawTurkey(ctx, PLAYER_X, player.y, {
      scale: 1,
      time: player.runPhase,
      running: player.onGround && !player.ducking && !player.hiding,
      ducking: player.ducking || player.hiding,
      hidden: player.hiding,
      panic,
      gobble: false,
      dash: player.dashT > 0,
      alpha: blink ? 0.72 : 1,
    });
  }

  drawFeatures(ctx, cam) {
    for (const f of this.track.features) {
      const x = f.x - cam;
      if (x > VIEW.width + 520 || x + f.w < -520) continue;
      switch (f.kind) {
        case 'fence':
          art.drawFenceRun(ctx, x, GROUND_Y - f.h, f.w, f.h, '#7b4a29', 1);
          break;
        case 'hay':
          art.drawHayBale(ctx, x, GROUND_Y, f.w, f.h);
          break;
        case 'bush':
          art.drawBush(ctx, x, GROUND_Y, f.w, f.h, f.variant || 0);
          break;
        case 'thicket':
          art.drawBush(ctx, x, GROUND_Y, f.w, f.h, 1);
          break;
        case 'mud':
          art.drawMud(ctx, x, GROUND_Y, f.w);
          break;
        case 'spill':
          art.drawSpill(ctx, x, GROUND_Y, f.w);
          break;
        case 'beam':
        case 'branch':
        case 'table':
          art.drawOverhang(ctx, f.kind, x, GROUND_Y, f.w, this.stage.id);
          break;
        case 'stool':
          art.drawStool(ctx, x, GROUND_Y, f.w, f.h);
          break;
        case 'pots':
          art.drawPotStack(ctx, x, GROUND_Y, f.w, f.h);
          break;
        case 'nook':
          art.drawNook(ctx, x, GROUND_Y, f.w);
          break;
        case 'knife':
          this.drawKnife(ctx, f, x);
          break;
        case 'oven':
          art.drawOven(ctx, x, GROUND_Y, ovenPhase(f, this.clock), this.clock);
          break;
        case 'gate':
          art.drawGate(ctx, x, GROUND_Y + 6, 1.35, 1);
          break;
        default:
          break;
      }
    }
  }

  drawKnife(ctx, knife, screenX) {
    const cx = screenX + knife.w / 2;
    if (knife.state === 'warn') {
      const pulse = 0.55 + Math.sin(this.clock * 22) * 0.3;
      ctx.strokeStyle = `rgba(200, 52, 30, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y - 4, 26, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      const hover = GROUND_Y - 220 + Math.sin(this.clock * 26) * 5;
      art.drawKnife(ctx, cx, hover, Math.sin(this.clock * 18) * 0.2, 1);
    } else if (knife.state === 'fall' || knife.state === 'stuck') {
      ctx.fillStyle = 'rgba(40, 22, 14, 0.32)';
      ctx.beginPath();
      ctx.ellipse(cx, GROUND_Y - 2, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (knife.state === 'fall') {
        const pulse = 0.5 + Math.sin(this.clock * 20) * 0.25;
        const halo = ctx.createRadialGradient(cx, knife.y, 4, cx, knife.y, 46);
        halo.addColorStop(0, `rgba(255, 92, 48, ${0.35 * pulse})`);
        halo.addColorStop(1, 'rgba(255, 92, 48, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(cx - 48, knife.y - 48, 96, 96);
        ctx.strokeStyle = `rgba(196, 54, 32, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, GROUND_Y - 3, 32, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 246, 218, 0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 2, knife.y - 96);
        ctx.lineTo(cx + 3, knife.y - 52);
        ctx.stroke();
        for (let i = 1; i <= 3; i++) {
          ctx.globalAlpha = 0.16 / i;
          art.drawKnife(ctx, cx + i * 4, knife.y - i * 26, knife.spin * 0.7, 1);
        }
        ctx.globalAlpha = 1;
      }
      art.drawKnife(ctx, cx, knife.y, knife.state === 'fall' ? knife.spin : 0.18, 1.06);
    }
  }

  drawPickups(ctx, cam) {
    for (const c of this.track.corn) {
      if (c.taken) continue;
      const x = c.x - cam;
      if (x < -40 || x > VIEW.width + 40) continue;
      art.drawCornKernel(ctx, x, c.y + Math.sin(this.clock * 3 + c.phase) * 3, 0.95, c.phase);
    }
    for (const f of this.track.feathers) {
      if (f.taken) continue;
      const x = f.x - cam;
      if (x < -60 || x > VIEW.width + 60) continue;
      art.drawFeather(ctx, x, f.y, this.clock, 1);
    }
  }

  drawParticles(ctx, cam, front) {
    for (const p of this.particles) {
      if ((front && p.gravity < 0) || (!front && p.gravity >= 0)) continue;
      const x = p.x - cam;
      if (x < -20 || x > VIEW.width + 20) continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.max));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawFloaters(ctx, cam) {
    for (const f of this.floaters) {
      const alpha = Math.max(0, Math.min(1, (f.life - f.t) / 0.3));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.font = `800 19px ${FONTS.ui}`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(40, 20, 12, 0.85)';
      ctx.lineJoin = 'round';
      ctx.strokeText(f.text, f.x - cam, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x - cam, f.y);
      ctx.restore();
    }
  }

  drawCatchOverlay(ctx) {
    const t = Math.min(1, this.catchT / 0.3);
    ctx.fillStyle = `rgba(110, 16, 8, ${0.34 * t})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `900 86px ${FONTS.display}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#38150e';
    ctx.lineWidth = 12;
    ctx.strokeText('GOTCHA!', VIEW.width / 2, 300);
    ctx.fillStyle = '#ffdf9a';
    ctx.fillText('GOTCHA!', VIEW.width / 2, 300);
    ctx.restore();
  }
}
