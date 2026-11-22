/* T03 beat_showreel — the motion functions (pure: no React). The shots render THESE functions and plan.ts declares
   THESE functions as tracks for tools/signature.py, so what is gated is exactly what renders.
   Numbers: R03 SPEC §3 / §5 (frames @60). */
import {clamp, lerp} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {SPRING, SpringCfg, snapSpringP, springP, springScale} from '../../engine/grammar/springs';
import type {T03Timeline} from './timeline';

const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
/** piecewise-linear lookup over integer keys (t → v), clamped at both ends */
const table = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, (t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
};

/* ───────── SM1 headline punch (R03 f24–52) ─────────
   t = frames since the swap started (4 f before the beat). t −1: the new word ghosts in behind the old one;
   t 0–2: 1.42×, heavily blurred; t 3: the ECHO frame at 0.84×; t 4–8: RGB split (8 px @1080) while a stiff
   spring carries it 0.84 → 1.03 (peak ≈ t 10, i.e. +6 f after the beat) → 1.00 by t ≈ 20; plus a slow creep
   (+0.09 %/f) until the next swap. */
export const HEAD_SPRING: SpringCfg = {stiffness: 930, damping: 28.7, mass: 1};
/** the settle factor alone (declared as a track: 0.84 → 1.00 with ≈ 19 % overshoot = 1.03×) */
export const headSettle = (t: number) => (t < 3 ? 1.42 : t < 4 ? 0.84 : 0.84 + 0.16 * springP(t, 3, HEAD_SPRING));
/** R03: +1.8 % between the settle and the next beat */
export const headCreep = (t: number) => 1 + 0.0014 * Math.max(0, t - 4);
export const headScale = (t: number) => (t < 3 ? 1.42 : headSettle(t) * headCreep(t));
export const headBlur = (t: number) => table(t, [[-1, 16], [0, 8], [1, 10], [2, 8.5], [3, 5], [4, 1.4], [5, 0.4], [6, 0]]);
export const headSplit = (t: number) => table(t, [[2, 0], [3, 4], [4, 8], [5, 8], [6, 5.5], [7, 3], [8, 1.2], [9, 0.4], [10, 0]]);

/* social card under the hook: rises in, drifts (x −0.1 px/f), rotates −4° → −3° */
export const cardIn = (f: number, at: number) => snapSpringP(f, at, SPRING.CARD, 8);
/** the icon pop on each counter tick ({400, 15}: ≈ 25 % overshoot) */
export const COUNT_POP: SpringCfg = {stiffness: 400, damping: 15, mass: 1};
export const countPop = (f: number, at: number) => (f < at ? 1 : 0.35 + 0.65 * springP(f, at, COUNT_POP));

/* ───────── SM2 drop + ignition ───────── */
export const LOGO_SPRING: SpringCfg = {stiffness: 220, damping: 14, mass: 1};
export const logoScale = (T: T03Timeline, f: number) => springP(f, T.E.logo, LOGO_SPRING);
/** wordmark reveal 0 → 1 over 9 f (quartOut) — the mark slides aside while the name wipes out from behind it */
export const wordmarkP = (T: T03Timeline, f: number) => EG.quartOut(q(f, T.E.wordmark, 9));
/** whip-zoom ×9 in 12 f (inQuart), ending on the flat colour */
export const WHIP_DUR = 12;
export const whipZoom = (T: T03Timeline, f: number) => Math.exp(Math.log(9) * Math.pow(q(f, T.E.whip, WHIP_DUR - 2), 1.6));
/** the whip also pans its focus to the frame centre (0 → 1) */
export const whipPan = (T: T03Timeline, f: number) => EG.inOutQuad(q(f, T.E.whip, WHIP_DUR - 2));
/** S2 hold push (%/s → multiplier) from the ignition to the whip */
export const s2Push = (T: T03Timeline, f: number) => 1 + (0.07 * Math.max(0, f - T.E.logo)) / 60;
/** S2 lateral drift (px) through the hold */
export const s2Drift = (T: T03Timeline, f: number) => -0.8 * Math.max(0, f - T.E.logo);

/* ───────── SM3 iris ───────── */
export const IRIS_DUR = 11;
/** iris radius as a fraction of the frame's far corner (0 → 1.25, inQuad) */
const IRIS_PX: [number, number][] = [[0, 0], [1, 95], [2, 200], [3, 300], [4, 395], [5, 480], [6, 565], [7, 650], [8, 740], [9, 835], [10, 960], [11, 1110], [12, 1300]];
/** iris radius as a fraction of the frame's far corner (R03 px at 1080 over 14 f) */
export const irisR = (T: T03Timeline, f: number) => table(f - (T.E.iris - 1), IRIS_PX) / 1101.4;

/* ───────── SM4 wall + hero pop-out ───────── */
export const POP_SPRING: SpringCfg = {stiffness: 260, damping: 26, mass: 1};
/** hero pop-out progress (starts moving: v0 6/s) — wall slot → flat, front */
export const popP = (T: T03Timeline, f: number) => snapSpringP(f, T.E.pop, POP_SPRING, 6);
/** continuous slow push +6 % from the landing to the morph */
export const heroPush = (T: T03Timeline, f: number) => 1 + 0.06 * clamp((f - (T.E.pop + 8)) / Math.max(1, T.E.morph + 6 - (T.E.pop + 8)));
/** the wall's camera settling after the iris (1 = settled) */
export const wallSettle = (T: T03Timeline, f: number) => EG.cubicOut(q(f, T.E.iris - 4, 40));

/* ───────── SM8 captions: words 2, 2, 3, 4 f apart (slowing toward the accent word), 6 f blur-rise ───────── */
export const CAP_GAPS = [0, 2, 4, 7, 11, 15, 19, 23, 27, 31];
export const capAt = (start: number, i: number) => start + (CAP_GAPS[i] ?? CAP_GAPS[CAP_GAPS.length - 1] + 4 * (i - CAP_GAPS.length + 1));
export const capWordP = (f: number, start: number, i: number) => EG.cubicOut(q(f, capAt(start, i), 6));

/* ───────── S4 horizontal whip-morph (R03 f336–347) ───────── */
export const MORPH_DUR = 14;
export const FLIP_SPRING: SpringCfg = {stiffness: 320, damping: 22, mass: 1};
/** hero turns 0 → 90° (edge-on) in 7 f, accelerating */
export const morphOut = (T: T03Timeline, f: number) => EG.inQuad(q(f, T.E.morph, 7));
/** composer turns −90° → 0 on a spring from the edge-on frame (≈ 6 % overshoot) */
export const morphIn = (T: T03Timeline, f: number) => springP(f, T.E.morph + 6, FLIP_SPRING);

/* ───────── S5 calendar ───────── */
export const calOut = (T: T03Timeline, f: number) => EG.inQuad(q(f, T.E.cal - 6, 9));
export const calIn = (T: T03Timeline, f: number) => EG.cubicOut(q(f, T.E.cal, 14));
export const SLOT_SPRING: SpringCfg = {stiffness: 300, damping: 20, mass: 1};
export const slotAt = (T: T03Timeline, i: number) => T.E.slots + Math.round(i * 2.6);
export const slotP = (T: T03Timeline, i: number, f: number) => springP(f, slotAt(T, i), SLOT_SPRING);
/** 2D → 3D tilt: rotateX 0 → 58° in 19 f (in-out) — the UI becomes the floor */
export const TILT_DUR = 28;
export const tiltP = (T: T03Timeline, f: number) => EG.cubicOut(q(f, T.E.tilt, TILT_DUR));

/* ───────── SM5 bars ───────── */
/** R03 bars: red area 1.8 k → 220 k px in 28 f for 7 bars at 3.75 f → each rises in ≈ 7 f (90 %), ≈ 3 % overshoot */
export const BAR_SPRING: SpringCfg = {stiffness: 600, damping: 36, mass: 1};
export const BAR_STAGGER = 3.75;
export const barAt = (T: T03Timeline, i: number) => T.E.bars + Math.round(i * BAR_STAGGER);
/** bars start MOVING (v0 8/s): each extrusion peaks in its first frames (front-loaded, R03 staircase) */
export const barP = (T: T03Timeline, i: number, f: number) => snapSpringP(f, barAt(T, i), BAR_SPRING, 8);
export const trendP = (T: T03Timeline, f: number) => EG.inOutQuad(q(f, T.E.trend, 20));
export const avatarAt = (T: T03Timeline, i: number) => T.E.avatars + Math.round((i * T.G.beatLen) / 4);
export const avatarP = (T: T03Timeline, i: number, f: number) => springP(f, avatarAt(T, i), SPRING.POP);
/** slow orbit −6° → +4° across the bars shot */
export const orbitY = (T: T03Timeline, f: number) => lerp(-10, 7, EG.sineInOut(q(f, T.E.tilt, T.E.white - T.E.tilt)));
/** push into the whiteout (×1.35, accelerating) */
export const whitePush = (T: T03Timeline, f: number) => 1 + 0.35 * EG.inCubic(q(f, T.E.push, T.E.white - T.E.push));

/* ───────── SM6 slot-machine stats ───────── */
/** a row's reel progress: the spring {140, 16} time-scaled so row k lands in statDur[k] f (26 / 20 / 16) */
export const statP = (T: T03Timeline, k: number, f: number) => EG.cubicOut(q(f, T.E.stats[k], T.E.statDur[k]));
/** one reel column's position in ROWS: cubic-out to `rows` over its share of the row's landing time (columns land
 *  from the reading-start side: 72 % → 100 % of statDur), then a small bounce INSIDE the last row (≤ 0.18 row) */
export const reelPos = (T: T03Timeline, k: number, col: number, ncols: number, rows: number, f: number) => {
  const dur = T.E.statDur[k] * (0.72 + (0.28 * col) / Math.max(1, ncols - 1));
  const at = T.E.stats[k];
  const x = q(f, at, dur);
  const u = f - (at + dur);
  const bounce = u > 0 ? -0.18 * Math.exp(-u / 3.5) * Math.sin(u * 1.15) : 0;
  return rows * EG.cubicOut(x) + bounce;
};
/** 3D whip-out of the stack (12 f): rotateZ → −15°, rotateY → 40°, then collapse to a point */
export const outP = (T: T03Timeline, f: number) => q(f, T.E.out, T.E.flash - T.E.out);

/* ───────── SM9 end card ───────── */
/** LAND {178, 12.8}: 1.59× → 1.00 in log space (R03 wordmark 822 → 517 px, overshoot 18 %, settle ≈ 27 f) */
export const endScale = (T: T03Timeline, f: number) => (f < T.E.land ? 1.59 : springScale(f, T.E.land, 1.59, 1, SPRING.LAND));
/** after the landing the card keeps pushing 0.75 %/s (R07 end card) */
export const endPush = (T: T03Timeline, f: number) => 1 + (0.0075 * Math.max(0, f - T.E.land)) / 60;
export const CTA_SPRING: SpringCfg = {stiffness: 300, damping: 18, mass: 1};
export const ctaP = (T: T03Timeline, f: number) => springP(f, T.E.cta, CTA_SPRING);
/** press pulse 1 → 0.94 → 1 over ≈ 5 f */
export const pressK = (T: T03Timeline, f: number) => 1 - 0.06 * Math.sin(Math.PI * clamp((f - (T.E.press - 2)) / 5));
/** the accent word decodes (scramble → text) over 22 f, starting with its word */
export const DECODE_DUR = 22;
