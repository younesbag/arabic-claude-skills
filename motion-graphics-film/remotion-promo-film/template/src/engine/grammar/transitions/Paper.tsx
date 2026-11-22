/* Paper transitions (R09, @30 × 2): a torn-edge sheet rising in 4 f → 8 f (expoOut); scissors tear — a jagged
   random-walk line (amp 1–2 % H) appears expoOut in 4 f, then the two halves fly ∓55 % H (cubicIn, 18 f) revealing
   the next scene underneath; sheet slide — translateX 100 → 0 % expoOut 5 f → 10 f with a 30 px shadow.
   StopMotion: a local "on twos/threes" for cut-out transforms (particles stay on ones). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DIR, H, W} from '../../../brand';
import {clamp, rnd} from '../../ease';
import {StyleProvider, useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';

export const TORN_DUR = 8;
export const SCISSORS_DUR = 22;
export const SHEET_DUR = 10;

/** a horizontal jagged edge (random walk) as polygon points across the width at height y */
export const tornEdge = (y: number, seed = 1, amp = 0.015 * H, n = 36) => {
  const pts: [number, number][] = [];
  let v = 0;
  for (let i = 0; i <= n; i++) {
    v += (rnd(seed * 13 + i * 7.7) - 0.5) * amp;
    v = Math.max(-amp, Math.min(amp, v));
    pts.push([(i / n) * W, y + v + (rnd(seed * 3 + i) - 0.5) * amp * 0.6]);
  }
  return pts;
};
const poly = (pts: [number, number][]) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;

/** the incoming sheet rises from below with a torn top edge */
export const TornEdgeRise: React.FC<{at: number; dur?: number; seed?: number; amp?: number; children: React.ReactNode}> = ({at, dur = TORN_DUR, seed = 1, amp = 0.018 * H, children}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0) return null;
  const q = EG.outExpo(clamp(t / Math.max(1, dur)));
  const edge = tornEdge(amp * 1.5, seed, amp);
  const clip = poly([...edge, [W, H + 40], [0, H + 40]]);
  return (
    <AbsoluteFill style={{transform: `translateY(${((1 - q) * H * 1.05).toFixed(1)}px)`, clipPath: clip, filter: 'drop-shadow(0 -8px 14px rgba(0,0,0,0.25))'}}>
      {children}
    </AbsoluteFill>
  );
};

/** the outgoing scene is torn in two along a jagged line; halves fly apart revealing `children` underneath */
export const ScissorsTear: React.FC<{at: number; from: React.ReactNode; children: React.ReactNode; y?: number; seed?: number; amp?: number; tear?: number; fly?: number}> = ({at, from, children, y = H / 2, seed = 2, amp = 0.02 * H, tear = 4, fly = 18}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  const edge = tornEdge(y, seed, amp);
  const qt = EG.outExpo(clamp(t / tear));
  const qf = EG.inCubic(clamp((t - tear) / fly));
  const d = 0.55 * H * qf;
  if (t > tear + fly) return <AbsoluteFill>{children}</AbsoluteFill>;
  const top = poly([[0, -40], [W, -40], ...[...edge].reverse()]);
  const bottom = poly([...edge, [W, H + 40], [0, H + 40]]);
  const reveal = edge.slice(0, Math.max(2, Math.round(edge.length * qt)));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {children}
      <AbsoluteFill style={{clipPath: top, transform: `translateY(${-d}px) rotate(${(-2 * qf).toFixed(2)}deg)`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.3))'}}>{from}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: bottom, transform: `translateY(${d}px) rotate(${(1.5 * qf).toFixed(2)}deg)`, filter: 'drop-shadow(0 -8px 12px rgba(0,0,0,0.3))'}}>{from}</AbsoluteFill>
      {qf === 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <polyline points={reveal.map(([x, yy]) => `${x.toFixed(1)},${yy.toFixed(1)}`).join(' ')} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** a sheet slides in from the reading-start side (expoOut) with a paper shadow */
export const SheetSlide: React.FC<{at: number; dur?: number; from?: 'start' | 'end'; shadow?: number; children: React.ReactNode}> = ({at, dur = SHEET_DUR, from = 'start', shadow = 30, children}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0) return null;
  const q = EG.outExpo(clamp(t / Math.max(1, dur)));
  const startRight = (DIR === 'rtl') === (from === 'start');
  const x = (startRight ? 1 : -1) * (1 - q) * W;
  return <AbsoluteFill style={{transform: `translateX(${x.toFixed(1)}px)`, boxShadow: q < 1 ? `0 0 ${shadow}px rgba(0,0,0,0.28)` : undefined}}>{children}</AbsoluteFill>;
};

/** a local stop-motion segment: every engine component inside animates on twos/threes */
export const StopMotion: React.FC<{n?: 2 | 3; children: React.ReactNode}> = ({n = 2, children}) => {
  const s = useStyle();
  return <StyleProvider style={{...s, motion: {...s.motion, stepped: n}}}>{children}</StyleProvider>;
};
