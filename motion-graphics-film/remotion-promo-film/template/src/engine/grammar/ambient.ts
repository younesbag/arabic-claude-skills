/* a8 · Holds PUSH, they don't wobble. The references keep a DIRECTIONAL push through every hold (R07 cards +3.7 to
   +4.0 %/s, end card +0.75 %/s; R04 +0.9 % over 4.7 s) or accelerate into the next cut (R05 +17.6 % cubic.in). Our
   engine breathed ±1.4 % on a sine (≈ 0.1 %/s net, back and forth) — read as "floating", not "going somewhere"
   (WHY_BETTER RC5). Pure module. */
import {clamp} from '../ease';

const inCubic = (t: number) => t * t * t;

/** monotonic push through a hold: scale multiplier 1 + rate %/s since `from` (1 before) */
export const ambientPush = (f: number, from: number, rate = 3.5, fps = 60) => 1 + ((rate / 100) * Math.max(0, f - from)) / fps;

/** accelerating creep into the next cut (R05 B12: +17.6 % over 34 f @30, cubic.in) — multiplier */
export const leanIn = (f: number, a: number, b: number, gain = 0.176) => 1 + gain * inCubic(clamp((f - a) / Math.max(1, b - a)));

/** idle sway for stepped/collage looks (R09): ±deg, ±px at `hz`, quantised to `step` frames (on twos) */
export const sway = (f: number, seed = 1, deg = 1.5, px = 4, hz = 0.5, step = 2, fps = 60) => {
  const fr = Math.floor(f / Math.max(1, step)) * Math.max(1, step);
  const w = (2 * Math.PI * hz * fr) / fps;
  return {
    rz: deg * Math.sin(w + seed * 1.7),
    dx: px * Math.sin(w * 0.83 + seed * 2.9),
    dy: px * 0.75 * Math.cos(w * 1.07 + seed * 0.6),
  };
};

/** measured push rates (%/s) */
export const PUSH = {card: 3.8, endCard: 0.75, calm: 0.9 / 4.7, hold: 2} as const;
