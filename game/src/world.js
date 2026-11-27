// Builds the whole run once from a seed, then answers questions about it:
// what the turkey is standing in, what it just hit, and where it is safe to
// be dropped back after a catch. Obstacles never depend on frame timing.

import { GROUND_Y, STAGES, FINISH_X, OVEN, PLAYER_X } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAYOUTS = [
  [
    { kind: 'fence', at: 720 },
    { kind: 'mud', at: 1250 },
    { kind: 'hay', at: 1780 },
    { kind: 'bush', at: 2320 },
    { kind: 'beam', at: 2820 },
    { kind: 'fence', at: 3280 },
  ],
  [
    { kind: 'hay', at: 480 },
    { kind: 'branch', at: 1040 },
    { kind: 'thicket', at: 1640 },
    { kind: 'mud', at: 2180 },
    { kind: 'hay', at: 2680 },
    { kind: 'fence', at: 3160 },
  ],
  [
    { kind: 'stool', at: 420 },
    { kind: 'pots', at: 920 },
    { kind: 'knife', at: 1160 },
    { kind: 'spill', at: 1440 },
    { kind: 'knife', at: 1710 },
    { kind: 'nook', at: 1980 },
    { kind: 'table', at: 3200 },
    { kind: 'knife', at: 3470 },
  ],
];

function solid(kind, x, w, h, extra = {}) {
  return { kind, x, w, h, y: GROUND_Y, solid: true, ...extra };
}

function overhang(kind, x, w, extra = {}) {
  return { kind, x, w, h: 120, y: GROUND_Y, overhang: true, ...extra };
}

function cover(kind, x, w, extra = {}) {
  return { kind, x, w, h: 78, y: GROUND_Y, cover: true, ...extra };
}

function addCornArc(track, f, rng) {
  const count = 4;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    track.corn.push({
      x: f.x + 8 + (f.w - 16) * t,
      y: GROUND_Y - f.h - 42 - Math.sin(Math.PI * t) * 58,
      taken: false,
      phase: rng() * 6,
    });
  }
}

function addCornLine(track, x, w, y, rng, count = 3) {
  for (let i = 0; i < count; i++) {
    track.corn.push({
      x: x + (w / Math.max(1, count - 1)) * i,
      y,
      taken: false,
      phase: rng() * 6,
    });
  }
}

function makeFeature(kind, x, rng, stageIdx) {
  if (kind === 'fence') return solid(kind, x, 44 + rng() * 16, 62 + rng() * 8);
  if (kind === 'hay') return solid(kind, x, 92 + rng() * 22, 70 + rng() * 12);
  if (kind === 'mud') return { kind: 'mud', x, w: 130 + rng() * 60, y: GROUND_Y, slow: true };
  if (kind === 'bush') return cover('bush', x, 180 + rng() * 50, { variant: 0 });
  if (kind === 'beam') return overhang('beam', x, 230 + rng() * 40);
  if (kind === 'branch') return overhang('branch', x, 220 + rng() * 50);
  if (kind === 'thicket') return cover('thicket', x, 190 + rng() * 50, { variant: 1 });
  if (kind === 'stool') return solid('stool', x, 66 + rng() * 18, 54 + rng() * 8);
  if (kind === 'pots') return solid('pots', x, 74 + rng() * 16, 74 + rng() * 10);
  if (kind === 'spill') return { kind: 'spill', x, w: 140 + rng() * 50, y: GROUND_Y, slow: true };
  if (kind === 'table') return overhang('table', x, 250 + rng() * 40);
  if (kind === 'nook') return cover('nook', x, 220 + rng() * 40);
  if (kind === 'knife') {
    return { kind: 'knife', x, w: 34, state: 'idle', timer: 0, y: -80, spin: 0 };
  }
  return null;
}

function generateStage(track, stageIdx, rng) {
  const stage = STAGES[stageIdx];
  const layout = LAYOUTS[stageIdx];

  if (stageIdx === 2) {
    const ovenX = stage.start + 2400;
    const oven = {
      kind: 'oven',
      x: ovenX,
      w: OVEN.width,
      h: OVEN.height,
      y: GROUND_Y,
      offset: rng() * OVEN.cycle,
      phase: 0,
      lastCycle: -1,
    };
    track.features.push(oven);
    track.ovens.push(oven);
    track.ovenX = ovenX;
  }

  for (const entry of layout) {
    const x = stage.start + entry.at + (rng() - 0.5) * 46;
    const feature = makeFeature(entry.kind, x, rng, stageIdx);
    if (!feature) continue;
    track.features.push(feature);

    if (feature.solid) {
      addCornArc(track, feature, rng);
    } else if (feature.overhang) {
      addCornLine(track, feature.x + 30, feature.w - 60, GROUND_Y - 34, rng, 4);
    } else if (feature.cover) {
      addCornLine(track, feature.x + 40, feature.w - 80, GROUND_Y - 40, rng, 3);
    } else if (feature.slow) {
      addCornLine(track, feature.x + 10, feature.w - 20, GROUND_Y - 34, rng, 3);
    }
    if (feature.kind === 'knife') track.knives.push(feature);

    if (rng() < 0.6) {
      addCornLine(track, feature.x + feature.w + 150, 120, GROUND_Y - 36, rng, 3);
    }
  }

  // one golden feather per stage, placed high but reachable
  let featherX = stage.start + 1550 + rng() * 600;
  for (const f of track.features) {
    if (Math.abs(f.x + f.w / 2 - featherX) < 240 && (f.solid || f.overhang)) featherX += 300;
  }
  track.feathers.push({ x: featherX, y: GROUND_Y - 205, taken: false, phase: rng() * 6 });
}

function scatterScenery(track, rng) {
  for (let stageIdx = 0; stageIdx < STAGES.length; stageIdx++) {
    const stage = STAGES[stageIdx];
    if (stageIdx === 2) continue;
    for (let anchor = stage.start - 300; anchor < stage.end + 900; anchor += 430) {
      const roll = rng();
      const screen = rng() * 1000 - 100;
      if (stageIdx === 0) {
        if (roll < 0.24) {
          track.scenery.push({ kind: 'tree', x: (anchor + 100) * 0.56 + screen * 0.4, depth: 0.56, scale: 0.9 + rng() * 0.5, color: '#a96b3c', leaf: rng() > 0.5 ? '#8d7a34' : '#a8742f' });
        } else if (roll < 0.4) {
          track.scenery.push({ kind: 'barn', x: (anchor + 250) * 0.42 + screen * 0.3, depth: 0.42, scale: 0.85 + rng() * 0.25 });
        } else if (roll < 0.62) {
          track.scenery.push({ kind: 'fence', x: (anchor + 40) * 0.74 + screen * 0.6, depth: 0.74, w: 200 + rng() * 90 });
        } else if (roll < 0.8) {
          track.scenery.push({ kind: 'hay', x: (anchor + 80) * 0.88 + screen * 0.7, depth: 0.88, scale: 0.8 + rng() * 0.35 });
        } else {
          track.scenery.push({ kind: 'pumpkin', x: (anchor + 120) * 0.92 + screen * 0.8, depth: 0.92, scale: 0.8 + rng() * 0.5, rot: rng() * 0.4 - 0.2 });
        }
      } else {
        if (roll < 0.38) {
          track.scenery.push({ kind: 'corn', x: (anchor + 60) * 0.62 + screen * 0.5, depth: 0.62, scale: 0.85 + rng() * 0.45, time: rng() * 6 });
        } else if (roll < 0.58) {
          track.scenery.push({ kind: 'tree', x: (anchor + 140) * 0.55 + screen * 0.4, depth: 0.55, scale: 0.8 + rng() * 0.4, color: '#8f5d32', leaf: '#b98232' });
        } else if (roll < 0.72) {
          track.scenery.push({ kind: 'scarecrow', x: (anchor + 100) * 0.82 + screen * 0.6, depth: 0.82, scale: 0.8 + rng() * 0.3 });
        } else if (roll < 0.86) {
          track.scenery.push({ kind: 'fence', x: (anchor + 50) * 0.76 + screen * 0.6, depth: 0.76, w: 220 + rng() * 80 });
        } else {
          track.scenery.push({ kind: 'hay', x: (anchor + 120) * 0.9 + screen * 0.7, depth: 0.9, scale: 0.75 + rng() * 0.3 });
        }
      }
    }
  }
  // a lone windmill or two on the far hill
  track.scenery.push({ kind: 'windmill', x: 1800 * 0.28, depth: 0.28, scale: 0.9, time: 0.5 });
  track.scenery.push({ kind: 'windmill', x: 5400 * 0.28, depth: 0.28, scale: 0.75, time: 1.7 });
}

export function generateTrack(seed = 1) {
  const rng = mulberry32(seed * 9973 + 17);
  const track = {
    seed,
    features: [],
    corn: [],
    feathers: [],
    scenery: [],
    knives: [],
    ovens: [],
    ovenX: null,
    ovenNook: false,
  };
  for (let s = 0; s < STAGES.length; s++) generateStage(track, s, rng);
  track.features.push({ kind: 'gate', x: FINISH_X - 190, w: 240, y: GROUND_Y });
  track.features.sort((a, b) => a.x - b.x);
  scatterScenery(track, rng);
  return track;
}

export function stageIndexAt(x) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (x >= STAGES[i].start) return i;
  }
  return 0;
}

export function stageProgress(x) {
  const i = stageIndexAt(x);
  const stage = STAGES[i];
  return Math.max(0, Math.min(1, (x - stage.start) / (stage.end - stage.start)));
}

export function ovenPhase(oven, clock) {
  const t = (((clock + oven.offset) % OVEN.cycle) + OVEN.cycle) % OVEN.cycle;
  if (t < OVEN.warnAt) return 0;
  if (t < OVEN.flareAt) return 1;
  if (t < OVEN.coolAt) return 2;
  return 3;
}

export function updateHazards(track, game, dt) {
  for (const knife of track.knives) {
    if (knife.state === 'idle') {
      if (game.player.worldX > knife.x - 560) {
        knife.state = 'warn';
        knife.timer = 0.78;
        game.onKnifeWarn(knife);
      }
    } else if (knife.state === 'warn') {
      knife.timer -= dt;
      if (knife.timer <= 0) {
        knife.state = 'fall';
        knife.timer = 0.32;
        game.onKnifeDrop(knife);
      }
    } else if (knife.state === 'fall') {
      knife.timer -= dt;
      knife.spin += dt * 15;
      knife.y = -70 + (GROUND_Y - 18 + 70) * (1 - Math.max(0, knife.timer) / 0.32);
      if (knife.timer <= 0) {
        knife.state = 'stuck';
        knife.timer = 1.15;
        knife.y = GROUND_Y - 18;
        game.onKnifeLand(knife);
      }
    } else if (knife.state === 'stuck') {
      knife.timer -= dt;
      if (knife.timer <= 0) knife.state = 'done';
    }
  }

  for (const oven of track.ovens) {
    const phase = ovenPhase(oven, game.clock);
    if (phase !== oven.phase) {
      if (phase === 2 && game.near(oven.x, 700)) game.onOvenFlare(oven);
      oven.phase = phase;
    }
  }
}

export function knifeDanger(knife) {
  return knife.state === 'fall' || knife.state === 'stuck';
}

export function coverAt(track, x) {
  for (const f of track.features) {
    if (f.cover && x > f.x + 18 && x < f.x + f.w - 14) return f;
  }
  return null;
}

export function contact(track, player) {
  const left = player.worldX - 17;
  const right = player.worldX + 17;
  const top = player.y - player.height();
  const result = { solid: null, overhang: null, slow: null, knife: null, oven: null };

  for (const f of track.features) {
    if (f.kind === 'oven') {
      if (player.worldX > f.x + 20 && player.worldX < f.x + f.w - 15) result.oven = f;
      continue;
    }
    if (f.kind === 'gate') continue;
    if (f.solid) {
      if (right > f.x && left < f.x + f.w && player.y > GROUND_Y - f.h + 6) {
        result.solid = f;
        break;
      }
    } else if (f.slow) {
      if (right > f.x && left < f.x + f.w && player.y > GROUND_Y - 12) result.slow = f;
    } else if (f.overhang) {
      const barTop = GROUND_Y - 128;
      const barBottom = GROUND_Y - 72;
      if (right > f.x && left < f.x + f.w && player.y > barTop && top < barBottom) {
        result.overhang = f;
        break;
      }
    }
  }

  for (const k of track.knives) {
    if (!knifeDanger(k)) continue;
    if (Math.abs(player.worldX - k.x) < 30 && player.y > GROUND_Y - 52) {
      result.knife = k;
      break;
    }
  }
  return result;
}

export function pickups(track, player) {
  const px = player.worldX;
  const py = player.y - 48;
  const got = { corn: 0, feather: 0 };
  for (const c of track.corn) {
    if (c.taken) continue;
    if (Math.abs(c.x - px) < 34 && Math.abs(c.y - py) < 52) {
      c.taken = true;
      got.corn++;
    }
  }
  for (const f of track.feathers) {
    if (f.taken) continue;
    if (Math.abs(f.x - px) < 42 && Math.abs(f.y - (player.y - 50)) < 70) {
      f.taken = true;
      got.feather++;
    }
  }
  return got;
}

export function safeRespawn(track, target) {
  let x = Math.max(260, target);
  for (let attempt = 0; attempt < 24; attempt++) {
    let clear = true;
    for (const f of track.features) {
      if (f.kind === 'gate') continue;
      const near = Math.abs(f.x + f.w / 2 - x) < 260 || (x > f.x - 120 && x < f.x + f.w + 120);
      if (!near) continue;
      if (f.solid || f.overhang || f.kind === 'oven') {
        clear = false;
        break;
      }
    }
    if (clear) {
      for (const k of track.knives) {
        if (Math.abs(k.x - x) < 260 && k.state !== 'done') {
          clear = false;
          break;
        }
      }
    }
    if (clear) return x;
    x -= 110;
    if (x < 200) return 260;
  }
  return Math.max(200, target);
}

export function resetDynamic(track, playerX) {
  for (const k of track.knives) {
    if (k.state !== 'done' && Math.abs(k.x - playerX) < 760) {
      k.state = 'done';
      k.timer = 0;
      k.y = -80;
    }
  }
}

export function cameraTarget(playerX) {
  return playerX - PLAYER_X;
}

