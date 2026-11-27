// The turkey's body and movement: a forgiving platformer jump, a duck, a
// short dash, and a hiding crouch that trades distance for breathing room.

import { GROUND_Y, PLAYER_X, PHYSICS } from './config.js';
import { coverAt } from './world.js';

export class Turkey {
  constructor(x) {
    this.reset(x);
  }

  reset(x) {
    this.worldX = x;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hiding = false;
    this.dashT = 0;
    this.dashCd = 0;
    this.invuln = 0;
    this.boostT = 0;
    this.stumbleT = 0;
    this.speedMul = 1;
    this.runPhase = 0;
    this.jumpBuffer = 0;
    this.coyote = 0;
    this.wasOnGround = true;
    this.stepTimer = 0;
    this.hideSpot = null;
  }

  height() {
    return this.ducking || this.hiding ? PHYSICS.duckHeight : PHYSICS.standHeight;
  }

  get screenX() {
    return PLAYER_X;
  }

  update(dt, game, controls, track) {
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.boostT = Math.max(0, this.boostT - dt);
    this.stumbleT = Math.max(0, this.stumbleT - dt);
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.coyote = Math.max(0, this.coyote - dt);

    const wantsDuck = controls.duckHeld;
    const spot = coverAt(track, this.worldX);

    if (this.hiding) {
      this.ducking = true;
      this.y = GROUND_Y;
      this.vy = 0;
      if (controls.jumpPressed()) {
        this.hiding = false;
        this.hideSpot = null;
        this.jumpBuffer = PHYSICS.jumpBuffer;
        game.onUnhide();
      } else if (!wantsDuck || !spot) {
        this.hiding = false;
        this.hideSpot = null;
        game.onUnhide();
      } else {
        this.runPhase += dt * 1.5;
        return;
      }
    }

    if (spot && wantsDuck && this.onGround && this.dashT <= 0 && !this.hiding) {
      this.hiding = true;
      this.hideSpot = spot;
      this.ducking = true;
      this.vy = 0;
      this.y = GROUND_Y;
      game.onHide(spot);
      return;
    }

    const dashTap = controls.dashPressed() || controls.takePointer();
    if (dashTap && this.dashCd <= 0 && !this.hiding) {
      this.dashT = PHYSICS.dashTime;
      this.dashCd = PHYSICS.dashCooldown;
      this.invuln = Math.max(this.invuln, PHYSICS.dashInvuln);
      game.onDash();
    }
    if (this.dashT > 0) this.dashT = Math.max(0, this.dashT - dt);

    this.ducking = wantsDuck && this.onGround && this.dashT <= 0;
    if (wantsDuck && !this.onGround) this.ducking = false;

    if (controls.jumpPressed()) {
      this.jumpBuffer = PHYSICS.jumpBuffer;
    }

    if (this.jumpBuffer > 0 && (this.onGround || this.coyote > 0)) {
      this.vy = -PHYSICS.jumpSpeed;
      this.onGround = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.ducking = false;
      game.onJump();
    }

    const stageSpeed = game.runSpeed();
    const boost = this.boostT > 0 ? 1.24 : 1;
    const dash = this.dashT > 0 ? PHYSICS.dashBoost : 1;
    const speed = stageSpeed * this.speedMul * boost * dash;
    this.worldX += speed * dt;

    if (!this.onGround) {
      let gravity = PHYSICS.gravity;
      if (this.vy < 0 && controls.jumpHeld) gravity *= PHYSICS.holdGravity;
      if (wantsDuck) gravity = PHYSICS.fastFall;
      this.vy = Math.min(PHYSICS.maxFall, this.vy + gravity * dt);
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        const impact = this.vy;
        this.vy = 0;
        this.onGround = true;
        this.coyote = 0;
        game.onLand(impact);
      }
    } else {
      this.coyote = PHYSICS.coyote;
    }

    this.runPhase += dt * (this.onGround ? 8.5 + speed / 44 : 3.5);

    this.stepTimer -= dt;
    if (this.onGround && !this.ducking && this.stepTimer <= 0) {
      this.stepTimer = 0.26;
      game.onFootstep();
    }

    if (!this.onGround && this.wasOnGround) this.coyote = PHYSICS.coyote;
    this.wasOnGround = this.onGround;
  }

  bounce(back = 26) {
    this.worldX -= back;
    this.vy = -280;
    this.onGround = false;
    this.ducking = false;
    this.stumbleT = 0.7;
  }

  facePanic(game) {
    return game.gap < 30 ? (30 - game.gap) / 30 : 0;
  }

  get x() {
    return this.worldX;
  }
}

export function startX() {
  return 220;
}
