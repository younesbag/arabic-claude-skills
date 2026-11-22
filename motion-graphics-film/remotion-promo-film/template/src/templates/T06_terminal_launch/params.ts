/* T06 terminal launch — PROPS (typed; defaults = neutral placeholders). The technique is R06's (analysis/R06/SPEC.md):
   a dark one-accent dev-tool launch told by a TYPED CAPTION NARRATOR on a fixed layer, a stage re-framed by a virtual
   camera, and the CRT-line / glyph-decode / pixel-teleport / RGB-matrix-glitch transition family on the beat grid.
   Nothing here is R06's content: no brand, copy, screens, mascot or palette pairing (TEMPLATE_PLAN §b T06).

   Caption markup: `*word*` toggles the accent colour (keywords). Arabic captions type by whole words (never letters),
   Latin by characters on the R06 cadence (3 units on 3 consecutive frames @30, 1 hold → 3 units / 8 f @60). */

export type T06Palette = {
  /** near-black ground (R06 luma ≈ 8) */
  bg: string;
  /** soft radial glow at top centre, a tint of the accent family */
  glow: string;
  /** UI panel fill and a raised fill */
  surface: string;
  surface2: string;
  /** 1 px panel borders */
  line: string;
  ink: string;
  inkSoft: string;
  inkMute: string;
  /** the ONE accent (keywords, state, send button, pixels, the CRT line) */
  accent: string;
  onAccent: string;
  /** glitch edge-halo pair (left / right) — used ONLY during glitches */
  fringeA: string;
  fringeB: string;
  /** diff removed line */
  danger: string;
};

export type CaptionSpec = {
  l1: string;
  l2?: string;
  /** start, in beats after the scene start (default per scene kind) */
  at?: number;
  /** line-2 start in beats after the scene start (default: right after line 1 + a short hold) */
  l2At?: number;
};

export type LogoSpec =
  /** the generic circle-square placeholder mark */
  | {kind: 'mark'}
  /** your own mark: an SVG path `d` in a square viewBox (drawn in onAccent on an accent tile) */
  | {kind: 'path'; d: string; viewBox?: number};

export type AppContent = {
  sidebar: string[];
  newThread: string;
  placeholder: string;
  prompt: string;
  model: string;
  repoChip: string;
  chipBefore: string;
  chipAfter: string;
  chipNote: string;
  access: string;
  /** the log that streams after "send"; logTitle is the row the whip zooms into */
  logTitle: string;
  logLines: string[];
  diff: [string, string][];
};
export type DiagramContent = {
  rows: {name: string; sub: string}[];
  coreTitle: string;
  coreSub: string;
  tableTitle: string;
  events: [string, string][];
  badges: string[];
};
export type TeleportContent = {
  leftLabel: string;
  rightLabel: string;
  threadTitle: string;
  threadLines: string[];
  diff: [string, string][];
  footer: string[];
  menu: string[];
  /** index of the menu item that is clicked */
  pick: number;
};
export type HeroContent = {
  cards: {id: string; title: string; status: string}[];
  panelTitle: string;
};
export type QueueContent = {
  status: string;
  statusSub: string;
  queued: string[];
  input: string;
  placeholder: string;
  model: string;
  flashLabel: string;
  done: string[];
  pr: string;
  prSub: string;
};
export type TableContent = {
  tabs: string[];
  columns: string[];
  rows: {title: string; sub: string; repo: string; status: string}[];
  cli: string;
};
export type RepoContent = {
  name: string;
  badge: string;
  meta: string;
  tree: [string, string][];
  stamp: string;
  options: {title: string; lines: string[]}[];
};

export type SceneSpec =
  | {kind: 'boot'; beats: number; /** beat (within the scene) of the music drop = the glitch + icon snap */ drop?: number}
  | {kind: 'app'; beats: number; caption?: CaptionSpec; content: AppContent}
  | {kind: 'diagram'; beats: number; caption?: CaptionSpec; content: DiagramContent}
  | {kind: 'teleport'; beats: number; caption?: CaptionSpec; content: TeleportContent}
  | {kind: 'hero'; beats: number; caption?: CaptionSpec; content: HeroContent}
  | {kind: 'queue'; beats: number; caption?: CaptionSpec; content: QueueContent}
  | {kind: 'table'; beats: number; caption?: CaptionSpec; content: TableContent}
  | {kind: 'repo'; beats: number; caption?: CaptionSpec; content: RepoContent}
  | {kind: 'end'; beats: number};

export type SceneKind = SceneSpec['kind'];

export type T06Props = {
  /** music tempo; the whole film is laid out on this grid (R06 112.3) */
  bpm: number;
  /** frame of beat 0 (the first downbeat) */
  offsetF: number;
  /** reading direction: rtl puts the caption layer lower-RIGHT and types Arabic by whole words */
  dir: 'ltr' | 'rtl';
  palette: T06Palette;
  /** font families (their files are registered in fonts.ts) */
  fonts: {mono: string; sans: string};
  productName: string;
  /** 'pixel' = dot-matrix wordmark (Latin only), 'text' = live text (required for Arabic), 'auto' */
  wordmark: 'pixel' | 'text' | 'auto';
  /** pixel wordmark: letters from this index render in ink, the ones before in inkSoft */
  wordmarkBrightFrom?: number;
  logo: LogoSpec;
  /** end-card terminal line: `${urlPrefix}${url}` typed on the caption cadence */
  urlPrefix: string;
  url: string;
  subline: string;
  /** a small label on rebuilt UI with demo data ('' = none) */
  demoLabel: string;
  /** a mixed music+SFX track under public/ (staticFile path), or null = silent picture (mix with score.py) */
  music: string | null;
  /** caption size in px (R06 60 px mono, 36 px advance) */
  captionSize: number;
  scenes: SceneSpec[];
};

/* ───────── neutral placeholder content (the acceptance rebuild — never published) ───────── */

export const NEUTRAL_PALETTE: T06Palette = {
  // R06's luma structure (ground ≈ 8, panels ≈ 18, text ≈ 240, one bright accent) hue-shifted ≥ 90°:
  // accent lime 76° → aqua 174°; glitch pair magenta/cyan → violet/amber
  bg: '#09090A',
  glow: '#101716',
  surface: '#111314',
  surface2: '#17191A',
  line: '#282B2C',
  ink: '#EEF1EC',
  inkSoft: '#A3A8A5',
  inkMute: '#646A68',
  accent: '#2DF5E1',
  onAccent: '#04110F',
  fringeA: '#6A5BFF',
  fringeB: '#F5B81C',
  danger: '#E5484D',
};

const APP: AppContent = {
  sidebar: ['rename config loader', 'check open reviews', 'draft the weekly notes', 'profile slow sync'],
  newThread: 'New thread',
  placeholder: 'Ask anything',
  prompt: 'fix the config loader and open a PR',
  model: 'Model 4 · High',
  repoChip: 'workbench',
  chipBefore: 'Local',
  chipAfter: 'Remote',
  chipNote: 'Remote · primary checkout · its own box',
  access: 'Full access',
  logTitle: 'Working · runner-b · vm-7a1c',
  logLines: ['→ Read src/config/loader.ts', '→ Grep "loadConfig" in src (12 matches)', 'The loader reads the file twice. Merging the reads.'],
  diff: [
    ['-', '  const raw = readFile(path); parse(readFile(path))'],
    ['+', '  const raw = readFile(path); parse(raw)'],
  ],
};

const DIAGRAM: DiagramContent = {
  rows: [
    {name: 'runner-a', sub: 'model a · shell'},
    {name: 'runner-b', sub: 'model b · editor'},
    {name: 'runner-c', sub: 'any model / any key'},
  ],
  coreTitle: 'workbench core',
  coreSub: 'one stream · every runner',
  tableTitle: 'SESSION EVENTS',
  events: [
    ['handshake', 'accepted'],
    ['started', 'turn 1'],
    ['record', 'tool · read'],
    ['record', 'tool · grep'],
    ['sub_task', 'review'],
    ['record', 'message'],
    ['finished', 'completed'],
  ],
  badges: ['account a  ✓', 'account b  ✓', 'your own keys  ✓'],
};

const TELEPORT: TeleportContent = {
  leftLabel: 'LOCAL · THIS MACHINE',
  rightLabel: 'REMOTE · VM-7A1C',
  threadTitle: 'rename config loader',
  threadLines: ['Explored 2 files, 1 search', 'The loader reads the file twice. Merging the reads.'],
  diff: [
    ['-', 'parse(readFile(path))'],
    ['+', 'parse(raw)'],
  ],
  footer: ['workbench', 'Local primary', 'rename-loader'],
  menu: ['Rename', 'Fork', 'Move to remote', 'Archive'],
  pick: 2,
};

const HERO: HeroContent = {
  panelTitle: 'rename config loader',
  cards: [
    {id: 'vm-7a1c', title: 'rename config loader', status: 'running'},
    {id: 'vm-3f0d', title: 'write api examples', status: 'running'},
    {id: 'vm-c28e', title: 'review the sync change', status: 'running'},
    {id: 'vm-91b4', title: 'migrate the jobs api', status: 'running'},
  ],
};

const QUEUE: QueueContent = {
  status: 'Adding a regression test for the retry race.',
  statusSub: '→ Grep "retryAfter" in test (4 matches)',
  queued: ['also add a regression test', 'update the changelog'],
  input: 'then ship it',
  placeholder: 'Ask for a follow-up',
  model: 'Model 4 · Medium · Remote',
  flashLabel: 'offline · 3h later',
  done: ['Regression test added · 43 pass', 'CHANGELOG.md updated', 'Welcome back · vm-7a1c ran 3 queued tasks'],
  pr: 'PR #212  retry race fix',
  prSub: 'ready for review',
};

const TABLE: TableContent = {
  tabs: ['All sessions', 'Running', 'Failed'],
  columns: ['SESSION', 'REPOSITORY', 'STATUS', 'LAST ACTIVITY'],
  rows: [
    {title: 'Rename config loader', sub: 'runner-b · model b', repo: 'workbench', status: 'Running'},
    {title: 'Explore a faster search index', sub: 'runner-a · model a', repo: 'searchkit', status: 'Running'},
    {title: 'Review the sync change', sub: 'runner-b · model b', repo: 'workbench', status: 'Running'},
    {title: 'Write api reference examples', sub: 'runner-c · model c', repo: 'docs-site', status: 'Running'},
    {title: 'Migrate the jobs api', sub: 'runner-a · model a', repo: 'jobs', status: 'Running'},
    {title: 'Update the changelog', sub: 'runner-b · model b', repo: 'workbench', status: 'Running'},
    {title: 'Profile the slow sync', sub: 'runner-c · model c', repo: 'syncd', status: 'Running'},
    {title: 'Simplify the settings page', sub: 'runner-a · model a', repo: 'webapp', status: 'Running'},
  ],
  cli: '$ bench run --remote -n 8 < tasks.txt',
};

const REPO: RepoContent = {
  name: 'workbench-core',
  badge: 'Go',
  meta: 'built on 8x',
  tree: [
    ['src/', ''],
    ['  api/', 'http + events'],
    ['  runtime/', 'runner processes'],
    ['  session/', 'history + traces'],
    ['  sync/', ''],
    ['  workspace/', ''],
    ['plugins/', ''],
    ['install/', ''],
    ['go.mod', ''],
  ],
  stamp: 'OPEN-CORE',
  options: [
    {title: 'Self-host', lines: ['your server · your database', '$ bench serve --self-host']},
    {title: 'Managed', lines: ['we run the always-on box for you']},
  ],
};

/** the acceptance rebuild: R06's structure shortened to ≈ 35 s keeping every technique (TEMPLATE_PLAN §b T06) */
export const REBUILD_PARAMS: T06Props = {
  bpm: 112.3,
  offsetF: 0,
  dir: 'ltr',
  palette: NEUTRAL_PALETTE,
  fonts: {mono: 'IBM Plex Mono', sans: 'IBM Plex Sans Arabic'},
  productName: 'workbench',
  wordmark: 'pixel',
  wordmarkBrightFrom: 4,
  logo: {kind: 'mark'},
  urlPrefix: '$ open ',
  url: 'https://workbench.example',
  subline: 'early access · sample build',
  demoLabel: '',
  // the acceptance mix is generated (score.py) and muxed after the silent picture render — no file ships with the skill
  music: null,
  captionSize: 60,
  scenes: [
    {kind: 'boot', beats: 6, drop: 4},
    {kind: 'app', beats: 10, content: APP, caption: {l1: 'same desk. same tools.', l2: 'now on *a remote box*.'}},
    {kind: 'diagram', beats: 10, content: DIAGRAM, caption: {l1: '*shell*. *editor*. *browser*.', l2: 'your own keys. not ours.'}},
    {kind: 'teleport', beats: 10, content: TELEPORT, caption: {l1: 'running *local*?', l2: '*send it* to the server.'}},
    {kind: 'hero', beats: 6, content: HERO, caption: {l1: 'every task.', l2: '*its own box*.'}},
    {kind: 'queue', beats: 7, content: QUEUE, caption: {l1: '*queue* the next three.', l2: 'back to *a result*.'}},
    {kind: 'table', beats: 4, content: TABLE, caption: {l1: 'one task?', l2: 'run *the batch*.'}},
    {kind: 'repo', beats: 5, content: REPO, caption: {l1: 'open *core*.', l2: 'host it. or *let us*.'}},
    {kind: 'end', beats: 8},
  ],
};

/** the same film with no audio file (diagnostic stills / silent renders) */
export const REBUILD_SILENT: T06Props = {...REBUILD_PARAMS, music: null};

/** R06's full length (≈ 55 s): the rebuild's scenes with R06-like holds (longer beats) — same content */
export const FULL_PARAMS: T06Props = {
  ...REBUILD_PARAMS,
  music: null,
  scenes: REBUILD_PARAMS.scenes.map((s) => ({...s, beats: ({boot: 7, app: 12, diagram: 12, teleport: 11, hero: 16, queue: 12, table: 8, repo: 8, end: 9} as Record<string, number>)[s.kind] ?? s.beats})) as SceneSpec[],
};

/** RTL check: Arabic captions (whole words, lower-right), an Arabic product name in live-text wordmark mode. Neutral
 *  placeholder copy (Gulf register) — for verifying shaping/caret/layout, not a film. */
const arCap = (sc: SceneSpec, l1: string, l2: string): SceneSpec => ('caption' in sc && sc.caption ? {...sc, caption: {...sc.caption, l1, l2}} : sc);
export const ARABIC_SAMPLE: T06Props = {
  ...REBUILD_PARAMS,
  dir: 'rtl',
  productName: 'ورشة',
  wordmark: 'text',
  music: null,
  scenes: REBUILD_PARAMS.scenes.map((sc) => {
    switch (sc.kind) {
      case 'app':
        return arCap(sc, 'نفس المكتب. نفس *الأدوات*.', 'الحين على *جهاز بعيد*.');
      case 'diagram':
        return arCap(sc, '*طرفية*. *محرر*. *متصفح*.', 'مفاتيحك أنت. مو مفاتيحنا.');
      case 'teleport':
        return arCap(sc, 'شغّال *محلي*؟', '*انقله* للسيرفر.');
      case 'hero':
        return arCap(sc, 'كل مهمة.', '*بجهازها الخاص*.');
      case 'queue':
        return arCap(sc, '*رتّب* الثلاث الجاية.', 'وارجع *للنتيجة*.');
      case 'table':
        return arCap(sc, 'مهمة وحدة؟', 'شغّل *الدفعة كلها*.');
      case 'repo':
        return arCap(sc, 'نواة *مفتوحة*.', 'استضفها. أو *خلّنا نستضيفها*.');
      default:
        return sc;
    }
  }),
};
