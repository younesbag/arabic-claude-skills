/* T04 · world_journey — THE TIMING (pure module: no React; tools/export-beats.mjs can bundle it).
   Frames are R04's own (motion-refs analysis/R04/SPEC.md §2/§8, 60 fps, 2400 f = 40 s). R04 is NOT beat-locked
   (median |Δ| 218 ms vs 125 ms random): the music is an ambient bed, so NO structural hinge is declared — what the
   gate reads here are tracked springs and the declared transitions (≥ 5 shape-match / dive hand-offs, 0 hard cuts).
   Optional chapters can be dropped (`skip`): every event frame is then remapped through R() so the film stays
   contiguous. The motion functions with R04's fitted constants live HERE and are rendered by the shots. */
import {FPS} from '../../brand';
import {E, clamp, lerp} from '../../engine/ease';
import {PUSH, ambientPush} from '../../engine/grammar/ambient';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared} from '../../engine/grammar/decl';
import {EG} from '../../engine/grammar/easings';
import {SPRING, SpringCfg, springP, springTo} from '../../engine/grammar/springs';
import type {SkipKey} from './params';

export {declared};

/** R04 S4 callout pop (SPEC §8: st 300 d 22) */
export const CALLOUT_SPRING: SpringCfg = {stiffness: 300, damping: 22, mass: 1};
/** R04 S13 phone enter (SPEC §4: st 250 d 30 m 0.5 ≈ expo.out, settles in 42 f) */
export const PHONE_SPRING: SpringCfg = {stiffness: 250, damping: 30, mass: 0.5};
/** R04 S7 exploded layers (calm, no overshoot): SPRING.OVERDAMPED {100, 40, 0.5} */
export const LAYER_SPRING = SPRING.OVERDAMPED;

/** reference frame ranges of the optional chapters (removed when skipped) */
const SKIP_RANGES: Record<SkipKey, [number, number]> = {steps: [900, 1100], system: [1100, 1383], fly: [1600, 1774], form: [1774, 1968]};

/** true exponential in-out (R04 device rotate: 19 f expo.inOut) */
export const inOutExpo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? EG.inExpo(t * 2) / 2 : 0.5 + EG.outExpo(t * 2 - 1) / 2);

export type ChapterKey = 'data' | 'build' | 'explode' | 'steps' | 'system' | 'fly' | 'form';
export type ChromeEntry = {id: 'open' | ChapterKey; n: number; in: number; out: number; card?: boolean; fly?: {at: number; dur: number}; rewrite?: {at: number}};
export type SceneWin = {from: number; xin: number; to: number};

export const makePlan = (bpm = 116, offsetF = 0, skip: SkipKey[] = []) => {
  const G = makeGrid(bpm, FPS, offsetF, 4, false);
  const has = {steps: !skip.includes('steps'), system: !skip.includes('system'), fly: !skip.includes('fly'), form: !skip.includes('form')};
  /** reference frame → this film's frame (skipped ranges collapse) */
  const R = (ref: number) => {
    let cut = 0;
    for (const k of skip) {
      const [a, b] = SKIP_RANGES[k];
      cut += ref >= b ? b - a : ref > a ? ref - a : 0;
    }
    return ref - cut;
  };
  const t = {
    qIn: R(8), // opening question headline in
    traj0: R(30), // dotted trajectory starts retracting (80 f)
    flyA: R(139), // headline words fly through (16 f), plate ×2.5 into the target (29 f)
    flyB: R(168),
    outline: R(160), // target outline draws (10 f)
    sweep: R(170), // light sweep across the target (8 f)
    dataIn: R(184), // chapter 01 headline + chrome
    grid: R(190), // homography grid fill wavefront (66 f), then evolves
    callout: R(370), // "best" callout POP
    buildIn: R(380), // chapter 02
    boundary: R(392), // setback dash draws (20 f)
    panels: R(412), // element stagger 3–4 f
    fillA: R(440), // panel fill staircase 440 → 589 (expo.in)
    fillB: R(554),
    glint: R(532), // specular glint 16 f
    isolate: R(560), // hero lifts, plate → void (40 f)
    exploded: R(600), // chapter 03 headline
    explode: R(612), // layers separate (OVERDAMPED, stagger 8 f)
    leaders: R(700), // leader lines draw after the settle
    dive: R(760), // macro dive ×1.2 → 5.3 (35 f)
    glide: R(795), // lateral glide (89 f)
    pull: R(861), // pull-back ×0.28 (39 f) onto the next plate
    stepsIn: R(908), // chapter 04 headline card
    cut: R(950), // cut-away section draws
    assembly: R(1030), // panels drop onto the rails
    sysIn: R(1108), // chapter 05
    flow: R(1112), // flow lines + travelling dots
    push0: R(1212), // dollhouse push +9.2 % over 93 f (linear)
    strike: R(1232), // strike 8 f
    hl: R(1240), // highlighter box 9 f
    grade: R(1246), // day → night regrade (44 f, cubic.in)
    device: R(1383), // phone rises (42 f)
    rotate: R(1440), // rotate to landscape (19 f, expo.inOut, +9 %)
    chart: R(1462), // chart draws (80 f), KPI counters share the progress
    shape: R(1544), // chart curve becomes the sun arc; plates cross-fade 16 f
    arcOff: R(1592), // the arc hands over to the world
    fly1: R(1600), // aerial fly-over ×2.08 (46 f)
    flyLine: R(1608), // line 2 word by word
    marks: R(1640), // roofs highlight one after another (stagger 5 f)
    layouts: R(1676), // each roof receives its layout
    drift: R(1720), // drift ×1.34 linear (55 f)
    formIn: R(1774), // card slides in (15 f)
    type: R(1800),
    found: R(1850),
    outlineFly: R(1866), // roof outline flies into the card's plan view (34 f)
    press: R(1910),
    confirm: R(1918),
    collapse: R(1940), // card collapses to the badge (15 f)
    mark: R(1968), // badge → token → mark from story objects (96 f)
    slats: R(1996), // slats fly in, stagger 6 f
    iris: R(2064), // accent disc grows from the token (38 f)
    end: R(2104), // lockup + CTA, push +0.9 % linear
    shine: R(2104) + 30,
  };
  const total = R(2400);

  // ─ scene windows: a scene renders from `from`, fades in over `xin`, and keeps rendering until the next one has fully faded in
  const order: [string, number, number][] = [
    ['wide', 0, 0],
    ['target', R(150), 18],
    ['explode', R(560), 40],
    ...(has.steps ? ([['steps', R(861), 39]] as [string, number, number][]) : []),
    ['house', has.steps ? R(1100) : R(861), has.steps ? 16 : 39],
    ['aerial', R(1544), 16],
    ['finale', R(1968), 24],
  ];
  const scene: Record<string, SceneWin> = {};
  order.forEach(([k, from, xin], i) => {
    const nx = order[i + 1];
    scene[k] = {from, xin, to: nx ? nx[1] + nx[2] : total};
  });

  // ─ chrome (kicker + 2-line headline pinned to identical rows): headline in 5 f, out 7 f
  let n = 0;
  const chrome: ChromeEntry[] = [{id: 'open', n: 0, in: t.qIn, out: t.flyB, fly: {at: t.flyA, dur: 16}}];
  const push = (e: Omit<ChromeEntry, 'n'>) => chrome.push({...e, n: ++n});
  push({id: 'data', in: t.dataIn, out: t.buildIn});
  push({id: 'build', in: t.buildIn, out: t.isolate});
  push({id: 'explode', in: t.exploded, out: t.dive});
  if (has.steps) push({id: 'steps', in: t.stepsIn, out: R(1100), card: true});
  if (has.system) push({id: 'system', in: t.sysIn, out: t.device, rewrite: {at: t.strike}});
  if (has.fly) push({id: 'fly', in: t.flyLine, out: R(1774)});
  if (has.form) push({id: 'form', in: R(1780), out: t.mark});

  const m = {
    /** S4 callout 0.6 → 1 on {300, 22} */
    callout: (f: number) => springTo(f, t.callout, 0.6, 1, CALLOUT_SPRING),
    /** S13 phone entry 0 → 1 (offset = 1 − value) */
    phone: (f: number) => springP(f, t.device, PHONE_SPRING),
    /** S13 rotate 0 → 1 over 19 f expo.inOut (+9 % scale bump on landing) */
    rotate: (f: number) => inOutExpo(clamp((f - t.rotate) / 19)),
    /** S7 layer i separation 0 → 1 (stagger 8 f) */
    layer: (f: number, i: number) => springP(f, t.explode + i * 8, LAYER_SPRING),
    /** S12 grade 0 → 1 over 44 f cubic.in */
    grade: (f: number) => EG.inCubic(clamp((f - t.grade) / 44)),
    /** S19 iris radius fraction over 38 f (accelerating) */
    iris: (f: number) => EG.inQuad(clamp((f - t.iris) / 38)),
    /** S20 living end hold: +0.9 % over 4.7 s, linear */
    endPush: (f: number) => ambientPush(f, t.end, PUSH.calm),
    /** the headline chrome: 5 f in (cubicOut), 7 f out (inCubic) */
    headIn: (f: number, a: number) => EG.cubicOut(clamp((f - a) / 5)),
    headOut: (f: number, a: number) => EG.inCubic(clamp((f - a) / 7)),
  };
  return {G, R, t, m, has, scene, chrome, bpm, offsetF, skip, total};
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  const {t, m} = p;
  // tracked springs (overshoot / settle)
  declareTrack('callout', {at: t.callout, from: 0.6, to: 1, range: [t.callout - 2, t.callout + 40], fn: m.callout, group: 'landings'});
  declareTrack('phone', {at: t.device, from: 0, to: 1, range: [t.device - 2, t.device + 60], fn: m.phone, group: 'landings'});
  declareTrack('layer0', {at: t.explode, from: 0, to: 1, range: [t.explode - 2, t.explode + 130], fn: (f) => m.layer(f, 0), group: 'settles'});
  declareTrack('rotate', {at: t.rotate, from: 0, to: 1, range: [t.rotate - 2, t.rotate + 30], fn: m.rotate, group: 'settles'});
  // every boundary is one continuous camera move, dissolve-under-motion or a shape match — 0 hard cuts
  declareTransition('flyThrough', t.flyA, 29);
  declareTransition('isolate', t.isolate, 40);
  declareTransition('dive', t.dive, 35);
  declareTransition('pullBack', t.pull, 39);
  declareTransition('shapeMatch', t.shape, 16);
  declareTransition('iris', t.iris, 38);
  declareTransition('markBuild', t.mark, 96);
  if (p.has.steps) declareTransition('cutaway', p.scene.house.from, 16);
  if (p.has.fly) declareTransition('flyOver', t.fly1, 46);
  if (p.has.form) declareTransition('shapeMatch', t.outlineFly, 34, 'shapeMatch@outline');
  if (p.has.system) declareTransition('regrade', t.grade, 44);
  // headline 88 px … legend/kicker 20 px; the smallest text a viewer must read = 30 px
  declareTypeRange(96, 20, 30);
};

/** the reference structure (117.5 BPM in R04; 116 default) — what the acceptance clone renders */
export const PLAN = makePlan(116, 0, []);
makeGrid(116, FPS, 0); // registers the grid for the gate
declarePlan(PLAN);

/** linear helpers shared by the shots */
export const lin = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const sineIO = E.sineInOut;
export const mixN = lerp;
