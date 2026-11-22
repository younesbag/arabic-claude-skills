/* a1 · Spring presets with MEASURED parameters (motion-refs analysis/R0x/data/fits.json, SPEC §3).
   Remotion's spring() convention (stiffness k, damping c, mass m; time in seconds, so a preset behaves the same at
   30 and 60 fps). Overshoot of an underdamped spring = exp(−ζπ/√(1−ζ²)), ζ = c / (2√(k·m)).
   The references land EVERY arrival with a measured overshoot (4–26 %); our films had 0–0.3 % (WHY_BETTER RC3).
   Pure module (no React): safe to import from tools/export-beats.mjs declarations. */
import {spring} from 'remotion';
import {FPS} from '../../brand';
import {clamp, lerp} from '../ease';

export type SpringCfg = {stiffness: number; damping: number; mass: number};

export const SPRING = {
  /** R02 house k250–257 c17–19 → 10–19 % overshoot, settle 22–25 f — the default arrival */
  SNAP: {stiffness: 280, damping: 19, mass: 1},
  /** R02 bars k247–257 c18.8–19.1: 9.8 % overshoot, stagger 2.2 f */
  HOUSE: {stiffness: 250, damping: 18, mass: 1},
  /** R03 end card k178 c12.8 (ζ 0.48): 18 % overshoot. Measured settle 27 f; the pure spring's second lobe (3 %)
   *  settles ±2 % at ≈ 37 f — the reference damped that lobe (its bezier fit has one lobe) */
  LAND: {stiffness: 178, damping: 12.8, mass: 1},
  /** R07 card rise 0.32→1.04→1.00 in 26 f */
  CARD: {stiffness: 250, damping: 20, mass: 1},
  /** R07 logo slam 1.65→0.92→1.00 (f1022–1050) */
  SLAM: {stiffness: 300, damping: 20, mass: 1},
  /** R07 CTA 0.47→1.09→0.97→1.00, peak +11 f */
  POP: {stiffness: 400, damping: 20, mass: 1},
  /** R07 stamp 2.3×→1 lands in 8 f (add impactPulse for the 1.05 rebound) */
  STAMP: {stiffness: 900, damping: 39, mass: 1},
  /** R08 pan −88° → +8.4° → 0 */
  SWING: {stiffness: 180, damping: 18, mass: 1},
  /** R05 logo morph: measured +26 % overshoot, visible wobble (SPEC B13). The SPEC's suggested {60, 10, 2} only
   *  gives 20 %; damping 8.6 reproduces the measured 26 % (ζ 0.39) */
  GOO: {stiffness: 60, damping: 8.6, mass: 2},
  /** R07 pull-back 1 → 0.5 */
  SOFT: {stiffness: 80, damping: 12, mass: 1},
  /** R04 exploded layers (calm film): no overshoot */
  OVERDAMPED: {stiffness: 100, damping: 40, mass: 0.5},
} as const satisfies Record<string, SpringCfg>;
export type SpringName = keyof typeof SPRING;

const cfgOf = (c: SpringCfg | SpringName): SpringCfg => (typeof c === 'string' ? SPRING[c] : c);

/** raw spring progress 0 → 1 (overshooting) for an event at frame `at`; 0 before it */
export const springP = (f: number, at: number, cfg: SpringCfg | SpringName = SPRING.SNAP, fps = FPS) =>
  f < at ? 0 : spring({frame: f - at, fps, config: cfgOf(cfg)});

/** spring value from `from` to `to` starting at frame `at` (== from before) — linear space (R07's slam measured
 *  1.65 → 0.92 → 1.00 is linear, not log) */
export const springTo = (f: number, at: number, from: number, to: number, cfg: SpringCfg | SpringName = SPRING.SNAP, fps = FPS) =>
  from + (to - from) * springP(f, at, cfg, fps);

/** the same in log space — for zooms/scales spanning > 2× (perceptually even) */
export const springScale = (f: number, at: number, from: number, to: number, cfg: SpringCfg | SpringName = SPRING.SNAP, fps = FPS) =>
  Math.exp(lerp(Math.log(from), Math.log(to), springP(f, at, cfg, fps)));

/** SNAP-THEN-SETTLE: a damped spring that starts MOVING — initial velocity `v0` in travel-units per second — then
 *  lands with the preset's physics. Remotion's spring() always starts from rest, so its peak velocity comes ≈ 3–4 f
 *  in (bursts peak late: front-loaded share 0.14 on our finale); the references' entries reach 19–28 % of their
 *  travel in the FIRST frame (R01 M01, R02 card) and then settle. v0 = 10/s with HOUSE: 17 % of the travel in
 *  frame 1 and 35 % by frame 2 @60, overshoot 15 % (R02 house range 10–19 %).
 *  Closed form (same model as Remotion: time in seconds; ζ ≥ 1 treated as critically damped). 0 before `at`. */
export const snapSpringP = (f: number, at: number, cfg: SpringCfg | SpringName = SPRING.HOUSE, v0 = 10, fps = FPS) => {
  if (f < at) return 0;
  const c = cfgOf(cfg);
  const t = (f - at) / fps;
  const w0 = Math.sqrt(c.stiffness / c.mass);
  const z = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
  // u = remaining distance to the target (1 at t = 0), u'(0) = −v0
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    const u = Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0 - v0) / wd) * Math.sin(wd * t));
    return 1 - u;
  }
  const u = Math.exp(-w0 * t) * (1 + (w0 - v0) * t);
  return 1 - u;
};
export const snapSpringTo = (f: number, at: number, from: number, to: number, cfg: SpringCfg | SpringName = SPRING.HOUSE, v0 = 10, fps = FPS) =>
  from + (to - from) * snapSpringP(f, at, cfg, v0, fps);

/** measured-overshoot helper (tests, docs, tools): simulates the preset and returns the frame of the peak,
 *  the overshoot in % of the travel, the undershoot after the peak and the settle frame (last frame outside ±2 %) */
export const springProfile = (cfg: SpringCfg | SpringName, fps = 60, frames = 240) => {
  let peak = 0;
  let peakFrame = 0;
  let settleFrame = 0;
  let minAfter = Infinity;
  let t90 = -1;
  let t10 = -1;
  for (let i = 0; i <= frames; i++) {
    const v = springP(i, 0, cfg, fps);
    if (t10 < 0 && v >= 0.1) t10 = i;
    if (t90 < 0 && v >= 0.9) t90 = i;
    if (v > peak) {
      peak = v;
      peakFrame = i;
    }
    if (Math.abs(v - 1) > 0.02) settleFrame = i + 1;
  }
  for (let i = peakFrame; i <= frames; i++) minAfter = Math.min(minAfter, springP(i, 0, cfg, fps));
  const c = cfgOf(cfg);
  return {
    peakFrame,
    overshootPct: Math.max(0, (peak - 1) * 100),
    undershootPct: Math.max(0, (1 - minAfter) * 100),
    settleFrame,
    /** frames to reach 90 % of the travel */
    t90,
    /** 10 → 90 % rise in frames (R02 measured 6–8 f on the house spring) */
    rise1090: t90 - t10,
    zeta: c.damping / (2 * Math.sqrt(c.stiffness * c.mass)),
  };
};

/** an extra impact bump on top of a landing: rises to +amp `delay` frames after `land`, then decays over `dur`
 *  (R07 stamp: 1.05 rebound at +6 f over 12 f). Returns a multiplier (1 = none). */
export const impactPulse = (f: number, land: number, amp = 0.05, delay = 6, dur = 12) => {
  const t = f - land;
  if (t <= 0 || t >= delay + dur) return 1;
  if (t < delay) {
    const u = t / delay;
    return 1 + amp * (1 - (1 - u) * (1 - u));
  }
  const u = clamp((t - delay) / dur);
  return 1 + amp * 0.5 * (1 + Math.cos(Math.PI * u));
};
