/* Transitions — small, frame-pure instruments. Each takes a progress p (0→1) that the SHOT computes with
   pr(f, a, b, ease(...)), so the shot owns timing and easing; these only draw. Screen space: place them OUTSIDE
   <Cam> (use worldToScreen() to hand over an element's position from inside a camera).
   Pattern (Film.tsx): the incoming shot is painted above the outgoing one and the outgoing shot has a `tail`, so a
   Wipe in the incoming shot reveals it over a still-living previous shot — no frame is ever an empty plate.
   Vocabulary (style.transitions): cut (nothing) · match (matchRect) · carry (ShapeCarry) · whip (Cam keys, E.whip)
   · wipe/iris/blinds/clock (Wipe) · push (Push) · zoom (ZoomThrough) · morph (MorphPath) · flash (Flash). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DIR, H, W} from '../brand';
import {E, clamp, lerp} from './ease';
import {useStyle} from './style-context';

const maskStyle = (m: string): React.CSSProperties => ({WebkitMaskImage: m, maskImage: m, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat'});

/** reveals `children` (the incoming scene) through a growing mask.
 *  linear: a soft edge sweeping from the reading-start side (angle overrides, CSS degrees: 90 = from the left);
 *  iris: a circle from (x, y); diamond: a rhombus from (x, y); blinds: `bands` stripes opening (angle 0 = vertical
 *  stripes); clock: a sweep around (x, y). feather = soft edge as a fraction (0 = hard). */
export const Wipe: React.FC<{
  p: number;
  kind?: 'linear' | 'iris' | 'diamond' | 'blinds' | 'clock';
  angle?: number;
  x?: number;
  y?: number;
  bands?: number;
  feather?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({p, kind = 'linear', angle, x = W / 2, y = H / 2, bands = 8, feather = 0.06, children, style}) => {
  if (p <= 0) return null;
  if (p >= 1) return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
  const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));
  let m: React.CSSProperties = {};
  if (kind === 'linear') {
    const a = angle ?? (DIR === 'rtl' ? 270 : 90);
    const F = feather * 100;
    const e = p * (100 + F);
    m = maskStyle(`linear-gradient(${a}deg, #000 ${(e - F).toFixed(2)}%, rgba(0,0,0,0) ${e.toFixed(2)}%)`);
  } else if (kind === 'iris') {
    const F = feather * 600;
    const r = p * (far + F);
    m = maskStyle(`radial-gradient(circle at ${x}px ${y}px, #000 ${Math.max(0, r - F).toFixed(1)}px, rgba(0,0,0,0) ${r.toFixed(1)}px)`);
  } else if (kind === 'diamond') {
    const dmax = Math.max(x + y, W - x + y, x + H - y, W - x + H - y);
    const d = p * dmax;
    m = {clipPath: `polygon(${x}px ${y - d}px, ${x + d}px ${y}px, ${x}px ${y + d}px, ${x - d}px ${y}px)`};
  } else if (kind === 'blinds') {
    const a = angle ?? 0;
    const span = Math.abs(Math.cos((a * Math.PI) / 180)) > 0.5 ? W : H;
    const b = span / bands;
    const open = p * b;
    m = maskStyle(`repeating-linear-gradient(${a + 90}deg, #000 0px, #000 ${open.toFixed(2)}px, rgba(0,0,0,0) ${(open + 0.01).toFixed(2)}px, rgba(0,0,0,0) ${b.toFixed(2)}px)`);
  } else {
    const deg = p * 360;
    const F = feather * 90;
    m = maskStyle(`conic-gradient(from ${angle ?? 0}deg at ${x}px ${y}px, #000 ${Math.max(0, deg - F).toFixed(2)}deg, rgba(0,0,0,0) ${deg.toFixed(2)}deg)`);
  }
  return <AbsoluteFill style={{...m, ...style}}>{children}</AbsoluteFill>;
};

/** both scenes move together: `from` leaves toward `dir`, `to` arrives from the opposite side. Pass p already eased
 *  (E.whip / E.inOutS). `blur` = peak directional blur in px at mid-move (0 = none). */
export const Push: React.FC<{p: number; dir?: 'left' | 'right' | 'up' | 'down'; from: React.ReactNode; to: React.ReactNode; blur?: number; gap?: number}> = ({p, dir = DIR === 'rtl' ? 'right' : 'left', from, to, blur = 10, gap = 0}) => {
  const hz = dir === 'left' || dir === 'right';
  const sgn = dir === 'left' || dir === 'up' ? -1 : 1;
  const span = (hz ? W : H) + gap;
  const o = sgn * p * span;
  const b = blur * Math.sin(Math.PI * clamp(p));
  const filt = b > 0.3 ? `url(#pushBlur)` : undefined;
  const tr = (v: number) => (hz ? `translateX(${v}px)` : `translateY(${v}px)`);
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter: filt}}>
      {filt ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id="pushBlur" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={hz ? `${b.toFixed(2)} 0` : `0 ${b.toFixed(2)}`} edgeMode="duplicate" />
          </filter>
        </svg>
      ) : null}
      {p < 1 ? <AbsoluteFill style={{transform: tr(o)}}>{from}</AbsoluteFill> : null}
      {p > 0 ? <AbsoluteFill style={{transform: tr(o - sgn * span)}}>{to}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

/** fly INTO (x, y) of the outgoing scene (scale ×10 with growing blur) while the incoming scene lands from 0.7→1 with
 *  a short blur. Pass p eased with an ease-in (E.in / E.inExpo) for a dive that never stops. */
export const ZoomThrough: React.FC<{p: number; x?: number; y?: number; from: React.ReactNode; to: React.ReactNode; depth?: number}> = ({p, x = W / 2, y = H / 2, from, to, depth = 10}) => {
  const sOut = Math.exp(Math.log(depth) * clamp(p));
  const outOp = 1 - clamp((p - 0.62) / 0.3);
  const q = clamp((p - 0.5) / 0.5);
  const inP = E.expo(q);
  const inBlur = (1 - inP) * 16;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {p > 0.5 ? (
        <AbsoluteFill style={{transform: `scale(${lerp(0.7, 1, inP)})`, transformOrigin: `${x}px ${y}px`, opacity: clamp(q * 2.2), filter: inBlur > 0.3 ? `blur(${inBlur.toFixed(2)}px)` : undefined}}>{to}</AbsoluteFill>
      ) : null}
      {outOp > 0 ? (
        <AbsoluteFill style={{transform: `scale(${sOut})`, transformOrigin: `${x}px ${y}px`, opacity: outOp, filter: p > 0.15 ? `blur(${((p - 0.15) * 14).toFixed(2)}px)` : undefined}}>{from}</AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

export type Rect = {x: number; y: number; w: number; h: number; r: number};

/** a rect for a shared element across a cut (match cut): the centre travels linearly, the size grows
 *  geometrically (perceptually even), radius follows. Rects are top-left based. */
export const matchRect = (p: number, a: Rect, b: Rect): Rect => {
  const w = Math.exp(lerp(Math.log(Math.max(1, a.w)), Math.log(Math.max(1, b.w)), p));
  const h = Math.exp(lerp(Math.log(Math.max(1, a.h)), Math.log(Math.max(1, b.h)), p));
  const cx = lerp(a.x + a.w / 2, b.x + b.w / 2, p);
  const cy = lerp(a.y + a.h / 2, b.y + b.h / 2, p);
  return {x: cx - w / 2, y: cy - h / 2, w, h, r: lerp(a.r, b.r, p)};
};

/** carry: an element (rect in SCREEN px, x/y = top-left) grows to cover the frame, radius → 0; its fill (a colour or
 *  a node, e.g. <Backdrop name="dark"/>) becomes the next scene's ground. `children` (the next scene's first element)
 *  fades in ON the fill during the last `land` frames of `dur`, so no frame is a flat plate. */
export const ShapeCarry: React.FC<{p: number; from: Rect; fill: string | React.ReactNode; children?: React.ReactNode; dur?: number; land?: number}> = ({p, from, fill, children, dur = 30, land = 7}) => {
  if (p <= 0) return null;
  const full: Rect = {x: 0, y: 0, w: W, h: H, r: 0};
  const r = matchRect(clamp(p), from, full);
  const k = clamp(land / Math.max(1, dur));
  const kid = clamp((p - (1 - k)) / k);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: 'hidden', background: typeof fill === 'string' ? fill : undefined}}>
        {typeof fill === 'string' ? null : <div style={{position: 'absolute', left: -r.x, top: -r.y, width: W, height: H}}>{fill}</div>}
      </div>
      {children && kid > 0 ? <AbsoluteFill style={{opacity: kid}}>{children}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

/** a DECLARED flash: `frames` = its length in the shot. Throws when it exceeds style.flashMaxFrames (the style bible
 *  must allow flashes explicitly; default 0). p 0→1 over those frames; fast rise, slower decay. */
export const Flash: React.FC<{p: number; frames: number; color?: string; peak?: number}> = ({p, frames, color, peak = 1}) => {
  const s = useStyle();
  if (frames > s.flashMaxFrames) throw new Error(`Flash of ${frames} frames exceeds style.flashMaxFrames = ${s.flashMaxFrames} (declare it in docs/STYLE.md → src/style.ts)`);
  if (p <= 0 || p >= 1) return null;
  const o = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
  return <AbsoluteFill style={{background: color ?? s.palette.surface, opacity: o * peak, pointerEvents: 'none'}} />;
};
