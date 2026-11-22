/* a9 · Continuous camera rig. The references' camera moves on 57–76 % of frames and restarts from rest 0.2–0.8×
   per 10 s; ours restarted 4.7–5.1× because every Cam key eased in-out to v = 0 (WHY_BETTER RC2). rigAt() is a
   cubic-Hermite path through keys with per-key VELOCITY (default Catmull-Rom tangents): it passes through each key
   moving. A key marked `hold` gets the ambient push as its velocity instead of 0, and past the last key the motion
   decays into the push — the camera never parks. Same world contract as Cam (a 1920×1080 world, look at (x, y),
   zoom s); `layered` hands the state to <Plane>s (grammar/depth.tsx) for parallax. */
import React, {CSSProperties, createContext, useContext, useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS} from '../../brand';
import {Ease, clamp, lerp} from '../ease';
import {useStepped, useStyle} from '../style-context';
import {EG} from './easings';

export type RK = {
  f: number;
  x: number;
  y: number;
  s: number;
  rx?: number;
  ry?: number;
  rz?: number;
  /** velocity at this key, per FRAME (x/y world px, s as d(ln s), rz deg). Omitted channels: Catmull-Rom */
  v?: {x?: number; y?: number; s?: number; rz?: number};
  /** a held key: velocity = the ambient push (zoom keeps creeping), never 0 */
  hold?: boolean;
  /** legacy/explicit: the segment ENDING at this key is an eased lerp (rest-to-rest by that ease) — for a deliberate snap */
  e?: Ease;
};
export type CamState = {x: number; y: number; s: number; rx: number; ry: number; rz: number};
/** an additive move on top of the path: scale multiplies by amount^e(q); x/y/rz add amount·e(q) */
export type Move = {at: number; dur: number; kind: 's' | 'x' | 'y' | 'rz'; amount: number; e: Ease};

/** R06 snap zoom ×1.51 in 8 f @30 = 16 f @60, starting ON a beat */
export const snapZoom = (at: number, factor = 1.51, dur = 16, e: Ease = EG.inOutCubic): Move => ({at, dur, kind: 's', amount: factor, e});
/** R06 whip zoom ×3.59 in 5 f @30 = 10 f @60, landing on a bar crash (inExpo: never stops before the cut) */
export const whipZoom = (at: number, factor = 3.6, dur = 10, e: Ease = EG.inExpo): Move => ({at, dur, kind: 's', amount: factor, e});
/** R08 carousel: starts at PEAK velocity (≈ 240 px/f), zero acceleration frames. cubicOut → v0 = 3·dist/dur ≈ 264 px/f */
export const peakVelocityPan = (at: number, distPx = 4491, dur = 51, e: Ease = EG.cubicOut, axis: 'x' | 'y' = 'x'): Move => ({at, dur, kind: axis, amount: distPx, e});

type Ch = 'x' | 'y' | 'ls' | 'rx' | 'ry' | 'rz';
const CH: Ch[] = ['x', 'y', 'ls', 'rx', 'ry', 'rz'];
const val = (k: RK, c: Ch) => (c === 'ls' ? Math.log(k.s) : c === 'x' ? k.x : c === 'y' ? k.y : (k[c] ?? 0));
const pushPerFrame = (pushPct: number, fps: number) => Math.log(1 + pushPct / 100) / fps;

/** tangent (per frame) of channel c at key i */
const tangent = (keys: RK[], i: number, c: Ch, push: number) => {
  const k = keys[i];
  const given = c === 'ls' ? k.v?.s : c === 'x' ? k.v?.x : c === 'y' ? k.v?.y : c === 'rz' ? k.v?.rz : undefined;
  if (given !== undefined) return given;
  if (k.hold) return c === 'ls' ? push : 0;
  const a = keys[Math.max(0, i - 1)];
  const b = keys[Math.min(keys.length - 1, i + 1)];
  if (a === b) return c === 'ls' ? push : 0;
  const m = (val(b, c) - val(a, c)) / Math.max(1e-6, b.f - a.f);
  return m;
};

const hermite = (p0: number, m0: number, p1: number, m1: number, T: number, u: number) => {
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * T * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * T * m1;
};

/** camera state at frame f. `push` %/s = the velocity of held keys, the creep before the first key and the drift the
 *  motion decays into after the last key (never v = 0). `moves` add snaps/whips/pans on top. */
export const rigAt = (keys: RK[], f: number, opts: {push?: number; moves?: Move[]; fps?: number; tail?: number} = {}): CamState => {
  const {push = 1, moves = [], fps = FPS, tail = 20} = opts;
  const pv = pushPerFrame(push, fps);
  const ks = [...keys].sort((a, b) => a.f - b.f);
  const out: Record<Ch, number> = {x: 0, y: 0, ls: 0, rx: 0, ry: 0, rz: 0};
  const n = ks.length;
  if (n === 0) throw new Error('rigAt: no keys');
  // guarantee the camera never parks at a key: if every channel's tangent is ~0, the zoom keeps the push
  const tan = (i: number, c: Ch) => {
    const m = tangent(ks, i, c, pv);
    if (c !== 'ls') return m;
    const still = CH.every((cc) => Math.abs(cc === 'ls' ? m : tangent(ks, i, cc, pv)) < 1e-4);
    return still ? pv : m;
  };
  if (f <= ks[0].f) {
    const t = f - ks[0].f; // ≤ 0: creep INTO the first key at the push rate
    for (const c of CH) out[c] = val(ks[0], c) + (c === 'ls' ? pv * t : 0);
  } else if (f >= ks[n - 1].f) {
    const t = f - ks[n - 1].f; // velocity decays exponentially into the push (x/y settle, zoom keeps creeping)
    const decay = tail * (1 - Math.exp(-t / Math.max(1, tail)));
    for (const c of CH) {
      const m = tan(n - 1, c);
      out[c] = val(ks[n - 1], c) + (c === 'ls' ? pv * t + (m - pv) * decay : m * decay);
    }
  } else {
    let i = 0;
    while (i < n - 2 && f >= ks[i + 1].f) i++;
    const a = ks[i];
    const b = ks[i + 1];
    const T = Math.max(1e-6, b.f - a.f);
    const u = clamp((f - a.f) / T);
    for (const c of CH) {
      out[c] = b.e ? lerp(val(a, c), val(b, c), b.e(u)) : hermite(val(a, c), tan(i, c), val(b, c), tan(i + 1, c), T, u);
    }
  }
  let s = Math.exp(out.ls);
  for (const m of moves) {
    const q = clamp((f - m.at) / Math.max(1, m.dur));
    if (q <= 0) continue;
    const k = m.e(q);
    if (m.kind === 's') s *= Math.pow(m.amount, k);
    else if (m.kind === 'x') out.x += m.amount * k;
    else if (m.kind === 'y') out.y += m.amount * k;
    else out.rz += m.amount * k;
  }
  return {x: out.x, y: out.y, s, rx: out.rx, ry: out.ry, rz: out.rz};
};

/** the live camera for <Plane> children of a `layered` Rig */
export type RigState = {c: CamState; prev: CamState; f: number; blurK: number; knee: number; dof?: {focusZ: number; range: number; max?: number}};
export const RigCtx = createContext<RigState | null>(null);
export const useRig = () => useContext(RigCtx);

/** soft-knee velocity blur: σ = 0.175·v²/(v + knee) px — drifts < 1 px/f stay sharp (σ < 0.05), a 10 px/f move
 *  gets σ ≈ 1.35 (the old hard 3 px/f dead zone gave 0 up to 3 and a step after — WHY_BETTER RC4) */
export const softBlur = (v: number, knee = 3) => (0.175 * v * v) / (v + Math.max(0.01, knee));

/** world transform of a camera state seen with parallax p (1 = the world plane; 0.4 = a far wall) */
export const worldTransform = (c: CamState, p = 1, dx = 0, dy = 0, dz = 0) => {
  const s = Math.exp(Math.log(c.s) * p);
  const cx = 960 + (c.x - 960) * p;
  const cy = 540 + (c.y - 540) * p;
  return `translate(960px, 540px) rotateX(${(c.rx * p).toFixed(3)}deg) rotateY(${(c.ry * p).toFixed(3)}deg) rotateZ(${(c.rz * p + dz).toFixed(3)}deg) scale(${s.toFixed(5)}) translate(${(-cx + dx).toFixed(2)}px, ${(-cy + dy).toFixed(2)}px)`;
};

/** screen-space velocity (px/frame) of the world point under the camera between two states */
export const camVelocity = (c: CamState, prev: CamState, p = 1) => {
  const s = Math.exp(Math.log(c.s) * p);
  const vx = Math.abs(c.x - prev.x) * p * s;
  const vy = Math.abs(c.y - prev.y) * p * s;
  const vz = Math.abs(Math.log(c.s) - Math.log(prev.s)) * p * 1100;
  return {vx, vy, vz};
};

/** a blur filter (SVG) sized from a velocity; returns [filter css, svg node] — reuse for planes and layers */
export const useVelocityFilter = (vx: number, vy: number, vz: number, k = 1, knee = 3): [string | undefined, React.ReactNode] => {
  const id = `rb${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const zi = softBlur(vz, knee) * 0.5;
  const sx = Math.min(30, (softBlur(vx, knee) + zi) * k);
  const sy = Math.min(30, (softBlur(vy, knee) + zi) * k);
  if (sx + sy <= 0.35) return [undefined, null];
  return [
    `url(#${id})`,
    <svg key={id} width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} edgeMode="duplicate" />
      </filter>
    </svg>,
  ];
};

/** handheld micro-drift (same shape as Cam's), scaled by `dr` */
const drift = (f: number, seed: number, dr: number) => ({
  dx: (Math.sin(f / 53 + seed) * 6 + Math.sin(f / 23 + seed * 2) * 1.4) * dr,
  dy: Math.cos(f / 61 + seed * 1.3) * 4.5 * dr,
  dz: Math.sin(f / 97 + seed) * 0.22 * dr,
});

export const Rig: React.FC<{
  keys: RK[];
  moves?: Move[];
  /** ambient push %/s (default style.motion.push ?? 1) */
  push?: number;
  /** velocity-blur multiplier (× style.motion.cameraBlur); 0 = none */
  blur?: number;
  /** soft-knee of the blur in px/f (default 3) */
  knee?: number;
  /** handheld drift multiplier (× style.motion.drift; default 0.5 — the rig already moves) */
  drift?: number;
  seed?: number;
  persp?: number;
  /** children are <Plane>s that apply their own parallaxed transform; the Rig only provides the state */
  layered?: boolean;
  /** depth of field for <Plane z>: blur = max·|z − focusZ| / range */
  dof?: {focusZ: number; range: number; max?: number};
  children: React.ReactNode;
  style?: CSSProperties;
}> = ({keys, moves, push, blur = 1, knee = 3, drift: dm = 0.5, seed = 1, persp = 2200, layered = false, dof, children, style}) => {
  const S = useStyle();
  const f = useStepped();
  const n = Math.max(1, Math.round(S.motion.stepped));
  const pushPct = push ?? S.motion.push ?? 1;
  const c = rigAt(keys, f, {push: pushPct, moves});
  const prev = rigAt(keys, f - n, {push: pushPct, moves});
  const d = drift(f, seed, dm * S.motion.drift);
  const bk = blur * S.motion.cameraBlur;
  const v = camVelocity(c, prev);
  const [filt, svg] = useVelocityFilter(v.vx / n, v.vy / n, v.vz / n, layered ? 0 : bk, knee);
  const state: RigState = {c: {...c, x: c.x - d.dx, y: c.y - d.dy, rz: c.rz + d.dz}, prev, f, blurK: bk / n, knee, dof};
  if (layered) {
    return (
      <RigCtx.Provider value={state}>
        <AbsoluteFill style={{perspective: persp, overflow: 'hidden', ...style}}>{children}</AbsoluteFill>
      </RigCtx.Provider>
    );
  }
  return (
    <RigCtx.Provider value={state}>
      <AbsoluteFill style={{perspective: persp, perspectiveOrigin: '50% 50%', overflow: 'hidden', filter: filt, ...style}}>
        {svg}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transformStyle: 'preserve-3d', transform: worldTransform(c, 1, d.dx, d.dy, d.dz)}}>
          {children}
        </div>
      </AbsoluteFill>
    </RigCtx.Provider>
  );
};
