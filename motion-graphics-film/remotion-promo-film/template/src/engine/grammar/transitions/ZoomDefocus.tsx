/* Zoom-defocus (R07 S7): out — scale 1 → 1.35, blur 0 → 20, opacity → 0 over f0–6; in — 0.9 → 1, blur 16 → 0 over
   f3–11 (the two overlap: no empty frame); a shock ring at f5. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {clamp, lerp} from '../../ease';
import {useStepped} from '../../style-context';
import {EG} from '../easings';
import {ShockRing} from '../fx';

export const ZOOM_DEFOCUS_DUR = 11;

export const ZoomDefocus: React.FC<{at: number; from: React.ReactNode; to: React.ReactNode; x?: number; y?: number; ring?: boolean; ringColor?: string}> = ({at, from, to, x = W / 2, y = H / 2, ring = true, ringColor}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  const qo = EG.inQuad(clamp(t / 6));
  const qi = EG.cubicOut(clamp((t - 3) / 8));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {t < 6 ? (
        <AbsoluteFill style={{transform: `scale(${lerp(1, 1.35, qo).toFixed(4)})`, transformOrigin: `${x}px ${y}px`, filter: `blur(${(20 * qo).toFixed(2)}px)`, opacity: 1 - qo}}>{from}</AbsoluteFill>
      ) : null}
      {t >= 3 ? (
        <AbsoluteFill style={{transform: `scale(${lerp(0.9, 1, qi).toFixed(4)})`, transformOrigin: `${x}px ${y}px`, filter: qi < 1 ? `blur(${(16 * (1 - qi)).toFixed(2)}px)` : undefined, opacity: clamp((t - 3) / 3)}}>{to}</AbsoluteFill>
      ) : null}
      {ring ? <ShockRing at={at + 5} x={x} y={y} r={320} color={ringColor} /> : null}
    </AbsoluteFill>
  );
};
