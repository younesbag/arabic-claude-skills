/* T01 · studio_reel — THE TIMING (pure module: no React; tools/export-beats.mjs bundles it).
   The scenes sit on the beat grid: every CUT is a beat (the reference cuts on kicks — 10 of 16 within +-2 f), each
   cut is a velocity-carried pair (exit-accelerate 20 f -> enter-moving 16 f, both directionally blurred), and every
   scene opens with a snap (19-23 % of its travel in the first frame) and then keeps drifting.
   Micro-timings (TM) are PHYSICAL frames measured on R01 (motion-refs analysis/R01/SPEC.md §3/§5, frames x2 from
   29.97 fps to 60): they do not snap to the grid — only the cuts do (R01: internal moves are not beat-locked).
   The shots, the cue sheet and the gate declarations all read TM, so what is declared is exactly what renders. */
import {FPS} from '../../brand';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {EG, logScale} from '../../engine/grammar/easings';
import {SPRING, SpringCfg, springP, springTo} from '../../engine/grammar/springs';
import {T01_DEFAULTS} from './params';
import type {SceneKind, T01Props, Vec} from './params';

export {declared};

export type CarryVec = {x: number; y: number; s: number; rz: number};
type SceneIn = {kind: SceneKind; beats?: number; carry?: Vec; exit?: 'carry' | 'flood' | 'both'};
export type PlanIn = {bpm: number; offsetF: number; dir: 'rtl' | 'ltr'; scenes: ReadonlyArray<SceneIn>};

/** default scene length: 5 beats (156 f at 114.9 BPM — R01's median shot is 2.6 s) */
export const DEFAULT_BEATS = 5;
/** the default exit vectors, cycled: up (pan) . reading-start side . down . push-in . reading-end side . roll */
const CYCLE: CarryVec[] = [
  {x: 0, y: -180, s: 0.08, rz: 0},
  {x: 260, y: 0, s: 0.06, rz: 0},
  {x: 0, y: 180, s: 0.05, rz: 0},
  {x: 0, y: 0, s: 0.35, rz: 0},
  {x: -260, y: 0, s: 0.06, rz: 0},
  {x: 0, y: -160, s: 0.06, rz: 5},
];
/** kind-specific exits: the button scene SHRINKS out (R01 f1880: 1.0 -> 0.78 in 16 accelerating f), the prompt scene
 *  leaves on the zoom it already made (x5 into the send button) */
const KIND_CARRY: Partial<Record<SceneKind, CarryVec>> = {button: {x: 0, y: 0, s: -0.22, rz: 0}, prompt: {x: 0, y: 0, s: 0.5, rz: 0}};

/** measured micro-timings, frames LOCAL to a scene (l = f - scene start) at 60 fps */
export const TM = {
  /** SM1 + SM3 + SM9: snap 1.60 -> 1.0 over 72 f (snapDrift), words 4 f stagger, 3 cursors entering at 2/4/16 f over 48 f */
  headline: {snap: 72, words: 6, step: 4, cursorAt: [2, 4, 16] as const, cursorDur: 48, outLead: 44},
  /** M02 dashboard push 0.89 -> 1.0 over 100 f (slowInTail); cursors act on the UI */
  ui: {zoomDur: 100, cursorAt: [4, 8, 14] as const, cursorDur: 40, dragAt: 46, dragDur: 44, clickAt: 46},
  /** M03/SM5 DropCounter 30 f, pill pops, shrink to 0.45 over 16 f (inCubic) + rack focus, card grows, brackets 12 f */
  number: {at: 4, dur: 30, pillAt: 36, shrinkAt: 62, shrinkDur: 16, cardAt: 62, bracketAt: 84, bracketDur: 12},
  /** M04/SM8 pop - drift - pop (5 f pops with +0.4 %/f creep between), chips swap every 2 beats */
  shape: {pops: [56, 102] as const, chipBeats: 2, pushLead: 16},
  /** M05/SM6 focus-pull fly-in 76 f (x11.4 -> 1, blur 18 -> 4 -> 0), slider drag, words 4 f */
  form: {flyDur: 76, wordsAt: 30, dragAt: 56, dragDur: 60},
  /** S07 words 4 f stagger, name pill swaps in an accelerating list (measured 48/24/20/20/24 f, compressed x0.83) */
  swap: {wordsAt: 4, step: 4, first: 26, every: [40, 22, 18, 18, 20] as const, wipe: 12},
  /** S08 icons burst k220 c14 stagger 2 f, orbit 0.6 deg/f */
  icons: {textAt: 0, burstAt: 8, step: 2, orbitDegPerF: 0.6},
  /** SM7 typing 60 cps (Arabic: a word every 6 f), zoom x5 into send (10 f inCubic), press squash */
  prompt: {typeAt: 8, zoomAt: 88, zoomDur: 10, zoomTo: 5, pressAt: 114},
  /** S11 approach x4.7 area in 32 f, rotateY 0 -> pi over 100 f (inOutSine), streak planes */
  object: {approachDur: 32, rotAt: 20, rotDur: 100},
  /** S12 slow stagger 16/8/12 f, slot spring k180 c16, goo re-layout, push 1.0 -> 1.4 */
  manifesto: {steps: [16, 8, 12] as const, slot: {stiffness: 180, damping: 16, mass: 1} as SpringCfg, push: 24},
  /** M13 cursor fly-in 12 f, click (+3 % in 1 f, glow peak +16 f) */
  button: {cursorAt: 40, cursorDur: 12, clickAt: 66, glowPeak: 16},
  /** M14 logo settle 142 f (logoSettle), then -0.02 %/f */
  logo: {settle: 142, drift: 0.0002, taglineAt: 40},
  /** the white flood that closes a UI scene: 6 f inExpo circle */
  flood: 6,
  /** carry cut: outgoing accelerates over 20 f, incoming decelerates over 16 f */
  cut: {out: 20, in: 16},
};

/** manifesto timings from the scene length: slot 1, slot 2, goo re-layout (fractions of L) */
export const manifestoT = (L: number) => ({ins1: Math.round(0.3 * L), ins2: Math.round(0.5 * L), goo: Math.round(0.72 * L), push: L - TM.manifesto.push});
/** word k of the manifesto appears at this local frame (steps cycle 16/8/12 f) */
export const manifestoWordAt = (k: number) => {
  let t = 4;
  for (let j = 0; j < k; j++) t += TM.manifesto.steps[j % 3];
  return t;
};
/** local frames of the name-pill swaps (first name = swap 0) */
export const swapTimes = (n: number) => {
  const out = [TM.swap.first];
  for (let k = 1; k < n; k++) out.push(out[k - 1] + TM.swap.every[Math.min(k - 1, TM.swap.every.length - 1)]);
  return out;
};

export const makePlan = (P: PlanIn) => {
  const G = makeGrid(P.bpm, FPS, P.offsetF, 4, false);
  const sg = P.dir === 'rtl' ? -1 : 1;
  const n = P.scenes.length;
  const starts: number[] = [];
  const ends: number[] = [];
  let cum = 0;
  P.scenes.forEach((s, i) => {
    cum += Math.max(2, s.beats ?? DEFAULT_BEATS);
    starts.push(i === 0 ? 0 : ends[i - 1]);
    ends.push(G.beatF(cum));
  });
  const carry: CarryVec[] = P.scenes.map((s, i) => {
    const base = KIND_CARRY[s.kind] ?? CYCLE[i % CYCLE.length];
    const o = s.carry ?? {};
    return {x: (o.x ?? base.x) * sg, y: o.y ?? base.y, s: o.s ?? base.s, rz: (o.rz ?? base.rz) * sg};
  });
  const exit: ('carry' | 'flood' | 'both')[] = P.scenes.map((s) => s.exit ?? (s.kind === 'ui' ? 'both' : 'carry'));
  return {
    G,
    bpm: P.bpm,
    offsetF: P.offsetF,
    beat: G.beatLen,
    sg: sg as 1 | -1,
    n,
    starts,
    ends,
    lens: ends.map((e, i) => e - starts[i]),
    kinds: P.scenes.map((s) => s.kind),
    carry,
    exit,
    total: ends[n - 1] ?? 0,
  };
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  // structural hinges: every cut ON a beat, kind = how it is carried
  p.starts.forEach((a, i) => {
    if (i === 0) return;
    hinge(`cut-${i}`, a, p.exit[i - 1] === 'carry' ? 'carryCut' : 'flood');
    declareTransition('carryCut', a - TM.cut.out, TM.cut.out + TM.cut.in, `carryCut-${i}`);
    if (p.exit[i - 1] !== 'carry') declareTransition('colourFlood', a - TM.flood, TM.flood, `flood-${i}`);
  });
  p.kinds.forEach((k, i) => {
    const a = p.starts[i];
    const L = p.lens[i];
    if (k === 'headline') {
      declareTrack(`headline-snap-${i}`, {at: a, from: 1.6, to: 1, range: [a, a + TM.headline.snap + 8], fn: (f) => logScale(f - a, 0, TM.headline.snap, 1.6, 1, EG.snapDrift)});
      for (let w = 0; w < TM.headline.words; w++) {
        const at = a + 6 + w * TM.headline.step;
        declareTrack(`headline-word-${i}-${w}`, {at, from: 0, to: 1, range: [at - 1, at + 12], group: `words-${i}`, fn: (f) => EG.cubicOut(Math.min(1, Math.max(0, (f - at) / 8)))});
      }
    }
    if (k === 'shape') {
      TM.shape.pops.forEach((pt, j) => declareTrack(`shape-pop-${i}-${j}`, {at: a + pt, from: 0, to: 1, range: [a + pt - 1, a + pt + 30], group: 'landings', fn: (f) => springP(f, a + pt, SPRING.POP)}));
    }
    if (k === 'icons') {
      for (let j = 0; j < 8; j++) {
        const at = a + TM.icons.burstAt + j * TM.icons.step;
        declareTrack(`icon-${i}-${j}`, {at, from: 0, to: 1, range: [at - 1, at + 34], group: `icons-${i}`, fn: (f) => springP(f, at, {stiffness: 220, damping: 14, mass: 1})});
      }
    }
    if (k === 'logo') {
      declareTrack(`logo-settle-${i}`, {at: a, from: 1.86, to: 1, range: [a, Math.min(a + L, a + TM.logo.settle + 10)], fn: (f) => logScale(f - a, 0, TM.logo.settle, 1.86, 1, EG.logoSettle)});
    }
    if (k === 'button') {
      const at = a + TM.button.clickAt;
      declareTrack(`button-click-${i}`, {at, from: 1, to: 1, range: [at - 1, at + 30], fn: (f) => 1 + 0.03 * (1 - springP(f, at, SPRING.SNAP))});
    }
    if (k === 'number') {
      const at = a + TM.number.cardAt;
      declareTrack(`number-card-${i}`, {at, from: 0.6, to: 1, range: [at - 1, at + 40], group: 'landings', fn: (f) => springTo(f, at, 0.6, 1, SPRING.SNAP)});
    }
  });
  declareTypeRange(150, 24, 30);
};

/** plan + gate declarations for a set of props (registers the grid, hinges, tracks, transitions) */
export const planFromProps = (P: Pick<T01Props, 'bpm' | 'offsetF' | 'dir' | 'scenes'>) => {
  const p = makePlan(P);
  makeGrid(P.bpm, FPS, P.offsetF); // registers the grid for the gate
  declarePlan(p);
  return p;
};

/** the Arabic `reel20` preset — what tools/export-beats.mjs declares by default (pass --props for another film) */
export const PLAN = planFromProps(T01_DEFAULTS);
