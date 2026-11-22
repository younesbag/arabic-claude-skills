/* a2 · Measured easings + scale/mid-flight helpers. The named curves also live in E (engine/ease.ts) so a style can
   name them (style.motion.enter = 'snapDrift'); EG adds exact (endpoint-true) exponential curves and slope helpers
   used for velocity matching. Pure module. Sources: motion-refs analysis/R0x/data/fits.json (bezier fits, rmse). */
import {E, Ease, clamp, lerp} from '../ease';

/** true exponential in/out normalised to hit exactly 0 and 1 (Remotion's Easing.exp leaves 2^-10 at the ends) */
const expoIn: Ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : (Math.pow(2, 10 * t) - 1) / 1023);
const expoOut: Ease = (t) => 1 - expoIn(1 - t);

export const EG = {
  /** R01 M01 (rmse 0.009): 19 % of travel in frame 1 @30, 42 % by frame 4, then near-linear drift. Default entry. */
  snapDrift: E.snapDrift,
  /** R01 cursor entry */
  snapDrift2: E.snapDrift2,
  /** R01 M14 logo settle, 71 f @30 = 142 @60 */
  logoSettle: E.logoSettle,
  /** R05 camera zoom between beats, 28 f @30 = 56 @60 */
  camInOut: E.camInOut,
  /** R05 slot-list step, 17–20 f @30 */
  listStep: E.listStep,
  /** R01 M02 dashboard push, 50 f @30 */
  slowInTail: E.slowInTail,
  /** R04 aerial ×2.08 in 46 f */
  flyover: E.flyover,
  /** R07 progress bar 47 f */
  progress: E.progress,
  /** R07 light-bar wipe 13 f; R05 recentre 25 f @30 */
  quartOut: E.quartOut,
  cubicOut: E.cubicOut,
  outQuad: (t: number) => 1 - (1 - t) * (1 - t),
  outExpo: expoOut,
  inExpo: expoIn,
  inCubic: E.inCubic,
  inQuad: E.inQuad,
  inQuart: E.inQuart,
  sineInOut: E.sineInOut,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
} satisfies Record<string, Ease>;
export type EGName = keyof typeof EG;

const q01 = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1e-6, b - a));

/** log-space scale interpolation (zooms read perceptually even): s = exp(lerp(ln a, ln b, e(p))) */
export const logScale = (f: number, a: number, b: number, from: number, to: number, e: Ease = EG.snapDrift) =>
  Math.exp(lerp(Math.log(from), Math.log(to), e(q01(f, a, b))));

/** start a move MID-FLIGHT (R08 S1): the shot opens already at progress e(p0) with its velocity, never from rest.
 *  Returns eased progress in [e(p0), 1]; lerp your from/to with it. */
export const midMove = (f: number, a: number, b: number, e: Ease = EG.snapDrift, p0 = 0.08) => e(p0 + (1 - p0) * q01(f, a, b));

/** slope of an ease at t (progress per unit of normalised time), central difference */
export const slope = (e: Ease, t: number, h = 1e-3) => {
  const a = Math.max(0, t - h);
  const b = Math.min(1, t + h);
  return (e(b) - e(a)) / Math.max(1e-9, b - a);
};
/** initial / final slope — used to velocity-match two eases across a cut (carryCut) */
export const slopeIn = (e: Ease) => slope(e, 0.0005, 0.0005);
export const slopeOut = (e: Ease) => slope(e, 0.9995, 0.0005);
