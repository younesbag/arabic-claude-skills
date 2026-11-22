/* Light-bar wipe (R07 S8): a 6 px light bar with an anamorphic streak (220 px, scaleY 0.08, screen) sweeps
   quartOut in 13 f revealing the next scene behind it, then exits as an echo smear: 4 copies trailing at
   4/8/12/16 % W, opacity .5/.35/.2/.1, over 4 f. Measured sweep on R07's card: x 30 → 91 % W — default here is
   the full frame from the reading-start edge (x0 0, x1 1.02). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DIR, H, W} from '../../../brand';
import {alpha, clamp, lerp} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';

export const LIGHTBAR_DUR = 17;

export const LightBarWipe: React.FC<{at: number; from: React.ReactNode; to: React.ReactNode; dur?: number; x0?: number; x1?: number; color?: string; dir?: 'rtl' | 'ltr'}> = ({at, from, to, dur = 13, x0 = 0, x1 = 1.02, color, dir = DIR}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const c = color ?? S.palette.onDark;
  if (t < 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  const rtl = dir === 'rtl';
  const q = EG.quartOut(clamp(t / dur));
  const pos = lerp(x0, x1, q); // share of width travelled from the reading-start edge
  const px = rtl ? W * (1 - pos) : W * pos;
  const echo = t > dur ? clamp((t - dur) / 4) : 0;
  if (t > dur + 4) return <AbsoluteFill>{to}</AbsoluteFill>;
  const bar = (dx: number, op: number, key: string) => (
    <React.Fragment key={key}>
      <div style={{position: 'absolute', left: px + dx - 3, top: 0, width: 6, height: H, opacity: op, background: `linear-gradient(180deg, ${alpha(c, 0)}, ${c} 30%, ${c} 70%, ${alpha(c, 0)})`, boxShadow: `0 0 18px ${alpha(c, 0.9)}, 0 0 60px ${alpha(c, 0.5)}`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: px + dx - 110, top: H / 2 - 110, width: 220, height: 220, borderRadius: '50%', transform: 'scaleY(0.08)', opacity: op, background: `radial-gradient(closest-side, ${c}, ${alpha(c, 0)})`, mixBlendMode: 'screen'}} />
    </React.Fragment>
  );
  const clip = rtl ? `inset(0 0 0 ${px.toFixed(1)}px)` : `inset(0 ${(W - px).toFixed(1)}px 0 0)`;
  const back = rtl ? 1 : -1; // echoes trail behind the travel direction
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {from}
      <AbsoluteFill style={{clipPath: clip}}>{to}</AbsoluteFill>
      {echo === 0 ? bar(0, 1, 'b') : [0.04, 0.08, 0.12, 0.16].map((o, i) => bar(back * o * W, [0.5, 0.35, 0.2, 0.1][i] * (1 - echo), `e${i}`))}
    </AbsoluteFill>
  );
};
