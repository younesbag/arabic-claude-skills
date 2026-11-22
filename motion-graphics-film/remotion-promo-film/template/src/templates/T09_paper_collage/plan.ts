/* T09 · paper_collage — THE TIMING (pure module: no React; tools/export-beats.mjs bundles it).
   R09 is a voice-over film whose visual onsets snap to a 0.25 s grid (mean error 9.5 ms; the words lag their picture
   by +0.2 s). With NO voice-over the grid is the MUSIC: at 120 BPM an 8th = 15 f @60 = R09's 0.25 s, so every sticker
   pop, stamp and slip sits on a multiple of 15 f (e(n) = the n-th 8th); structural hinges sit on beats (b(n) = 2n 8ths).
   Preset `collage30` (1800 f = 60 beats) keeps R09 scenes 1–2, 3 (lite), 4–7, 11, a use-case sheet (12), 13 and 14.
     scene 1 setup 0–150 · 2 problem + 3 escalation lite 150–240 · 4 chaos 240–450 · 5 scissors + tear 432–490 ·
     6–7 brand (ellipse → logo slam) 450–660 · vertical pan 660 · 11 rule demo 660–930 · sheet slide 930 · 12 use cases
     930–1050 · torn-edge rise 1050 · 13 breath 1050–1080 · 14 end card 1080–1800 (idle sway, no fade).
   The motion functions (springs with R09's fitted constants, sampled on the cut-out step) are defined HERE and rendered
   by the shots, so what is declared for the gate (hinges, tracks, transitions) is exactly what renders. */
import {FPS} from '../../brand';
import {rnd} from '../../engine/ease';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {SpringCfg, springTo} from '../../engine/grammar/springs';

export {declared};

/** R09 character slide-in: spring(d12, k170) — ζ 0.46, ≈ 19 % overshoot, settles ≈ +28 f */
export const SLIDE: SpringCfg = {stiffness: 170, damping: 12, mass: 1};
/** R09 phone rise: spring(d14, k200) — ≈ 17–24 % overshoot */
export const RISE: SpringCfg = {stiffness: 200, damping: 14, mass: 1};
/** R09 S1 sticker pop 0 → 1.15 → 1: ≈ 20 % overshoot (SPEC target 15–24 %) */
export const POPC: SpringCfg = {stiffness: 250, damping: 14.4, mass: 1};
/** R09 logo slam 2.1 → 0.97 → 1 (ζ ≈ 0.75: 2.8 % undershoot of the 1.1 travel = 0.97) */
export const SLAM9: SpringCfg = {stiffness: 300, damping: 26, mass: 1};

export const TEAR_FLY = 36; // R09: tear gap opens over 36 f @60 (cubicIn)
export const TEAR_TOTAL = 4 + TEAR_FLY;
export const SCISSORS_DUR = 18;
export const PAN_DUR = 16; // R09 vertical pan 16 f cubicInOut
export const SHEET_DUR = 10; // R09 sheet slide 10 f expoOut
export const TORN_DUR = 8; // R09 torn-edge rise 8 f
export const ELLIPSE_DUR = 90; // R09 92 f draw-on
export const SLIP_COUNT = 12;
export const BADGE_VALUES = [2, 7, 12, 19, 26, 33, 40];

export type Slip = {at: number; x: number; y: number; rot: number; text: number};

export const makePlan = (bpm = 120, offsetF = 0, step = 4) => {
  const G = makeGrid(bpm, FPS, offsetF, 4, false);
  const b = (n: number) => G.beatF(n);
  const e = (n: number) => G.eighthF(n);
  const t = {
    hero: 6, // scene 1: the character slides in from the reading-start edge (SLIDE)
    idea: b(3), // the idea prop pops on a beat
    ideaNote: e(7), // its handwritten word
    s2: b(5), // scene 2: the device rises (RISE)
    note: e(11), // handwritten annotation, 1 word / 6 f
    dice: e(13),
    msg0: e(14), // bubbles, one per 8th
    s4: b(8), // scene 4: replacement pose (calm → panic) + the badge counter + slips
    badge0: e(17),
    slip0: e(17),
    chaosNote: e(20),
    q: [e(19), e(22), e(25), e(27)],
    scissors: b(15) - SCISSORS_DUR, // the scissors cross the dashed line
    tear: b(15), // scene 5: the collage tears open
    ellipse: b(17), // scene 6: hand-drawn ellipse draws itself
    logo: b(20), // scene 7: logo slam
    rulePan: b(22), // scene 11: vertical collage pan
    card: e(45),
    light: e(46),
    slot0: e(47), // 4 slots draw on, one per 8th
    av0: e(51), // 3 avatars fill the first slots
    divider: e(54),
    red: e(55),
    stamp1: e(56),
    yellow: e(58),
    green: b(30),
    stamp2: e(61),
    sheet: b(31), // scene 12: sheet slide
    use0: e(63), // one use-case sticker per 8th
    torn: b(35), // scene 13: torn-edge rise
    end: b(36), // scene 14: logo slam on the empty watercolour
    hero2: e(74),
    pill0: b(39), // three step pills, one per beat
    done: b(42),
    cta: b(44),
    seal: b(45),
    url: b(47),
    avatars: e(96),
    handIn: b(49),
    tap: b(50),
  };
  const total = b(60);
  // slips: seeded positions that fill the frame; one per 8th
  const slips: Slip[] = Array.from({length: SLIP_COUNT}, (_, i) => ({
    at: e(17 + i),
    x: 260 + 1400 * rnd(i * 3.7 + 1),
    y: 170 + 740 * rnd(i * 5.9 + 2),
    rot: (rnd(i * 7.3 + 3) - 0.5) * 16, // ±8° (R09)
    text: i,
  }));
  const st = (f: number) => Math.floor(f / Math.max(1, step)) * Math.max(1, step); // the cut-out step
  const m = {
    st,
    /** fraction of the slide-in travel still to go: 1 → 0 with overshoot on SLIDE */
    slide: (f: number, at: number) => springTo(f, at, 1, 0, SLIDE),
    /** fraction of the rise still to go: 1 → 0 on RISE */
    rise: (f: number, at: number) => springTo(f, at, 1, 0, RISE),
    /** sticker pop 0 → 1 (≈ 20 % overshoot) */
    pop: (f: number, at: number) => springTo(f, at, 0, 1, POPC),
    /** logo/stamp slam 2.1 → 0.97 → 1 */
    slam: (f: number, at: number) => springTo(f, at, 2.1, 1, SLAM9),
  };
  return {G, b, e, t, m, slips, bpm, offsetF, step, total};
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  const {t, m} = p;
  hinge('pose-swap', t.s4, 'replacement');
  hinge('tear', t.tear, 'tear');
  hinge('logo-slam', t.logo, 'slam');
  hinge('vertical-pan', t.rulePan, 'pan');
  hinge('green', t.green, 'state');
  hinge('sheet', t.sheet, 'sheet');
  hinge('torn', t.torn, 'torn');
  hinge('end-slam', t.end, 'slam');
  hinge('tap', t.tap, 'tap');
  // tracked springs — SAMPLED ON THE CUT-OUT STEP, exactly as they render (16.5 % duplicate frames in R09's moving stretches)
  const S = m.st;
  declareTrack('hero-slide', {at: t.hero, from: 1, to: 0, range: [t.hero - 2, t.hero + 50], fn: (f) => m.slide(S(f), t.hero), group: 'landings'});
  declareTrack('device-rise', {at: t.s2, from: 1, to: 0, range: [t.s2 - 2, t.s2 + 50], fn: (f) => m.rise(S(f), t.s2), group: 'landings'});
  declareTrack('idea-pop', {at: t.idea, from: 0, to: 1, range: [t.idea - 2, t.idea + 40], fn: (f) => m.pop(S(f), t.idea), group: 'landings'});
  declareTrack('logo-slam', {at: t.logo, from: 2.1, to: 1, range: [t.logo - 2, t.logo + 40], fn: (f) => m.slam(S(f), t.logo), group: 'landings'});
  declareTrack('end-logo-slam', {at: t.end, from: 2.1, to: 1, range: [t.end - 2, t.end + 40], fn: (f) => m.slam(S(f), t.end), group: 'landings'});
  // physical-paper transitions: 4 kinds, 0 crossfades between scenes
  declareTransition('scissorsTear', t.scissors, SCISSORS_DUR + TEAR_TOTAL);
  declareTransition('verticalPan', t.rulePan, PAN_DUR);
  declareTransition('sheetSlide', t.sheet, SHEET_DUR);
  declareTransition('tornEdgeRise', t.torn, TORN_DUR);
  declareTransition('poseSwap', t.s4, 1);
  declareTransition('logoSlam', t.logo, 40);
  declareTransition('stampSlam', t.stamp1, 8);
  declareTransition('endSlam', t.end, 40);
  // the type is not the point here: wordmark 240 px … handwritten caption ≈ 60 px … smallest read (light labels) 28 px
  declareTypeRange(240, 28, 28);
};

/** the reference structure at 120 BPM — what the acceptance rebuild renders */
export const PLAN = makePlan(120, 0, 4);
makeGrid(120, FPS, 0); // registers the grid for the gate
declarePlan(PLAN);
