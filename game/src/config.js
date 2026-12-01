// NEON BREAKOUT — tuning, level maps, power-up and shop definitions.
// All numbers are in the game's own 900 x 620 cabinet space.

const CFG = {
  width: 900,
  height: 620,
  paddleY: 580,
  paddleW: 112,
  paddleH: 14,
  paddleSpeed: 640,
  ballR: 8,
  ballBaseSpeed: 430,
  ballSpeedPerLevel: 34,
  ballMaxSpeed: 660,
  brickW: 68,
  brickH: 26,
  brickGapX: 4,
  brickGapY: 4,
  brickX0: 18,
  brickY0: 92,
  cols: 12,
  dropChance: 0.16,
  dropSpeed: 150,
  laserIntervalMs: 420,
  boltSpeed: 760,
  maxLives: 5,
  startLives: 3,
  widenSecs: 12,
  slowSecs: 12,
  laserSecs: 10,
  clearDelayMs: 1900,
  shakeDecay: 0.88,
};

// One character per cell: '1'..'3' breakable brick hit points, 'S' steel,
// 'E' explosive, '.' empty. Every row is exactly CFG.cols characters.
const LEVELS = [
  {
    name: 'FIRST LIGHT',
    rows: [
      '111111111111',
      '1..........1',
      '111111111111',
      '.1111111111.',
      '..1......1..',
      '..11111111..',
    ],
  },
  {
    name: 'CHEVRON',
    rows: [
      '.....11.....',
      '....1111....',
      '...111111...',
      '..11111111..',
      '.1111111111.',
      '111111111111',
      '.1E111111E1.',
      '..11111111..',
    ],
  },
  {
    name: 'FORTRESS',
    rows: [
      'S1111111111S',
      'S.11111111.S',
      'S..111111..S',
      '...111111...',
      '..1E1111E1..',
      '..11111111..',
      '.11......11.',
      '.1111111111.',
    ],
  },
  {
    name: 'CROSSFIRE',
    rows: [
      '1...11...1..',
      '.1..11..1...',
      '..1.11.1....',
      '111111111111',
      'E1111111111E',
      '111111111111',
      '..1.11.1....',
      '.1..11..1...',
      '1...11...1..',
    ],
  },
  {
    name: 'NEON CORE',
    rows: [
      'S111E1111E11S',
      '111111111111',
      '1E11111111E1',
      '111S1111S111',
      '111111111111',
      '.11E1111E11.',
      '..11111111..',
      '...1....1...',
    ],
  },
];

// Falling power-ups: key, label, colour, what it does, how long it lasts (0 = instant).
const POWERS = {
  W: { key: 'W', label: '加宽', color: '#37e0ff', secs: 12, blurb: '挡板加宽 12 秒' },
  M: { key: 'M', label: '多球', color: '#ff5ce1', secs: 0, blurb: '立刻分裂出两个球' },
  L: { key: 'L', label: '激光', color: '#ffe14d', secs: 10, blurb: '挡板自动发射激光 10 秒' },
  S: { key: 'S', label: '减速', color: '#7dff6a', secs: 12, blurb: '球速降低 12 秒' },
  P: { key: 'P', label: '加命', color: '#ff8a5c', secs: 0, blurb: '生命 +1（最多 5 条）' },
  H: { key: 'H', label: '护盾', color: '#b78cff', secs: 0, blurb: '底部护盾，救一次掉落的球' },
};

// Shop stock, in the order the inventory bar shows them (keys 1-5).
const SHOP = [
  { key: 'W', price: 1 },
  { key: 'S', price: 1 },
  { key: 'L', price: 2 },
  { key: 'M', price: 2 },
  { key: 'H', price: 2 },
];

const REVIVE_COST = 3;

// Brick face colours by remaining hit points; steel and explosive get their own.
const BRICK_FILL = {
  1: '#19c8f5',
  2: '#ff5ce1',
  3: '#ffb02e',
  S: '#8d9bb5',
  E: '#ff4d6d',
};

const SAVE_KEY = 'neon-breakout-save-v1';
