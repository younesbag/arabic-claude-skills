/* T03 beat_showreel — the props API (pure: no React).
   Every visible string, colour, number, image and the music grid is a prop; the motion lives in timeline.ts /
   motion.ts and is NOT a prop (it is the measured technique). Two presets ship:
     T03_REBUILD   — neutral English placeholder that reproduces R03's structure for the acceptance test
                     (hue-shifted palette, generic circle-square mark, invented brand "Lumen", placeholder numbers);
     T03_AR_SAMPLE — the same structure in Arabic RTL (whole-word animation, Eastern Arabic numerals, Naskh accent).
   A real film copies one preset and replaces every field (references/templates.md › T03). */

export type T03Palette = {
  /** near-black ground (R03 luma structure: ~3 % L) */
  bg: string;
  /** the colour of the smoke / nebula glow drifting on the ground */
  nebula: string;
  /** main text on the dark ground */
  ink: string;
  /** labels, handles, secondary text */
  inkSoft: string;
  /** card fill (dark glass) */
  surface: string;
  /** hairlines and card borders */
  line: string;
  /** THE accent: bars, CTA pill, card glow, iris rim, "+" of the stats */
  accent: string;
  /** lighter accent: bar top faces, highlights */
  accentSoft: string;
  /** the flat colour the whip-zoom dives into (the mark's flattest colour) */
  fill: string;
  /** the climax colour: the end-card accent word, spark/ember tint */
  climax: string;
  /** the 1–2 frame whiteout (a warm or cool off-white, never pure #FFF) */
  flash: string;
};

export type T03Caption = {text: string; accent: string};
export type T03Stat = {value: number; suffix: string; label: string};
export type T03WallCard = {name: string; text: string};

export type T03Params = {
  /** 'rtl' (Arabic) mirrors every layout; Arabic text animates by whole words/lines only */
  dir: 'ltr' | 'rtl';
  /** music grid: BPM and the frame of the first downbeat. The film is 32 beats (8 bars): 900 f at 128 BPM. */
  bpm: number;
  offsetF: number;
  /** mixed music+SFX track under public/ (staticFile path), or null for a silent render (mux later) */
  music: string | null;
  palette: T03Palette;
  /** the four hook words, one per beat (single words, with their full stop) */
  words: [string, string, string, string];
  /** the dark social/UI card under the hook; `image` replaces the rebuilt card with a capture (public/ path) */
  socialCard: {name: string; handle: string; text: string; counterFrom: number; image?: string};
  /** brand: name (wordmark) and an optional logo image (public/ path). No logo → the generic circle-square mark
   *  drawn from palette.fill/accent. The whip-zoom dives into (markFocus) — the logo's flattest colour region,
   *  as a fraction of the mark box (0.5, 0.5 = centre). */
  brand: {name: string; logo?: string; markFocus?: [number, number]};
  /** wall of cards (S3). Up to 12 distinct cards; they repeat across the wall */
  wall: T03WallCard[];
  /** the hero card that pops out of the wall; `image` replaces the rebuilt card */
  hero: {name: string; handle: string; badge: string; text: string; metrics: [string, string, string]; views: number; image?: string};
  /** composer (S4): the text types in at ≈ 1 unit / f (Arabic: whole words) */
  composer: {name: string; chip: string; text: string; button: string; image?: string};
  /** calendar (S5): title, subtitle, 7 day labels in reading order, slot chips {col, row, label} */
  calendar: {title: string; subtitle: string; days: string[]; slots: {col: number; row: number; label: string}[]; image?: string};
  /** 8 bar heights (relative, the tallest = 1) rising in reading order */
  bars: number[];
  /** avatar initials orbiting the bars (≤ 6) */
  avatars: string[];
  /** four captions with ONE accent word each (last, in the contrast face) */
  captions: [T03Caption, T03Caption, T03Caption, T03Caption];
  /** three stats, slot-machine digits. SOURCE every number for a real film. */
  stats: [T03Stat, T03Stat, T03Stat];
  tagline: T03Caption;
  cta: {label: string; url: string};
  /** shown on rebuilt UI cards (e.g. «عرض توضيحي» for demo data); '' = none */
  demoLabel: string;
};

/** the acceptance rebuild: R03's structure with neutral placeholder content (NOT the reference's brand or copy).
 *  Palette: R03's luma structure (warm near-black, red accent, yellow fill, orange serif, cream flash) rotated
 *  ≈ 150–220° in hue → cool near-black, electric blue accent, cyan fill, cyan-mint accent, ice flash. */
export const T03_REBUILD: T03Params = {
  dir: 'ltr',
  bpm: 128,
  offsetF: 0.5,
  music: null,
  palette: {
    bg: '#05070D',
    nebula: '#17328C',
    ink: '#F4F7FB',
    inkSoft: '#8A93A6',
    surface: '#0E131D',
    line: '#27303F',
    accent: '#2F6BFF',
    accentSoft: '#9DB8FF',
    fill: '#5CE6F0',
    climax: '#5CE6D2',
    flash: '#E4EEFA',
  },
  words: ['Save.', 'Skim.', 'Scroll.', 'Forget.'],
  socialCard: {name: 'You', handle: '@you · 2h', text: 'Saved 40 threads this week. Read none of them yet.', counterFrom: 1},
  brand: {name: 'Lumen'},
  wall: [
    {name: 'Ada Brook', text: 'Three notes that changed how I plan the week.'},
    {name: 'Theo Park', text: 'Stop collecting. Start shipping one thing.'},
    {name: 'Mina Sol', text: 'The draft I almost deleted did the best.'},
    {name: 'Ravi Lane', text: 'A calm system beats a busy feed.'},
    {name: 'June Ito', text: 'Posted it at 7 am. Different result.'},
    {name: 'Omar Fey', text: 'Keep a list of what worked. Reuse it.'},
    {name: 'Lia Moss', text: 'Writing daily for 30 days. Day 12.'},
    {name: 'Ken Hart', text: 'Your best idea is already in your notes.'},
    {name: 'Zoe Quinn', text: 'One clear step. Then the next one.'},
    {name: 'Eli Stone', text: 'Nobody remembers the perfect post.'},
    {name: 'Nia Cole', text: 'Test the hook. Keep the body.'},
    {name: 'Sam Reed', text: 'Less saving, more doing this week.'},
  ],
  hero: {name: 'Nora Vale', handle: '@noravale · 3h', badge: 'Trending', text: 'I sorted 900 saved posts. The ones that worked share the same 3 moves. Here they are:', metrics: ['128', '304', '2.4K'], views: 38400},
  composer: {name: 'You', chip: '+ Draft', text: 'Your first draft does not need to be good. It needs to exist. Write it now, fix it later.', button: 'Schedule'},
  calendar: {
    title: 'This week',
    subtitle: 'Suggested slots for your audience',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    slots: [
      {col: 0, row: 0, label: '8:30 AM'},
      {col: 1, row: 0, label: '9:00 AM'},
      {col: 3, row: 0, label: '12:15 PM'},
      {col: 4, row: 0, label: '12:15 PM'},
      {col: 6, row: 0, label: '10:00 AM'},
      {col: 0, row: 1, label: '6:00 PM'},
      {col: 1, row: 1, label: '6:30 PM'},
      {col: 2, row: 1, label: '5:45 PM'},
      {col: 3, row: 1, label: '6:00 PM'},
      {col: 4, row: 1, label: '6:00 PM'},
      {col: 5, row: 1, label: '11:30 AM'},
      {col: 6, row: 1, label: '6:15 PM'},
      {col: 0, row: 2, label: '9:30 PM'},
      {col: 2, row: 2, label: '9:00 PM'},
      {col: 3, row: 2, label: '9:30 PM'},
      {col: 5, row: 2, label: '9:30 PM'},
      {col: 6, row: 2, label: '9:30 PM'},
    ],
  },
  bars: [0.22, 0.3, 0.33, 0.45, 0.52, 0.66, 0.82, 1],
  avatars: ['AB', 'TP', 'MS', 'RL', 'JI', 'NV'],
  captions: [
    {text: 'Spot the ideas that', accent: 'land.'},
    {text: 'Drafts that sound like', accent: 'you.'},
    {text: 'Published at the', accent: 'right hour.'},
    {text: 'Track it. Grow', accent: 'steadily.'},
  ],
  stats: [
    {value: 12480, suffix: '+', label: 'notes sorted'},
    {value: 300, suffix: 'K+', label: 'drafts shipped'},
    {value: 2, suffix: 'M+', label: 'reads'},
  ],
  tagline: {text: 'Turn saved ideas into', accent: 'results.'},
  cta: {label: 'Start free', url: 'lumen.example'},
  demoLabel: '',
};

/** Arabic RTL sample (placeholder copy — not a product claim; replace every field for a real film) */
export const T03_AR_SAMPLE: T03Params = {
  ...T03_REBUILD,
  dir: 'rtl',
  words: ['احفظ.', 'أجّل.', 'انسَ.', 'كرّر.'],
  socialCard: {name: 'أنت', handle: 'قبل ساعتين', text: 'حفظت ٤٠ منشوراً هذا الأسبوع ولم تقرأ أياً منها.', counterFrom: 1},
  brand: {name: 'علامتك'},
  wall: [
    {name: 'سارة', text: 'ثلاث ملاحظات غيّرت طريقة تخطيطي للأسبوع.'},
    {name: 'فهد', text: 'توقف عن الجمع وابدأ بشيء واحد.'},
    {name: 'نورة', text: 'المسودة التي كدت أحذفها نجحت أكثر.'},
    {name: 'خالد', text: 'نظام هادئ أفضل من صفحة مزدحمة.'},
    {name: 'ريم', text: 'نشرته السابعة صباحاً فاختلفت النتيجة.'},
    {name: 'عمر', text: 'احتفظ بقائمة لما نجح وأعد استخدامه.'},
    {name: 'لمى', text: 'أكتب يومياً لثلاثين يوماً. اليوم ١٢.'},
    {name: 'ماجد', text: 'أفضل فكرة عندك موجودة في ملاحظاتك.'},
    {name: 'هيا', text: 'خطوة واضحة واحدة ثم التي بعدها.'},
    {name: 'سلمان', text: 'لا أحد يتذكر المنشور المثالي.'},
    {name: 'دانة', text: 'جرّب المقدمة واحتفظ بالمضمون.'},
    {name: 'يوسف', text: 'حفظ أقل وتنفيذ أكثر هذا الأسبوع.'},
  ],
  hero: {name: 'منى', handle: 'قبل ٣ ساعات', badge: 'رائج', text: 'رتّبت ٩٠٠ منشور محفوظ. الناجحة منها تشترك في ثلاث حركات، وهذه هي:', metrics: ['١٢٨', '٣٠٤', '٢٫٤ ألف'], views: 38400},
  composer: {name: 'أنت', chip: '+ مسودة', text: 'مسودتك الأولى لا تحتاج أن تكون جيدة، تحتاج أن توجد. اكتبها الآن وعدّلها لاحقاً.', button: 'جدولة'},
  calendar: {
    title: 'هذا الأسبوع',
    subtitle: 'أوقات مقترحة لجمهورك',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    slots: T03_REBUILD.calendar.slots.map((s) => ({...s, label: s.label.replace('AM', 'ص').replace('PM', 'م')})),
  },
  avatars: ['س', 'ف', 'ن', 'خ', 'ر', 'م'],
  captions: [
    {text: 'اكتشف الأفكار التي', accent: 'تنجح.'},
    {text: 'مسودات تشبه', accent: 'صوتك.'},
    {text: 'تُنشر في', accent: 'وقتها.'},
    {text: 'تابع النتيجة، وانمُ', accent: 'بثبات.'},
  ],
  stats: [
    {value: 12480, suffix: '+', label: 'ملاحظة مرتّبة'},
    {value: 300, suffix: ' ألف+', label: 'مسودة منشورة'},
    {value: 2, suffix: ' مليون+', label: 'قراءة'},
  ],
  tagline: {text: 'حوّل أفكارك المحفوظة إلى', accent: 'نتائج.'},
  cta: {label: 'ابدأ مجاناً', url: 'brand.example'},
  demoLabel: 'عرض توضيحي',
};

/** light runtime check (the pinned runtime ships no zod dependency of its own) — throws on a malformed prop */
export const validateT03 = (p: T03Params) => {
  const bad = (m: string): never => {
    throw new Error(`T03 params: ${m}`);
  };
  if (!(p.bpm >= 60 && p.bpm <= 200)) bad(`bpm ${p.bpm} outside 60–200`);
  if (p.words.length !== 4) bad('words: exactly 4 hook words');
  if (p.captions.length !== 4) bad('captions: exactly 4');
  if (p.stats.length !== 3) bad('stats: exactly 3');
  if (p.bars.length < 4 || p.bars.length > 10) bad('bars: 4–10 heights');
  if (p.words.some((w) => /\s/.test(w.trim()))) bad('words: one word each (the punch is a single word)');
  return p;
};
