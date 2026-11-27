// Full-screen moments: the golden-hour title, the pause card, and the two
// endings (escaped through the woods, or dinner). Each one offers a restart.

import { VIEW, GROUND_Y, FONTS, TUNING } from './config.js';
import {
  drawTurkey,
  drawFarmer,
  drawBarn,
  drawPumpkin,
  drawHayBale,
  drawFenceRun,
  drawBush,
  drawGate,
  drawTree,
  fillRound,
  roundRect,
} from './art.js';

const comma = (n) => Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function pill(ctx, x, y, w, h, fill, stroke = 'rgba(255, 226, 170, 0.35)') {
  fillRound(ctx, x, y, w, h, h / 2, fill);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
}

function keyCap(ctx, x, y, label, width = 92) {
  fillRound(ctx, x, y, width, 34, 7, 'rgba(255, 244, 220, 0.12)');
  ctx.strokeStyle = 'rgba(255, 236, 200, 0.4)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, width, 34, 7);
  ctx.stroke();
  ctx.fillStyle = '#fff1d3';
  ctx.font = `700 14px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + width / 2, y + 22);
}

function drawTitleFarm(ctx, game) {
  const horizon = 512;
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#ffd47f');
  sky.addColorStop(0.55, '#f6a661');
  sky.addColorStop(1, '#e88a50');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);

  // low golden sun and long rays
  const sunX = 1020;
  const sunY = 176;
  const glow = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 330);
  glow.addColorStop(0, 'rgba(255, 246, 199, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 220, 140, 0.28)');
  glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 340, sunY - 340, 680, 680);
  ctx.fillStyle = '#fff2bf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
  ctx.fill();

  // clouds
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fff1d3';
  for (const [cx, cy, r] of [
    [180, 120, 30],
    [214, 108, 24],
    [244, 122, 20],
    [600, 88, 26],
    [638, 78, 20],
    [830, 200, 22],
    [862, 192, 17],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // layered hills
  ctx.fillStyle = '#d49a5e';
  ctx.beginPath();
  ctx.moveTo(0, 530);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 500 - Math.sin(x / 190) * 35 - Math.sin(x / 71) * 12);
  }
  ctx.lineTo(VIEW.width, 650);
  ctx.lineTo(0, 650);
  ctx.fill();
  ctx.fillStyle = '#b47a46';
  ctx.beginPath();
  ctx.moveTo(0, 575);
  for (let x = 0; x <= VIEW.width; x += 32) {
    ctx.lineTo(x, 552 - Math.sin(x / 240 + 2) * 25);
  }
  ctx.lineTo(VIEW.width, 650);
  ctx.lineTo(0, 650);
  ctx.fill();

  // field rows
  ctx.strokeStyle = 'rgba(140, 88, 42, 0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-40 + i * 220, 650);
    ctx.quadraticCurveTo(280 + i * 160, 566, 700 + i * 100, 650);
    ctx.stroke();
  }

  drawBarn(ctx, 105, GROUND_Y - 2, 1.04);
  drawTree(ctx, 720, GROUND_Y - 8, 1.05, '#6b4a2b', '#a96b3c', '#8d7a34');
  drawTree(ctx, 1160, GROUND_Y - 4, 0.8, '#6b4a2b', '#b9783f', '#9c8437');

  drawFenceRun(ctx, -10, GROUND_Y - 66, 430, 66, 'rgba(110, 68, 36, 0.7)', 0.9);
  drawFenceRun(ctx, 900, GROUND_Y - 58, 400, 58, 'rgba(110, 68, 36, 0.65)', 0.9);

  // ground and foreground dressing
  const dirt = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  dirt.addColorStop(0, '#c78c4b');
  dirt.addColorStop(0.16, '#a06b38');
  dirt.addColorStop(1, '#6d4424');
  ctx.fillStyle = dirt;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#8d8c3c';
  ctx.fillRect(0, GROUND_Y - 2, VIEW.width, 12);

  drawHayBale(ctx, 76, GROUND_Y + 52, 120, 62);
  drawHayBale(ctx, 190, GROUND_Y + 40, 90, 48);
  drawPumpkin(ctx, 1050, GROUND_Y + 54, 1.15, 0.2);
  drawPumpkin(ctx, 1112, GROUND_Y + 48, 0.85, -0.1);
  drawBush(ctx, 40, GROUND_Y + 14, 170, 76, 0);
  drawBush(ctx, 1090, GROUND_Y + 18, 210, 84, 1);

  // fireflies of chaff
  ctx.fillStyle = 'rgba(255, 225, 150, 0.6)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + game.titleT * 9) % VIEW.width;
    const y = 520 + Math.sin(i * 2.7 + game.titleT) * 22;
    ctx.beginPath();
    ctx.arc(x, y, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLogo(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // kicker
  ctx.font = `800 15px ${FONTS.ui}`;
  ctx.letterSpacing = '6px';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 241, 208, 0.75)';
  ctx.strokeText('A THANKSGIVING ESCAPE', 640, 78);
  ctx.fillStyle = '#5a2a15';
  ctx.fillText('A THANKSGIVING ESCAPE', 640, 78);
  ctx.letterSpacing = '0px';

  const title = (text, y, size, color) => {
    ctx.font = `900 ${size}px ${FONTS.display}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#4d2514';
    ctx.lineWidth = size * 0.13;
    ctx.strokeText(text, 640, y);
    ctx.fillStyle = color;
    ctx.fillText(text, 640, y);
    ctx.strokeStyle = 'rgba(255, 239, 200, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeText(text, 640, y - 1.5);
  };

  ctx.save();
  ctx.shadowColor = 'rgba(74, 39, 20, 0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  title('GOBBLE', 176, 92, '#ffe9b4');
  title('DASH', 282, 118, '#ffd064');
  ctx.restore();

  ctx.font = `700 19px ${FONTS.ui}`;
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(255, 241, 208, 0.7)';
  ctx.strokeText('One turkey. Three drumsticks. No reservations.', 640, 322);
  ctx.fillStyle = '#5a2a15';
  ctx.fillText('One turkey. Three drumsticks. No reservations.', 640, 322);
  ctx.restore();
}

function drawTitleCharacters(ctx, game) {
  const bob = Math.sin(game.titleT * 3.1) * 4;

  ctx.fillStyle = 'rgba(76, 40, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(300, GROUND_Y + 9, 74, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(76, 40, 20, 0.24)';
  ctx.beginPath();
  ctx.ellipse(1010, GROUND_Y + 11, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // tufts of grass at their feet
  ctx.strokeStyle = '#7f8434';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const gx = 200 + i * 28;
    if (gx > 330 && gx < 420) continue;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 10);
    ctx.lineTo(gx + 3, GROUND_Y - 1 - (i % 3) * 3);
    ctx.stroke();
  }

  drawTurkey(ctx, 300, GROUND_Y + 8 + bob, {
    scale: 1.62,
    time: game.titleT * 1.2,
    running: false,
    gobble: true,
    panic: 0.2,
  });

  drawFarmer(ctx, 1010, GROUND_Y + 10, {
    scale: 1.14,
    time: game.titleT,
    running: true,
    angry: 1,
    facing: -1,
    shout: false,
  });

  // speech bubble sits in front of the bird
  ctx.save();
  ctx.translate(446, 432 + bob * 0.4);
  ctx.rotate(-0.04);
  ctx.shadowColor = 'rgba(70, 36, 18, 0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  fillRound(ctx, -74, -40, 148, 62, 18, '#fff6e0');
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#5b2d18';
  ctx.lineWidth = 3;
  roundRect(ctx, -74, -40, 148, 62, 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-46, 20);
  ctx.lineTo(-66, 48);
  ctx.lineTo(-18, 22);
  ctx.closePath();
  ctx.fillStyle = '#fff6e0';
  ctx.fill();
  ctx.strokeStyle = '#5b2d18';
  ctx.stroke();
  ctx.fillStyle = '#a83422';
  ctx.font = `900 28px ${FONTS.display}`;
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE!', 0, 4);
  ctx.restore();

}

function drawTitleCards(ctx, game) {
  const cards = [
    { key: '↑ / SPACE', label: 'JUMP', sub: 'hold to jump higher' },
    { key: '↓', label: 'DUCK & HIDE', sub: 'bushes, corn, under tables' },
    { key: 'SHIFT / CLICK', label: 'DASH', sub: 'through knives and oven heat' },
  ];
  const pulse = 0.6 + Math.sin(game.titleT * 3.4) * 0.4;
  const promptY = 594;
  pill(ctx, 430, promptY - 36, 420, 58, 'rgba(48, 26, 16, 0.8)');
  ctx.save();
  ctx.globalAlpha = 0.55 + pulse * 0.45;
  ctx.fillStyle = '#ffe6ad';
  ctx.font = `800 19px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN', 640, promptY);
  ctx.restore();

  const startX = 180;
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const x = startX + i * 310;
    const y = 698;
    fillRound(ctx, x, y, 300, 86, 14, 'rgba(43, 25, 16, 0.86)');
    ctx.strokeStyle = 'rgba(255, 223, 160, 0.28)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, 300, 86, 14);
    ctx.stroke();
    keyCap(ctx, x + 14, y + 10, card.key, card.key.length > 8 ? 150 : 112);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe5ae';
    ctx.font = `800 16px ${FONTS.ui}`;
    ctx.fillText(card.label, x + 14, y + 63);
    ctx.fillStyle = 'rgba(255, 239, 209, 0.7)';
    ctx.font = `500 11px ${FONTS.ui}`;
    ctx.fillText(card.sub, x + 14, y + 78);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(70, 38, 20, 0.55)';
  ctx.font = `700 12px ${FONTS.ui}`;
  const best = game.best > 0 ? `PERSONAL BEST  ${comma(game.best)}` : 'THREE DRUMSTICKS. DON\'T BE DINNER.';
  ctx.fillText(best, 640, 676);
}

export function drawTitle(ctx, game) {
  drawTitleFarm(ctx, game);
  drawTitleCharacters(ctx, game);
  drawLogo(ctx);
  drawTitleCards(ctx, game);
  const v = ctx.createRadialGradient(640, 380, 380, 640, 380, 860);
  v.addColorStop(0, 'rgba(60, 24, 8, 0)');
  v.addColorStop(1, 'rgba(60, 24, 8, 0.34)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(28, 16, 10, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 420;
  const y = 232;
  fillRound(ctx, x, y, 440, 330, 20, 'rgba(45, 26, 17, 0.94)');
  ctx.strokeStyle = 'rgba(255, 222, 158, 0.4)';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, 440, 330, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe6ad';
  ctx.font = `900 52px ${FONTS.display}`;
  ctx.fillText('PAUSED', 640, y + 82);
  ctx.fillStyle = 'rgba(255, 239, 209, 0.7)';
  ctx.font = `600 15px ${FONTS.ui}`;
  ctx.fillText('The oven is not going anywhere.', 640, y + 118);
  ctx.fillStyle = '#fff1d3';
  ctx.font = `700 15px ${FONTS.ui}`;
  ctx.fillText('↑ / SPACE  jump', 640, y + 168);
  ctx.fillText('↓  duck and hide', 640, y + 194);
  ctx.fillText('SHIFT / CLICK  dash', 640, y + 220);
  pill(ctx, 470, y + 248, 340, 50, 'rgba(255, 205, 96, 0.18)');
  ctx.fillStyle = '#ffe6ad';
  ctx.font = `800 16px ${FONTS.ui}`;
  ctx.fillText('P / ESC TO RESUME', 640, y + 279);
}

function drawDuskWoods(ctx, game) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#273246');
  sky.addColorStop(0.5, '#5e4b57');
  sky.addColorStop(0.82, '#c4734d');
  sky.addColorStop(1, '#e8a05f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);

  // stars
  ctx.fillStyle = 'rgba(255, 240, 200, 0.7)';
  for (let i = 0; i < 34; i++) {
    const x = (i * 167 + 41) % VIEW.width;
    const y = (i * 53) % 280;
    ctx.globalAlpha = 0.35 + (i % 4) * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // moon
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(1090, 108, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 233, 176, 0.16)';
  ctx.beginPath();
  ctx.arc(1090, 108, 86, 0, Math.PI * 2);
  ctx.fill();

  // two ridges of woods
  ctx.fillStyle = '#2b2932';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 26) {
    ctx.lineTo(x, 470 - Math.sin(x / 150) * 36 - Math.sin(x / 61) * 16);
  }
  ctx.lineTo(VIEW.width, 650);
  ctx.lineTo(0, 650);
  ctx.fill();
  ctx.fillStyle = '#1d1d24';
  ctx.beginPath();
  ctx.moveTo(0, 590);
  for (let x = 0; x <= VIEW.width; x += 30) {
    ctx.lineTo(x, 556 - Math.sin(x / 110 + 1) * 26);
  }
  ctx.lineTo(VIEW.width, 650);
  ctx.lineTo(0, 650);
  ctx.fill();

  // pines
  ctx.fillStyle = '#151820';
  for (let i = 0; i < 12; i++) {
    const x = 30 + i * 116;
    const h = 120 + ((i * 47) % 90);
    ctx.beginPath();
    ctx.moveTo(x - 34, 632);
    ctx.lineTo(x, 632 - h);
    ctx.lineTo(x + 34, 632);
    ctx.closePath();
    ctx.fill();
  }

  // path through the gate
  ctx.fillStyle = '#8e6a44';
  ctx.beginPath();
  ctx.moveTo(260, GROUND_Y);
  ctx.quadraticCurveTo(500, 690, 760, 800);
  ctx.lineTo(230, 800);
  ctx.quadraticCurveTo(190, 700, 210, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 210, 130, 0.25)';
  ctx.beginPath();
  ctx.moveTo(230, GROUND_Y);
  ctx.quadraticCurveTo(380, 700, 520, 800);
  ctx.lineTo(450, 800);
  ctx.quadraticCurveTo(330, 710, 250, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // grass
  ctx.fillStyle = '#3c4630';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 18);
  ctx.fillStyle = '#20241e';
  ctx.fillRect(0, GROUND_Y + 18, VIEW.width, VIEW.height - GROUND_Y);

  drawGate(ctx, 238, GROUND_Y + 18, 1.28, 1);
  drawTree(ctx, 60, GROUND_Y + 14, 1.1, '#2a2019', '#3b3228', '#4b432f');
  drawTree(ctx, 1180, GROUND_Y + 14, 1.3, '#2a2019', '#383026', '#473f2d');

  // confetti feathers
  const palette = ['#ffcf45', '#f3a63e', '#fff0b8', '#c9762f'];
  for (let i = 0; i < 26; i++) {
    const x = (i * 149 + game.endT * 26) % (VIEW.width + 80) - 40;
    const y = 90 + ((i * 97) % 520);
    ctx.save();
    ctx.translate(x, y + Math.sin(game.endT * 2 + i) * 14);
    ctx.rotate(i * 0.9 + game.endT);
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // the turkey, free and running
  drawTurkey(ctx, 424, GROUND_Y + 12, {
    scale: 1.12,
    time: game.endT * 10,
    running: true,
    panic: 0,
    facing: 1,
  });
  // farmer, tiny and furious, far behind
  drawFarmer(ctx, 86, GROUND_Y + 10, {
    scale: 0.62,
    time: game.endT * 8,
    running: true,
    angry: 1,
    facing: 1,
  });
  ctx.fillStyle = 'rgba(255, 240, 205, 0.85)';
  ctx.font = `700 13px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.fillText('...next year.', 86, GROUND_Y - 132);
}

export function drawEscaped(ctx, game) {
  drawDuskWoods(ctx, game);
  const s = game.endStats;

  // headline
  ctx.save();
  ctx.textAlign = 'center';
  ctx.translate(640, 150);
  ctx.rotate(-0.03);
  ctx.shadowColor = 'rgba(28, 14, 8, 0.6)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 6;
  ctx.font = `900 108px ${FONTS.display}`;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#3b2415';
  ctx.lineWidth = 14;
  ctx.strokeText('ESCAPED!', 0, 0);
  const fill = ctx.createLinearGradient(0, -80, 0, 20);
  fill.addColorStop(0, '#fff5cf');
  fill.addColorStop(1, '#ffc84d');
  ctx.fillStyle = fill;
  ctx.fillText('ESCAPED!', 0, 0);
  ctx.strokeStyle = 'rgba(255, 249, 220, 0.6)';
  ctx.lineWidth = 2.5;
  ctx.strokeText('ESCAPED!', 0, -2);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe8b4';
  ctx.font = `700 18px ${FONTS.ui}`;
  ctx.fillText('Thanksgiving dinner is cancelled. The woods are yours.', 640, 196);

  // score panel
  const px = 664;
  const py = 226;
  const pw = 514;
  const ph = 500;
  fillRound(ctx, px, py, pw, ph, 20, 'rgba(35, 24, 24, 0.88)');
  ctx.strokeStyle = 'rgba(255, 214, 128, 0.5)';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 20);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 214, 128, 0.12)';
  fillRound(ctx, px + 14, py + 14, pw - 28, 54, 12, 'rgba(255, 214, 128, 0.12)');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe4a2';
  ctx.font = `800 15px ${FONTS.ui}`;
  ctx.letterSpacing = '3px';
  ctx.fillText('THE GREAT ESCAPE', px + pw / 2, py + 39);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = 'rgba(255, 239, 209, 0.55)';
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillText(`seed ${game.track.seed} · ${game.stageName} · ${s.time.toFixed(1)}s`, px + pw / 2, py + 58);

  const rows = [
    ['Distance run', `${s.distance} m`, `+${comma(s.distancePoints)}`],
    ['Corn gathered', `${s.corn} kernels`, `+${comma(s.cornPoints)}`],
    ['Golden feathers', `${s.feathers} found`, `+${comma(s.featherPoints)}`],
    ['Drumsticks left', `${s.livesLeft} of ${TUNING.lives}`, `+${comma(s.lifeBonus)}`],
    ['Escape bonus', 'through the gate', `+${comma(s.escapeBonus)}`],
  ];
  let ry = py + 112;
  ctx.font = `600 15px ${FONTS.ui}`;
  for (const [label, value, points] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 239, 209, 0.68)';
    ctx.fillText(label, px + 36, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 239, 209, 0.95)';
    ctx.fillText(value, px + pw - 128, ry);
    ctx.fillStyle = '#ffd36e';
    ctx.fillText(points, px + pw - 34, ry);
    ry += 38;
    ctx.strokeStyle = 'rgba(255, 226, 170, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 32, ry - 12);
    ctx.lineTo(px + pw - 32, ry - 12);
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff2cc';
  ctx.font = `800 18px ${FONTS.ui}`;
  ctx.fillText('TOTAL', px + 36, ry + 34);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd36e';
  ctx.font = `900 54px ${FONTS.display}`;
  ctx.fillText(comma(s.total), px + pw - 34, ry + 44);

  ctx.textAlign = 'center';
  if (game.newBest) {
    fillRound(ctx, px + pw / 2 - 92, ry + 56, 184, 28, 14, 'rgba(255, 179, 71, 0.16)');
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, px + pw / 2 - 92, ry + 56, 184, 28, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = `800 13px ${FONTS.ui}`;
    ctx.fillText('NEW PERSONAL BEST', px + pw / 2, ry + 74);
  } else {
    ctx.fillStyle = 'rgba(255, 239, 209, 0.55)';
    ctx.font = `600 13px ${FONTS.ui}`;
    ctx.fillText(`Personal best  ${comma(game.best)}`, px + pw / 2, ry + 74);
  }

  const pulse = 0.65 + Math.sin(game.endT * 3.6) * 0.35;
  ctx.save();
  ctx.globalAlpha = 0.7 + pulse * 0.3;
  pill(ctx, px + 92, py + ph - 78, pw - 184, 52, 'rgba(255, 205, 96, 0.2)');
  ctx.fillStyle = '#ffe6ad';
  ctx.font = `800 17px ${FONTS.ui}`;
  ctx.fillText('↻  RUN AGAIN — R OR CLICK', px + pw / 2, py + ph - 45);
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 239, 209, 0.35)';
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillText('ESC — TITLE SCREEN', px + pw / 2, py + ph + 26);

  // a quiet caption by the gate
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 235, 190, 0.6)';
  ctx.font = `700 13px ${FONTS.ui}`;
  ctx.fillText('NO SERVICE ROAD. NO OVEN. PERFECT.', 34, GROUND_Y + 62);
}

export function drawCaught(ctx, game) {
  // dark kitchen with a hungry glow
  const bg = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  bg.addColorStop(0, '#2a1815');
  bg.addColorStop(0.6, '#55302a');
  bg.addColorStop(1, '#7d4432');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  const glow = ctx.createRadialGradient(1010, 520, 30, 1010, 520, 520);
  glow.addColorStop(0, 'rgba(255, 129, 40, 0.5)');
  glow.addColorStop(1, 'rgba(255, 129, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(300, 100, 980, 700);

  // kitchen hints
  ctx.fillStyle = '#3b2a25';
  ctx.fillRect(0, 300, VIEW.width, 350);
  ctx.strokeStyle = 'rgba(210, 160, 100, 0.18)';
  ctx.lineWidth = 3;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.strokeRect(x, 300, 90, 90);
  }
  // oven silhouette
  fillRound(ctx, 880, 392, 340, 258, 10, '#33231f');
  fillRound(ctx, 906, 432, 190, 150, 8, '#7d2f1d');
  ctx.fillStyle = 'rgba(255, 146, 52, 0.55)';
  fillRound(ctx, 920, 448, 162, 118, 6, 'rgba(255, 146, 52, 0.55)');
  ctx.fillStyle = '#221412';
  ctx.fillRect(0, GROUND_Y - 14, VIEW.width, VIEW.height - GROUND_Y + 14);

  // farmer with the platter
  drawFarmer(ctx, 340, GROUND_Y + 4, { scale: 1.45, time: game.endT * 2, running: false, angry: 0, facing: 1, shout: false });
  ctx.save();
  ctx.translate(440, 420 + Math.sin(game.endT * 1.6) * 3);
  fillRound(ctx, -82, -18, 164, 26, 13, '#d9d0bb');
  ctx.strokeStyle = '#7b6c55';
  ctx.lineWidth = 3;
  roundRect(ctx, -82, -18, 164, 26, 13);
  ctx.stroke();
  ctx.fillStyle = '#b96b32';
  ctx.beginPath();
  ctx.ellipse(0, -28, 58, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8f4a22';
  ctx.beginPath();
  ctx.ellipse(-18, -34, 4, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(18, -34, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0dcb4';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(38, -24);
  ctx.lineTo(60, -8);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 104px ${FONTS.display}`;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2a130d';
  ctx.lineWidth = 14;
  ctx.strokeText('CAUGHT', 800, 190);
  ctx.fillStyle = '#e8503a';
  ctx.fillText('CAUGHT', 800, 190);
  ctx.strokeStyle = 'rgba(255, 238, 205, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeText('CAUGHT', 800, 188);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe1ac';
  ctx.font = `700 21px ${FONTS.ui}`;
  ctx.fillText('Thanksgiving dinner is served.', 800, 232);

  const px = 620;
  const py = 286;
  const pw = 540;
  const ph = 250;
  fillRound(ctx, px, py, pw, ph, 18, 'rgba(38, 24, 20, 0.9)');
  ctx.strokeStyle = 'rgba(255, 214, 128, 0.42)';
  ctx.lineWidth = 2;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 239, 209, 0.62)';
  ctx.font = `600 15px ${FONTS.ui}`;
  ctx.fillText(`You made it ${game.endStats.distance} m before the farmer got a grip.`, px + pw / 2, py + 42);
  ctx.fillStyle = '#fff0c8';
  ctx.font = `700 14px ${FONTS.ui}`;
  ctx.fillText(`Score  ${comma(game.endStats.score)}`, px + pw / 2, py + 78);
  ctx.fillStyle = '#ffd36e';
  ctx.font = `900 46px ${FONTS.display}`;
  ctx.fillText('GOBBLE GOBBLE.', px + pw / 2, py + 132);
  ctx.fillStyle = 'rgba(255, 239, 209, 0.6)';
  ctx.font = `600 13px ${FONTS.ui}`;
  ctx.fillText(game.newBest ? 'A personal best, at least. Small mercies.' : `Personal best  ${comma(game.best)}`, px + pw / 2, py + 162);

  const pulse = 0.65 + Math.sin(game.endT * 3.6) * 0.35;
  ctx.save();
  ctx.globalAlpha = 0.7 + pulse * 0.3;
  pill(ctx, px + 96, py + ph - 72, pw - 192, 50, 'rgba(255, 205, 96, 0.18)');
  ctx.fillStyle = '#ffe6ad';
  ctx.font = `800 17px ${FONTS.ui}`;
  ctx.fillText('↻  TRY AGAIN — R OR CLICK', px + pw / 2, py + ph - 40);
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 239, 209, 0.35)';
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillText('ESC — TITLE SCREEN', px + pw / 2, py + ph + 28);

  const v = ctx.createRadialGradient(640, 380, 280, 640, 380, 800);
  v.addColorStop(0, 'rgba(20, 8, 6, 0)');
  v.addColorStop(1, 'rgba(20, 8, 6, 0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

