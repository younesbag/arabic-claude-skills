/* T08 · soft_launch — the parameters (every visible string, colour, font, tempo and the music file).
   Technique source: R08 (motion-refs analysis/R08/SPEC.md). The reference is a studio-imitation promo; its author
   publicly asks not to be copied, so ONLY the technique is here: start-mid-move, caret match-cut into giant type,
   roll match-cut, gravity tosses with occlusion, colour flood, peak-velocity carousel, hue-cycling glow, ghost-then-ink
   words, extreme type-scale range. No brand, name, prompt text, illustration, thumbnails or lime+orange+rainbow look.
   Two parameter sets ship:
   - T08_DEFAULTS — neutral Arabic RTL placeholders (the starting point; replace every string).
   - T08_REBUILD  — Latin LTR placeholders of similar lengths (the acceptance rebuild; same structure). */

export type Dir = 'rtl' | 'ltr';

/** one font family with its files (under public/). A family needs Arabic + Latin files when dir is 'rtl'. */
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};

export type T08Palette = {
  /** the white canvas (85–99 % of the pixels; never pure #FFF) */
  bg: string;
  /** cards, phone body, input pill */
  surface: string;
  ink: string;
  inkSoft: string;
  /** the grey a word wears before it inks (ghost colour) */
  inkMute: string;
  /** hairlines */
  line: string;
  /** the caret + the selection block's strong end */
  caret: string;
  /** the selection gradient: [transparent-side, strong-side] */
  selection: [string, string];
  /** THE saturated accent: colour flood, chat bubbles */
  accent: string;
  /** the object of the metaphor (bowl) */
  object: string;
  /** colours of the tossed items (cycled) */
  items: string[];
  /** four glow stops of the hue-cycling border; the ring closes on the first automatically */
  glow: [string, string, string, string];
  /** text on the accent */
  onAccent: string;
};

export type T08Props = {
  /** music tempo; the four hinges sit on beats of this grid (120 BPM: beat 30 f). 100–140 */
  bpm: number;
  /** frame of the first downbeat */
  offsetF: number;
  dir: Dir;
  palette: T08Palette;
  fonts: {sans: FontFam};
  /** shots 1–2: a phone with a chat input; the prompt types from frame 0 (1–3 lines, one line = one row) */
  phone: {time: string; prompt: string[]};
  /** shot 3: three giant keywords typed as whole words (Arabic) or units; the camera rides the caret */
  keywords: [string, string, string];
  /** shot 4: the metaphor object with a status line typed grey → ink and tossed items; `image` = a real object PNG/SVG (front layer) */
  metaphor: {image?: string; label: string; status: string; items: number};
  /** shot 5–6: the chosen result card (`image` = a real capture) and the four alternates the carousel flies past */
  result: {image?: string; title: string; meta: string};
  alternates: [{image?: string; title: string}, {image?: string; title: string}, {image?: string; title: string}, {image?: string; title: string}];
  /** shot 6: lime chat bubbles stacking under the card, the question and the secondary pill; `cta.label` is the pressed pill */
  chat: {bubbles: string[]; question: string; secondary: string};
  /** shots 7–9: two closing lines (ghost-then-ink per word) and the tiny URL line */
  lines: {line1: string; line2: string};
  cta: {label: string; url: string};
  /** the mark drawn in the input pill and above the URL; 'placeholder' = generic circle-square (or a staticFile svg/png) */
  logo: {mark: string};
  /** small label on the rebuilt phone/chat with demo data (truth rule); '' = none */
  demoLabel: string;
  /** giant type size in px (cap height ≈ 0.7 × size; spec 30 % H) and the closing line size — the ratio is the 15–19× range */
  giantSize: number;
  endSize: number;
  /** music file under public/ (rendered with the picture), null = picture only (mix with tools/cue_synth.py) */
  music: string | null;
};

/* ───────── fonts (Tajawal, OFL, already in public/fonts; weights 400–500 only — no bold, sentence case) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
export const T08_FONTS: T08Props['fonts'] = {
  sans: {
    family: 'Tajawal',
    files: ['400', '500'].flatMap((w) => [
      {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
      {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
    ]),
  },
};

/* ───────── palettes ───────── */
/** the neutral default: white canvas, one cyan accent, violet object, four pastel-saturated glow stops
 *  (R08's LUMA structure — canvas ≈ 99 %, ink ≈ 8 %, one saturated accent — with hues rotated ≥ 90°) */
export const T08_PALETTE: T08Palette = {
  bg: '#FCFCFD',
  surface: '#FFFFFF',
  ink: '#15161A',
  inkSoft: '#5D6068',
  inkMute: '#A3A6B4',
  line: '#E6E7EC',
  caret: '#4C46E8',
  selection: ['#A99CF2', '#D9D3F7'],
  accent: '#8ADAF2',
  object: '#8E63EE',
  items: ['#F06AA6', '#59D6C4', '#C7C9D4', '#F2C84B'],
  glow: ['#6E7BFF', '#4FE0C0', '#FFE58A', '#FF86C8'],
  onAccent: '#0F2A33',
};

/* ───────── presets ───────── */
/** neutral Arabic RTL placeholders — replace every string with real, sourced content (real captures in result/alternates) */
export const T08_DEFAULTS: T08Props = {
  bpm: 120,
  offsetF: 0,
  dir: 'rtl',
  palette: T08_PALETTE,
  fonts: T08_FONTS,
  phone: {time: '٩:٣٠', prompt: ['أحتاج فكرة لفيديو قصير عن منتجي.', 'أريدها واضحة وسريعة ومقنعة.']},
  keywords: ['واضحة', 'سريعة', 'ومقنعة'],
  metaphor: {label: 'قيد التحضير', status: 'نجهّز لك النتيجة…', items: 12},
  result: {title: 'فيديو الإطلاق', meta: '٠:١٥'},
  alternates: [{title: 'مسودة ١'}, {title: 'مسودة ٢'}, {title: 'مسودة ٣'}, {title: 'مسودة ٤'}],
  chat: {bubbles: ['هذه أول نسخة جاهزة.', 'هل تحب أن أعدّل الإيقاع؟', 'تمام، سأضبطه الآن.'], question: 'هل أصدّره بجودة عالية؟', secondary: 'خيارات أخرى'},
  lines: {line1: 'كنت تحتاج فيديو إطلاق', line2: 'وها هو جاهز'},
  cta: {label: 'صدّر الآن', url: 'example.com'},
  logo: {mark: 'placeholder'},
  demoLabel: 'بيانات تجريبية',
  giantSize: 440,
  endSize: 28,
  music: null,
};

/** the Latin LTR rebuild of R08's structure with neutral placeholder copy of similar lengths */
export const T08_REBUILD: T08Props = {
  ...T08_DEFAULTS,
  dir: 'ltr',
  phone: {time: '9:30', prompt: ['I need an idea for a short film about my product.', 'Something clear, quick and convincing will do.']},
  keywords: ['Clear,', 'quick and', 'convincing'],
  metaphor: {label: 'Working', status: 'Preparing something for you…', items: 12},
  result: {title: 'Launch film', meta: '0:15'},
  alternates: [{title: 'Draft one'}, {title: 'Draft two'}, {title: 'Draft three'}, {title: 'Draft four'}],
  chat: {bubbles: ['Here is the first version.', 'Want me to tighten the pace?', 'Sure, adjusting it now.'], question: 'Want me to export it in high quality?', secondary: 'More options'},
  lines: {line1: 'You needed a launch film', line2: 'Now it is ready'},
  cta: {label: 'Export now', url: 'example.com'},
  demoLabel: 'demo data',
};

/** clamp the user-facing tempo range (the structure is beats; micro-motion is fixed frames) */
export const validateT08 = (p: T08Props): T08Props => ({...p, bpm: Math.min(140, Math.max(100, p.bpm))});
