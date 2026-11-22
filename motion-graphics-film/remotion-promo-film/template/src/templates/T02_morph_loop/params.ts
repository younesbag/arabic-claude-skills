/* T02 · morph_loop — the parameters (every visible string, colour, font, tempo, the 8 states and the music file).
   Technique source: R02 (motion-refs analysis/R02/SPEC.md). NOTHING of R02's content is here: no song/app names, no
   "Liquid Glass" wordmark, no Apple-style look as such (own radii, own palette, no SF/Inter clone).
   Two parameter sets ship:
   - T02_DEFAULTS — neutral Arabic RTL placeholders (the starting point; replace every string).
   - T02_REBUILD  — the acceptance clone: R02's structure with neutral Latin placeholder copy and a mesh palette
                    hue-shifted >= 90 degrees from R02's lavender/sky (proves technique, not colour). */

export type Dir = 'rtl' | 'ltr';
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};

export type Palette = {
  /** 5 mesh stops: top-start, top-end, bottom-start, bottom-end, centre band (R02: lavender, sky, slate, mauve-grey, near-white) */
  mesh: [string, string, string, string, string];
  /** big words + text on light glass */
  ink: string;
  inkSoft: string;
  /** dark glass (capsule, card, notifications) + text on it */
  dark: string;
  onDark: string;
  /** near-opaque lens body (lightened mesh) */
  lens: string;
  /** 4 state accents: [0] toggle blue . [1] focus purple . [2] flashlight yellow . [3] heart red (R02 hues, rotated in REBUILD) */
  accents: [string, string, string, string];
};

export type ActionsState = {/** play / heart / share are drawn as neutral glyphs; labels are only for a11y-free HUD text */ heartTapLabel?: string};
export type CardState = {title: string; artist: string; next: {title: string; artist: string}};
export type WordsState = {/** 4 words rolled one per beat; the 4th may be 2 words */ words: [string, string, string, string]};
export type GridState = {/** 6 control tiles (2 x 3) */ tiles: {label: string}[]; /** the toggled tiles' accent index per toggle time (5 toggles) */ toggles?: number[]};
export type TabsState = {/** 4 tabs, selection hops tab 0 -> 1 -> 3 -> 2 */ labels: [string, string, string, string]};
export type ChartState = {title: string; subtitle: string; /** the total keeps ticking +1..3 / 3 f after it lands (R02). Set false when the total is a REAL sourced figure */ liveTail?: boolean; /** 7 bar values (real, sourced), the tooltip visits 3 of them */ values: [number, number, number, number, number, number, number]; days: [string, string, string, string, string, string, string]; unit: string};
export type SearchState = {query: string; /** the key-cast chip at the first key press */ key: string; results: {title: string; sub: string}[]};
export type NotifsState = {items: [{title: string; sub: string}, {title: string; sub: string}, {title: string; sub: string}]; /** the lens writes the title + subtitle */ title: string; subtitle: string};

export type T02Props = {
  /** 100-140; the film is 8 bars; every state change starts on an 8th/beat and PEAKS +4 f later. R02 = 120 BPM (beat 30 f) */
  bpm: number;
  offsetF: number;
  dir: Dir;
  /** true: the last 30 f reverse the birth so f(end) is f0 (seamless loop) */
  loop: boolean;
  /** 'flat' = translucent gradient + rim + contact shadow (fast, default) . 'backdrop' = + backdrop-filter blur(14px) saturate(1.4) */
  glass: 'flat' | 'backdrop';
  palette: Palette;
  fonts: {display: FontFam; body: FontFam; mono: FontFam};
  /** the metronome HUD: 8 chapter labels (may stay Latin mono, decorative, >= 16 px) + the tempo caption */
  hud: {labels: string[]; bpmLabel: string};
  states: {actions: ActionsState; card: CardState; words: WordsState; grid: GridState; tabs: TabsState; chart: ChartState; search: SearchState; notifs: NotifsState};
  /** small label on rebuilt UI with demo data (truth rule), '' = none */
  demoLabel: string;
  /** music file under public/ (rendered with the picture), null = picture only (mix with tools/cue_synth.py) */
  music: string | null;
};

/* ───────── fonts (files that ship with the engine; swap for a heavier grotesk / IBM Plex when present) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const tajawal = (ws: string[]): FontFam => ({
  family: 'Tajawal',
  files: ws.flatMap((w) => [
    {w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: AR},
    {w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: LA},
  ]),
});
export const T02_FONTS: T02Props['fonts'] = {display: tajawal(['400', '500', '700', '800']), body: tajawal(['400', '500', '700', '800']), mono: tajawal(['400', '500', '700', '800'])};

/** R02's palette STRUCTURE (lavender/sky mesh, blue/purple/yellow/red accents) — reference only, never shipped as a whole */
export const R02_STRUCTURE: Palette = {
  mesh: ['#8A7AE4', '#9BBCD3', '#8694B9', '#C1B6BF', '#F2EBF7'],
  ink: '#1D1C1F',
  inkSoft: '#5C5A62',
  dark: '#17161B',
  onDark: '#F4F3F8',
  lens: '#F1ECF6',
  accents: ['#2590FC', '#7370F0', '#FEE53E', '#FD3962'],
};

/** acceptance palette: mesh hues rotated >= 90 degrees (lavender 250 -> 150 green, sky 205 -> 45 sand, slate 225 -> 330
 *  rose, mauve 300 -> 190 aqua); luma steps kept. Accents rotated too. */
export const REBUILD_PALETTE: Palette = {
  mesh: ['#6FCB9C', '#D8C98A', '#C08AA8', '#93C2C0', '#EEF3E9'],
  ink: '#1C1F1B',
  inkSoft: '#586058',
  dark: '#161A17',
  onDark: '#F1F5F0',
  lens: '#EDF2E8',
  accents: ['#F7754A', '#3DBE8B', '#7A5CF0', '#2BA8E8'],
};

/** neutral Arabic default: teal-to-sand mesh (swap for the brand's) */
export const DEFAULT_PALETTE: Palette = {
  mesh: ['#7FB8C8', '#C9D9A8', '#8F9FD0', '#D9B8C6', '#F4F1EA'],
  ink: '#1C1E22',
  inkSoft: '#5A5F68',
  dark: '#15181D',
  onDark: '#F3F5F7',
  lens: '#F1EFEA',
  accents: ['#2E7CF6', '#8A63F0', '#F2C230', '#F0446B'],
};

/* ───────── the acceptance clone (Latin, LTR): R02's structure, neutral copy ───────── */
export const T02_REBUILD: T02Props = {
  bpm: 120,
  offsetF: 0,
  dir: 'ltr',
  loop: true,
  glass: 'flat',
  palette: REBUILD_PALETTE,
  fonts: T02_FONTS,
  hud: {labels: ['MORPH', 'EXPAND', 'REFRACT', 'CONTROL', 'NAVIGATE', 'MEASURE', 'SEARCH', 'MERGE'], bpmLabel: '120 BPM'},
  states: {
    actions: {},
    card: {title: 'Track One', artist: 'Artist Name', next: {title: 'Track Two', artist: 'Other Artist'}},
    words: {words: ['First.', 'Second.', 'Third.', 'Last one.']},
    grid: {tiles: [{label: 'Tile 1'}, {label: 'Tile 2'}, {label: 'Tile 3'}, {label: 'Tile 4'}, {label: 'Tile 5'}, {label: 'Tile 6'}]},
    tabs: {labels: ['Home', 'Find', 'Feed', 'Me']},
    chart: {title: 'Weekly total', subtitle: 'Sample data', values: [42, 66, 51, 80, 58, 74, 63], days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], unit: ''},
    search: {query: 'sample', key: 'Ctrl Space', results: [{title: 'First result', sub: 'Short detail'}, {title: 'Second result', sub: 'Short detail'}, {title: 'Third result', sub: 'Short detail'}]},
    notifs: {items: [{title: 'First alert', sub: 'A short line'}, {title: 'Second alert', sub: 'A short line'}, {title: 'Third alert', sub: 'A short line'}], title: 'Final title.', subtitle: 'A short closing line.'},
  },
  demoLabel: '',
  music: null,
};

/* ───────── the Arabic template default (neutral placeholders — replace with real, sourced content) ───────── */
export const T02_DEFAULTS: T02Props = {
  ...T02_REBUILD,
  dir: 'rtl',
  palette: DEFAULT_PALETTE,
  hud: {labels: ['انبثاق', 'توسّع', 'انكسار', 'تحكّم', 'تنقّل', 'قياس', 'بحث', 'اندماج'], bpmLabel: '120 BPM'},
  states: {
    actions: {},
    card: {title: 'عنوان المقطع', artist: 'اسم الفنان', next: {title: 'العنوان التالي', artist: 'فنان آخر'}},
    words: {words: ['الأولى.', 'الثانية.', 'الثالثة.', 'الأخيرة.']},
    grid: {tiles: [{label: 'الأول'}, {label: 'الثاني'}, {label: 'الثالث'}, {label: 'الرابع'}, {label: 'الخامس'}, {label: 'السادس'}]},
    tabs: {labels: ['الرئيسية', 'بحث', 'النشاط', 'حسابي']},
    chart: {title: 'المجموع الأسبوعي', subtitle: 'بيانات تجريبية', values: [42, 66, 51, 80, 58, 74, 63], days: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unit: ''},
    search: {query: 'مثال', key: 'Ctrl Space', results: [{title: 'النتيجة الأولى', sub: 'تفصيل قصير'}, {title: 'النتيجة الثانية', sub: 'تفصيل قصير'}, {title: 'النتيجة الثالثة', sub: 'تفصيل قصير'}]},
    notifs: {items: [{title: 'إشعار أول', sub: 'سطر قصير'}, {title: 'إشعار ثانٍ', sub: 'سطر قصير'}, {title: 'إشعار ثالث', sub: 'سطر قصير'}], title: 'العنوان الختامي.', subtitle: 'سطر ختامي قصير.'},
  },
  demoLabel: 'عرض توضيحي',
};
