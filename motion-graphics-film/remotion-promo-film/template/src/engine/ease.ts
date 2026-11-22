/* Easing, interpolation and colour maths — pure functions, no React, no style. Re-exported by engine/core.tsx.
   Named easings live in E; a style names them (style.motion.enter = 'expo') and components resolve with ease(). */
import {Easing} from 'remotion';

export type Ease = (t: number) => number;
export const E = {
  lin: (t: number) => t,
  expo: Easing.bezier(0.16, 1, 0.3, 1),
  quint: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutS: Easing.bezier(0.45, 0, 0.2, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  inExpo: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  whip: Easing.bezier(0.83, 0, 0.17, 1),
  /** mechanical / Swiss: fast out, hard stop */
  snap: Easing.bezier(0.9, 0, 0.1, 1),
  /** soft organic settle */
  sine: Easing.bezier(0.37, 0, 0.63, 1),
  /* ── measured, front-loaded (motion-refs SPECs; engine/grammar/easings.ts documents each) ──
     The references reach most of their travel in the first 2–6 frames and then drift or settle; a symmetric
     in-out (velocity 0 at both ends) is the exception, not the default (WHY_BETTER RC2). */
  /** R01 M01: 19 % of the travel in frame 1 (@30), 42 % by frame 4, then a near-linear drift — the default entry */
  snapDrift: Easing.bezier(0.12, 0.89, 0.58, 0.75),
  /** R01 cursor entries */
  snapDrift2: Easing.bezier(0.16, 0.97, 0.69, 0.88),
  /** R01 M14 logo settle (71 f @30 = 142 @60) — still shrinking 1 % in its last second */
  logoSettle: Easing.bezier(0.03, 1.01, 0.71, 0.98),
  /** R05 camera zoom between beats (28 f @30) — the one sanctioned symmetric camera ease */
  camInOut: Easing.bezier(0.83, 0, 0.17, 1),
  /** R05 slot-list step (17–20 f @30) */
  listStep: Easing.bezier(0.7, 0, 0.3, 1),
  /** R01 M02 dashboard push (50 f @30): slow start, long tail */
  slowInTail: Easing.bezier(0.63, 0.13, 0.0, 0.78),
  /** R04 aerial fly-over ×2.08 in 46 f */
  flyover: Easing.bezier(0.45, 0, 0.2, 1),
  /** R07 progress bar (47 f) */
  progress: Easing.bezier(0.25, 0, 0.7, 1),
  /** R07 light-bar wipe (13 f); R05 recentre (25 f @30) */
  quartOut: Easing.out(Easing.poly(4)),
  cubicOut: Easing.out(Easing.cubic),
  /** exits accelerate: the outgoing half of a velocity-carried cut */
  inCubic: Easing.in(Easing.cubic),
  inQuad: Easing.in(Easing.quad),
  inQuart: Easing.in(Easing.poly(4)),
  sineInOut: Easing.inOut(Easing.sin),
};
export type EaseName = keyof typeof E;
export const ease = (name: EaseName | Ease): Ease => (typeof name === 'function' ? name : E[name] ?? E.expo);

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** eased progress 0→1 between frames a and b */
export const pr = (f: number, a: number, b: number, e: Ease = E.expo) => (b <= a ? (f >= a ? 1 : 0) : e(clamp((f - a) / (b - a))));
/** piecewise keyframes: [[frame, value], ...] with one ease for all segments.
 *  REST-TO-REST: with the default in-out ease the velocity is 0 at every key (the value parks, then restarts) —
 *  right for a deliberate stop, wrong for a camera or a travelling element (4.7–5.1 restarts / 10 s in our films
 *  vs 0.2–0.8 in the references). For continuous paths use grammar `rigAt` (velocity-continuous Hermite) or a
 *  front-loaded ease (E.snapDrift) per segment. */
export const kf = (f: number, pts: [number, number][], e: Ease = E.inOut) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [f0, v0] = pts[i - 1];
      const [f1, v1] = pts[i];
      return lerp(v0, v1, e(clamp((f - f0) / Math.max(1e-6, f1 - f0))));
    }
  }
  return pts[pts.length - 1][1];
};
/** ease-out-back with a chosen overshoot (0.1 ≈ 10 % past the target) — t in [0,1] */
export const backOut = (t: number, overshoot = 0.1) => {
  const c1 = 1.70158 * (overshoot / 0.1);
  const c3 = c1 + 1;
  const u = clamp(t) - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
};
/** seeded pseudo-random in [0,1) — the ONLY randomness allowed (render-deterministic) */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const toAr = (n: number | string) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
/** true when the string contains Arabic-script characters (never split those into letters: shaping breaks) */
export const hasArabic = (s: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFE]/.test(s);

/* ───────── colour ───────── */
/** #rgb / #rgba / #rrggbb / #rrggbbaa / rgb() / rgba() / hsl() / hsla() / transparent / white / black → [r, g, b, a].
 *  Accepts everything mix(), mixA() and alpha() return, so the helpers nest freely. Anything else THROWS with the
 *  offending value: an unparsed colour used to become black or NaN silently (an invisible card, a lost draft round). */
export const rgbaOf = (c: string): number[] => {
  const bad = (why: string): never => {
    throw new Error(`colour: cannot parse ${JSON.stringify(c)} (${why}) — use #rgb/#rrggbb/#rrggbbaa, rgb()/rgba() or hsl()/hsla()`);
  };
  if (typeof c !== 'string') return bad('not a string');
  const s = c.trim().toLowerCase();
  const named: Record<string, number[]> = {transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1]};
  if (named[s]) return [...named[s]];
  if (s.startsWith('#')) {
    if (!/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(s)) return bad('hex must have 3, 4, 6 or 8 digits');
    const h = s.length <= 5 ? `#${[...s.slice(1)].map((x) => x + x).join('')}` : s;
    return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 9 ? parseInt(h.slice(7, 9), 16) / 255 : 1);
  }
  const m = s.match(/^(rgba?|hsla?)\(([^)]+)\)$/);
  if (!m) return bad('unknown format');
  // comma or CSS4 space syntax, optional "/ alpha"; percentages allowed for alpha (and rgb channels)
  const parts = m[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return bad('expected 3 or 4 components');
  const num = (p: string, scale: number) => (p.endsWith('%') ? (parseFloat(p) / 100) * scale : parseFloat(p));
  const a = parts[3] === undefined ? 1 : num(parts[3], 1);
  let v: number[];
  if (m[1].startsWith('rgb')) {
    v = [num(parts[0], 255), num(parts[1], 255), num(parts[2], 255), a];
  } else {
    const hh = ((parseFloat(parts[0]) % 360) + 360) % 360;
    const ss = num(parts[1], 1);
    const ll = num(parts[2], 1);
    const k = (n: number) => (n + hh / 30) % 12;
    const q = ss * Math.min(ll, 1 - ll);
    const f = (n: number) => 255 * (ll - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
    v = [f(0), f(8), f(4), a];
  }
  if (v.some((x) => !Number.isFinite(x))) return bad('non-numeric component');
  return v;
};
/** mix two colours (t=0 → a, t=1 → b). Any format rgbaOf() reads — including mix()'s own output, so
 *  mix(mix(a, b, .5), c, .3) works. Returns rgb() when both are opaque, else rgba() with interpolated alpha. */
export const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgbaOf(a), rgbaOf(b)];
  const v = x.map((p, i) => p + (y[i] - p) * clamp(t));
  const rgb = v.slice(0, 3).map((n) => Math.round(n)).join(',');
  return v[3] >= 1 ? `rgb(${rgb})` : `rgba(${rgb},${v[3].toFixed(3)})`;
};
/** like mix() but always returns rgba() (interpolated alpha) */
export const mixA = (a: string, b: string, t: number) => {
  const [x, y] = [rgbaOf(a), rgbaOf(b)];
  const v = x.map((p, i) => p + (y[i] - p) * clamp(t));
  return `rgba(${Math.round(v[0])},${Math.round(v[1])},${Math.round(v[2])},${v[3].toFixed(3)})`;
};
/** the same colour at alpha a (multiplies an existing alpha) */
export const alpha = (c: string, a: number) => {
  const v = rgbaOf(c);
  return `rgba(${Math.round(v[0])},${Math.round(v[1])},${Math.round(v[2])},${(v[3] * clamp(a)).toFixed(3)})`;
};
/** WCAG contrast ratio of two opaque colours (any format rgbaOf() reads; alpha is ignored — composite first) */
export const contrast = (a: string, b: string) => {
  const lum = (h: string) => {
    const c = rgbaOf(h).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
