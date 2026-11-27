// The dashboard the judge and the player read at a glance: drumstick lives,
// score, distance, the farmer's closing gap, stage progress and the dash gauge.

import { VIEW, STAGES, TUNING, PHYSICS, FINISH_X, COLORS, FONTS } from './config.js';
import { drawDrumstick, drawCornKernel, fillRound, roundRect } from './art.js';

const comma = (n) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function drawHud(ctx, game) {
  ctx.save();
  const panel = ctx.createLinearGradient(0, 14, 0, 120);
  panel.addColorStop(0, 'rgba(42, 24, 15, 0.95)');
  panel.addColorStop(1, 'rgba(28, 16, 11, 0.92)');
  fillRound(ctx, 22, 14, 1236, 102, 18, panel);
  ctx.strokeStyle = 'rgba(255, 225, 170, 0.3)';
  ctx.lineWidth = 2;
  roundRect(ctx, 22, 14, 1236, 102, 18);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 196, 92, 0.2)';
  ctx.fillRect(30, 108, 1220, 2);
  ctx.shadowColor = 'rgba(18, 9, 5, 0.7)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1;

  // lives
  ctx.fillStyle = 'rgba(255, 239, 209, 0.6)';
  ctx.font = `700 11px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('DRUMSTICKS', 42, 38);
  for (let i = 0; i < TUNING.lives; i++) {
    drawDrumstick(ctx, 54 + i * 36, 72, 1.02, i >= game.lives);
  }

  // score
  ctx.fillStyle = 'rgba(255, 239, 209, 0.6)';
  ctx.font = `700 11px ${FONTS.ui}`;
  ctx.fillText('SCORE', 178, 38);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 31px ${FONTS.display}`;
  ctx.fillText(comma(game.score), 176, 74);
  if (game.lastScoreTick > 0) {
    ctx.fillStyle = `rgba(255, 205, 90, ${Math.min(0.8, game.lastScoreTick)})`;
    ctx.font = `700 13px ${FONTS.ui}`;
    ctx.fillText('+' + game.lastScoreGain, 176, 94);
  }

  // distance
  ctx.fillStyle = 'rgba(255, 239, 209, 0.6)';
  ctx.font = `700 11px ${FONTS.ui}`;
  ctx.fillText('DISTANCE', 330, 38);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 26px ${FONTS.display}`;
  const metres = Math.min(999, Math.floor(game.player.worldX / TUNING.distancePerMeter));
  ctx.fillText(`${metres} m`, 328, 70);
  ctx.fillStyle = 'rgba(255, 239, 209, 0.4)';
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillText(`of ${Math.round(FINISH_X / TUNING.distancePerMeter)} m`, 328, 88);

  // corn count
  drawCornKernel(ctx, 466, 62, 0.9, 0);
  ctx.fillStyle = COLORS.cream;
  ctx.font = `800 22px ${FONTS.ui}`;
  ctx.fillText(String(game.cornCount), 482, 70);
  ctx.fillStyle = 'rgba(255, 239, 209, 0.5)';
  ctx.font = `700 10px ${FONTS.ui}`;
  ctx.fillText('CORN', 482, 87);

  // stage + run progress
  const stage = STAGES[game.stageIndex];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98e';
  ctx.font = `800 14px ${FONTS.ui}`;
  ctx.fillText(stage.name, 668, 42);
  const barX = 586;
  const barY = 56;
  const barW = 168;
  fillRound(ctx, barX, barY, barW, 13, 7, 'rgba(0,0,0,0.36)');
  const stageSpan = stage.end - stage.start;
  const local = Math.max(0, Math.min(1, (game.player.worldX - stage.start) / stageSpan));
  fillRound(ctx, barX + 2, barY + 2, (barW - 4) * local, 9, 5, '#e9b457');
  for (let i = 1; i < STAGES.length; i++) {
    const at = (STAGES[i].start - stage.start) / stageSpan;
    if (at > 0 && at < 1) {
      ctx.fillStyle = 'rgba(255, 244, 214, 0.65)';
      ctx.fillRect(barX + barW * at, barY - 2, 2, 17);
    }
  }
  // little turkey marker
  ctx.fillStyle = '#c53a2b';
  ctx.beginPath();
  ctx.arc(barX + 2 + (barW - 4) * local, barY + 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 239, 209, 0.55)';
  ctx.font = `600 11px ${FONTS.ui}`;
  ctx.fillText(`stage ${game.stageIndex + 1} / ${STAGES.length}`, 586, 94);

  // farmer gap
  const gx = 818;
  const gw = 396;
  ctx.fillStyle = game.gap < 30 ? '#ff8b6f' : 'rgba(255, 239, 209, 0.65)';
  ctx.font = `800 12px ${FONTS.ui}`;
  ctx.fillText(game.gap < 30 ? 'FARMER GAP — CLOSING!' : 'FARMER GAP', gx, 38);
  fillRound(ctx, gx, 48, gw, 20, 10, 'rgba(0,0,0,0.4)');
  const ratio = Math.max(0, Math.min(1, game.gap / 100));
  const gapColor = game.gap < 28 ? '#e8452e' : game.gap < 52 ? '#edaa3d' : '#8eb54a';
  const fill = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  fill.addColorStop(0, gapColor);
  fill.addColorStop(1, gapColor === '#8eb54a' ? '#b7c95c' : gapColor);
  fillRound(ctx, gx + 2, 50, (gw - 4) * ratio, 16, 8, fill);
  for (let i = 1; i < 10; i++) {
    ctx.fillStyle = 'rgba(30, 16, 10, 0.22)';
    ctx.fillRect(gx + (gw / 10) * i, 50, 1, 16);
  }
  // turkey on the safe end, farmer on the hungry end
  drawDrumstick(ctx, gx - 12, 58, 0.72, false);
  ctx.save();
  ctx.translate(gx + gw + 16, 58);
  ctx.fillStyle = '#d7a56f';
  ctx.beginPath();
  ctx.arc(0, -5, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6b88';
  ctx.fillRect(-6, 1, 12, 9);
  ctx.fillStyle = '#d3a851';
  ctx.fillRect(-10, -11, 20, 3);
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 239, 209, 0.55)';
  ctx.font = `600 11px ${FONTS.ui}`;
  ctx.fillText('farmer', gx + gw - 46, 86);
  ctx.fillText('you', gx + 8, 86);

  // dash gauge, bottom left
  const dx = 38;
  const dy = 706;
  fillRound(ctx, dx, dy, 228, 58, 14, 'rgba(34, 20, 14, 0.8)');
  ctx.strokeStyle = 'rgba(255, 225, 170, 0.18)';
  ctx.lineWidth = 2;
  roundRect(ctx, dx, dy, 228, 58, 14);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 239, 209, 0.65)';
  ctx.font = `700 11px ${FONTS.ui}`;
  ctx.fillText('DASH', dx + 16, dy + 22);
  // key cap
  fillRound(ctx, dx + 64, dy + 9, 64, 22, 5, 'rgba(255, 240, 214, 0.14)');
  ctx.fillStyle = 'rgba(255, 244, 222, 0.8)';
  ctx.font = `700 10px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.fillText('SHIFT / CLICK', dx + 96, dy + 24);
  ctx.textAlign = 'left';
  const ready = game.player.dashCd <= 0;
  fillRound(ctx, dx + 16, dy + 36, 196, 10, 5, 'rgba(0,0,0,0.4)');
  const dashRatio = ready ? 1 : 1 - game.player.dashCd / PHYSICS.dashCooldown;
  fillRound(ctx, dx + 18, dy + 38, 192 * Math.max(0.02, dashRatio), 6, 3, ready ? '#8eb54a' : '#e9b457');
  if (ready) {
    ctx.fillStyle = '#b9d272';
    ctx.font = `700 10px ${FONTS.ui}`;
    ctx.textAlign = 'right';
    ctx.fillText('READY', dx + 214, dy + 24);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = 'rgba(255, 239, 209, 0.5)';
  ctx.font = `600 11px ${FONTS.ui}`;
  ctx.textAlign = 'right';
  ctx.fillText('P / ESC — PAUSE', 1236, 786);
  ctx.restore();
}

export function drawBanner(ctx, banner) {
  if (!banner) return;
  const life = banner.life ?? 2.4;
  const t = banner.t ?? 0;
  if (t > life) return;
  const fadeIn = Math.min(1, t / 0.22);
  const fadeOut = Math.min(1, (life - t) / 0.35);
  const alpha = Math.max(0, Math.min(fadeIn, fadeOut));
  const scale = 1 + (1 - fadeIn) * 0.08;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(VIEW.width / 2, 186);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(40, 22, 14, 0.62)';
  fillRound(ctx, -300, -42, 600, 94, 14, 'rgba(40, 22, 14, 0.62)');
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, -300, -42, 600, 94, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe2a2';
  ctx.font = `800 15px ${FONTS.ui}`;
  ctx.fillText(banner.kicker ?? 'THANKSGIVING ESCAPE', 0, -16);
  ctx.fillStyle = '#fff6e4';
  ctx.font = `800 38px ${FONTS.display}`;
  ctx.fillText(banner.title, 0, 24);
  if (banner.sub) {
    ctx.fillStyle = 'rgba(255, 239, 209, 0.78)';
    ctx.font = `600 14px ${FONTS.ui}`;
    ctx.fillText(banner.sub, 0, 44);
  }
  ctx.restore();
}

export function drawToast(ctx, toast) {
  if (!toast) return;
  const alpha = Math.max(0, Math.min(1, toast.t / 0.25, (toast.life - toast.t) / 0.4));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = `800 16px ${FONTS.ui}`;
  const w = Math.max(220, ctx.measureText(toast.text).width + 56);
  fillRound(ctx, VIEW.width / 2 - w / 2, 664, w, 42, 21, 'rgba(38, 22, 14, 0.84)');
  ctx.strokeStyle = 'rgba(255, 216, 142, 0.4)';
  ctx.lineWidth = 2;
  roundRect(ctx, VIEW.width / 2 - w / 2, 664, w, 42, 21);
  ctx.stroke();
  ctx.fillStyle = toast.color || '#ffe6b1';
  ctx.fillText(toast.text, VIEW.width / 2, 691);
  ctx.restore();
}

export function drawDangerVignette(ctx, game) {
  const closeness = Math.max(0, 1 - game.gap / 42);
  if (closeness > 0.02) {
    const g = ctx.createRadialGradient(VIEW.width / 2, 360, 260, VIEW.width / 2, 360, 760);
    g.addColorStop(0, 'rgba(150, 20, 10, 0)');
    g.addColorStop(1, `rgba(150, 20, 10, ${0.34 * closeness})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (game.hitFlash > 0) {
    ctx.fillStyle = `rgba(255, 238, 205, ${Math.min(0.55, game.hitFlash * 0.9)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (game.burnFlash > 0) {
    ctx.fillStyle = `rgba(255, 120, 40, ${Math.min(0.4, game.burnFlash * 0.7)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
