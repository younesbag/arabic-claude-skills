/* Colour flood (R08 S5, R01 white-out): a circle grows from an object (x, y, r0) to cover the frame in 6 f (inExpo)
   — the next scene is ALREADY inside the circle, so the flood never ends on a flat plate. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {clamp} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';

export const FLOOD_DUR = 6;

export const ColourFlood: React.FC<{at: number; x: number; y: number; r0?: number; color?: string; dur?: number; children: React.ReactNode}> = ({at, x, y, r0 = 60, color, dur = FLOOD_DUR, children}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  if (t < 0) return null;
  const far = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 4;
  const q = EG.inExpo(clamp(t / Math.max(1, dur)));
  if (q >= 1) return <AbsoluteFill style={{background: color ?? S.palette.surface}}>{children}</AbsoluteFill>;
  const r = r0 + (far - r0) * q;
  return (
    <AbsoluteFill style={{clipPath: `circle(${r.toFixed(1)}px at ${x}px ${y}px)`, background: color ?? S.palette.surface}}>
      {children}
    </AbsoluteFill>
  );
};
