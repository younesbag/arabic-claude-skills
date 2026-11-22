/* Living-diagram connectors (R06 signature move 7): dotted Bézier links that DRAW ON (cutPath) and carry small accent
   squares travelling along them (getPointAtLength), frame-pure. World px. */
import React from 'react';
import {cutPath, getLength, getPointAtLength} from '@remotion/paths';
import {alpha, clamp} from '../../engine/ease';
import {useT06} from './ctx';

const lenCache = new Map<string, number>();
const lenOf = (d: string) => {
  let l = lenCache.get(d);
  if (l === undefined) {
    l = getLength(d);
    lenCache.set(d, l);
  }
  return l;
};

/** a cubic from (x0, y0) to (x1, y1) with horizontal tangents (a flowing S) */
export const sCurve = (x0: number, y0: number, x1: number, y1: number, bend = 0.5) => {
  const dx = (x1 - x0) * bend;
  return `M ${x0} ${y0} C ${x0 + dx} ${y0} ${x1 - dx} ${y1} ${x1} ${y1}`;
};
/** a cubic with vertical tangents (fan-out lines) */
export const vCurve = (x0: number, y0: number, x1: number, y1: number, bend = 0.55) => {
  const dy = (y1 - y0) * bend;
  return `M ${x0} ${y0} C ${x0} ${y0 + dy} ${x1} ${y1 - dy} ${x1} ${y1}`;
};

export const Link: React.FC<{d: string; draw: number; f: number; t0: number; period?: number; dots?: number; o?: number; dotSize?: number; seed?: number}> = ({d, draw, f, t0, period = 70, dots = 1, o = 1, dotSize = 9, seed = 0}) => {
  const {pal} = useT06();
  const q = clamp(draw);
  if (q <= 0.001) return null;
  const L = lenOf(d);
  const shown = q >= 0.999 ? d : cutPath(d, L * q);
  const sq: React.ReactNode[] = [];
  if (f >= t0) {
    for (let k = 0; k < dots; k++) {
      const u = (((f - t0) / period + k / dots + seed * 0.37) % 1 + 1) % 1;
      if (u > q) continue;
      const pt = getPointAtLength(d, u * L);
      if (!pt) continue;
      const fadeEdge = Math.min(1, u * 8, (1 - u) * 8);
      sq.push(<rect key={k} x={pt.x - dotSize / 2} y={pt.y - dotSize / 2} width={dotSize} height={dotSize} fill={pal.accent} opacity={fadeEdge} style={{filter: `drop-shadow(0 0 6px ${alpha(pal.accent, 0.8)})`}} />);
    }
  }
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      <path d={shown} fill="none" stroke={alpha(pal.accent, 0.55)} strokeWidth={2.4} strokeDasharray="1.5 8" strokeLinecap="round" />
      {sq}
    </svg>
  );
};
