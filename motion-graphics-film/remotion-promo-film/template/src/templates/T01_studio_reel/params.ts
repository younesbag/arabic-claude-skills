/* T01 · studio_reel — the parameters (every visible string, colour, font, tempo, scene and the music file).
   Technique source: R01 (motion-refs analysis/R01/SPEC.md). NOTHING of R01's content is here: no studio mark, client
   UIs, mascots, coin design, third-party logos, copy lines or its 14 client palettes.
   Two parameter sets ship:
   - T01_DEFAULTS — neutral Arabic RTL placeholders (the starting point: the `reel20` preset, 8 scenes x
                    5 beats = about 21 s; replace every string with real, sourced content).
   - T01_REBUILD  — the acceptance clone: R01's shot order and lengths with neutral Latin placeholder copy, a generic
                    circle-square mark and palettes hue-shifted from anything in R01 (proves technique, not colour). */

export type Dir = 'rtl' | 'ltr';

/** one font family with its files (under public/). Every family needs Arabic + Latin files when dir is rtl. */
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};

/** one art direction. A film uses at most 3 of them (R01's 14 palettes are a client reel, not a brand film). */
export type Palette = {
  bg: string;
  /** cards / panels */
  surface: string;
  ink: string;
  inkSoft: string;
  /** the accent-then-settle colour, cursors, sliders, glows */
  accent: string;
  accent2: string;
  /** dark UI fill + the dark art direction's panels */
  dark: string;
  onDark: string;
};

/** an exit vector (px @1080p; s = scale delta; rz = degrees); x is mirrored in RTL by the plan */
export type Vec = {x?: number; y?: number; s?: number; rz?: number};

export type SceneKind = 'headline' | 'ui' | 'number' | 'shape' | 'form' | 'swap' | 'icons' | 'prompt' | 'object' | 'manifesto' | 'button' | 'logo';

type Base = {
  /** length in beats (default 5 = about 156 f at 114.9 BPM); every cut sits on a beat */
  beats?: number;
  /** which of `palettes` (default 0) */
  art?: number;
  /** the exit vector of the velocity-carried cut (default cycles up, right, down, push, left, roll) */
  carry?: Vec;
  /** how the scene leaves: 'carry' (exit-accelerate + enter-moving) . 'flood' (white circle) . 'both' */
  exit?: 'carry' | 'flood' | 'both';
};

export type Scene = Base &
  (
    | {kind: 'headline'; /** 3-6 words; ONE accent word (index) */ text: string; accentWord?: number}
    | {kind: 'ui'; /** `image` = a real capture (staticFile path) instead of the rebuilt placeholder UI */ title: string; rows: string[]; image?: string}
    | {kind: 'number'; /** the hero number (real, sourced), counted up from about 87 % of itself */ value: number; unit?: string; pill: string; card: {title: string; sub: string}}
    | {kind: 'shape'; /** caption chips swapped every 2 beats */ chips: string[]}
    | {kind: 'form'; /** headline with ONE glow word */ text: string; accentWord?: number; fields: string[]; slider: {label: string; from: number; to: number}}
    | {kind: 'swap'; /** the sentence before the name pill */ before: string; /** 2+ names swapped in an accelerating list */ names: string[]}
    | {kind: 'icons'; text: string; accentWord?: number; /** up to 8 icon labels */ labels?: string[]}
    | {kind: 'prompt'; /** typed into the box (whole words in Arabic) */ text: string; send: string}
    | {kind: 'object'; caption?: string}
    | {kind: 'manifesto'; /** 5+ words; tiles are inserted inline after word 2 and before the last word */ text: string; tiles: [string, string]}
    | {kind: 'button'; label: string; /** the mono line under it (url / short command) */ mono: string}
    | {kind: 'logo'; tagline: string}
  );

export type T01Props = {
  /** music tempo; cuts sit on this beat grid (R01 kick 114.9 BPM = beat 31.3 f). 100-130 */
  bpm: number;
  /** frame of the first downbeat */
  offsetF: number;
  dir: Dir;
  /** at most 3 art directions, referenced by `scene.art` */
  palettes: Palette[];
  fonts: {display: FontFam; body: FontFam; mono: FontFam};
  /** three labelled cursors (names + colours); used on the headline and UI scenes */
  cursors: {name: string; color: string}[];
  /** `mark`: staticFile path of the logo (svg/png), or 'placeholder' = generic circle-square mark */
  logo: {mark: string; wordmark: string};
  cta: {label: string; url: string};
  /** small label on rebuilt UI with demo data (truth rule), '' = none */
  demoLabel: string;
  scenes: Scene[];
  /** music file under public/ (rendered with the picture), null = picture only (mix with tools/cue_synth.py) */
  music: string | null;
};

/* ───────── fonts (files that ship with the engine; swap for IBM Plex etc. when present under public/fonts) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const tajawal = (ws: string[]): FontFam => ({
  family: 'Tajawal',
  files: ws.flatMap((w) => [
    {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
    {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
  ]),
});
export const T01_FONTS: T01Props['fonts'] = {display: tajawal(['400', '500', '700', '800']), body: tajawal(['400', '500', '700', '800']), mono: tajawal(['400', '500', '700', '800'])};

/* ───────── art directions (neutral placeholders — replace with the brand's, at most 3) ───────── */
export const ART_LIGHT: Palette = {bg: '#F3F4F7', surface: '#FFFFFF', ink: '#12151B', inkSoft: '#5B6572', accent: '#2F6BFF', accent2: '#FF8A4C', dark: '#0E1116', onDark: '#F4F6F8'};
export const ART_DARK: Palette = {bg: '#0A0D13', surface: '#161B25', ink: '#F2F5F8', inkSoft: '#98A3B3', accent: '#2FD4C4', accent2: '#F4BD4F', dark: '#05070B', onDark: '#FFFFFF'};
export const ART_COLOUR: Palette = {bg: '#231A57', surface: '#2E2470', ink: '#F7F5FF', inkSoft: '#BDB6E8', accent: '#FF6DB0', accent2: '#7DE4FF', dark: '#140F36', onDark: '#FFFFFF'};

/** three labelled cursors; the labels are placeholders — real teammate/tool names go here */
const CURSORS = [
  {name: 'Sam', color: '#FF6DB0'},
  {name: 'Robin', color: '#2FD4C4'},
  {name: 'Alex', color: '#F4BD4F'},
];

/* ───────── the acceptance clone (Latin, LTR): R01's shot order and lengths, neutral copy ───────── */
export const T01_REBUILD: T01Props = {
  bpm: 114.9,
  offsetF: 0,
  dir: 'ltr',
  palettes: [ART_LIGHT, ART_DARK, ART_COLOUR],
  fonts: T01_FONTS,
  cursors: CURSORS,
  logo: {mark: 'placeholder', wordmark: 'Wordmark'},
  cta: {label: 'Get started', url: 'example.com'},
  demoLabel: '',
  scenes: [
    {kind: 'headline', beats: 3, art: 0, text: 'Build it together, live', accentWord: 2},
    {kind: 'ui', beats: 3, art: 0, title: 'Overview', rows: ['First row label', 'Second row label', 'Third row label', 'Fourth row label']},
    {kind: 'number', beats: 4, art: 0, value: 100, unit: '%', pill: 'Short pill', card: {title: 'Second card', sub: 'One short line of detail'}},
    {kind: 'shape', beats: 5, art: 2, chips: ['First caption', 'Second caption', 'Third caption']},
    {kind: 'form', beats: 7, art: 1, text: 'Pick a value, watch it glow', accentWord: 3, fields: ['First field', 'Second field'], slider: {label: 'Amount', from: 0, to: 80}},
    {kind: 'swap', beats: 5, art: 0, before: 'Connect your tool with', names: ['First name', 'Second name', 'Third name', 'Fourth name', 'Fifth name', 'Sixth name']},
    {kind: 'icons', beats: 4, art: 1, text: 'One place for every tool', accentWord: 3, labels: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']},
    {kind: 'prompt', beats: 5, art: 0, text: 'Write the whole request here exactly as the user types it', send: 'Send'},
    {kind: 'object', beats: 5, art: 2, caption: 'Object caption'},
    {kind: 'manifesto', beats: 6, art: 0, text: 'A short line between two cards then the ending', tiles: ['A', 'B']},
    {kind: 'button', beats: 3, art: 1, label: 'Try it free', mono: 'example.com'},
    {kind: 'logo', beats: 6, art: 1, tagline: 'The short brand line'},
  ],
  music: null,
};

/* ───────── the Arabic template default: preset `reel20` (shots 1, 3, 5, 7, 9, 12, 14, 15; 8 scenes x 5 beats) ───────── */
export const T01_DEFAULTS: T01Props = {
  ...T01_REBUILD,
  dir: 'rtl',
  cta: {label: 'ابدأ الآن', url: 'example.com'},
  demoLabel: 'عرض توضيحي',
  logo: {mark: 'placeholder', wordmark: 'العلامة'},
  scenes: [
    {kind: 'headline', art: 0, text: 'عنوان قصير بكلمة لافتة', accentWord: 3},
    {kind: 'number', art: 0, value: 100, unit: '٪', pill: 'شارة قصيرة', card: {title: 'بطاقة ثانوية', sub: 'سطر وصف قصير للتفصيل'}},
    {kind: 'form', art: 1, text: 'اختر قيمة وشاهدها تضيء', accentWord: 3, fields: ['الحقل الأول', 'الحقل الثاني'], slider: {label: 'المقدار', from: 0, to: 80}},
    {kind: 'swap', art: 0, before: 'اربط أداتك مع', names: ['الاسم الأول', 'الاسم الثاني', 'الاسم الثالث', 'الاسم الرابع', 'الاسم الخامس', 'الاسم السادس']},
    {kind: 'prompt', art: 0, text: 'اكتب هنا الطلب كاملاً كما يكتبه المستخدم في الخانة', send: 'إرسال'},
    {kind: 'manifesto', art: 2, text: 'جملة قصيرة بين بطاقتين ثم خاتمة', tiles: ['أ', 'ب']},
    {kind: 'button', art: 1, label: 'ابدأ الآن', mono: 'example.com'},
    {kind: 'logo', art: 1, tagline: 'سطر العلامة القصير'},
  ],
};
