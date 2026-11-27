// The whole look of the game, in one file: autumn backdrops, a plump turkey,
// a furious farmer, and the farm-to-kitchen props. Flat shapes, soft gradients,
// one inky outline so everything reads at a glance.

import { GROUND_Y, VIEW, COLORS, FONTS, OVEN } from './config.js';

const INK = '#2b1a12';

// ------------------------------------------------------------------ small helpers

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, fill) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function outline(ctx, width = 3, color = INK) {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}

function shadeCircle(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

// ------------------------------------------------------------------ backdrops

function drawCloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff3da';
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
  ctx.arc(x + 28 * s, y - 10 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 54 * s, y + 2 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 26 * s, y + 10 * s, 24 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSun(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, r * 0.35, x, y, r * 4.2);
  glow.addColorStop(0, 'rgba(255, 243, 196, 0.65)');
  glow.addColorStop(1, 'rgba(255, 243, 196, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function hillBand(ctx, camera, base, amp, speed, color, phase) {
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width + 40; x += 32) {
    const wx = x + camera * speed;
    const y = base - Math.sin(wx / 260 + phase) * amp - Math.sin(wx / 97 + phase * 2) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawFarmBackdrop(ctx, game) {
  const p = game.stagePalette;
  const camera = game.cameraX;
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, GROUND_Y, [[0, p.skyTop], [0.55, p.skyBottom], [1, p.haze]]);
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);

  drawSun(ctx, 1040, 168, 58, p.sun);

  const drift = (camera * 0.05) % 1900;
  drawCloud(ctx, 160 - drift, 118, 1.15, 0.75);
  drawCloud(ctx, 610 - drift * 0.8, 190, 0.8, 0.55);
  drawCloud(ctx, 1180 - drift * 0.6, 96, 0.95, 0.6);
  drawCloud(ctx, 1520 - drift * 0.8, 210, 0.7, 0.4);

  hillBand(ctx, camera, 505, 44, 0.12, p.hillFar, 0.4);
  hillBand(ctx, camera, 556, 30, 0.22, p.hillNear, 1.9);

  ctx.fillStyle = 'rgba(255, 209, 140, 0.35)';
  ctx.fillRect(0, 500, VIEW.width, 150);

  const treeDrift = (camera * 0.34) % 540;
  for (let i = 0; i < 5; i++) {
    const x = i * 300 - treeDrift;
    drawTree(ctx, x, GROUND_Y - 26, 0.7 + (i % 3) * 0.12, '#7d5c34', '#a86b3c', '#8d7a34');
    drawTree(ctx, x + 120, GROUND_Y - 18, 0.5, '#6f4c2a', '#b97a45', '#9c8437');
  }

  const fenceDrift = (camera * 0.58) % 220;
  for (let x = -220; x < VIEW.width + 220; x += 220) {
    drawFenceRun(ctx, x - fenceDrift, GROUND_Y - 42, 210, 44, 'rgba(120, 74, 40, 0.75)', 0.8);
  }
}

function drawCornfieldBackdrop(ctx, game) {
  const p = game.stagePalette;
  const camera = game.cameraX;
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, GROUND_Y, [[0, p.skyTop], [0.6, p.skyBottom], [1, p.haze]]);
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);

  drawSun(ctx, 220, 150, 46, p.sun);
  const drift = (camera * 0.045) % 1700;
  drawCloud(ctx, 480 - drift, 120, 0.9, 0.5);
  drawCloud(ctx, 960 - drift * 0.7, 200, 1.05, 0.55);
  drawCloud(ctx, 1420 - drift * 0.8, 100, 0.7, 0.4);

  hillBand(ctx, camera, 500, 36, 0.1, p.hillFar, 2.2);
  hillBand(ctx, camera, 552, 24, 0.2, p.hillNear, 0.3);

  // a windmill on the far ridge
  const windX = 1060 - ((camera * 0.16) % 2400);
  drawWindmill(ctx, windX, 500, 0.8, game.clock);

  ctx.fillStyle = 'rgba(255, 214, 141, 0.32)';
  ctx.fillRect(0, 505, VIEW.width, 145);

  const rows = (camera * 0.5) % 150;
  for (let layer = 0; layer < 2; layer++) {
    const alpha = layer === 0 ? 0.5 : 0.8;
    const y = GROUND_Y - (layer === 0 ? 34 : 12);
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let x = -180; x < VIEW.width + 180; x += 150) {
      drawCornStalk(ctx, x - rows + layer * 34, y, 0.8 + (layer === 1 ? 0.18 : 0), game.clock, '#9b8b2e', '#c2a647');
    }
    ctx.restore();
  }

  const fenceDrift = (camera * 0.66) % 240;
  for (let x = -240; x < VIEW.width + 240; x += 240) {
    drawFenceRun(ctx, x - fenceDrift, GROUND_Y - 38, 230, 40, 'rgba(112, 70, 38, 0.68)', 0.75);
  }
}

function drawKitchenBackdrop(ctx, game) {
  const camera = game.cameraX;
  const wallTop = '#e8c894';
  const wallBottom = '#d3a86f';
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, GROUND_Y, [[0, wallTop], [1, wallBottom]]);
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  // wallpaper stripes, drifting slowly
  const stripe = ((camera * 0.1) % 84 + 84) % 84;
  ctx.fillStyle = 'rgba(160, 104, 55, 0.16)';
  for (let x = -84; x < VIEW.width + 84; x += 84) {
    ctx.fillRect(x - stripe, 0, 26, GROUND_Y - 150);
  }

  // tiled backsplash band
  ctx.fillStyle = '#f3e6cb';
  ctx.fillRect(0, 336, VIEW.width, 150);
  ctx.strokeStyle = 'rgba(150, 112, 76, 0.25)';
  ctx.lineWidth = 2;
  const tileShift = ((camera * 0.4) % 72 + 72) % 72;
  for (let x = -72; x < VIEW.width + 72; x += 72) {
    ctx.strokeRect(x - tileShift, 336, 72, 75);
    ctx.strokeRect(x - tileShift + 36, 411, 72, 75);
  }

  // window with dusk outside
  const winX = 118 - ((camera * 0.18) % 2600);
  drawKitchenWindow(ctx, winX, 70, 250, 190);
  drawKitchenWindow(ctx, winX + 1180, 70, 250, 190);

  // upper cabinets drifting behind
  const cabShift = (camera * 0.26) % 460;
  for (let x = -460; x < VIEW.width + 460; x += 460) drawCabinet(ctx, x - cabShift, 62, 300, 190);

  // shelf of jars on the right
  const shelfShift = (camera * 0.2) % 900;
  drawSpiceShelf(ctx, 760 - shelfShift, 300);
  drawSpiceShelf(ctx, 1660 - shelfShift, 300);

  // warm window light pools
  const pool = ctx.createRadialGradient(240, 380, 20, 240, 380, 360);
  pool.addColorStop(0, 'rgba(255, 196, 112, 0.22)');
  pool.addColorStop(1, 'rgba(255, 196, 112, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, 200, 640, 450);

  // hanging pot rack
  const rackShift = (camera * 0.32) % 520;
  for (let x = -520; x < VIEW.width + 520; x += 520) drawPotRack(ctx, x - rackShift, 300);
}

function drawKitchenWindow(ctx, x, y, w, h) {
  if (x > VIEW.width + 40 || x + w < -40) return;
  ctx.save();
  fillRound(ctx, x, y, w, h, 10, '#5c3a28');
  const sky = vgrad(ctx, x, y, x, y + h, [[0, '#31394f'], [0.55, '#9c5b4a'], [1, '#e2965c']]);
  fillRound(ctx, x + 10, y + 10, w - 20, h - 20, 6, sky);
  // moon and hills through the glass
  ctx.fillStyle = '#ffe9b5';
  ctx.beginPath();
  ctx.arc(x + w - 62, y + 44, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d3a3f';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h - 22);
  for (let i = 0; i <= 6; i++) {
    ctx.lineTo(x + 10 + ((w - 20) / 6) * i, y + h - 34 - Math.sin(i * 1.7) * 14);
  }
  ctx.lineTo(x + w - 10, y + h - 10);
  ctx.lineTo(x + 10, y + h - 10);
  ctx.fill();
  ctx.strokeStyle = '#6b452d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 10);
  ctx.lineTo(x + w / 2, y + h - 10);
  ctx.moveTo(x + 10, y + h / 2);
  ctx.lineTo(x + w - 10, y + h / 2);
  ctx.stroke();
  ctx.restore();
}

function drawCabinet(ctx, x, y, w, h) {
  if (x > VIEW.width + 20 || x + w < -20) return;
  fillRound(ctx, x, y, w, h, 8, '#8a5a38');
  fillRound(ctx, x + 8, y + 8, w - 16, h - 16, 5, '#b6814c');
  ctx.strokeStyle = 'rgba(76, 44, 24, 0.6)';
  ctx.lineWidth = 4;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + ((w - 16) / 3) * i, y + 8);
    ctx.lineTo(x + 8 + ((w - 16) / 3) * i, y + h - 8);
    ctx.stroke();
  }
  // glass front
  ctx.fillStyle = 'rgba(255, 238, 201, 0.18)';
  ctx.fillRect(x + 18, y + 22, w - 36, h - 44);
  ctx.fillStyle = '#6b4227';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 30 + i * 22, y + h / 2 + 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSpiceShelf(ctx, x, y) {
  if (x > VIEW.width + 40 || x + 210 < -40) return;
  ctx.fillStyle = '#7a4d2c';
  ctx.fillRect(x, y + 34, 210, 10);
  const jars = ['#b5532f', '#d9a13c', '#7e8b3b', '#9c4a2e', '#c4883b'];
  for (let i = 0; i < 5; i++) {
    const jx = x + 12 + i * 38;
    fillRound(ctx, jx, y + 6 + (i % 2) * 4, 24, 30 - (i % 2) * 4, 5, 'rgba(255, 245, 220, 0.75)');
    fillRound(ctx, jx + 3, y + 16 + (i % 2) * 4, 18, 18, 3, jars[i]);
    ctx.fillStyle = '#5a3620';
    ctx.fillRect(jx + 4, y + 2 + (i % 2) * 4, 16, 5);
  }
}

function drawPotRack(ctx, x, y) {
  if (x > VIEW.width + 40 || x + 220 < -40) return;
  ctx.strokeStyle = '#4f3321';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 10, y);
  ctx.lineTo(x + 200, y);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const px = x + 40 + i * 58;
    const py = y + 22 + i * 8;
    ctx.strokeStyle = '#4f3321';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, py);
    ctx.stroke();
    fillRound(ctx, px - 18, py, 36, 26, 8, i === 1 ? '#8a3f2c' : '#5d5a58');
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(px - 14, py + 4, 8, 12);
    ctx.strokeStyle = '#3f2a1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 10, py);
    ctx.lineTo(px - 10, py - 6);
    ctx.stroke();
  }
}

function drawWindmill(ctx, x, y, s, time) {
  if (x > VIEW.width + 100 || x + 100 < -100) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#7e5b3c';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-9, -86);
  ctx.lineTo(9, -86);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5b3d26';
  ctx.beginPath();
  ctx.moveTo(-12, -86);
  ctx.lineTo(0, -106);
  ctx.lineTo(12, -86);
  ctx.closePath();
  ctx.fill();
  ctx.translate(0, -78);
  ctx.rotate(time * 0.6);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.72)';
    ctx.fillRect(-4, -46, 8, 42);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ ground

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawGround(ctx, game) {
  const p = game.stagePalette;
  const camera = game.cameraX;
  if (game.stage.id === 'kitchen') {
    ctx.fillStyle = vgrad(ctx, 0, GROUND_Y, 0, VIEW.height, [[0, '#c7a677'], [1, '#8d6a45']]);
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    const size = 58;
    const shift = ((camera % (size * 2)) + size * 2) % (size * 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.clip();
    for (let row = 0; row < 3; row++) {
      for (let col = -2; col < 26; col++) {
        const even = (row + col) % 2 === 0;
        ctx.fillStyle = even ? '#efe0bf' : '#a94b39';
        ctx.fillRect(col * size - shift, GROUND_Y + row * size, size, size);
      }
    }
    ctx.fillStyle = 'rgba(90, 50, 30, 0.18)';
    for (let row = 0; row < 3; row++) ctx.fillRect(0, GROUND_Y + row * size, VIEW.width, 2);
    ctx.restore();
    ctx.fillStyle = '#6f492c';
    ctx.fillRect(0, GROUND_Y - 12, VIEW.width, 14);
    ctx.fillStyle = 'rgba(255, 233, 187, 0.3)';
    ctx.fillRect(0, GROUND_Y - 12, VIEW.width, 4);
    return;
  }

  ctx.fillStyle = vgrad(ctx, 0, GROUND_Y, 0, VIEW.height, [[0, p.groundTop], [0.2, p.ground], [1, p.groundDark]]);
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);

  ctx.fillStyle = p.grass;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 2);
  for (let x = 0; x <= VIEW.width + 20; x += 16) {
    const wx = x + camera;
    ctx.lineTo(x, GROUND_Y - 2 - hash(Math.floor(wx / 16)) * 6);
  }
  ctx.lineTo(VIEW.width, GROUND_Y + 12);
  ctx.lineTo(0, GROUND_Y + 12);
  ctx.fill();

  // tufts and pebbles
  const start = Math.floor(camera / 90) * 90;
  for (let wx = start; wx < camera + VIEW.width + 90; wx += 90) {
    const x = wx - camera;
    const r = hash(wx);
    ctx.fillStyle = r > 0.5 ? p.grass : p.grass;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 4);
    ctx.lineTo(x + 3, GROUND_Y - 4 - r * 5);
    ctx.lineTo(x + 6, GROUND_Y + 4);
    ctx.fill();
    if (r > 0.72) {
      ctx.fillStyle = 'rgba(60, 34, 18, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x + 30, GROUND_Y + 26 + r * 20, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ------------------------------------------------------------------ farm props

export function drawTree(ctx, x, y, s, trunk, mid, leaf) {
  if (x > VIEW.width + 160 || x < -160) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = trunk;
  ctx.fillRect(-7, -66, 14, 70);
  ctx.strokeStyle = 'rgba(60, 34, 18, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -20);
  ctx.lineTo(-4, -60);
  ctx.stroke();
  const blobs = [
    [0, -86, 44, mid],
    [-34, -70, 30, leaf],
    [32, -72, 32, mid],
    [-12, -108, 30, leaf],
    [18, -106, 24, mid],
  ];
  for (const [bx, by, br, color] of blobs) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function drawBarn(ctx, x, y, s) {
  if (x > VIEW.width + 260 * s || x < -260 * s) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // silo
  fillRound(ctx, 124, -150, 44, 154, 8, '#b9b0a1');
  ctx.fillStyle = '#8f877a';
  for (let i = 0; i < 4; i++) ctx.fillRect(124, -132 + i * 34, 44, 3);
  ctx.beginPath();
  ctx.arc(146, -150, 22, Math.PI, 0);
  ctx.fillStyle = '#8f877a';
  ctx.fill();
  // body
  ctx.fillStyle = '#a63f2d';
  ctx.fillRect(-100, -122, 214, 126);
  ctx.fillStyle = '#8e3525';
  ctx.fillRect(-100, -122, 214, 16);
  // gambrel roof
  ctx.beginPath();
  ctx.moveTo(-116, -120);
  ctx.lineTo(-62, -172);
  ctx.lineTo(62, -172);
  ctx.lineTo(116, -120);
  ctx.closePath();
  ctx.fillStyle = '#5d3b2a';
  ctx.fill();
  ctx.fillStyle = '#4a2e21';
  ctx.fillRect(-112, -124, 224, 10);
  // doors
  ctx.fillStyle = '#6b2a1e';
  ctx.fillRect(-40, -80, 94, 84);
  ctx.strokeStyle = '#e8dcc4';
  ctx.lineWidth = 5;
  ctx.strokeRect(-40, -80, 94, 84);
  ctx.beginPath();
  ctx.moveTo(7, -80);
  ctx.lineTo(7, 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 220, 196, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, -74);
  ctx.lineTo(1, 0);
  ctx.moveTo(48, -74);
  ctx.lineTo(13, 0);
  ctx.stroke();
  // loft window
  ctx.fillStyle = '#3a2016';
  ctx.beginPath();
  ctx.arc(7, -138, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8dcc4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(7, -156);
  ctx.lineTo(7, -120);
  ctx.moveTo(-11, -138);
  ctx.lineTo(25, -138);
  ctx.stroke();
  ctx.restore();
}

export function drawFenceRun(ctx, x, y, w, h, color, alpha = 1) {
  if (x > VIEW.width + w || x + w < -w) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const posts = Math.max(2, Math.round(w / 70));
  for (let i = 0; i <= posts; i++) {
    ctx.fillRect(x + (w / posts) * i - 3, y, 7, h);
  }
  ctx.fillRect(x, y + 10, w, 6);
  ctx.fillRect(x, y + h * 0.58, w, 6);
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, s, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(s, s);
  ctx.fillStyle = '#d5672c';
  ctx.beginPath();
  ctx.ellipse(0, -14, 25, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 50, 16, 0.5)';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 9, -14, 4, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b8a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(3, -40);
  ctx.stroke();
  ctx.restore();
}

export function drawHayBale(ctx, x, y, w, h) {
  fillRound(ctx, x, y - h, w, h, 12, '#d3a34c');
  ctx.strokeStyle = '#a97b2f';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y - h + (h / 4) * i);
    ctx.lineTo(x + w - 4, y - h + (h / 4) * i);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7c5a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y - h + 3);
  ctx.lineTo(x + w * 0.28, y - 3);
  ctx.moveTo(x + w * 0.72, y - h + 3);
  ctx.lineTo(x + w * 0.72, y - 3);
  ctx.stroke();
}

export function drawBush(ctx, x, y, w, h, variant = 0) {
  ctx.save();
  const colors = variant ? ['#7f8a34', '#9a8f33', '#6f7d30'] : ['#7f8f3c', '#a07434', '#687b34'];
  const blobs = [
    [x + w * 0.2, y - h * 0.45, h * 0.5, colors[0]],
    [x + w * 0.5, y - h * 0.62, h * 0.62, colors[1]],
    [x + w * 0.8, y - h * 0.42, h * 0.48, colors[2]],
    [x + w * 0.36, y - h * 0.3, h * 0.38, colors[2]],
    [x + w * 0.65, y - h * 0.28, h * 0.36, colors[0]],
  ];
  for (const [bx, by, br, color] of blobs) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (variant === 1) {
    for (let i = 0; i < 4; i++) {
      drawCornKernel(ctx, x + 24 + i * 32, y - h * 0.75 - (i % 2) * 16, 0.7, i);
    }
  }
  ctx.restore();
}

export function drawCornStalk(ctx, x, y, s, time, stalkColor = '#b1912f', leafColor = '#c2a647') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const sway = Math.sin(time * 1.6 + x * 0.03) * 3;
  ctx.strokeStyle = stalkColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -50, sway * 1.4, -112);
  ctx.stroke();
  ctx.fillStyle = leafColor;
  for (let i = 0; i < 4; i++) {
    const ly = -20 - i * 24;
    ctx.save();
    ctx.translate(sway * (i / 4), ly);
    ctx.rotate(i % 2 === 0 ? -0.55 : 0.55);
    ctx.beginPath();
    ctx.ellipse((i % 2 === 0 ? -18 : 18), -8, 24, 6, i % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#e0b43e';
  ctx.beginPath();
  ctx.ellipse(9, -72, 8, 20, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 90, 24, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -86);
  ctx.lineTo(12, -60);
  ctx.stroke();
  ctx.restore();
}

export function drawScarecrow(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#6b4728';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -140);
  ctx.moveTo(-46, -104);
  ctx.lineTo(46, -104);
  ctx.stroke();
  // shirt
  ctx.fillStyle = '#a54534';
  ctx.beginPath();
  ctx.moveTo(-34, -112);
  ctx.lineTo(34, -112);
  ctx.lineTo(26, -54);
  ctx.lineTo(-26, -54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d6b36a';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-24 + i * 18, -104, 4, 44);
  }
  // patch
  ctx.fillStyle = '#64809e';
  ctx.fillRect(6, -96, 18, 16);
  ctx.strokeStyle = '#31465c';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, -96, 18, 16);
  // head
  fillRound(ctx, -22, -160, 44, 44, 12, '#d5b98d');
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.arc(-9, -143, 3.4, 0, Math.PI * 2);
  ctx.arc(9, -143, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4d2f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-12, -130);
  ctx.lineTo(0, -134);
  ctx.lineTo(12, -130);
  ctx.stroke();
  // hat
  ctx.fillStyle = '#7b5a2f';
  ctx.fillRect(-30, -166, 60, 8);
  ctx.fillRect(-18, -190, 36, 26);
  ctx.restore();
}

// ------------------------------------------------------------------ kitchen props

export function drawStool(ctx, x, y, w, h) {
  fillRound(ctx, x, y - h, w, 14, 5, '#9b6037');
  ctx.fillStyle = '#7a4527';
  ctx.fillRect(x + 8, y - h + 12, 8, h - 12);
  ctx.fillRect(x + w - 16, y - h + 12, 8, h - 12);
  ctx.fillStyle = '#b47a46';
  ctx.fillRect(x + 10, y - h + 2, w - 20, 3);
}

export function drawPotStack(ctx, x, y, w, h) {
  const colors = ['#5c5f63', '#8b3f2d', '#6f7376'];
  let top = y;
  for (let i = 0; i < 3; i++) {
    const ph = h * 0.34;
    fillRound(ctx, x + i * 4, top - ph, w - i * 8, ph, 7, colors[i]);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x + 9 + i * 4, top - ph + 5, 8, ph - 12);
    ctx.fillStyle = '#3a2f2a';
    ctx.fillRect(x + w / 2 - 3, top - ph - 7, 7, 8);
    top -= ph + 2;
  }
}

export function drawSpill(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(176, 116, 64, 0.62)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.35, y - 3, w * 0.3, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.62, y - 1, w * 0.26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 220, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, y - 6, w * 0.12, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // a dropped spoon
  ctx.strokeStyle = '#6f6b66';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.52, y - 8);
  ctx.lineTo(x + w * 0.72, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#8a857e';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.75, y - 26, 10, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMud(ctx, x, y, w) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y - 8, x, y + 10);
  g.addColorStop(0, '#6b4526');
  g.addColorStop(1, '#4b2f19');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.32, y - 2, w * 0.34, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.68, y, w * 0.27, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 221, 160, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.27, y - 7, w * 0.13, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58, 34, 18, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.44, y + 4);
  ctx.quadraticCurveTo(x + w * 0.5, y - 2, x + w * 0.56, y + 3);
  ctx.stroke();
  ctx.restore();
}

export function drawTableObstacle(ctx, x, y, w) {
  const top = y - 74;
  ctx.fillStyle = '#8a4f2c';
  ctx.fillRect(x, top, w, 16);
  ctx.fillStyle = '#b87a45';
  ctx.fillRect(x, top, w, 5);
  ctx.fillStyle = '#74401f';
  ctx.fillRect(x + 12, top + 16, 14, y - top - 16);
  ctx.fillRect(x + w - 26, top + 16, 14, y - top - 16);
  // pies and bowls on top
  for (let i = 0; i < Math.max(1, Math.floor(w / 130)); i++) {
    const px = x + 38 + i * 120;
    ctx.fillStyle = '#c9793a';
    ctx.beginPath();
    ctx.ellipse(px, top - 4, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e3ac5d';
    ctx.beginPath();
    ctx.ellipse(px, top - 7, 25, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 70, 30, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 14, top - 8);
    ctx.lineTo(px + 14, top - 6);
    ctx.stroke();
  }
}

export function drawNook(ctx, x, y, w) {
  // a long prep counter with a dark, tempting gap underneath
  const top = y - 96;
  ctx.fillStyle = '#6c4228';
  ctx.fillRect(x + 6, top, w - 12, 12);
  ctx.fillStyle = '#a66a3c';
  ctx.fillRect(x + 6, top + 3, w - 12, 4);
  ctx.fillStyle = 'rgba(40, 22, 14, 0.58)';
  ctx.fillRect(x + 22, top + 16, w - 44, y - top - 16);
  ctx.fillStyle = '#7d4a2a';
  ctx.fillRect(x + 10, top + 12, 16, y - top - 12);
  ctx.fillRect(x + w - 26, top + 12, 16, y - top - 12);
  // bowls and a rolling pin above
  ctx.fillStyle = '#d9cbb0';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.3, top - 7, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8a689';
  ctx.fillRect(x + w * 0.58, top - 12, 44, 7);
  ctx.fillStyle = '#8b3f2d';
  ctx.beginPath();
  ctx.arc(x + w * 0.78, top - 16, 12, 0, Math.PI * 2);
  ctx.fill();
}

export function drawOverhang(ctx, kind, x, y, w, stageId) {
  if (stageId === 'kitchen') {
    drawTableObstacle(ctx, x, y, w);
    return;
  }
  if (kind === 'branch') {
    // fallen corn stalk leaning low over the path
    ctx.strokeStyle = '#9a7c2a';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x, y - 96);
    ctx.quadraticCurveTo(x + w * 0.5, y - 120, x + w, y - 90);
    ctx.stroke();
    ctx.fillStyle = '#b39a3c';
    for (let i = 1; i < 5; i++) {
      ctx.save();
      ctx.translate(x + (w / 5) * i, y - 108);
      ctx.rotate(i % 2 ? 0.7 : -0.7);
      ctx.beginPath();
      ctx.ellipse(0, -12, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  // farmyard: a sagging gate beam between two posts
  fillRound(ctx, x - 6, y - 112, 16, 112, 4, '#7a4c2a');
  fillRound(ctx, x + w - 10, y - 112, 16, 112, 4, '#7a4c2a');
  ctx.fillStyle = '#946034';
  ctx.fillRect(x, y - 84, w, 18);
  ctx.strokeStyle = '#6b3f20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 80);
  ctx.lineTo(x + w, y - 88);
  ctx.stroke();
  ctx.fillStyle = '#d9b46a';
  for (let i = 1; i < 4; i++) {
    ctx.fillRect(x + (w / 4) * i - 4, y - 90, 8, 30);
  }
}

// ------------------------------------------------------------------ hazards

export function drawKnife(ctx, x, y, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // blade
  ctx.beginPath();
  ctx.moveTo(-4, -30);
  ctx.quadraticCurveTo(12, -18, 10, 34);
  ctx.lineTo(-1, 42);
  ctx.lineTo(-9, 20);
  ctx.quadraticCurveTo(-10, -8, -4, -30);
  ctx.closePath();
  const blade = ctx.createLinearGradient(-10, -20, 10, 30);
  blade.addColorStop(0, '#eef2f4');
  blade.addColorStop(0.5, '#b9c3c9');
  blade.addColorStop(1, '#7e8a93');
  ctx.fillStyle = blade;
  ctx.fill();
  ctx.strokeStyle = '#414b52';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -12);
  ctx.lineTo(-2, 24);
  ctx.stroke();
  // handle
  fillRound(ctx, -8, -62, 15, 36, 5, '#4a2a1c');
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.arc(-0.5, -54, 2.6, 0, Math.PI * 2);
  ctx.arc(-0.5, -38, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, y, phase, time, glow = 1) {
  // phase: 0 closed, 1 warming, 2 flare, 3 cooling
  const w = OVEN.width;
  const h = OVEN.height;
  const top = y - h;
  ctx.save();
  if (phase >= 1) {
    const pulse = phase === 2 ? 1 : 0.45 + Math.sin(time * 9) * 0.12;
    const glowGrad = ctx.createRadialGradient(x + w * 0.55, y - 80, 20, x + w * 0.55, y - 80, 300);
    glowGrad.addColorStop(0, `rgba(255, 143, 45, ${0.55 * pulse * glow})`);
    glowGrad.addColorStop(1, 'rgba(255, 143, 45, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(x - 260, top - 220, w + 520, h + 320);
  }

  // hood
  ctx.fillStyle = '#4a3a36';
  ctx.beginPath();
  ctx.moveTo(x + 36, top);
  ctx.lineTo(x + 66, top - 170);
  ctx.lineTo(x + w - 66, top - 170);
  ctx.lineTo(x + w - 36, top);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b544c';
  ctx.fillRect(x + 58, top - 186, w - 116, 18);
  ctx.fillStyle = '#382a27';
  ctx.fillRect(x + 78, top - 200, w - 156, 14);

  // body
  fillRound(ctx, x, top, w, h, 12, '#4d3c38');
  fillRound(ctx, x + 14, top + 14, w - 28, h - 24, 8, '#6e5750');
  ctx.fillStyle = '#352724';
  ctx.fillRect(x + 14, y - 54, w - 28, 42);
  fillRound(ctx, x + 26, top + 24, w - 52, 28, 6, '#3a2c29');

  // gauges and knobs
  ctx.fillStyle = '#e3c887';
  ctx.beginPath();
  ctx.arc(x + 78, top + 38, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#544238';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 78, top + 38);
  ctx.lineTo(x + 85, top + 30);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#c9a15b' : '#3a2c29';
    ctx.beginPath();
    ctx.arc(x + w - 150 + i * 32, top + 38, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a17';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // main door frame
  const dx = x + 58;
  const dy = top + 82;
  const dw = 212;
  const dh = 132;
  fillRound(ctx, dx - 8, dy - 8, dw + 16, dh + 16, 10, '#2f2320');
  if (phase === 2) {
    // open door: hot interior
    const inner = ctx.createRadialGradient(dx + dw / 2, dy + dh, 10, dx + dw / 2, dy + dh, dw * 0.8);
    inner.addColorStop(0, '#ffe4a0');
    inner.addColorStop(0.45, '#ff9a34');
    inner.addColorStop(1, '#a42f19');
    ctx.fillStyle = inner;
    ctx.fillRect(dx, dy, dw, dh);
    // rack and a basting tray
    ctx.strokeStyle = 'rgba(80, 30, 18, 0.75)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dx + 8, dy + 26 + i * 34);
      ctx.lineTo(dx + dw - 8, dy + 26 + i * 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#5b2a1c';
    ctx.fillRect(dx + 38, dy + dh - 28, dw - 76, 16);
    // open door, swung to the right
    ctx.save();
    ctx.translate(dx + dw + 10, dy);
    ctx.transform(0.45, 0, -0.2, 1, 0, 0);
    fillRound(ctx, 0, 0, dw, dh, 8, '#6e5750');
    fillRound(ctx, 16, 18, dw - 32, dh - 36, 6, 'rgba(60, 34, 26, 0.8)');
    ctx.restore();
    // heat licks
    ctx.strokeStyle = 'rgba(255, 196, 92, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const hx = dx + 40 + i * 62;
      ctx.beginPath();
      ctx.moveTo(hx, dy + dh - 10);
      ctx.quadraticCurveTo(hx + 12, dy + dh - 40 - Math.sin(time * 7 + i) * 8, hx + 4, dy + dh - 66);
      ctx.stroke();
    }
  } else {
    // closed glass door with a warm fire behind it
    fillRound(ctx, dx, dy, dw, dh, 8, '#2b201d');
    const inner = ctx.createRadialGradient(dx + dw / 2, dy + dh * 0.85, 8, dx + dw / 2, dy + dh * 0.85, dw * 0.7);
    inner.addColorStop(0, phase === 1 ? '#ffb45c' : '#b9542a');
    inner.addColorStop(0.6, phase === 1 ? '#c4562a' : '#6a2f1e');
    inner.addColorStop(1, '#2f1d17');
    ctx.fillStyle = inner;
    ctx.fillRect(dx + 12, dy + 12, dw - 24, dh - 24);
    ctx.strokeStyle = 'rgba(255, 218, 150, 0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(dx + 14, dy + 34 + i * 44);
      ctx.lineTo(dx + dw - 14, dy + 34 + i * 44);
      ctx.stroke();
    }
    // handle
    ctx.fillStyle = '#d8c8a4';
    ctx.fillRect(dx + dw - 26, dy + 10, 8, dh - 20);
    ctx.fillStyle = '#4a2a1c';
    ctx.fillRect(dx + dw - 34, dy + dh / 2 - 4, 14, 8);
    // reflections
    ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.beginPath();
    ctx.moveTo(dx + 22, dy + 12);
    ctx.lineTo(dx + 66, dy + 12);
    ctx.lineTo(dx + 24, dy + dh - 12);
    ctx.lineTo(dx + 12, dy + dh - 12);
    ctx.closePath();
    ctx.fill();
  }

  // warning lamp
  const lampOn = phase === 1 || phase === 2;
  ctx.fillStyle = lampOn ? '#ff5c3a' : '#6a4a40';
  ctx.beginPath();
  ctx.arc(x + w - 62, top + 40, 10, 0, Math.PI * 2);
  ctx.fill();
  if (lampOn) {
    const lamp = ctx.createRadialGradient(x + w - 62, top + 40, 2, x + w - 62, top + 40, 58);
    lamp.addColorStop(0, 'rgba(255, 92, 58, 0.6)');
    lamp.addColorStop(1, 'rgba(255, 92, 58, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(x + w - 120, top - 18, 116, 116);
  }

  // painted sign
  ctx.save();
  ctx.translate(x + w - 122, top + 98);
  ctx.rotate(-0.06);
  fillRound(ctx, -58, -25, 120, 50, 7, '#ddc28c');
  ctx.strokeStyle = '#5b4028';
  ctx.lineWidth = 4;
  roundRect(ctx, -58, -25, 120, 50, 7);
  ctx.stroke();
  ctx.fillStyle = '#8f311d';
  ctx.font = `800 23px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OVEN', 2, 1);
  ctx.restore();

  // trim
  ctx.strokeStyle = '#2e211e';
  ctx.lineWidth = 4;
  roundRect(ctx, x + 14, top + 14, w - 28, h - 24, 8);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ pickups

export function drawCornKernel(ctx, x, y, scale, step = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(step + x * 0.01) * 0.15);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f1c33c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9b6814';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffdf76';
  ctx.beginPath();
  ctx.ellipse(-2.5, -3, 4, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b37c1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, 15);
  ctx.stroke();
  ctx.restore();
}

export function drawFeather(ctx, x, y, time, scale = 1) {
  const bob = Math.sin(time * 2.6 + x * 0.01) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
  glow.addColorStop(0, 'rgba(255, 214, 84, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 84, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-50, -50, 100, 100);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#ffcf45';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(22, -10, 8, 28);
  ctx.quadraticCurveTo(0, 36, -6, 30);
  ctx.quadraticCurveTo(-18, 4, 0, -30);
  ctx.fill();
  ctx.strokeStyle = '#c98a16';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#fff0b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -22);
  ctx.lineTo(-1, 26);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = 'rgba(190, 130, 24, 0.55)';
    ctx.beginPath();
    ctx.moveTo(1, -8 + i * 10);
    ctx.lineTo(9, -14 + i * 10);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawDrumstick(ctx, x, y, scale, empty = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (empty) ctx.globalAlpha = 0.28;
  ctx.save();
  ctx.rotate(0.5);
  ctx.fillStyle = empty ? '#6d5140' : '#a9612f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4b2c18';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#f0dcb4';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(19, 18);
  ctx.stroke();
  ctx.fillStyle = '#f0dcb4';
  ctx.beginPath();
  ctx.arc(20, 19, 4.5, 0, Math.PI * 2);
  ctx.arc(16, 23, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------------------------ turkey

export function drawTurkey(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    time = 0,
    running = true,
    ducking = false,
    hidden = false,
    panic = 0,
    gobble = false,
    facing = 1,
    dash = false,
    alpha = 1,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.globalAlpha = alpha;

  const bob = running && !ducking ? Math.sin(time * 13) * 2.4 : Math.sin(time * 3.2) * 1.2;
  const lean = dash ? -0.1 : 0;

  if (ducking) {
    drawTurkeyDucked(ctx, time, panic, hidden, gobble);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(0, bob);
  ctx.rotate(lean);

  // shadow of the tail feathers on the body
  ctx.save();
  ctx.translate(-18, -52);
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI * (0.58 + i * 0.095);
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -34, 10.5, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#8f4e22' : '#a95f27';
    ctx.fill();
    ctx.strokeStyle = '#5c3117';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#f2d9a8' : '#e1b877';
    ctx.beginPath();
    ctx.ellipse(0, -60, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // legs
  ctx.strokeStyle = '#d9852f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const stride = running ? Math.sin(time * 13) * 12 : 0;
  const lift = running ? Math.max(0, Math.sin(time * 13)) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(-8 + stride, -2 + lift * 0.2);
  ctx.moveTo(8, -20);
  ctx.lineTo(9 - stride, -2 + (10 - lift) * 0.2);
  ctx.stroke();
  ctx.fillStyle = '#d9852f';
  for (const [fx, fy] of [
    [-8 + stride, -2 + lift * 0.2],
    [9 - stride, -2 + (10 - lift) * 0.2],
  ]) {
    ctx.beginPath();
    ctx.ellipse(fx + 4, fy + 1, 8, 3, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // body
  ctx.beginPath();
  ctx.ellipse(0, -47, 37, 32, 0.02, 0, Math.PI * 2);
  ctx.fillStyle = shadeCircle(ctx, 0, -47, 42, '#b26b33', '#77401e');
  ctx.fill();
  ctx.strokeStyle = '#4f2a13';
  ctx.lineWidth = 3;
  ctx.stroke();

  // wing
  ctx.beginPath();
  ctx.ellipse(-8, -44, 21, 17, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#8e5025';
  ctx.fill();
  ctx.strokeStyle = '#5b3016';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 219, 164, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-10, -44, 12, 0.3, 2.6);
  ctx.stroke();

  // neck
  ctx.beginPath();
  ctx.moveTo(18, -64);
  ctx.quadraticCurveTo(31, -70, 33, -82);
  ctx.lineTo(43, -80);
  ctx.quadraticCurveTo(40, -63, 22, -55);
  ctx.closePath();
  ctx.fillStyle = '#995526';
  ctx.fill();
  ctx.strokeStyle = '#4f2a13';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.arc(37, -85, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#9d5928';
  ctx.fill();
  ctx.strokeStyle = '#4f2a13';
  ctx.lineWidth = 3;
  ctx.stroke();

  // wattle and snood
  ctx.fillStyle = '#c4362b';
  ctx.beginPath();
  ctx.moveTo(43, -78);
  ctx.quadraticCurveTo(49, -68, 45, -63);
  ctx.quadraticCurveTo(39, -68, 37, -76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7e1c16';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#d84a37';
  ctx.beginPath();
  ctx.ellipse(47, -89, 4.5, 7.5, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // beak
  const beakOpen = gobble || panic > 0.55;
  ctx.fillStyle = '#f2a53b';
  ctx.beginPath();
  ctx.moveTo(49, -89);
  ctx.lineTo(62, -86);
  ctx.lineTo(49, -82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9a5a17';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (beakOpen) {
    ctx.fillStyle = '#5c1c18';
    ctx.beginPath();
    ctx.moveTo(48, -81);
    ctx.lineTo(58, -83);
    ctx.lineTo(49, -76);
    ctx.closePath();
    ctx.fill();
  }

  // eye
  const eyeR = panic > 0.55 ? 5.4 : 4.4;
  ctx.beginPath();
  ctx.arc(39, -91, eyeR + 1.6, 0, Math.PI * 2);
  ctx.fillStyle = panic > 0.55 ? '#fff0a8' : '#fff8e8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(panic > 0.55 ? 40 : 39.5, -91, eyeR * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#241208';
  ctx.fill();
  if (panic > 0.55) {
    ctx.strokeStyle = '#4f2a13';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(33, -99);
    ctx.lineTo(45, -96);
    ctx.stroke();
    // sweat
    ctx.fillStyle = 'rgba(150, 220, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(24, -104);
    ctx.quadraticCurveTo(19, -96, 25, -94);
    ctx.quadraticCurveTo(30, -96, 24, -104);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#4f2a13';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(34, -97);
    ctx.lineTo(45, -96);
    ctx.stroke();
  }

  // gobble arcs
  if (gobble) {
    ctx.strokeStyle = 'rgba(255, 244, 210, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(62, -86, 8 + i * 8, -0.8, 0.8);
      ctx.stroke();
    }
  }

  ctx.restore();
  ctx.restore();
}

function drawTurkeyDucked(ctx, time, panic, hidden, gobble) {
  const bob = Math.sin(time * 5) * 1.2;
  ctx.save();
  ctx.translate(0, bob);
  // tail low
  ctx.save();
  ctx.translate(-20, -30);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(Math.PI * (0.62 + i * 0.1));
    ctx.beginPath();
    ctx.ellipse(0, -24, 8, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#a95f27' : '#8f4e22';
    ctx.fill();
    ctx.strokeStyle = '#5c3117';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // body, low and long
  ctx.beginPath();
  ctx.ellipse(-4, -25, 39, 21, -0.05, 0, Math.PI * 2);
  ctx.fillStyle = shadeCircle(ctx, -4, -25, 40, '#b26b33', '#77401e');
  ctx.fill();
  ctx.strokeStyle = '#4f2a13';
  ctx.lineWidth = 3;
  ctx.stroke();
  // legs folded
  ctx.strokeStyle = '#d9852f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.lineTo(-16, -1);
  ctx.moveTo(10, -12);
  ctx.lineTo(15, -1);
  ctx.stroke();
  // head
  ctx.beginPath();
  ctx.arc(31, -34, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#9d5928';
  ctx.fill();
  ctx.strokeStyle = '#4f2a13';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(42, -38);
  ctx.lineTo(54, -35);
  ctx.lineTo(42, -31);
  ctx.closePath();
  ctx.fillStyle = '#f2a53b';
  ctx.fill();
  ctx.strokeStyle = '#9a5a17';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (gobble) {
    ctx.fillStyle = '#5c1c18';
    ctx.beginPath();
    ctx.moveTo(42, -31);
    ctx.lineTo(51, -32);
    ctx.lineTo(43, -27);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#c4362b';
  ctx.beginPath();
  ctx.ellipse(42, -27, 6, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(34, -37, 5.4, 0, Math.PI * 2);
  ctx.fillStyle = panic > 0.5 ? '#fff0a8' : '#fff8e8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(35, -37, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#241208';
  ctx.fill();
  if (hidden) {
    ctx.fillStyle = 'rgba(255, 244, 210, 0.55)';
    ctx.font = `700 12px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.fillText('SHH', 0, -66);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ farmer

export function drawFarmer(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    time = 0,
    running = true,
    angry = 0,
    trip = 0,
    facing = 1,
    shout = false,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  if (trip > 0) {
    ctx.rotate(-0.32 * Math.sin(Math.min(1, trip) * Math.PI));
    ctx.translate(-10, 0);
  }
  const bob = running ? Math.abs(Math.sin(time * 11)) * 5 : Math.sin(time * 2) * 1.5;
  const stride = running ? Math.sin(time * 11) * 16 : 0;
  const stomp = running ? Math.abs(Math.sin(time * 11)) * 6 : 0;

  // pitchfork behind the body
  ctx.save();
  ctx.rotate(-0.12);
  ctx.strokeStyle = '#7b4d26';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(30, -74);
  ctx.lineTo(76, -154);
  ctx.stroke();
  ctx.strokeStyle = '#a9b0b3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(70, -148);
  ctx.lineTo(78, -166);
  ctx.moveTo(76, -154);
  ctx.lineTo(88, -162);
  ctx.moveTo(72, -151);
  ctx.lineTo(80, -160);
  ctx.stroke();
  ctx.restore();

  // legs
  ctx.fillStyle = '#3f5570';
  ctx.fillRect(-22, -58, 19, 50 + stomp * 0.4);
  ctx.fillRect(7, -58, 19, 50 - stomp * 0.4);
  ctx.fillStyle = '#5c3a22';
  ctx.fillRect(-27 + stride * 0.3, -10, 28, 12);
  ctx.fillRect(4 - stride * 0.3, -8 + stomp * 0.2, 28, 12);

  // body and overalls
  ctx.save();
  ctx.translate(0, -bob * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, -86, 38, 45, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#41607a';
  ctx.fill();
  ctx.strokeStyle = '#23364a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // plaid shirt sleeves/shoulders
  ctx.beginPath();
  ctx.moveTo(-36, -112);
  ctx.quadraticCurveTo(-42, -86, -28, -66);
  ctx.lineTo(-10, -76);
  ctx.quadraticCurveTo(-20, -98, -16, -118);
  ctx.closePath();
  ctx.fillStyle = '#b64a36';
  ctx.fill();
  ctx.strokeStyle = '#6d2417';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, -116);
  ctx.quadraticCurveTo(42, -94, 32, -72);
  ctx.lineTo(12, -80);
  ctx.quadraticCurveTo(22, -98, 16, -120);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // plaid lines on the chest
  ctx.strokeStyle = 'rgba(255, 226, 190, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -112);
  ctx.lineTo(-8, -76);
  ctx.moveTo(-2, -116);
  ctx.lineTo(6, -80);
  ctx.moveTo(-24, -96);
  ctx.lineTo(22, -92);
  ctx.stroke();
  // bib
  ctx.fillStyle = '#4c6b88';
  ctx.fillRect(-18, -92, 36, 34);
  ctx.fillStyle = '#7e9ab2';
  ctx.fillRect(-14, -88, 28, 24);
  ctx.fillStyle = '#d7b25f';
  ctx.beginPath();
  ctx.arc(-14, -94, 3, 0, Math.PI * 2);
  ctx.arc(14, -94, 3, 0, Math.PI * 2);
  ctx.fill();
  // belly button patch
  ctx.strokeStyle = 'rgba(210, 230, 245, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(2, -72, 15, 0.2, 2.2);
  ctx.stroke();
  ctx.restore();

  // arms
  ctx.strokeStyle = '#b64a36';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -108);
  ctx.lineTo(-38 - stride * 0.5, -78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(24, -110);
  ctx.lineTo(41 + stride * 0.4, -84);
  ctx.stroke();
  ctx.strokeStyle = '#d6a270';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-38 - stride * 0.5, -78);
  ctx.lineTo(-43 - stride * 0.5, -66);
  ctx.moveTo(41 + stride * 0.4, -84);
  ctx.lineTo(48 + stride * 0.4, -72);
  ctx.stroke();

  // head
  ctx.beginPath();
  ctx.arc(4, -133, 25, 0, Math.PI * 2);
  ctx.fillStyle = '#dda272';
  ctx.fill();
  ctx.strokeStyle = '#8a532e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // stubble
  ctx.fillStyle = 'rgba(90, 54, 30, 0.22)';
  ctx.beginPath();
  ctx.arc(4, -125, 19, 0.15, Math.PI - 0.15);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.ellipse(-21, -133, 7, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(29, -133, 7, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d79a69';
  ctx.fill();
  // nose
  ctx.beginPath();
  ctx.ellipse(24, -128, 9, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e7ae7c';
  ctx.fill();
  ctx.strokeStyle = '#a06942';
  ctx.lineWidth = 2;
  ctx.stroke();
  // eyes
  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.ellipse(10, -140, 6, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(23, -140, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#26160c';
  ctx.beginPath();
  ctx.arc(11, -139, 2.6, 0, Math.PI * 2);
  ctx.arc(24, -139, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // heavy brows
  ctx.strokeStyle = '#5b3620';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(2, -150);
  ctx.lineTo(17, -146);
  ctx.moveTo(20, -147);
  ctx.lineTo(32, -151);
  ctx.stroke();
  // mouth
  if (shout || angry > 0.5) {
    ctx.fillStyle = '#5a1d16';
    ctx.beginPath();
    ctx.ellipse(20, -116, 9, 6 + Math.sin(time * 18) * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8f5a36';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#7d4a2c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(18, -121, 8, 0.2, 2.8);
    ctx.stroke();
  }
  // moustache
  ctx.fillStyle = '#6b4326';
  ctx.beginPath();
  ctx.ellipse(17, -124, 10, 3.5, 0.05, 0, Math.PI * 2);
  ctx.fill();
  // straw hat
  ctx.fillStyle = '#d3a851';
  ctx.beginPath();
  ctx.ellipse(4, -156, 39, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#91692e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#e0b964';
  ctx.beginPath();
  ctx.ellipse(4, -164, 22, 15, 0, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8e4a2e';
  ctx.fillRect(-17, -164, 42, 6);

  // trip stars
  if (trip > 0.1) {
    ctx.fillStyle = '#ffe08a';
    ctx.font = `700 15px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.fillText('OOF!', 4, -190);
  }

  ctx.restore();
}

export function drawGate(ctx, x, y, s = 1, open = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // two posts and an arch
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(-105, -190, 20, 192);
  ctx.fillRect(85, -190, 20, 192);
  ctx.fillStyle = '#8a6236';
  ctx.fillRect(-118, -198, 46, 12);
  ctx.fillRect(72, -198, 46, 12);
  ctx.fillStyle = '#7d5831';
  ctx.fillRect(-96, -168, 192, 16);
  fillRound(ctx, -38, -214, 76, 34, 5, '#d8bb83');
  ctx.fillStyle = '#57351c';
  ctx.font = `700 20px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WOODS', 0, -196);
  // gate leaf swung open
  ctx.save();
  ctx.translate(95, -146);
  ctx.rotate(-0.9 * open);
  ctx.strokeStyle = '#7e5833';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 96, 128);
  ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(8, (128 / 4) * i);
    ctx.lineTo(88, (128 / 4) * i - 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(12, 10);
  ctx.lineTo(86, 112);
  ctx.stroke();
  ctx.restore();
  // hanging lantern on the near post
  ctx.strokeStyle = '#3d2a18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-95, -168);
  ctx.lineTo(-95, -150);
  ctx.stroke();
  fillRound(ctx, -104, -150, 18, 22, 4, '#ffd479');
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = 2;
  roundRect(ctx, -104, -150, 18, 22, 4);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ scenery dispatch

export function drawScenery(ctx, items, camera) {
  for (const item of items) {
    const x = item.x - camera * item.depth;
    if (x < -420 || x > VIEW.width + 420) continue;
    switch (item.kind) {
      case 'barn':
        drawBarn(ctx, x, GROUND_Y - 6, item.scale);
        break;
      case 'tree':
        drawTree(ctx, x, GROUND_Y - 8, item.scale, '#6b4a2b', item.color || '#a96b3c', item.leaf || '#897a32');
        break;
      case 'fence':
        drawFenceRun(ctx, x, GROUND_Y - 52, item.w, 52, 'rgba(112, 70, 38, 0.75)', 0.85);
        break;
      case 'hay':
        drawHayBale(ctx, x, GROUND_Y - 4, 108 * item.scale, 56 * item.scale);
        break;
      case 'pumpkin':
        drawPumpkin(ctx, x, GROUND_Y - 2, item.scale, item.rot || 0);
        break;
      case 'scarecrow':
        drawScarecrow(ctx, x, GROUND_Y - 2, item.scale);
        break;
      case 'corn':
        drawCornStalk(ctx, x, GROUND_Y - 2, item.scale, item.time || 0);
        break;
      case 'windmill':
        drawWindmill(ctx, x, GROUND_Y - 6, item.scale, item.time || 0);
        break;
      default:
        break;
    }
  }
}

export function drawBackdrop(ctx, game) {
  if (game.stage.id === 'kitchen') drawKitchenBackdrop(ctx, game);
  else if (game.stage.id === 'cornfield') drawCornfieldBackdrop(ctx, game);
  else drawFarmBackdrop(ctx, game);
}
