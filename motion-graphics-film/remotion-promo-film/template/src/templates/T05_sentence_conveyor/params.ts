/* T05 · sentence_conveyor — a TECHNIQUE KIT of reusable blocks (measured on R05, motion-refs analysis/R05/SPEC.md),
   NOT R05's sequence. Usage restriction from R05's studio (SPEC §7.3): a film uses AT MOST 3 of the SIGNATURE blocks,
   in its own order, with its own palette/type/narrative; the composer throws when a film exceeds the budget.
   NOTHING of R05's brand, mark, copy, palette pairing or block order is here. Code-only: not rendered, not
   acceptance-tested. Two compositions ship: `T05` (a short demo film using 3 signature blocks in a NEW order) and
   `T05-Kit` (every block once, in isolation — an instrument gallery for checking blocks; kit mode, never published). */

export type Dir = 'rtl' | 'ltr';
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};

export type Palette = {
  /** flat ground (R05 warm off-white; a film brings its own) */
  bg: string;
  ink: string;
  /** "new" state colour: words enter in it and dry to ink over 19–25 f; pills and discs are filled with it */
  accent: string;
  /** "pressed" state colour (R05: interaction blue) */
  state2: string;
  /** soft tint of the radial-gradient reveal (accent → tint → bg) */
  tint: string;
  /** text on accent fills */
  onAccent: string;
  /** inactive rows / hairlines */
  mute: string;
};

/** a token of a sentence: a word, a pill (accent fill, onAccent text), an icon (placeholder glyph index — licensed
 *  icons replace `Glyph` in ui.tsx), or the plus disc */
export type Tok = {kind: 'word'; text: string} | {kind: 'pill'; text: string} | {kind: 'icon'; glyph: number} | {kind: 'plus'};

/** how a block is used: signature blocks count against the ≤ 3 budget (see SIGNATURE) */
export type BlockSpec =
  | {kind: 'opener'; a: string; b: string; dur?: number}
  | {kind: 'pullBack'; a: string; b: string; pill: string; dur?: number}
  | {kind: 'conveyor'; tokens: Tok[]; every?: number[]; dur?: number}
  | {kind: 'handOff'; tokens: Tok[]; hero: number; dur?: number}
  | {kind: 'click'; flipAt?: number; dur?: number}
  | {kind: 'burst'; n?: number; counter: {from: number; to: number; label: string}; dur?: number}
  | {kind: 'focusRail'; rows: string[]; chips: string[]; steps?: number; dur?: number}
  | {kind: 'planeToTile'; word: string; word2: string; tiles?: number; dur?: number}
  | {kind: 'wreath'; word: string; n?: number; dur?: number}
  | {kind: 'gradientQuestion'; a: string; b: string; pill: string; dur?: number}
  | {kind: 'retype'; old: string; typed: string[]; pill: string; dur?: number}
  | {kind: 'leanHold'; tokens: Tok[]; dur?: number}
  | {kind: 'morphToMark'; dur?: number}
  | {kind: 'lockup'; wordmark: string; dur?: number};
export type BlockKind = BlockSpec['kind'];

/** R05-signature blocks (SPEC §7.3): at most 3 per film. The generic ones (opener, pullBack, handOff, leanHold, lockup)
 *  are ordinary motion grammar and unlimited. morphToMark is signature because R05's pill → mark morph is its authored logo move. */
export const SIGNATURE: BlockKind[] = ['conveyor', 'click', 'burst', 'focusRail', 'planeToTile', 'wreath', 'gradientQuestion', 'retype', 'morphToMark'];
export const SIGNATURE_BUDGET = 3;

export type T05Props = {
  /** music tempo (R05 90–110, uncertain 89.1). The 3–4 structural hinges (state flip, rail start, morph) sit on downbeats */
  bpm: number;
  offsetF: number;
  dir: Dir;
  palette: Palette;
  fonts: {sans: FontFam};
  /** the ordered blocks of the film */
  blocks: BlockSpec[];
  /** kit mode: no signature budget (the gallery only) */
  kit: boolean;
  /** the mark, SVG path data in a 100×100 box, or 'placeholder' (generic disc-over-bars) */
  mark: string;
  /** CTA/footer text under the lockup ('' = none) */
  footer: string;
  /** small label on rebuilt demo UI (truth rule), '' = none */
  demoLabel: string;
  music: string | null;
};

const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
/** Tajawal ships in public/fonts (400/500/700/800): regular for copy (R05 uses ~400), 700 for pills */
export const T05_FONTS: T05Props['fonts'] = {
  sans: {
    family: 'Tajawal',
    files: ['400', '500', '700', '800'].flatMap((w) => [
      {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
      {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
    ]),
  },
};

/** neutral palette with R05's LUMA structure (light flat ground, black ink, ONE saturated accent, a second state
 *  colour, soft tint), hues rotated ≥ 90° from R05's red/blue */
export const DEFAULT_PALETTE: Palette = {
  bg: '#F1F4EE',
  ink: '#101410',
  accent: '#0F9D8A',
  state2: '#B8409A',
  tint: '#A8DCCF',
  onAccent: '#FFFFFF',
  mute: '#BCC4BC',
};

const w = (text: string): Tok => ({kind: 'word', text});
const p = (text: string): Tok => ({kind: 'pill', text});
const ic = (glyph: number): Tok => ({kind: 'icon', glyph});

/** the demo film's blocks — R05's generic blocks + THREE signature blocks (conveyor, focusRail, retype) in a new
 *  order: opener → pullBack → focusRail → conveyor → handOff → retype → leanHold → lockup. Arabic placeholders. */
export const DEMO_BLOCKS_AR: BlockSpec[] = [
  {kind: 'opener', a: 'الكلمات', b: 'تتحرك'},
  {kind: 'pullBack', a: 'الكلمات', b: 'تتحرك', pill: 'معاً'},
  {kind: 'focusRail', rows: ['الفكرة الأولى', 'الفكرة الثانية', 'الفكرة الثالثة', 'الفكرة الرابعة', 'الفكرة الخامسة'], chips: ['أداة', 'مصدر', 'خطوة', 'نتيجة', 'قرار'], steps: 4},
  {kind: 'conveyor', tokens: [w('نجمع'), ic(0), p('الأدوات'), w('مع'), w('البيانات'), {kind: 'plus'}]},
  {kind: 'handOff', tokens: [w('نجمع'), ic(0), p('الأدوات'), w('مع'), w('البيانات'), {kind: 'plus'}], hero: 5},
  {kind: 'retype', old: 'سطر قديم يُحذف', typed: ['سطر', 'جديد', 'يُكتب'], pill: 'الآن'},
  {kind: 'leanHold', tokens: [w('سطر'), w('جديد'), w('يُكتب'), p('الآن')]},
  {kind: 'lockup', wordmark: 'العلامة'},
];
export const DEMO_BLOCKS_EN: BlockSpec[] = [
  {kind: 'opener', a: 'Words', b: 'move.'},
  {kind: 'pullBack', a: 'Words', b: 'move.', pill: 'together'},
  {kind: 'focusRail', rows: ['First idea here', 'Second idea here', 'Third idea here', 'Fourth idea here', 'Fifth idea here'], chips: ['tool', 'source', 'step', 'result', 'call'], steps: 4},
  {kind: 'conveyor', tokens: [w('We'), ic(0), p('connect'), w('with'), w('your'), w('data'), {kind: 'plus'}]},
  {kind: 'handOff', tokens: [w('We'), ic(0), p('connect'), w('with'), w('your'), w('data'), {kind: 'plus'}], hero: 6},
  {kind: 'retype', old: 'an old line goes', typed: ['a', 'new', 'line'], pill: 'now'},
  {kind: 'leanHold', tokens: [w('a'), w('new'), w('line'), p('now')]},
  {kind: 'lockup', wordmark: 'Wordmark'},
];

/** every block once, in isolation (kit mode) */
export const KIT_BLOCKS_EN: BlockSpec[] = [
  {kind: 'opener', a: 'Words', b: 'move.'},
  {kind: 'pullBack', a: 'Words', b: 'move.', pill: 'together'},
  {kind: 'conveyor', tokens: [w('We'), ic(1), p('connect'), w('with'), ic(2), {kind: 'plus'}]},
  {kind: 'handOff', tokens: [w('We'), ic(1), p('connect'), w('with'), ic(2), {kind: 'plus'}], hero: 5},
  {kind: 'click'},
  {kind: 'burst', n: 25, counter: {from: 244, to: 450, label: 'items'}},
  {kind: 'focusRail', rows: ['Row one', 'Row two', 'Row three', 'Row four', 'Row five', 'Row six'], chips: ['a', 'b', 'c', 'd', 'e', 'f'], steps: 5},
  {kind: 'planeToTile', word: 'And', word2: 'many', tiles: 5},
  {kind: 'wreath', word: 'More', n: 28},
  {kind: 'gradientQuestion', a: 'What', b: 'are', pill: 'you'},
  {kind: 'retype', old: 'an old line goes', typed: ['a', 'new', 'line'], pill: 'now'},
  {kind: 'leanHold', tokens: [w('a'), w('new'), w('line'), p('now')]},
  {kind: 'morphToMark'},
  {kind: 'lockup', wordmark: 'Wordmark'},
];

export const T05_DEFAULTS: T05Props = {
  bpm: 100,
  offsetF: 0,
  dir: 'rtl',
  palette: DEFAULT_PALETTE,
  fonts: T05_FONTS,
  blocks: DEMO_BLOCKS_AR,
  kit: false,
  mark: 'placeholder',
  footer: '',
  demoLabel: '',
  music: null,
};

/** the same demo with neutral Latin copy, LTR (direction check / acceptance rebuild) */
export const T05_REBUILD: T05Props = {...T05_DEFAULTS, dir: 'ltr', blocks: DEMO_BLOCKS_EN};
/** the instrument gallery: every block once, Latin LTR, kit mode */
export const T05_KIT: T05Props = {...T05_DEFAULTS, dir: 'ltr', blocks: KIT_BLOCKS_EN, kit: true};
