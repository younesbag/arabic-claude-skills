/* Roll match-cut (R08 S3): the outgoing layer rolls out — rz 0 → 16.8° (cubicIn, 18 f) + drop 217 px + scale
   0.941 — and the cut lands at its MAX angular velocity; the incoming hero enters already rotating the same way on
   the SWING spring from −88° (overshoots +8.4°, settles). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, lerp} from '../../ease';
import {useStepped} from '../../style-context';
import {EG} from '../easings';
import {SPRING, springP} from '../springs';

export const ROLL_OUT_DUR = 18;
export const ROLL_DUR = 18 + 30;

/** outgoing pose over the `n` frames before the cut */
export const rollOut = (f: number, cutAt: number, n = ROLL_OUT_DUR, deg = 16.8, drop = 217, scale = 0.941) => {
  const k = EG.inCubic(clamp((f - (cutAt - n)) / Math.max(1, n)));
  return {rz: deg * k, ty: drop * k, s: lerp(1, scale, k), blur: 6 * k * k};
};
/** incoming pose from the cut: rotating in from −88° on SWING */
export const rollIn = (f: number, cutAt: number, from = -88) => {
  const k = springP(f, cutAt, SPRING.SWING);
  return {rz: from * (1 - k), s: lerp(0.9, 1, clamp(k)), blur: Math.max(0, 8 * (1 - k))};
};

export const RollMatch: React.FC<{at: number; from: React.ReactNode; to: React.ReactNode; pivot?: string; n?: number}> = ({at, from, to, pivot = '50% 120%', n = ROLL_OUT_DUR}) => {
  const f = useStepped();
  if (f < at) {
    const p = rollOut(f, at, n);
    return <AbsoluteFill style={{transform: `translateY(${p.ty.toFixed(1)}px) rotate(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`, transformOrigin: pivot, filter: p.blur > 0.2 ? `blur(${p.blur.toFixed(2)}px)` : undefined}}>{from}</AbsoluteFill>;
  }
  const p = rollIn(f, at);
  return <AbsoluteFill style={{transform: `rotate(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`, transformOrigin: pivot, filter: p.blur > 0.2 ? `blur(${p.blur.toFixed(2)}px)` : undefined}}>{to}</AbsoluteFill>;
};
