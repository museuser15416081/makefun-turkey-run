// Tuning and palettes for Gobble Dash. Everything the feel depends on lives here,
// so a run can be rebalanced without touching the drawing or the rules.

export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 650;
export const PLAYER_X = 340;

export const PHYSICS = {
  gravity: 2050,
  jumpSpeed: 790,
  holdGravity: 0.5,
  fastFall: 2600,
  maxFall: 1450,
  standHeight: 88,
  duckHeight: 44,
  halfWidth: 17,
  coyote: 0.1,
  jumpBuffer: 0.14,
  dashTime: 0.34,
  dashCooldown: 2.9,
  dashBoost: 2.4,
  dashInvuln: 0.5,
};

export const TUNING = {
  lives: 3,
  startGap: 58,
  maxGap: 100,
  cornPoints: 25,
  featherPoints: 500,
  mudSlow: 0.56,
  mudGapLoss: 6.5,
  stumbleGapLoss: 17,
  knifeGapLoss: 14,
  ovenGapLoss: 21,
  hideGapGain: 13,
  hideGapCap: 92,
  catchPushBack: 820,
  respawnGap: 56,
  featherBoostTime: 1.7,
  featherInvuln: 1.3,
  distancePerMeter: 18,
  scorePerPixel: 0.07,
};

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    tagline: 'Golden hour. Run for your stuffing.',
    start: 0,
    end: 3600,
    baseSpeed: 315,
    ramp: 48,
    cleanGain: 2.7,
    palette: {
      skyTop: '#ffd68c',
      skyBottom: '#f2965a',
      sun: '#fff4c9',
      hillFar: '#d4a06a',
      hillNear: '#a96d43',
      ground: '#8a5a31',
      groundTop: '#c78c4b',
      groundDark: '#6f4524',
      grass: '#8b8c3c',
      accent: '#b5422c',
      haze: '#f8cf97',
    },
  },
  {
    id: 'cornfield',
    name: 'THE CORNFIELD',
    tagline: 'Tall stalks, short tempers.',
    start: 3600,
    end: 7200,
    baseSpeed: 352,
    ramp: 54,
    cleanGain: 2.2,
    palette: {
      skyTop: '#f8d083',
      skyBottom: '#e19b56',
      sun: '#ffeeb8',
      hillFar: '#c8955b',
      hillNear: '#946634',
      ground: '#7b542c',
      groundTop: '#bf924a',
      groundDark: '#5f3f20',
      grass: '#9a8b31',
      accent: '#a83f26',
      haze: '#f4c789',
    },
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    tagline: 'Everything in here wants you roasted.',
    start: 7200,
    end: 11200,
    baseSpeed: 386,
    ramp: 56,
    cleanGain: 1.8,
    palette: {
      skyTop: '#3b2b32',
      skyBottom: '#8a4b38',
      sun: '#ffc371',
      hillFar: '#6b4534',
      hillNear: '#482c24',
      ground: '#8a5c3d',
      groundTop: '#e8d6b1',
      groundDark: '#4a2e1f',
      grass: '#6b4a30',
      accent: '#a82f24',
      haze: '#e6b981',
    },
  },
];

export const FINISH_X = STAGES[STAGES.length - 1].end;
export const TOTAL_DISTANCE = Math.round(FINISH_X / TUNING.distancePerMeter);

export const OVEN = {
  cycle: 3.4,
  warnAt: 1.7,
  flareAt: 2.2,
  coolAt: 2.9,
  width: 460,
  height: 250,
};

export const COLORS = {
  cream: '#fff4dc',
  ink: '#2a1a12',
  inkSoft: '#4a2d1e',
  gold: '#ffc94a',
  red: '#c53a2b',
  green: '#6c8b3a',
  plum: '#5a2f3d',
  shadow: 'rgba(38, 20, 10, 0.32)',
};

export const FONTS = {
  display: 'Georgia, "DejaVu Serif", "Times New Roman", serif',
  ui: '"Trebuchet MS", "DejaVu Sans", "Segoe UI", sans-serif',
  mono: '"DejaVu Sans Mono", "Courier New", monospace',
};
