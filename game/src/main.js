// Boot: wire the canvas, controls and sound, honour ?shot= for the hand-in
// renders, then run the update/draw loop.

import { Game } from './game.js';
import { Controls } from './input.js';
import { SoundKit } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: false });
const params = new URLSearchParams(window.location.search);
const parsedSeed = Number(params.get('seed'));
const seed = Number.isFinite(parsedSeed) && parsedSeed > 0 ? Math.floor(parsedSeed) : 1;

const controls = new Controls(canvas);
const sound = new SoundKit();
controls.firstGesture = () => sound.unlock();

const game = new Game(ctx, controls, sound, seed);
window.gobbleDash = game;

const shot = params.get('shot');
if (shot === 'start' || shot === 'play' || shot === 'end') {
  applyShot(game, shot);
  game.frozen = true;
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  game.resize(window.innerWidth, window.innerHeight, dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  game.update(dt);
  game.render();
  controls.endFrame();
  requestAnimationFrame(frame);
}

window.addEventListener('pointerdown', () => canvas.focus());
canvas.focus();
requestAnimationFrame(frame);
