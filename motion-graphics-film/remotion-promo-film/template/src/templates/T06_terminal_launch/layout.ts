/* T06 world layouts (pure numbers, 1920×1080 world px per scene). The virtual camera re-frames each world; the
   caption layer is NOT in any world (fixed, lower-left LTR / lower-right RTL). Components and the plan read the
   same rects, so camera targets (snap onto the prompt, whip into a log row, teleport A → B) are exact. */
export type Rect = {x: number; y: number; w: number; h: number; r: number};
export const rect = (x: number, y: number, w: number, h: number, r = 12): Rect => ({x, y, w, h, r});
export const cx = (r: Rect) => r.x + r.w / 2;
export const cy = (r: Rect) => r.y + r.h / 2;

/* boot: terminal prompt, glyph cloud, pixel wordmark lockup */
export const BOOT = {
  promptY: 540,
  promptSize: 54,
  /** pixel wordmark cell (px): 9 letters × 6 cols − 1 = 53 cols → 53 × 21 ≈ 1113 px ≈ 58 % W; 7 rows = 147 px = 13.7 % H */
  cell: 21,
  iconSize: 150,
  iconGap: 44,
};

/* app: the window, the new-thread prompt box, the thread view after "send" */
export const APP = {
  win: rect(170, 150, 1580, 780, 16),
  sidebarW: 300,
  box: rect(660, 420, 900, 150, 14),
  boxThread: rect(610, 790, 1000, 104, 14),
  chipsY: 600,
  noteY: 646,
  bubble: rect(1150, 190, 560, 56, 12),
  logX: 560,
  logY: 300,
  logPitch: 44,
  /** where the whip lands: the log title row (world) */
  whipTarget: {x: 700, y: 300},
};
/** camera keys of the app world */
export const APP_CAM = {
  open: {x: 1110, y: 582, s: 1.6},
  snap: {x: 959, y: 623},
  wide: {x: 960, y: 640, s: 0.94},
};

/* diagram: runners (left), core tile (centre), session events (right), badges (bottom) */
export const DIAG = {
  rowX: 330,
  rowYs: [350, 490, 630],
  rowTextX: 410,
  tile: rect(790, 330, 320, 236, 6),
  tableX: 1250,
  tableValX: 1470,
  tableY: 292,
  tablePitch: 44,
  badgesY: 730,
};
export const DIAG_CAM = {
  /** whip landing: row 2's name centred at ×3.3 (matches the app's whip target on screen) */
  land: {x: 470, y: 490, s: 3.3},
  mid: {x: 790, y: 480, s: 1.25},
  wide: {x: 985, y: 520, s: 0.98},
};

/* teleport: split view, A = local panel, B = remote outline; hero slot = where B lands for the hero scene */
export const TELE = {
  a: rect(150, 250, 760, 470, 12),
  b: rect(1010, 250, 760, 470, 12),
  labelY: 222,
  heroSlot: rect(90, 120, 520, 322, 12),
  cols: 30,
  rows: 19,
};
export const TELE_CAM = {
  base: {x: 960, y: 500, s: 1.0},
  onB: {x: 1390, y: 480, s: 1.06},
  hero: {x: 960, y: 540, s: 1.0},
};

/* hero: char-built sphere + fan-out to 4 cards */
export const HERO = {
  sphere: {x: 1190, y: 338, r: 262},
  cardY: 690,
  cardW: 282,
  cardH: 124,
  cardXs: [620, 920, 1220, 1520],
};

export const QUEUE = {
  panel: rect(500, 240, 920, 540, 14),
  input: rect(530, 560, 860, 170, 12),
  pr: rect(1010, 256, 390, 44, 8),
};

export const TABLE = {
  win: rect(150, 150, 1620, 720, 14),
  rowY0: 318,
  pitch: 62,
  cli: rect(1150, 905, 620, 58, 10),
};
export const TABLE_CAM = {
  start: {x: 640, y: 390, s: 1.45},
  wide: {x: 960, y: 540, s: 1.0},
};

export const REPO = {
  panel: rect(250, 165, 1420, 650, 14),
  stamp: {x: 1290, y: 330},
  opt1: rect(880, 470, 740, 136, 12),
  opt2: rect(880, 626, 740, 116, 12),
};

export const END = {
  lockY: 470,
  urlY: 640,
  subY: 704,
};
