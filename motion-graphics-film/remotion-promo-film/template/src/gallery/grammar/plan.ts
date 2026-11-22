/* GRAMMAR GALLERY — plan (pure: no React). One screen = one bar at 120 BPM (beat 30 f, bar 120 f) showing four
   primitives as 2×2 tiles (each tile is a full 1920×1080 stage at half scale), then a full-frame finale that
   composes the grammar. Every demo triggers on the beat grid. The same motion functions drive the tiles AND the
   declarations below (hinges, tracks, transitions) that tools/export-beats.mjs writes for tools/signature.py:
     node tools/export-beats.mjs --entry src/gallery/grammar/plan.ts --out out/gallery_beats.json */
import {FPS} from '../../brand';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, hinge} from '../../engine/grammar/decl';
import {EG, logScale} from '../../engine/grammar/easings';
import {SPRING, SpringName, springTo} from '../../engine/grammar/springs';
import {stagger} from '../../engine/grammar/stagger';

export {declared} from '../../engine/grammar/decl';
export {FPS};

export const G = makeGrid(120, FPS, 0);
export const SCREEN = G.barF(1); // 120 f
export const FINALE = G.barF(2); // 240 f

/** tile ids per screen (2×2, reading order: right→left in RTL — tile 0 is top-right) */
export const SCREENS: {id: string; title: string; tiles: string[]}[] = [
  {id: 's01', title: 'springs · easings · stagger', tiles: ['springs', 'easings', 'bars', 'words']},
  {id: 's02', title: 'carry cut · optics · beat', tiles: ['carryCut', 'moBlur', 'focusPull', 'beat']},
  {id: 's03', title: 'typing (Arabic-safe)', tiles: ['typeWord', 'typeLatin', 'typeMask', 'typeDelete']},
  {id: 's04', title: 'rig · depth · counters', tiles: ['rig', 'cardWall', 'dropCounter', 'slotCounter']},
  {id: 's05', title: 'counters · fx', tiles: ['liveTail', 'shock', 'impact', 'glint']},
  {id: 's06', title: 'atmosphere · glass · goo', tiles: ['atmosphere', 'spotlight', 'glass', 'goo']},
  {id: 's07', title: 'lens · paper', tiles: ['lens', 'sticker', 'handwrite', 'paperSway']},
  {id: 's08', title: 'misc', tiles: ['colorState', 'conveyor', 'focusRail', 'chrome']},
  {id: 's09', title: 'misc · camera moves', tiles: ['homography', 'parabola', 'whipZoom', 'logScale']},
  {id: 's10', title: 'transitions 1', tiles: ['crt', 'zoomIris', 'lightBar', 'zoomDefocus']},
  {id: 's11', title: 'transitions 2', tiles: ['flood', 'shapeMatch', 'pixel', 'glitch']},
  {id: 's12', title: 'transitions 3', tiles: ['torn', 'scissors', 'sheet', 'roll']},
  {id: 's13', title: 'transitions 4', tiles: ['swing', 'scatter', 'implode', 'smear']},
];
export const screenStart = (i: number) => i * SCREEN;
export const FINALE_AT = SCREENS.length * SCREEN;
export const TOTAL = FINALE_AT + FINALE;
export const screenOf = (tile: string) => SCREENS.findIndex((s) => s.tiles.includes(tile));

/* ── shared motion (LOCAL frames of a screen/finale) ── */
export const SPRING_TILE: SpringName[] = ['SNAP', 'HOUSE', 'LAND', 'SLAM', 'POP'];
/** spring presets start 4 f before beat 1 so they PEAK near the hit (R02: start 30k, peak 30k+4) */
export const SPRING_AT = G.anticipate(1);
export const springBar = (name: SpringName, f: number) => springTo(f, SPRING_AT, 0, 1, SPRING[name]);
export const BARS_AT = G.anticipate(1);
export const BARS_N = 7;
/** R02 bars: HOUSE spring, 2.2 f stagger (0, 2, 4, 7, 9, 11, 13) */
export const barAt = (i: number) => BARS_AT + stagger(i, 2.2);
export const houseBar = (i: number, f: number) => springTo(f, barAt(i), 0, 1, SPRING.HOUSE);
export const WORDS_AT = G.anticipate(1);
export const wordAt = (i: number) => WORDS_AT + stagger(i, 3);
export const LOGSCALE = (f: number) => logScale(f, 30, 102, 1.6, 1, EG.snapDrift);

/* transitions: [tile, kind, local start, length] — starts sit on beats (or end on one: CRT collapse) */
export const TRANS: {tile: string; kind: string; at: number; dur: number}[] = [
  {tile: 'carryCut', kind: 'carryCut', at: G.beatF(2) - 20, dur: 36},
  {tile: 'crt', kind: 'crt', at: G.beatF(2) - 9, dur: 20},
  {tile: 'zoomIris', kind: 'zoomIris', at: G.beatF(1), dur: 23},
  {tile: 'lightBar', kind: 'lightBar', at: G.beatF(1), dur: 17},
  {tile: 'zoomDefocus', kind: 'zoomDefocus', at: G.beatF(2), dur: 11},
  {tile: 'flood', kind: 'flood', at: G.beatF(2) - 6, dur: 6},
  {tile: 'shapeMatch', kind: 'shapeMatch', at: G.beatF(1), dur: 16},
  {tile: 'pixel', kind: 'pixel', at: G.beatF(1) - 4, dur: 69},
  {tile: 'glitch', kind: 'glitch', at: G.beatF(1), dur: 41},
  {tile: 'torn', kind: 'torn', at: G.beatF(2), dur: 8},
  {tile: 'scissors', kind: 'torn', at: G.beatF(1), dur: 22},
  {tile: 'sheet', kind: 'sheet', at: G.beatF(2), dur: 10},
  {tile: 'roll', kind: 'roll', at: G.beatF(2), dur: 48},
  {tile: 'swing', kind: 'swing', at: G.beatF(1), dur: 30},
  {tile: 'scatter', kind: 'scatter', at: G.beatF(1), dur: 30},
  {tile: 'implode', kind: 'implode', at: G.beatF(1), dur: 19},
  {tile: 'smear', kind: 'smear', at: G.beatF(2) - 6, dur: 20},
  {tile: 'goo', kind: 'goo', at: G.beatF(1), dur: 40},
  {tile: 'paperSway', kind: 'stepped', at: 0, dur: 120},
];
export const transAt = (tile: string) => TRANS.find((t) => t.tile === tile)?.at ?? 0;

/* finale (local frames 0…239): words on beats 0–3, carry cut on bar 2, slam + flash on beat 5 */
export const FIN = {
  words: [0, 1, 2, 3].map((n) => G.anticipate(n, 3)),
  cut: G.beatF(4),
  slam: G.beatF(4) + 2,
  hit: G.beatF(5),
  glint: G.beatF(6),
};
/** the finale's logo slam 1.65 → 1 on SLAM (R07), lands near beat 5 */
export const finaleSlam = (f: number) => springTo(f, FIN.slam, 1.65, 1, SPRING.SLAM);

/* ── declarations (absolute composition frames) ── */
SCREENS.forEach((s, i) => hinge(`${s.id}.bar`, screenStart(i), 'screen'));
hinge('finale.bar', FINALE_AT, 'screen');
hinge('finale.cut', FINALE_AT + FIN.cut, 'carryCut');
hinge('finale.hit', FINALE_AT + FIN.hit, 'flash');
hinge('finale.bar2', FINALE_AT + G.barF(1), 'bar');
for (const t of TRANS) {
  const S0 = screenStart(screenOf(t.tile));
  // the hinge is the beat the transition is built around: its start, or its end for collapse/flood/carry
  const hitF = t.kind === 'crt' || t.kind === 'flood' || t.kind === 'carryCut' ? (t.kind === 'crt' ? t.at + 9 : t.kind === 'flood' ? t.at + 6 : t.at + 20) : t.kind === 'pixel' ? t.at + 4 : t.kind === 'smear' ? t.at + 6 : t.at;
  hinge(`${t.tile}.hit`, S0 + hitF, t.kind);
  if (t.kind !== 'stepped') declareTransition(t.kind, S0 + t.at, t.dur, t.tile);
}
declareTransition('carryCut', FINALE_AT + FIN.cut - 20, 36, 'finale.cut');
declareTransition('flash', FINALE_AT + FIN.hit, 2, 'finale.flash');
{
  const S0 = screenStart(screenOf('springs'));
  for (const n of SPRING_TILE) declareTrack(`spring.${n}`, {at: S0 + SPRING_AT, from: 0, to: 1, range: [S0 + SPRING_AT - 2, S0 + SPRING_AT + 70], fn: (F) => springBar(n, F - S0)}); // presets are compared side by side, not staggered
  const S1 = screenStart(screenOf('bars'));
  for (let i = 0; i < BARS_N; i++) declareTrack(`bars.${i}`, {at: S1 + barAt(i), from: 0, to: 1, range: [S1 + BARS_AT - 2, S1 + BARS_AT + 70], fn: (F) => houseBar(i, F - S1), group: 'bars'});
  const S2 = FINALE_AT;
  declareTrack('finale.slam', {at: S2 + FIN.slam, from: 1.65, to: 1, range: [S2 + FIN.slam - 2, S2 + FIN.slam + 70], fn: (F) => finaleSlam(F - S2)});
  const S3 = screenStart(screenOf('logScale'));
  declareTrack('logScale.snapDrift', {at: S3 + 30, from: 1.6, to: 1, range: [S3 + 28, S3 + 104], fn: (F) => LOGSCALE(F - S3)});
}
declareTypeRange(170, 18, 36);

/** shot table for tools/export-beats.mjs (seconds are derived there) */
export const SHOT: Record<string, [number, number]> = Object.fromEntries([...SCREENS.map((s, i) => [s.id, [screenStart(i), screenStart(i) + SCREEN]] as [string, [number, number]]), ['finale', [FINALE_AT, TOTAL]]]);
export const ENERGY: Record<string, 1 | 2 | 3> = Object.fromEntries(Object.keys(SHOT).map((k) => [k, 3]));
export const HOLDS: Record<string, boolean> = {};
