/* T04 · world_journey — the parameters (every string, colour, plate, font, tempo and the music file).
   Technique source: R04 (motion-refs analysis/R04/SPEC.md). NOTHING of R04's content is here: no AI plates, no
   fictional brand, no navy/gold/amber pairing, no solar story. Plates are USER-SUPPLIED images (props); when a
   plate's `src` is null a neutral procedural placeholder is drawn (so the composition renders and every overlay
   can be checked before the real plates exist). Code-only: not rendered, not acceptance-tested. */

export type Dir = 'rtl' | 'ltr';
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};
export type Pt = [number, number];
/** four corners [top-left, top-right, bottom-right, bottom-left] in the plate's 1920×1080 WORLD coordinates
 *  (= screen coordinates when the camera is at its rest pose: x 960, y 540, s 1) */
export type Quad = [Pt, Pt, Pt, Pt];

export type Palette = {
  /** ground / flat void (R04 cream #F4F0E6) */
  bg: string;
  ink: string;
  inkSoft: string;
  /** line 2 of every headline, the strike, outlines (R04 gold text #8B600B) */
  accent: string;
  /** highlighter box behind a rewritten line (R04 yellow) */
  highlight: string;
  /** the one accent of the end card: iris disc, coin, mark, end-card ground (R04 amber #ECB832) */
  amber: string;
  /** type on the amber end card (R04 navy #0E1727) */
  dark: string;
  /** card fill of the steps chapter headline (cream at 90 %) */
  card: string;
  /** hairlines / pill borders */
  line: string;
  /** day → night regrade: multiply tint (R04 twilight #5A689C) */
  night: string;
  /** window / lamp lights that come on in the regrade */
  warm: string;
  /** success check */
  success: string;
  /** the data ramp, low → high (R04: navy → mid-blue → pale blue → pale yellow → amber) */
  heat: [string, string, string, string, string];
};

/** a world plate. `quad` = the hero surface the data/outlines are mapped onto; `focus` = where the camera aims;
 *  `sun` = a glyph position (wide plate); `pts` = anchor points (house: 4 flow nodes + 4 window lights; aerial: 3 =
 *  sun-arc start, control, end); `marks` = roofs to highlight (aerial, ≤ 5 quads) */
export type Plate = {src: string | null; quad: Quad; focus: Pt; sun?: Pt; pts?: Pt[]; marks?: Quad[]};

export type Chapter = {word: string; line1: string; line2: string};

export type SkipKey = 'steps' | 'system' | 'fly' | 'form';

export type T04Props = {
  /** music tempo (R04 117.5). The film is NOT beat-locked (R04 finding): the bed is ambience, cues sit on events */
  bpm: number;
  offsetF: number;
  dir: Dir;
  palette: Palette;
  fonts: {sans: FontFam; mono: FontFam};
  /** optional chapters to drop (journey30 preset drops system/rewrite, fly-over and form) */
  skip: SkipKey[];
  brand: {name: string; descriptor: string};
  logo: {/** SVG path data in a 100×100 box, or 'placeholder' = generic circle-over-bars mark */ mark: string; wordmark: string};
  tagline: string;
  cta: {label: string; url: string};
  /** small label on rebuilt demo UI + the plate legend ("illustrative"); '' = none */
  demoLabel: string;
  music: string | null;
  plates: {wide: Plate; target: Plate; macro: Plate; steps: Plate; house: Plate; aerial: Plate};
  /** the opening question (headline fly-through) */
  opening: {line1: string; line2: string};
  chapters: {data: Chapter; build: Chapter; explode: Chapter; steps: Chapter; system: Chapter; fly: Chapter; form: Chapter};
  /** replaces chapters.system.line2 with strike + highlighter */
  rewrite: {line2: string};
  data: {/** 'HH:MM' from → to, ticked from the frame */ clock: [string, string]; legend: [string, string]; callout: string};
  build: {skipped: string};
  explode: {layers: [string, string, string]};
  steps: {items: [string, string, string]};
  flow: {nodes: [string, string, string, string]};
  device: {title: string; kpis: {label: string; to: number; decimals?: number}[]; chartLabel: string};
  fly: {labels: string[]};
  form: {title: string; field: string; /** the typed value */ address: string; found: string; button: string; confirm: string; plan: string};
};

/* ───────── fonts (Tajawal ships in public/fonts; swap for a display + mono family when the merged public/ has them) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const tajawal = (weights: string[]): FontFam => ({
  family: 'Tajawal',
  files: weights.flatMap((w) => [
    {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
    {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
  ]),
});
export const T04_FONTS: T04Props['fonts'] = {sans: tajawal(['400', '500', '700', '800']), mono: tajawal(['400', '500'])};

/* ───────── palette: R04's LUMA structure (light ground, dark ink, one warm accent), hues rotated ≥ 90° ───────── */
export const DEFAULT_PALETTE: Palette = {
  bg: '#EEF2F0',
  ink: '#14201F',
  inkSoft: '#4E5F5D',
  accent: '#6B2E88',
  highlight: '#C9E86A',
  amber: '#3EB8B0',
  dark: '#0F1A2E',
  card: '#F6F9F8',
  line: 'rgba(20,32,31,0.28)',
  night: '#4B4D8C',
  warm: '#FFC98A',
  success: '#2DBE6C',
  heat: ['#1B2A4A', '#3E6FA3', '#9CC7D9', '#EFE9A8', '#F0A552'],
};

const q = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): Quad => [
  [x0, y0],
  [x1, y1],
  [x2, y2],
  [x3, y3],
];
const plate = (over: Partial<Plate>): Plate => ({src: null, quad: q(760, 380, 1180, 360, 1230, 640, 720, 670), focus: [960, 520], ...over});

/** placeholder plates: coordinates are for the 1920×1080 frame at the rest pose (the wide plate is drawn 1.06× so
 *  its quad is small; the macro plate has no overlay quad). Replace `src` and re-measure `quad`/`focus`/`pts`. */
export const PLACEHOLDER_PLATES: T04Props['plates'] = {
  wide: plate({quad: q(880, 470, 1010, 462, 1024, 552, 868, 560), focus: [944, 512], sun: [1560, 140]}),
  target: plate({}),
  macro: plate({focus: [960, 540]}),
  steps: plate({quad: q(700, 340, 1220, 330, 1260, 700, 660, 720), focus: [960, 540]}),
  house: plate({
    quad: q(700, 330, 1220, 320, 1260, 660, 660, 680),
    focus: [960, 540],
    // 4 flow nodes (panels → inverter → battery → home) then 4 window lights
    pts: [[820, 380], [1010, 560], [1230, 500], [1090, 740], [860, 620], [980, 640], [1120, 610], [1200, 660]],
  }),
  aerial: plate({
    quad: q(760, 420, 1000, 410, 1010, 560, 750, 570),
    focus: [960, 540],
    // sun-arc: start, control, end
    pts: [[280, 640], [960, 60], [1640, 640]],
    marks: [q(700, 420, 900, 410, 910, 520, 690, 530), q(1000, 380, 1180, 372, 1190, 470, 990, 480), q(1240, 480, 1420, 470, 1430, 580, 1230, 590), q(520, 600, 690, 592, 700, 690, 510, 700), q(1100, 640, 1290, 632, 1300, 730, 1090, 740)],
  }),
};

/* ───────── the Arabic RTL template default (neutral placeholders — replace with real, sourced content) ───────── */
export const T04_DEFAULTS: T04Props = {
  bpm: 116,
  offsetF: 0,
  dir: 'rtl',
  palette: DEFAULT_PALETTE,
  fonts: T04_FONTS,
  skip: [],
  brand: {name: 'العلامة', descriptor: 'ملف تعريفي'},
  logo: {mark: 'placeholder', wordmark: 'العلامة'},
  tagline: 'سطر العلامة في جملة واحدة',
  cta: {label: 'ابدأ الآن', url: 'example.com'},
  demoLabel: 'عرض توضيحي',
  music: null,
  plates: PLACEHOLDER_PLATES,
  opening: {line1: 'سؤال المشاهد يبدأ', line2: 'من هنا؟'},
  chapters: {
    data: {word: 'البيانات', line1: 'نقرأ الواقع', line2: 'قبل أي قرار'},
    build: {word: 'البناء', line1: 'نضع كل عنصر', line2: 'في مكانه'},
    explode: {word: 'التفكيك', line1: 'ثلاث طبقات', line2: 'لكل قطعة'},
    steps: {word: 'الخطوات', line1: 'خطوات التنفيذ', line2: 'واحدة بعد أخرى'},
    system: {word: 'النظام', line1: 'كل شيء متصل', line2: 'سطر قديم'},
    fly: {word: 'التوسع', line1: 'ثم ننتقل', line2: 'إلى الباقي'},
    form: {word: 'الطلب', line1: 'أرسل طلبك', line2: 'خلال دقيقة'},
  },
  rewrite: {line2: 'سطر جديد بديل'},
  data: {clock: ['07:08', '19:05'], legend: ['أقل', 'أعلى'], callout: 'الأفضل'},
  build: {skipped: 'مُتجاوَز'},
  explode: {layers: ['الطبقة العليا', 'الطبقة الوسطى', 'الطبقة السفلى']},
  steps: {items: ['التثبيت', 'الربط', 'الفحص']},
  flow: {nodes: ['المصدر', 'المحوّل', 'التخزين', 'الاستهلاك']},
  device: {title: 'لوحة القياس', kpis: [{label: 'المؤشر الأول', to: 39.7, decimals: 1}, {label: 'المؤشر الثاني', to: 412}, {label: 'المؤشر الثالث', to: 18}], chartLabel: 'الإنتاج'},
  fly: {labels: ['أ', 'ب', 'ج', 'د', 'هـ']},
  form: {title: 'طلب جديد', field: 'العنوان أو الرمز', address: 'شارع المثال ١٢، الحي الأول', found: 'وُجد', button: 'إرسال الطلب', confirm: 'استُلم الطلب', plan: 'المخطط'},
};

/** the same structure with neutral LATIN placeholder copy, LTR (acceptance clone / direction check) */
export const T04_REBUILD: T04Props = {
  ...T04_DEFAULTS,
  dir: 'ltr',
  brand: {name: 'WORDMARK', descriptor: 'concept file'},
  logo: {mark: 'placeholder', wordmark: 'Wordmark'},
  tagline: 'One line about the brand',
  cta: {label: 'Get started', url: 'example.com'},
  demoLabel: 'illustrative',
  opening: {line1: 'Where does the', line2: 'answer begin?'},
  chapters: {
    data: {word: 'DATA', line1: 'Read the world', line2: 'before you decide'},
    build: {word: 'BUILD', line1: 'Place every part', line2: 'where it belongs'},
    explode: {word: 'LAYERS', line1: 'Three layers', line2: 'in every piece'},
    steps: {word: 'STEPS', line1: 'The install steps', line2: 'one after another'},
    system: {word: 'SYSTEM', line1: 'Everything connects', line2: 'an old line'},
    fly: {word: 'SCALE', line1: 'Then we move on', line2: 'to the rest'},
    form: {word: 'REQUEST', line1: 'Send a request', line2: 'in one minute'},
  },
  rewrite: {line2: 'a new line instead'},
  data: {clock: ['07:08', '19:05'], legend: ['low', 'high'], callout: 'Best'},
  build: {skipped: 'skipped'},
  explode: {layers: ['Top layer', 'Middle layer', 'Base layer']},
  steps: {items: ['Mount', 'Connect', 'Check']},
  flow: {nodes: ['Source', 'Inverter', 'Storage', 'Use']},
  device: {title: 'Dashboard', kpis: [{label: 'Metric one', to: 39.7, decimals: 1}, {label: 'Metric two', to: 412}, {label: 'Metric three', to: 18}], chartLabel: 'Output'},
  fly: {labels: ['A', 'B', 'C', 'D', 'E']},
  form: {title: 'New request', field: 'Address or code', address: '12 Example Street', found: 'Found', button: 'Send request', confirm: 'Request received', plan: 'Plan'},
};

/** ≈ 29 s preset: drops chapter 05 + rewrite, the fly-over and the form; keeps open, data, build, explode, dive,
 *  steps, device, shape-match, mark build, iris, end card (TEMPLATE_PLAN's own chapter list sums to ≈ 21 s) */
export const T04_JOURNEY30: T04Props = {...T04_DEFAULTS, skip: ['system', 'fly', 'form']};
