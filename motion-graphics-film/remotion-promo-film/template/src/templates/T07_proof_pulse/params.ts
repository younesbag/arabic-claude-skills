/* T07 · proof_pulse — the parameters (every visible string, colour, font, tempo and the music file).
   Technique source: R07 (motion-refs analysis/R07/SPEC.md). NOTHING of R07's content is here: no brand, marks,
   people, reply texts, stamp wording, red-carpet gag, or its red/copper/gold pairing as a whole.
   Two parameter sets ship:
   - T07_DEFAULTS  — neutral Arabic RTL placeholders (the starting point; replace every string with
                     real, sourced content — items are real quotes with their authors, numbers are real counts).
   - T07_REBUILD   — the acceptance clone: R07's structure with neutral Latin placeholder copy of similar lengths,
                     a generic circle-square mark, and a palette with R07's LUMA structure but hues rotated ≥ 90°
                     (proves that the technique, not the colour, carries the quality). */

export type Dir = 'rtl' | 'ltr';

/** one font family with its files (under public/). Every family needs Arabic + Latin files when dir is rtl. */
export type FontFam = {family: string; files: {w: string; file: string; range?: string}[]};

export type Palette = {
  /** base ground (R07: warm near-black #0C0807) */
  bg: string;
  /** radial glow behind the hero (R07 #28130F → #4E241A) */
  glow: string;
  /** card fill (R07 #191817) */
  surface: string;
  /** inner UI fill: inputs, code blocks (R07 #141110) */
  surface2: string;
  /** hairlines on dark */
  line: string;
  ink: string;
  inkSoft: string;
  inkMute: string;
  /** outlines, highlight words, rings, progress (R07 ember red #D53F3C) */
  accent: string;
  /** CTA fill, stage floor (R07 #CC2E27 / #97181A) */
  accentDeep: string;
  /** the contrast-face accent word colour (R07 copper #A7683D) */
  serif: string;
  /** climax only: border, badge, confetti, flash tint (R07 gold #EAC856) */
  climax: string;
  /** tool-call checks, connected badge (R07 green ≈ #2DBE6C) */
  success: string;
  /** code string colour (R07 #D7B45A) */
  code: string;
  /** the warm flash on the logo hinge (R07 luma ×3, beige) */
  flash: string;
};

export type Person = {name: string; handle: string; /** staticFile path of a real avatar; omitted = neutral disc */ avatar?: string; /** placeholder disc hue (deg) */ hue?: number};

/** a proof item: a real UI capture (`image`, staticFile path) OR a text card rebuilt live (author + text) */
export type ItemCard = Person & {text: string; /** the phrase inside `text` drawn in the accent colour */ highlight?: string; image?: string};

/** a word of a kinetic line; `accent` = drawn in the contrast face (serif italic Latin / Naskh Arabic) + serif colour */
export type Word = {text: string; accent?: boolean};

export type ToolCall = {ns: string; name: string; args: string[]; progress: string; total: number; result: string};

export type CodePanel = {title: string; tag: string; code: string[]};

export type T07Props = {
  /** music tempo; the structure sits on this beat grid (R07 120 BPM, beat 30 f, item every 2 beats). 100–140 */
  bpm: number;
  /** frame of the first downbeat */
  offsetF: number;
  dir: Dir;
  palette: Palette;
  fonts: {sans: FontFam; serif: FontFam; mono: FontFam};
  /** the opening object (R07: the creator's post): a post card rebuilt live */
  source: {person: Person; meta: string; body: string[]; media: {wordmark: string; line: Word[]}; metrics: string[]; accentMetric: number};
  /** filler content for the soft card wall (cycled to 40) — real public items when you have them */
  wall: ItemCard[];
  /** the question: line 1 = the count, line 2 = the question with ONE accent word */
  headline: {line1: Word[]; line2: Word[]};
  /** the calm UI act */
  agent: {title: string; badge: string; prompt: string; tools: [ToolCall, ToolCall]};
  /** the filter: the counter ramps from values[0] to values[last] (= the kept count) in whole steps, then `noun` morphs into `kept` */
  filter: {values: number[]; noun: string; kept: string};
  /** five proof items, one per 2 beats, each with a different transition (rise · zoom-defocus · light bar · swing · scatter) */
  items: [ItemCard, ItemCard, ItemCard, ItemCard, ItemCard];
  /** the stamp slammed on item 1 */
  stamp: string;
  /** the climax item (spotlight + climax colour + badge) */
  best: ItemCard & {badge: string};
  /** the compatibility beat: a headline with an accent phrase + three code panels (code stays LTR) */
  compat: {line: Word[]; panels: [CodePanel, CodePanel, CodePanel]};
  /** end card. `mark`: staticFile path of the logo mark (svg/png), or 'placeholder' = generic circle-square mark */
  logo: {mark: string; wordmark: string};
  tagline: Word[];
  subline: string;
  cta: {label: string; url: string};
  /** small label on rebuilt UI with demo data (truth rule), '' = none */
  demoLabel: string;
  /** music file under public/ (rendered with the picture), null = picture only (mix with tools/cue_synth.py) */
  music: string | null;
};

/* ───────── fonts (OFL, public/fonts; licences in public/fonts/FONTS.md) ───────── */
const AR = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
export const T07_FONTS: T07Props['fonts'] = {
  sans: {
    family: 'IBM Plex Sans Arabic',
    files: ['400', '500', '600', '700'].flatMap((w) => [
      {w, file: `fonts/ibm-plex-sans-arabic-arabic-${w}.woff2`, range: AR},
      {w, file: `fonts/ibm-plex-sans-arabic-latin-${w}.woff2`, range: LA},
    ]),
  },
  serif: {
    family: 'Amiri',
    files: ['400', '700'].flatMap((w) => [
      {w, file: `fonts/amiri-arabic-${w}.woff2`, range: AR},
      {w, file: `fonts/amiri-latin-${w}.woff2`, range: LA},
    ]),
  },
  mono: {family: 'IBM Plex Mono', files: ['400', '500'].map((w) => ({w, file: `fonts/ibm-plex-mono-latin-${w}.woff2`, range: LA}))},
};

/* ───────── palettes ───────── */
/** R07's measured palette structure (warm near-black, ember accent, copper serif, gold climax) — reference only;
 *  a film never ships this pairing as a whole. Kept to document the luma structure the others follow. */
export const R07_LUMA_STRUCTURE: Palette = {
  bg: '#0C0807', glow: '#4E241A', surface: '#191817', surface2: '#141110', line: '#2A2624', ink: '#F6F5F5', inkSoft: '#B4AFAE', inkMute: '#73706F',
  accent: '#D53F3C', accentDeep: '#CC2E27', serif: '#A7683D', climax: '#EAC856', success: '#2DBE6C', code: '#D7B45A', flash: '#E6D9C2',
};

/** acceptance palette: R07's luma steps, hues rotated ≥ 90° (ground 10°→212°, accent 1°→199°, serif 25°→258°,
 *  climax 47°→312°, code 43°→165°). Success keeps its semantic green. */
export const REBUILD_PALETTE: Palette = {
  bg: '#080A0E', glow: '#1B4768', surface: '#17191D', surface2: '#101318', line: '#252A31', ink: '#F4F6F8', inkSoft: '#ACB2B8', inkMute: '#6C7278',
  accent: '#2E9BDB', accentDeep: '#1B79B8', serif: '#8D7FD6', climax: '#EFA3E4', success: '#2DBE6C', code: '#6FD1B0', flash: '#D9E4F0',
};

/** the neutral Arabic template default: cool graphite ground, one teal accent, amber climax (swap for the brand's) */
export const DEFAULT_PALETTE: Palette = {
  bg: '#080A0D', glow: '#123238', surface: '#15181C', surface2: '#0F1216', line: '#242A30', ink: '#F3F5F6', inkSoft: '#A9B0B5', inkMute: '#687076',
  accent: '#29BABD', accentDeep: '#1D8E91', serif: '#7FD3C9', climax: '#F2A516', success: '#2DBE6C', code: '#E0C27A', flash: '#EDE6D6',
};

/* ───────── the acceptance clone (Latin, LTR) ───────── */
/** 'Plain words *accent phrase*' → Word[] (the starred span is the accent phrase) */
export const words = (s: string): Word[] => {
  let on = false;
  return s.split(' ').map((tok) => {
    if (tok.startsWith('*')) on = true;
    const wd: Word = on ? {text: tok.replace(/\*/g, ''), accent: true} : {text: tok};
    if (tok.endsWith('*')) on = false;
    return wd;
  });
};
const w = words;

export const T07_REBUILD: T07Props = {
  bpm: 120,
  offsetF: 0,
  dir: 'ltr',
  palette: REBUILD_PALETTE,
  fonts: T07_FONTS,
  source: {
    person: {name: 'Avery Lin', handle: '@averylin', hue: 205},
    meta: 'Sep 26',
    body: [
      'Honestly did not expect this to work on the first try.',
      '',
      'Asked for every idea from the team thread in one short brief: "read all of it,',
      'group the duplicates, keep only what we could ship next sprint." Then it just went.',
    ],
    media: {wordmark: 'Wordmark', line: w('Collect every idea, *faster.*')},
    metrics: ['48', '3', '221', '18.2K'],
    accentMetric: 0,
  },
  wall: [
    {name: 'Noor H.', handle: '@noorh', text: 'this is the part I always lose track of', hue: 20},
    {name: 'Dev Rao', handle: '@devrao', text: 'saved, trying it on our backlog tonight', hue: 280},
    {name: 'Kai M.', handle: '@kaim', text: 'the grouping alone saves me an hour', hue: 150},
    {name: 'Ines V.', handle: '@inesv', text: 'wait, it reads the whole thread?', hue: 330},
    {name: 'Luca B.', handle: '@lucab', text: 'finally something for the idea graveyard', hue: 45},
    {name: 'Hana S.', handle: '@hanas', text: 'the shortlist looks better than mine', hue: 190},
    {name: 'Tom E.', handle: '@tome', text: 'how does it decide what to keep?', hue: 100},
    {name: 'Rita K.', handle: '@ritak', text: 'we need this for retro notes', hue: 260},
  ],
  headline: {line1: w('48 ideas.'), line2: w('Which ones *count?*')},
  agent: {
    title: 'Assistant',
    badge: 'Wordmark connected',
    prompt: 'Pull every idea from my thread and shortlist the best ones.',
    tools: [
      {ns: 'tool', name: 'fetch_ideas', args: ['{', '  "source": "replies",', '  "thread": "example.com/t/2718281828459045"', '}'], progress: 'Fetching ideas…', total: 46, result: '46 ideas fetched'},
      {ns: 'tool', name: 'rank_ideas', args: ['{', '  "set_id": "…",', '  "criteria":', '    "useful, specific or surprising; not spam, off-topic or duplicate"', '}'], progress: 'Ranking 46 ideas…', result: '21 kept', total: 46},
    ],
  },
  filter: {values: [44, 21], noun: 'ideas', kept: 'kept.'},
  items: [
    {name: 'Mira Patel', handle: '@mirapatel', text: 'Never thought my idea would survive', highlight: '', hue: 25},
    {name: 'Theo Brandt', handle: '@theobrandt', text: 'Read all 46 ideas? At this point it is\ndoing the product manager’s job\nfor the whole team', highlight: 'doing the product manager’s job', hue: 140},
    {name: 'Lena Ortiz', handle: '@lenaortiz', text: 'I love how it grouped them\nespecially the tags, so clean', highlight: 'so clean', hue: 300},
    {name: 'Omar Haddad', handle: '@omarhaddad', text: 'ranking is the part everyone skips\nours took three meetings', highlight: 'took three meetings', hue: 55},
    {name: 'Jun Park', handle: '@junpark', text: 'That is seriously wild\nyou built this in one go?!', highlight: 'you built this in one go?!', hue: 210},
  ],
  stamp: 'Shortlisted',
  best: {name: 'Sofia Reyes', handle: '@sofiareyes', text: 'Put a vote button on every idea\nso the team picks the next sprint\nin one click', highlight: 'in one click', hue: 350, badge: 'Top pick'},
  compat: {
    line: w('Any app. *Any workflow.*'),
    panels: [
      {title: 'SDK', tag: 'any client', code: ['fetch_ideas', '{', '  "source": "replies",', '  "thread":', '    "example.com/t/', '     2718281828459045"', '}', '', 'rank_ideas', '{', '  "set_id": "…",', '  "criteria":', '    "useful, specific or', '     surprising; not spam,', '     off-topic or duplicate"', '}']},
      {title: 'CLI', tag: 'terminal', code: ['$ tool ideas fetch \\', '    --thread example.com/t/', '    2718281828459045 --wait', '', '$ tool ideas rank <id> \\', '    --criteria "useful,', '    specific or surprising;', '    not spam, off-topic', '    or duplicate" --wait']},
      {title: 'API', tag: 'api.example.com', code: ['POST /v1/sets', '{', '  "source": "replies",', '  "thread":', '    "example.com/t/', '     2718281828459045"', '}', '', 'POST /v1/sets/{id}/rank', '{', '  "criteria":', '    "useful, specific or', '     surprising; not spam,', '     off-topic or duplicate"', '}']},
    ],
  },
  logo: {mark: 'placeholder', wordmark: 'Wordmark'},
  tagline: w("Your team's ideas, *in one place.*"),
  subline: 'Web · API · CLI',
  cta: {label: 'Try it free', url: 'example.com'},
  demoLabel: '',
  music: null,
};

/* ───────── the Arabic template default (neutral placeholders — replace with real, sourced content) ───────── */
export const T07_DEFAULTS: T07Props = {
  ...T07_REBUILD,
  dir: 'rtl',
  palette: DEFAULT_PALETTE,
  source: {
    person: {name: 'اسم الناشر', handle: '@handle', hue: 180},
    meta: '٢٦ سبتمبر',
    body: ['نص المنشور الأصلي يوضع هنا كما هو، سطر أو سطران.', '', 'ثم سطر ثانٍ من المنشور نفسه يشرح ما حدث بالضبط،', 'بلا زيادة ولا مبالغة.'],
    media: {wordmark: 'العلامة', line: w('سطر تعريفي قصير *بكلمة لافتة*')},
    metrics: ['٤٨', '٣', '٢٢١', '١٨٫٢ ألف'],
    accentMetric: 0,
  },
  wall: T07_REBUILD.wall.map((c, i) => ({...c, name: `اسم ${i + 1}`, handle: '@handle', text: 'تعليق قصير حقيقي من القائمة'})),
  headline: {line1: w('٤٨ فكرة.'), line2: w('أيّها *يستحق؟*')},
  agent: {
    title: 'المساعد',
    badge: 'متصل',
    prompt: 'اجمع كل الردود على منشوري واختر أفضلها.',
    tools: [
      {...T07_REBUILD.agent.tools[0], progress: 'جارٍ الجمع…', result: '٤٦ ردّاً جُمعت'},
      {...T07_REBUILD.agent.tools[1], progress: 'جارٍ الترتيب…', result: 'بقي ٢١'},
    ],
  },
  filter: {values: [44, 21], noun: 'فكرة', kept: 'بقيت.'},
  items: [
    {name: 'الاسم الأول', handle: '@handle1', text: 'اقتباس حقيقي قصير من صاحبه', highlight: '', hue: 25},
    {name: 'الاسم الثاني', handle: '@handle2', text: 'اقتباس حقيقي أطول قليلاً فيه عبارة مميزة تُلوَّن بلون التمييز', highlight: 'عبارة مميزة', hue: 140},
    {name: 'الاسم الثالث', handle: '@handle3', text: 'سطر ثالث حقيقي من سطرين تقريباً ينتهي بعبارة لافتة', highlight: 'بعبارة لافتة', hue: 300},
    {name: 'الاسم الرابع', handle: '@handle4', text: 'الاقتباس الرابع كما قاله صاحبه بالضبط وفيه نتيجة واضحة', highlight: 'نتيجة واضحة', hue: 55},
    {name: 'الاسم الخامس', handle: '@handle5', text: 'اقتباس خامس قصير تتجمع كلماته من التبعثر', highlight: 'من التبعثر', hue: 210},
  ],
  stamp: 'اختير',
  best: {name: 'صاحب الذروة', handle: '@handle6', text: 'الاقتباس الأقوى يأتي هنا ويُضاء بلون الذروة عند الوميض', highlight: 'بلون الذروة', hue: 350, badge: 'الأفضل'},
  compat: {line: w('أي أداة. *أي منصة.*'), panels: T07_REBUILD.compat.panels},
  logo: {mark: 'placeholder', wordmark: 'العلامة'},
  tagline: w('سطر العلامة *بكلمة لافتة.*'),
  subline: 'ويب · API · CLI',
  cta: {label: 'ابدأ الآن', url: 'example.com'},
  demoLabel: 'عرض توضيحي',
};
