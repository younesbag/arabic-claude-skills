/* T08 · soft_launch — THE TIMING (pure module: no React; tools/export-beats.mjs bundles it).
   R08 is a 968-f bed-music film whose cuts are NOT beat-locked (offsets scatter −11…+15 f); the template locks its
   four hinges to beats and keeps everything else physical. At 120 BPM (beat 30 f):
     hinge 1  caret match-cut into the giant type        beat 4   (f120; R08 f116)
     hinge 2  roll match-cut into the swinging object    beat 7   (f210; R08 f192)
     hinge 3  colour flood out of the object             beat 13  (f390; R08 f356)
     hinge 4  the click on the pill                      beat 19  (f570; R08 f≈545–575)
   The distances between hinges keep R08's shot lengths (typing, toss loop, carousel, chat) as closely as the beats
   allow; the closing lines/URL run to beat 33 (f990). The motion functions (springs with R08's fitted constants) are
   defined HERE and rendered by the shots, so what is declared for the gate is exactly what renders. */
import {FPS} from '../../brand';
import {clamp, lerp, rnd} from '../../engine/ease';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {EG, midMove} from '../../engine/grammar/easings';
import {SPRING, SpringCfg, springP, springTo} from '../../engine/grammar/springs';

export {declared};

/** world y of the input pill centre (R08: input at 15–20 % H); the opening camera pivots on it */
export const PILL_Y = 195;
/** R08 B1: camera log-scale 1 → 0.272 (a 3.7× pull-out) */
export const OPEN_ZOOM = 1 / 0.272;
/** R08 S6: carousel travel, duration, and the ease exponent (1 − (1−p)^2.7 → 238 px/f at frame 1; quadOut only 176) */
export const PAN_DIST = 4491;
export const PAN_DUR = 51;
export const PAN_POW = 2.7;
/** R08 B3: camera x = critically-damped spring-follow of the caret (d26 k300 per step) */
export const CAM_SPRING: SpringCfg = {stiffness: 300, damping: 26, mass: 1};
/** R08 B4 swing-in: overshoot +8.4° on a 88° travel = 9.5 % → ζ 0.6 (d16 k180, peak ≈ +18 f; the grammar's SPRING.SWING d18 only
 *  reaches 5.8 % = +5.1°, under the acceptance band +7–10°) */
export const SWING8: SpringCfg = {stiffness: 180, damping: 16, mass: 1};
/** R08 S4: pan kick ±4° on each catch, spring {200, 10} */
export const KICK_SPRING: SpringCfg = {stiffness: 200, damping: 10, mass: 1};
/** R08 S4: constant gravity 0.8 px/f² and launch speed 21 px/f (apex 275 px at +26 f, back at +52.5 f) */
export const GRAV = 0.8;
export const V0 = 21;
export const TOSS_EVERY = 12;
export const FLOOD_DUR = 6;
export const ROLL_OUT = 18;
export const WORD_EVERY = 9;
export const LINE_STAGGER = 6;

/** R08 S4 ballistic: y offset (px, + = down) of a toss relative to the rim after `t` frames; starts hidden (below the rim by r) */
export const tossY = (t: number, r: number) => r - V0 * t + 0.5 * GRAV * t * t;

export type Toss = {at: number; x: number; vx: number; r: number; color: number; land: number; sign: 1 | -1};

export const makePlan = (bpm = 120, offsetF = 0) => {
  const G = makeGrid(bpm, FPS, offsetF, 4, false);
  const b = (n: number) => G.beatF(n);
  const t = {
    caretCut: b(4), // hinge 1 — hard cut onto the caret (shot 3 starts)
    kw0: b(4) + 8, // first keyword appears (8 f of caret on white first)
    rollCut: b(7), // hinge 2 — cut at max angular velocity; shot 4 starts rotating in
    status: b(7) + 14, // status line starts typing grey → ink
    toss0: b(7) + 34, // first toss (pan has settled ≈ +31)
    flood: b(13), // hinge 3 — colour flood from the object (6 f)
    grow: b(13) + 8, // the small card grows 15 px/f for 15 f
    pan: b(13) + 23, // peak-velocity carousel (51 f)
    cardRise: b(13) + 23 + PAN_DUR + 3, // hard cut to white: the result card rises (CARD spring)
    bub0: b(13) + 23 + PAN_DUR + 3 + 20, // first bubble (then one per 8 f)
    press: b(19), // hinge 4 — the click on the pill
    line1: b(20), // ghost-then-ink line 1
    line2: b(23.5), // crossfade to line 2
    url: b(27), // crossfade to the URL line, then a living hold
    end: b(33),
  };
  const total = t.end;
  const tossAts = Array.from({length: Math.max(0, Math.floor((t.flood - FLOOD_DUR - t.toss0) / TOSS_EVERY))}, (_, i) => t.toss0 + i * TOSS_EVERY);
  const tosses: Toss[] = tossAts.map((at, i) => ({
    at,
    x: (rnd(i * 3.1 + 1) - 0.5) * 120,
    vx: (rnd(i * 5.3 + 2) - 0.5) * 0.9,
    r: 10 + 70 * rnd(i * 7.7 + 3), // Ø 20–160 (R08)
    color: i,
    land: at + Math.round((2 * V0) / GRAV),
    sign: i % 2 === 0 ? 1 : -1,
  }));
  const m = {
    /** B1 opening camera (LTR sign; the shot mirrors rz for RTL): scale 3.68 → 1 log quadOut 30 f from p0 = 0.08
     *  (already moving at frame 0), roll −12° → 0 expoOut 33 f, centre pill → frame centre, blur 14 → 0 in 12 f */
    openCam: (f: number) => {
      const e = midMove(f, 0, 30, EG.outQuad, 0.08);
      const eR = midMove(f, 0, 33, EG.outExpo, 0.08);
      return {s: Math.exp(Math.log(OPEN_ZOOM) * (1 - e)), rz: -12 * (1 - eR), cy: lerp(PILL_Y, 540, e), blur: 14 * (1 - EG.cubicOut(clamp(f / 12)))};
    },
    /** S3 swing-in −88° → +8.4° → 0 on SWING8 (d16 k180) — degrees, LTR sign */
    swing: (f: number) => springTo(f, t.rollCut, -88, 0, SWING8),
    /** pan kick: the sum of ±4° impulses that decay on KICK_SPRING, one per catch */
    kick: (f: number) => tosses.reduce((a, o) => (f < o.land ? a : a + o.sign * 4 * (1 - springP(f, o.land, KICK_SPRING))), 0),
    /** S5 small card width 264 → 483 px at 15 px/f (linear) */
    growW: (f: number) => 264 + 15 * clamp(f - t.grow, 0, 15),
    /** S6 carousel travel (LTR sign: negative = the world moves left): 1 − (1−p)^2.7 over 51 f, 238 px/f at the first frame */
    panX: (f: number) => -PAN_DIST * (1 - Math.pow(1 - clamp((f - t.pan) / PAN_DUR), PAN_POW)),
    /** B6 result card rise 216 px (20 % H) → 0 on CARD (d20 k250): ≈ 12 px overshoot */
    cardRise: (f: number) => springTo(f, t.cardRise, 216, 0, SPRING.CARD),
    /** B6 chat scroll: cubicInOut over 60 f */
    scroll: (f: number, dist: number) => dist * EG.inOutCubic(clamp((f - (t.cardRise + 30)) / 60)),
    /** living hold: +rate %/s from `from` */
    push: (f: number, from: number, rate: number) => 1 + ((rate / 100) * Math.max(0, f - from)) / FPS,
  };
  return {G, b, t, m, tosses, bpm, offsetF, total};
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  const {t, m} = p;
  hinge('caret-cut', t.caretCut, 'match');
  hinge('roll-cut', t.rollCut, 'roll');
  hinge('flood', t.flood, 'flood');
  hinge('press', t.press, 'press');
  declareTrack('swing', {at: t.rollCut, from: -88, to: 0, range: [t.rollCut - 2, t.rollCut + 45], fn: m.swing, group: 'landings'});
  declareTrack('card-rise', {at: t.cardRise, from: 216, to: 0, range: [t.cardRise - 2, t.cardRise + 40], fn: m.cardRise, group: 'landings'});
  declareTrack('carousel', {at: t.pan, from: 0, to: -PAN_DIST, range: [t.pan - 2, t.pan + PAN_DUR + 4], fn: m.panX});
  declareTransition('pullOut', 0, 30);
  declareTransition('caretMatchCut', t.caretCut, 1);
  declareTransition('rollMatch', t.rollCut - ROLL_OUT, ROLL_OUT + 31);
  declareTransition('colourFlood', t.flood, FLOOD_DUR);
  declareTransition('peakVelocityPan', t.pan, PAN_DUR);
  declareTransition('crossfade1', t.line2, 12);
  declareTransition('crossfade2', t.url, 12);
  // type range: giant keywords vs the tiny closing line (sizes come from props; these are the defaults 440 / 28)
  declareTypeRange(440, 24, 28);
};

/** the reference structure at 120 BPM — what the acceptance rebuild renders */
export const PLAN = makePlan(120, 0);
makeGrid(120, FPS, 0); // registers the grid for the gate
declarePlan(PLAN);
