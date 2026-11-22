/* T05 · sentence_conveyor — THE TIMING of the kit (pure module: no React; tools/export-beats.mjs can bundle it).
   R05 is 29.97 fps; every frame below is R05's measured value ×2 (→ 60 fps) — SPEC §2/§4/§8. Blocks are independent:
   each renders from its own local frame `lf`; the composer (index.tsx) lays them end to end. Only 3–4 STRUCTURAL
   hinges are locked to downbeats (R05: state flip f144 = 0.1 f from a beat, list start f206 = 0.7 f, logo morph
   f659 = 0.0 f) — a block that carries a hinge (click flip, rail start, morph) is shifted onto the next beat by
   HOLDING the previous block (its last frame keeps its slow push); everything else is micro-animation, physical and free.
   The measured springs/eases are defined HERE and rendered by the blocks, so what is declared for the gate (hinges,
   tracks, transitions) is exactly what renders. */
import {FPS} from '../../brand';
import {clamp, hasArabic, lerp} from '../../engine/ease';
import {Grid, makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {EG} from '../../engine/grammar/easings';
import {SPRING, SpringCfg, springTo} from '../../engine/grammar/springs';
import {BlockSpec, T05Props, T05_DEFAULTS} from './params';

export {declared};

/* ───────── measured motion (R05, ×2 from 30 fps) ───────── */
/** R05 SM: pill pop = attack 12 f to 1.22× (peak at +12 f) then release 24 f ~linear to 1.0 (the SPEC's spring
 *  {300, 26} is overdamped and cannot reach 1.22 — the measured two-stage shape is what renders) */
export const popScale = (f: number, at: number) => {
  const t = f - at;
  if (t < 0) return 0;
  if (t < 12) return lerp(0.6, 1.22, EG.cubicOut(t / 12));
  if (t < 36) return lerp(1.22, 1.0, (t - 12) / 24);
  return 1;
};
/** press → release: SPEC gives {120, 10} (only +20 % of the 0.7 → 1.0 travel); R05's measured release peaks at 1.11 from a
 *  0.7 trough (+37 % of travel), so damping 8 is used (ζ 0.365, +30 %) — see README known limits */
export const RELEASE: SpringCfg = {stiffness: 120, damping: 8, mass: 1};
/** bloom radius 0 → 18 %H in 28 f with +21 % overshoot */
export const BLOOM: SpringCfg = {stiffness: 140, damping: 9, mass: 1};
/** hero hand-off to centre ×2.8 (no visible overshoot), 22 f */
export const HERO: SpringCfg = {stiffness: 80, damping: 10, mass: 0.5};
/** the question snap on the pill's arrival (28 f) */
export const QSNAP: SpringCfg = {stiffness: 170, damping: 18, mass: 0.5};
/** the pill grow after a retype (22 f) */
export const PILL_GROW: SpringCfg = {stiffness: 150, damping: 22, mass: 2};
/** cursor entry: overdamped ≈ expo.out over 38 f */
export const CURSOR: SpringCfg = {stiffness: 200, damping: 35, mass: 0.5};
/** the disc sinking under the burst (44 f, soft) */
export const SINK: SpringCfg = {stiffness: 60, damping: 14, mass: 1.5};

/** rail step timing: 8 steps of 36 f (`listStep`) with dwell 10–20 f between them, 12 f lead-in, 16 f tail = 400 f */
export const RAIL = {step: 36, lead: 12, tail: 16, dwell: [12, 10, 16, 10, 14, 10, 12, 12], midSwap: 18, swapFade: 8} as const;
export const railStarts = (steps: number) => {
  const out: number[] = [];
  let cur: number = RAIL.lead;
  for (let i = 0; i < steps; i++) {
    out.push(cur);
    cur += RAIL.step + RAIL.dwell[i % RAIL.dwell.length];
  }
  return out;
};

/** the radial-gradient disc radius (bezier with y1 = 1.83: ≈ +18 % overshoot, computed analytically, not measured on a render) */
export const gradEase = (t: number) => cubic(0.16, 1.83, 0.3, 1, clamp(t));
/** cubic-bezier(x1, y1, x2, y2) at x = t (Newton) */
const cubic = (x1: number, y1: number, x2: number, y2: number, t: number) => {
  let s = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s - t;
    const dx = 3 * (1 - s) * (1 - s) * x1 + 6 * (1 - s) * s * (x2 - x1) + 3 * s * s * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    s -= x / dx;
  }
  s = clamp(s);
  return 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
};

/** unit counters (pure copies of grammar/typing.tsx's, so this module stays free of React/DOM imports for the Node tools) */
const wordUnits = (s: string): string[] => s.match(/\S+\s*|\s+/g) ?? [];
const graphemes = (s: string): string[] => Array.from(new Intl.Segmenter('ar', {granularity: 'grapheme'}).segment(s), (x) => x.segment);

/** delete → retype timings of a Retype block (local frames) */
export const retypeTimes = (spec: Extract<BlockSpec, {kind: 'retype'}>, rtl: boolean) => {
  const mode = rtl || hasArabic(spec.old) ? 'word' : 'grapheme';
  const n = (mode === 'word' ? wordUnits(spec.old) : graphemes(spec.old)).length;
  const collapse = 6; // pill collapses (8 f)
  const del0 = 12;
  const per = 4.6; // 1 unit / 2.3 f @30
  const delEnd = del0 + n * per;
  const typeAt = Math.round(delEnd + 20); // caret hold 20 f
  const word = 24; // words appear whole, 12 f apart @30
  const pillAt = typeAt + spec.typed.length * word;
  const arrowAt = pillAt + 26;
  return {mode: mode as 'word' | 'grapheme', collapse, del0, per, delEnd, typeAt, word, pillAt, arrowAt, dur: arrowAt + 34};
};

/** conveyor: a token pops every 24–54 f (R05: 7 tokens in 2.6 s → ~0.4–0.9 s); `every` overrides the cycle */
export const CONVEYOR_EVERY = [24, 30, 24, 36, 24, 30, 42, 24];
export const conveyorPops = (spec: Extract<BlockSpec, {kind: 'conveyor'}>) => {
  const every = spec.every && spec.every.length ? spec.every : CONVEYOR_EVERY;
  const at: number[] = [6];
  for (let i = 1; i < spec.tokens.length; i++) at.push(at[i - 1] + every[(i - 1) % every.length]);
  return at;
};

/** block durations (R05 SPEC §8, ×2) */
export const blockDur = (spec: BlockSpec, rtl: boolean): number => {
  if (spec.dur !== undefined) return spec.dur;
  switch (spec.kind) {
    case 'opener':
      return 60;
    case 'pullBack':
      return 56;
    case 'conveyor':
      return Math.max(132, conveyorPops(spec)[spec.tokens.length - 1] + 40);
    case 'handOff':
      return 24;
    case 'click':
      return 80;
    case 'burst':
      return 110;
    case 'focusRail': {
      const steps = spec.steps ?? 8;
      const st = railStarts(steps);
      return st[steps - 1] + RAIL.step + RAIL.tail;
    }
    case 'planeToTile':
      return 106;
    case 'wreath':
      return 64;
    case 'gradientQuestion':
      return 138;
    case 'retype':
      return retypeTimes(spec, rtl).dur;
    case 'leanHold':
      return 68;
    case 'morphToMark':
      return 70;
    case 'lockup':
      return 128;
  }
};

/** frames from a block's start to its structural hinge (locked to a downbeat), or null */
export const hingeOffset = (spec: BlockSpec): number | null => {
  if (spec.kind === 'click') return spec.flipAt ?? 54; // the state flip
  if (spec.kind === 'focusRail') return RAIL.lead; // the rail starts stepping
  if (spec.kind === 'morphToMark') return 0; // the goo starts
  return null;
};

export type PlacedBlock = {spec: BlockSpec; start: number; dur: number; index: number};

export const makePlan = (P: Pick<T05Props, 'bpm' | 'offsetF' | 'blocks' | 'dir'>) => {
  const G: Grid = makeGrid(P.bpm, FPS, P.offsetF, 4, false);
  const rtl = P.dir === 'rtl';
  const placed: PlacedBlock[] = P.blocks.map((spec, index) => ({spec, start: 0, dur: blockDur(spec, rtl), index}));
  let cur = 0;
  placed.forEach((b, i) => {
    let start = cur;
    const off = hingeOffset(b.spec);
    if (off !== null && i > 0) {
      // shift onto the next beat by holding the previous block
      const at = start + off;
      const n = Math.ceil((at - G.offsetF) / G.beatLen - 1e-6);
      const pad = Math.max(0, G.beatF(n) - at);
      if (pad > 0) {
        placed[i - 1].dur += pad;
        start += pad;
      }
    }
    b.start = start;
    cur = start + b.dur;
  });
  return {G, rtl, blocks: placed, total: cur, bpm: P.bpm, offsetF: P.offsetF};
};
export type Plan = ReturnType<typeof makePlan>;

/** block boundaries are VELOCITY-CARRIED cuts (grammar carryCut): the outgoing block accelerates out over its last
 *  POSE_OUT frames (blur + fade) and the next enters moving over POSE_IN frames — except where continuity already exists
 *  (the hand-off's hero becomes the next subject; the morph's mark becomes the lockup) or where the cut is the film's ONE
 *  declared hard cut (planeToTile). */
export const POSE_OUT = 16;
export const POSE_IN = 14;
export const boundaryCarries = (prev: PlacedBlock, next: PlacedBlock) => next.spec.kind !== 'planeToTile' && prev.spec.kind !== 'handOff' && prev.spec.kind !== 'morphToMark';

/** which block is on screen at frame f (last block for f ≥ total) */
export const blockAt = (p: Plan, f: number) => {
  for (let i = p.blocks.length - 1; i >= 0; i--) if (f >= p.blocks[i].start) return p.blocks[i];
  return p.blocks[0];
};

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  // structural hinges — ON downbeats (R05: 0.1 / 0.7 / 0.0 f)
  for (const b of p.blocks) {
    const off = hingeOffset(b.spec);
    if (off !== null) hinge(`${b.spec.kind}#${b.index}`, b.start + off, b.spec.kind === 'click' ? 'stateFlip' : b.spec.kind === 'focusRail' ? 'railStart' : 'morph');
  }
  // tracked springs: pop 1.22 ± 0.03 at 12 ± 2 f; release +20–26 %; morph +22–30 %
  declareTrack('pop', {at: 0, from: 0.6, to: 1, range: [-2, 44], fn: (f) => popScale(f, 0), group: 'landings'});
  declareTrack('release', {at: 0, from: 0.7, to: 1, range: [-2, 60], fn: (f) => springTo(f, 0, 0.7, 1, RELEASE), group: 'landings'});
  declareTrack('bloom', {at: 0, from: 0, to: 1, range: [-2, 60], fn: (f) => springTo(f, 0, 0, 1, BLOOM), group: 'landings'});
  declareTrack('morph', {at: 0, from: 0.23, to: 1, range: [-2, 90], fn: (f) => springTo(f, 0, 0.23, 1, SPRING.GOO), group: 'landings'});
  for (const b of p.blocks) {
    const k = b.spec.kind;
    if (k === 'handOff') declareTransition('heroHandOff', b.start, b.dur);
    else if (k === 'planeToTile') declareTransition('cut', b.start, 1, `cut#${b.index}`), declareTransition('planeToTile', b.start + 26, 58);
    else if (k === 'morphToMark') declareTransition('goo', b.start, b.dur);
    else if (k === 'gradientQuestion') declareTransition('radialReveal', b.start, 104);
    else if (k === 'burst') declareTransition('blurFade', b.start + p.blocks[b.index].dur - 10, 10);
    else if (k === 'lockup') declareTransition('match', b.start, 46);
  }
  for (let i = 1; i < p.blocks.length; i++) if (boundaryCarries(p.blocks[i - 1], p.blocks[i])) declareTransition('carryCut', p.blocks[i].start - POSE_OUT, POSE_OUT + POSE_IN, `carryCut#${i}`);
  declareTypeRange(260, 52, 60);
};

/** the demo film's plan — what the acceptance rebuild renders */
export const PLAN = makePlan(T05_DEFAULTS);
makeGrid(T05_DEFAULTS.bpm, FPS, T05_DEFAULTS.offsetF); // registers the grid for the gate
declarePlan(PLAN);
