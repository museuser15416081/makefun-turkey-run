// The farmer lives on the HUD's gap meter: he never teleports, he just closes
// in when the turkey stumbles and falls back when it hides or runs clean.

import { PLAYER_X, GROUND_Y } from './config.js';

export class Farmer {
  constructor() {
    this.anim = 0;
    this.tripT = 0;
    this.tripped = false;
    this.shoutCd = 4;
    this.shoutT = 0;
  }

  reset() {
    this.anim = 0;
    this.tripT = 0;
    this.tripped = false;
    this.shoutCd = 4;
    this.shoutT = 0;
  }

  update(dt, game) {
    this.anim += dt;
    this.shoutT = Math.max(0, this.shoutT - dt);
    if (this.tripT > 0) this.tripT = Math.max(0, this.tripT - dt);

    if (game.player.hiding && !this.tripped) {
      this.tripped = true;
      this.tripT = 1.25;
      game.onFarmerTrip();
    }
    if (!game.player.hiding) this.tripped = false;

    if (game.mode === 'playing' && game.gap < 28) {
      this.shoutCd -= dt;
      if (this.shoutCd <= 0) {
        this.shoutCd = 5.2;
        this.shoutT = 0.8;
        game.onFarmerShout();
      }
    } else {
      this.shoutCd = Math.min(this.shoutCd, 2.6);
    }
  }

  screenX(game) {
    const gap = Math.max(0, Math.min(100, game.gap));
    const offset = 118 + gap * 2.55;
    return PLAYER_X - offset;
  }

  draw(ctx, game, art) {
    const x = this.screenX(game);
    if (x < -220) return;
    const panicClose = game.gap < 24;
    const trip = this.tripT > 0 ? Math.sin((1 - this.tripT / 1.25) * Math.PI) : 0;
    art.drawFarmer(ctx, x, GROUND_Y + 2, {
      scale: 1.08,
      time: this.anim,
      running: game.mode === 'playing' || game.mode === 'shot',
      angry: panicClose ? 1 : 0.4,
      trip,
      facing: 1,
      shout: this.shoutT > 0,
    });
    if (this.shoutT > 0) {
      ctx.save();
      ctx.font = '800 17px "Trebuchet MS", "DejaVu Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#5b2a19';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      const words = ['I SMELL DRESSING!', 'COME BACK HERE!', 'GOBBLE THIS!'];
      const line = words[Math.floor(this.anim * 0.4) % words.length];
      ctx.strokeText(line, x + 48, GROUND_Y - 214);
      ctx.fillText(line, x + 48, GROUND_Y - 214);
      ctx.restore();
    }
  }
}
