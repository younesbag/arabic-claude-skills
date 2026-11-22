/* T09 · paper_collage — the parameters (every visible string, colour, font, image, tempo and the music file).
   Technique source: R09 (motion-refs analysis/R09/SPEC.md): die-cut stickers with a white border and a paper shadow,
   STOP-MOTION stepping on the cut-outs (16.5 % duplicate frames; particles stay on ones), additive builds, physical
   paper transitions (scissors + tear, sheet slide, vertical collage pan, torn-edge rise), handwritten annotations,
   replacement-pose acting, rubber stamps + a light state machine, cues quantised to a fixed grid. R09 is a
   voice-over film; this template is MUSIC-clocked with NO voice-over: each beat = one sticker and the story is carried
   by handwritten on-screen captions. NOTHING of R09's content is here: no brand, logo, characters, illustrations,
   party/werewolf content or its orange→teal extruded wordmark.
   Two parameter sets ship: T09_DEFAULTS (neutral Arabic RTL placeholders) and T09_REBUILD (Latin LTR). */

export type Dir = 'rtl' | 'ltr';
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};
export type Pose = 'calm' | 'panic' | 'wave' | 'jump';

export type T09Palette = {
  /** the paper ground (R09 beige #EEE6D6) */
  paper: string;
  /** the darker fibre/shadow tone of the paper */
  paper2: string;
  /** watercolour tint of the second ground (R09 #8FACC8) */
  water: string;
  /** die-cut border (R09 #F9FAF9) */
  sticker: string;
  ink: string;
  inkSoft: string;
  /** the three muted colours: character body, character skin/face, warm accent (handwriting, CTA) */
  c1: string;
  c2: string;
  c3: string;
  /** alarm red (badges, "called off"), device navy, success green */
  alarm: string;
  navy: string;
  success: string;
  /** the ONE loud colour: seal, "done" tag, highlights */
  loud: string;
  /** wordmark fill [top, bottom] */
  logoGrad: [string, string];
};

export type T09Props = {
  /** music tempo (110–120 works; default 120: the 15-f grid = an 8th); every cue sits on the grid. 100–130 */
  bpm: number;
  offsetF: number;
  dir: Dir;
  palette: T09Palette;
  /** hand = handwritten captions (an Arabic marker/Ruqaa face — license check), display = chunky wordmark/pills, ui = inside stickers */
  fonts: {hand: FontFam; display: FontFam; ui: FontFam};
  /** cut-out stepping: 4 = "on twos @30" (default), 6 = "on threes @30", 2 = native 30 fps; particles always run on ones */
  step: 2 | 3 | 4 | 6;
  /** the character: `poses` = real sticker art per pose (staticFile paths), omitted = the generic paper-doll placeholder */
  hero: {poses?: Partial<Record<Pose, string>>};
  /** optional real art for the two small props (idea bulb, dice) */
  art: {idea?: string; dice?: string};
  /** the device sticker: title bar + `image` = a real UI capture (cut out with a white border) instead of the rebuilt phone */
  device: {title: string; image?: string};
  text: {
    /** handwritten by whole words: beside the idea, beside the device, the chaos caption */
    idea: string;
    problem: string;
    chaos: string;
    /** the mark popped on the chaos beats */
    qmark: string;
    /** device bubbles (≤ 3, one per 8th) and the paper slips that overflow the frame (≤ 12) */
    messages: string[];
    slips: string[];
  };
  /** the brand: wordmark + mark ('placeholder' = generic circle-square, or a public/ svg/png) */
  brand: {wordmark: string; mark: string};
  /** the rule demo: event card title, minimum label, 3 avatar initials/names, light labels [red, yellow, green], 2 stamps */
  card: {title: string; min: string; avatars: [string, string, string]; states: [string, string, string]; stamps: [string, string]};
  /** the use-case sheet: ≤ 7 short labels, one sticker per 8th */
  useCases: string[];
  /** end card: 3 step pills, the "done" tag, the CTA pill (an arrow is added by dir), the seal, the URL */
  steps: [string, string, string];
  done: string;
  cta: {label: string; url: string};
  seal: string;
  /** small label on rebuilt demo UI (truth rule); '' = none */
  demoLabel: string;
  music: string | null;
};

/* ───────── fonts (Tajawal, OFL, already in public/fonts). Swap `hand` for a real marker/Ruqaa face (Aref Ruqaa …) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const tajawal = (ws: string[]): FontFam => ({
  family: 'Tajawal',
  files: ws.flatMap((w) => [
    {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
    {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
  ]),
});
export const T09_FONTS: T09Props['fonts'] = {hand: tajawal(['700']), display: tajawal(['800']), ui: tajawal(['400', '500', '700'])};

/* ───────── palette: R09's material structure (beige paper, watercolour, white die-cut border, 3–4 muted + 1 loud), hues shifted ───────── */
export const T09_PALETTE: T09Palette = {
  paper: '#EFE7DA',
  paper2: '#D9CDBB',
  water: '#9DB4C9',
  sticker: '#FAFAF7',
  ink: '#2A2A33',
  inkSoft: '#6A6A75',
  c1: '#D8A24A',
  c2: '#4A8C92',
  c3: '#E0703F',
  alarm: '#C4404B',
  navy: '#38365A',
  success: '#3BA46A',
  loud: '#F3C623',
  logoGrad: ['#E9687A', '#6C4BA6'],
};

/* ───────── presets ───────── */
export const T09_DEFAULTS: T09Props = {
  bpm: 120,
  offsetF: 0,
  dir: 'rtl',
  palette: T09_PALETTE,
  fonts: T09_FONTS,
  step: 4,
  hero: {},
  art: {},
  device: {title: 'المجموعة'},
  text: {
    idea: 'فكرة!',
    problem: 'نلتقي الليلة؟',
    chaos: 'من سيأتي فعلاً؟',
    qmark: '؟',
    messages: ['أنا معكم', 'وأنا أيضاً', 'لست متأكداً'],
    slips: ['ربما', 'لا أدري', 'نعم', 'بعد قليل', 'أنا آتٍ', 'ربما لاحقاً', 'أين؟', 'متى؟', 'من؟', 'تمام', 'لاحقاً', 'أكيد'],
  },
  brand: {wordmark: 'لمّة', mark: 'placeholder'},
  card: {title: 'سهرة الجمعة', min: 'الحد الأدنى ٤', avatars: ['سعد', 'ليلى', 'نورة'], states: ['ناقص', 'قريب', 'اكتمل'], stamps: ['أُلغيت', 'تمّت!']},
  useCases: ['قهوة', 'أفلام', 'رياضة', 'ألعاب', 'رحلة', 'عشاء', 'دراسة'],
  steps: ['أنشئ الحدث.', 'شارك الرابط.', 'انتهى الأمر.'],
  done: 'تم!',
  cta: {label: 'أنشئ حدثك الأول', url: 'example.com'},
  seal: 'مجاناً',
  demoLabel: 'بيانات تجريبية',
  music: null,
};

export const T09_REBUILD: T09Props = {
  ...T09_DEFAULTS,
  dir: 'ltr',
  device: {title: 'Group chat'},
  text: {
    idea: 'idea!',
    problem: 'game night?',
    chaos: "who's coming?",
    qmark: '?',
    messages: ["I'm in", 'me too', 'not sure'],
    slips: ['maybe', 'no idea', 'yes', 'in a bit', "I'm coming", 'later?', 'where?', 'when?', 'who?', 'ok', 'later', 'sure'],
  },
  brand: {wordmark: 'Gather', mark: 'placeholder'},
  card: {title: 'Friday night', min: 'min. 4 players', avatars: ['Sam', 'Lea', 'Noor'], states: ['short', 'close', 'full'], stamps: ['CALLED OFF', "IT'S ON!"]},
  useCases: ['coffee', 'movies', 'sport', 'games', 'trip', 'dinner', 'study'],
  steps: ['Create an event.', 'Share one link.', 'Done.'],
  done: 'Done!',
  cta: {label: 'Create your first event', url: 'example.com'},
  seal: 'FREE',
  demoLabel: 'demo data',
};

/** clamp the tempo range (the structure is the 15-f grid at 120 BPM = an 8th; other tempos scale it) */
export const validateT09 = (p: T09Props): T09Props => ({...p, bpm: Math.min(130, Math.max(100, p.bpm))});
