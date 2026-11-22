/* a12 · Glow, flare, shockwave, sparks — punctuation for landings and hinges. All seeded, frame-pure.
   Measured: R07 uses a shock ring 11× (stroke 2–4 px, 0.2 → 1.6 in 10–14 f outExpo); R07 S6 impact kit (glow flash
   0.8 → 0 in 8 f + sparks + camera shake ±6/±4/±2/0 px over 4 f + ellipse ring 0.7 → 1.35 in 14 f); R03 drop:
   radial flash + 3 chromatic rings + lens flare + 40 sparks; R08 hue-rotating glow border; R03/R02 permanent
   atmosphere (dot grid + drifting nebula + vignette + embers) — "decoration" only when it is a permanent plane. */
import React, {CSSProperties, useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../brand';
import {alpha, clamp, lerp, rnd} from '../ease';
import {useStepped, useStyle} from '../style-context';
import {EG} from './easings';

const T = (f: number, at: number, dur: number) => clamp((f - at) / Math.max(1, dur));

/** expanding ring: scale 0.2 → `to` over `dur` (outExpo), opacity .9 → 0; `chroma` adds a red/cyan pair ±3 px */
export const ShockRing: React.FC<{at: number; x: number; y: number; r?: number; to?: number; dur?: number; stroke?: number; color?: string; chroma?: boolean; ellipse?: number}> = ({
  at,
  x,
  y,
  r = 220,
  to = 1.6,
  dur = 12,
  stroke = 3,
  color,
  chroma = false,
  ellipse = 1,
}) => {
  const S = useStyle();
  const f = useStepped();
  const q = T(f, at, dur);
  if (f < at || q >= 1) return null;
  const sc = lerp(0.2, to, EG.outExpo(q));
  const op = 0.9 * (1 - q);
  const ring = (c: string, dx: number, key: string) => (
    <div
      key={key}
      style={{
        position: 'absolute',
        left: x - r + dx,
        top: y - r * ellipse,
        width: r * 2,
        height: r * 2 * ellipse,
        borderRadius: '50%',
        border: `${(stroke / sc).toFixed(2)}px solid ${c}`,
        transform: `scale(${sc.toFixed(4)})`,
        opacity: op,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
  const c = color ?? S.palette.onDark;
  return <>{chroma ? [ring('rgba(255,40,60,0.9)', -3, 'r'), ring('rgba(40,230,255,0.9)', 3, 'c'), ring(c, 0, 'w')] : ring(c, 0, 'w')}</>;
};

/** seeded sparks: n streaks from (x, y), speed v0 ∈ `v` px/s, gravity g px/s², life ∈ `life` frames, additive */
export const Sparks: React.FC<{at: number; x: number; y: number; n?: number; seed?: number; v?: [number, number]; g?: number; life?: [number, number]; color?: string; width?: number; spread?: [number, number]}> = ({
  at,
  x,
  y,
  n = 24,
  seed = 1,
  v = [400, 900],
  g = 900,
  life = [30, 50],
  color,
  width = 3,
  spread = [0, 360],
}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < at || f > at + life[1]) return null;
  const c = color ?? S.palette.onDark;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const L = lerp(life[0], life[1], rnd(seed * 91 + i * 7.1));
    const t = f - at;
    if (t > L) continue;
    const ang = ((lerp(spread[0], spread[1], rnd(seed * 17 + i * 3.3)) - 90) * Math.PI) / 180;
    const sp = lerp(v[0], v[1], rnd(seed * 5 + i * 11.9)) / 60; // px per frame
    const drag = 0.94;
    const dist = (sp * (1 - Math.pow(drag, t))) / (1 - drag);
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist + 0.5 * (g / 3600) * t * t;
    const vx = Math.cos(ang) * sp * Math.pow(drag, t);
    const vy = Math.sin(ang) * sp * Math.pow(drag, t) + (g / 3600) * t;
    const len = Math.min(60, Math.hypot(vx, vy) * 1.6) + 2;
    const k = Math.hypot(vx, vy) || 1;
    const op = 1 - t / L;
    lines.push(<line key={i} x1={px} y1={py} x2={px - (vx / k) * len} y2={py - (vy / k) * len} stroke={c} strokeWidth={width} strokeLinecap="round" opacity={op} />);
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'screen', pointerEvents: 'none', overflow: 'visible'}}>
      {lines}
    </svg>
  );
};

/** anamorphic flare: a 2 px horizontal line scaleX 0 → 1 in 4 f, decaying over `decay` f; a 4-point star at the peak */
export const LensFlare: React.FC<{at: number; x: number; y: number; len?: number; decay?: number; color?: string; star?: boolean}> = ({at, x, y, len = 900, decay = 20, color, star = true}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  if (t < 0 || t > 4 + decay) return null;
  const c = color ?? S.palette.onDark;
  const sx = EG.outExpo(clamp(t / 4));
  const op = t < 4 ? 1 : 1 - (t - 4) / decay;
  const st = star ? Math.max(0, 1 - t / 10) : 0;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: x - len / 2, top: y - 1, width: len, height: 2, transform: `scaleX(${sx})`, background: `linear-gradient(90deg, ${alpha(c, 0)}, ${c} 50%, ${alpha(c, 0)})`, opacity: op, boxShadow: `0 0 12px ${alpha(c, 0.8)}`}} />
      {st > 0
        ? [0, 90].map((r) => (
            <div key={r} style={{position: 'absolute', left: x - 90 * st, top: y - 3, width: 180 * st, height: 6, borderRadius: 3, transform: `rotate(${r + 45}deg)`, background: `linear-gradient(90deg, ${alpha(c, 0)}, ${c}, ${alpha(c, 0)})`, opacity: st}} />
          ))
        : null}
      <div style={{position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(c, 0.9 * op)}, ${alpha(c, 0)} 70%)`}} />
    </div>
  );
};

/** camera shake for an impact: ±6/±4/±2/0 px over 4 f (R07 S6) — add to a Rig/Cam wrapper or a layer */
export const impactShake = (f: number, at: number, amp = 6) => {
  const t = f - at;
  const seq = [1, -0.67, 0.33, 0];
  if (t < 0 || t >= seq.length) return {dx: 0, dy: 0};
  return {dx: amp * seq[t], dy: amp * 0.66 * seq[(t + 1) % seq.length]};
};

/** R07 S6 impact: glow flash 0.8 → 0 in 8 f + sparks + ellipse ring 0.7 → 1.35 in 14 f (shake via impactShake) */
export const ImpactKit: React.FC<{at: number; x: number; y: number; color?: string; r?: number; seed?: number}> = ({at, x, y, color, r = 260, seed = 3}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  if (t < 0 || t > 50) return null;
  const c = color ?? S.palette.accent;
  const g = 0.8 * (1 - clamp(t / 8));
  const q = clamp(t / 14);
  return (
    <>
      {g > 0 ? <div style={{position: 'absolute', left: x - r * 1.6, top: y - r * 1.6, width: r * 3.2, height: r * 3.2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(c, g)}, ${alpha(c, 0)} 65%)`, mixBlendMode: 'screen'}} /> : null}
      {q < 1 ? (
        <div style={{position: 'absolute', left: x - r, top: y - r * 0.45, width: r * 2, height: r * 0.9, borderRadius: '50%', border: `3px solid ${alpha(c, 0.9 * (1 - q))}`, transform: `scale(${lerp(0.7, 1.35, EG.outExpo(q)).toFixed(4)})`}} />
      ) : null}
      <Sparks at={at} x={x} y={y} n={12} seed={seed} color={c} v={[380, 760]} life={[18, 30]} />
    </>
  );
};

/** one specular glint across an element (R02 glare f612–626, R04 glint 16 f, R07 CTA 10 f): angle 115°, 15 f,
 *  ONE pass. Give the parent overflow: hidden + a radius. */
export const Glint: React.FC<{at: number; dur?: number; angle?: number; strength?: number; color?: string; width?: number}> = ({at, dur = 15, angle = 115, strength = 0.75, color = '#FFFFFF', width = 12}) => {
  const f = useStepped();
  if (f < at || f > at + dur) return null;
  const p = EG.inOutQuad(T(f, at, dur)) * (100 + 2 * width) - width;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        borderRadius: 'inherit',
        mixBlendMode: 'screen',
        background: `linear-gradient(${angle}deg, ${alpha(color, 0)} ${p - width}%, ${alpha(color, strength)} ${p}%, ${alpha(color, 0)} ${p + width}%)`,
      }}
    />
  );
};

/** R08 S7 animated glow border: conic multi-stop, blurred, hue rotating 360° every `period` frames */
export const HueGlow: React.FC<{x: number; y: number; w: number; h: number; r?: number; blur?: number; period?: number; thickness?: number; colors?: string[]; o?: number}> = ({
  x,
  y,
  w,
  h,
  r = 32,
  blur = 24,
  period = 120,
  thickness = 10,
  colors = ['#ff5f6d', '#ffc371', '#7cffcb', '#5ec8ff', '#b490ff', '#ff5f6d'],
  o = 0.9,
}) => {
  const f = useStepped();
  const hue = ((f % period) / period) * 360;
  const ring = (b: number, op: number) => (
    <div
      style={{
        position: 'absolute',
        left: x - thickness,
        top: y - thickness,
        width: w + thickness * 2,
        height: h + thickness * 2,
        borderRadius: r + thickness,
        padding: thickness,
        background: `conic-gradient(from ${hue.toFixed(1)}deg, ${colors.join(', ')})`,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
        filter: b > 0 ? `blur(${b}px)` : undefined,
        opacity: op,
      }}
    />
  );
  return (
    <>
      {ring(blur, o)}
      {ring(0, o * 0.9)}
    </>
  );
};

/** permanent atmosphere plane (R03 SM10, R02 mesh): dot grid + drifting nebula (≤ 4 grey levels / 16 s) + embers
 *  + vignette. It is a PLANE of the depth stack, present all film long — not a sprinkle. */
export const Atmosphere: React.FC<{t?: number; seed?: number; dots?: boolean; nebula?: string[]; embers?: number; vignette?: number; ink?: string; style?: CSSProperties}> = ({
  t = 0,
  seed = 1,
  dots = true,
  nebula,
  embers = 18,
  vignette = 0.45,
  ink,
  style,
}) => {
  const S = useStyle();
  const f = useStepped() + t;
  const c = ink ?? S.palette.onDark;
  const neb = nebula ?? [alpha(S.palette.accent, 0.22), alpha(S.palette.accent2, 0.16)];
  const s = f / 60;
  return (
    <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none', ...style}}>
      {neb.map((n, i) => (
        <AbsoluteFill key={i} style={{background: `radial-gradient(${55 + 8 * i}% ${60 + 6 * i}% at ${(50 + 24 * Math.sin(s * 0.09 + i * 2.1 + seed)).toFixed(2)}% ${(50 + 18 * Math.cos(s * 0.07 + i * 1.3)).toFixed(2)}%, ${n}, rgba(0,0,0,0) 70%)`}} />
      ))}
      {dots ? <AbsoluteFill style={{backgroundImage: `radial-gradient(${alpha(c, 0.16)} 1.6px, rgba(0,0,0,0) 1.8px)`, backgroundSize: '36px 36px', backgroundPosition: `${(s * 3) % 36}px ${(s * 1.5) % 36}px`}} /> : null}
      {Array.from({length: embers}, (_, i) => {
        const period = 360 + 240 * rnd(seed * 3 + i);
        const ph = ((f + rnd(seed + i * 7) * period) % period) / period;
        const ex = rnd(seed * 11 + i) * W + Math.sin(ph * 6.28 + i) * 30;
        const ey = H * (1.05 - ph * 1.15);
        const sz = 2 + 3 * rnd(seed * 13 + i);
        return <div key={i} style={{position: 'absolute', left: ex, top: ey, width: sz, height: sz, borderRadius: '50%', background: alpha(c, 0.5 * Math.sin(Math.PI * ph)), boxShadow: `0 0 ${sz * 3}px ${alpha(c, 0.4)}`}} />;
      })}
      {vignette > 0 ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,${vignette}) 100%)`}} /> : null}
    </AbsoluteFill>
  );
};

/** R07 S11 / R09 confetti: n seeded pieces, gravity g px/f², rotation 6–12°/f */
export const Confetti: React.FC<{at: number; x?: number; y?: number; n?: number; seed?: number; g?: number; colors?: string[]; life?: number}> = ({at, x = W / 2, y = H * 0.35, n = 60, seed = 1, g = 0.25, colors, life = 120}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  if (t < 0 || t > life) return null;
  const cs = colors ?? [S.palette.accent, S.palette.accent2, S.palette.onDark, S.palette.ink];
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = (rnd(seed * 7 + i) * 2 - 1) * Math.PI * 0.75 - Math.PI / 2;
        const sp = 9 + 13 * rnd(seed * 5 + i * 3);
        const vx = Math.cos(a) * sp;
        const vy = Math.sin(a) * sp;
        const drag = 0.965;
        const dist = (1 - Math.pow(drag, t)) / (1 - drag);
        const px = x + vx * dist + Math.sin(t * 0.12 + i) * 6;
        const py = y + vy * dist + 0.5 * g * t * t * 0.6;
        const rot = (6 + 6 * rnd(seed * 19 + i)) * t * (i % 2 ? 1 : -1);
        const w = 10 + 8 * rnd(seed + i * 2);
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: w, height: w * 0.45, background: cs[i % cs.length], transform: `rotate(${rot.toFixed(1)}deg) scaleY(${Math.cos(t * 0.2 + i).toFixed(3)})`, opacity: 1 - clamp((t - life * 0.7) / (life * 0.3))}} />;
      })}
    </>
  );
};

/** R07 S11 spotlight: the frame dims to `dim` over `dur` f while a cone of light (half-angle `cone`) falls on (x, y) */
export const Spotlight: React.FC<{at: number; x: number; y: number; dim?: number; cone?: number; dur?: number; color?: string}> = ({at, x, y, dim = 0.55, cone = 30, dur = 18, color = 'rgba(255,255,255,0.18)'}) => {
  const f = useStepped();
  const gid = `spot${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const q = EG.cubicOut(T(f, at, dur));
  if (q <= 0) return null;
  const spread = Math.tan((cone * Math.PI) / 180) * y;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `rgba(0,0,0,${((1 - dim) * q).toFixed(3)})`, WebkitMaskImage: `radial-gradient(${spread * 1.2}px ${spread * 0.5}px at ${x}px ${y}px, rgba(0,0,0,0) 60%, #000 100%)`, maskImage: `radial-gradient(${spread * 1.2}px ${spread * 0.5}px at ${x}px ${y}px, rgba(0,0,0,0) 60%, #000 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: q, mixBlendMode: 'screen'}}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={0.1} />
            <stop offset="1" stopColor={color} stopOpacity={1} />
          </linearGradient>
        </defs>
        <polygon points={`${x - 30},0 ${x + 30},0 ${x + spread},${y} ${x - spread},${y}`} fill={`url(#${gid})`} />
      </svg>
    </AbsoluteFill>
  );
};
