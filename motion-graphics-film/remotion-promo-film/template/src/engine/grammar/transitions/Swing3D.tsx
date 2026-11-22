/* 3D swing (R07 S9): perspective 1400; in — rotateY 80° → 0 + translateX 30 % → 0 on a spring (k220 d18), blur
   10 → 0; out — rotateY 0 → −75° (cubicIn, 14 f) with blur. Reading direction mirrors the swing. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DIR, W} from '../../../brand';
import {clamp} from '../../ease';
import {useStepped} from '../../style-context';
import {EG} from '../easings';
import {springP} from '../springs';

export const SWING_DUR = 30;
const CFG = {stiffness: 220, damping: 18, mass: 1};

export const Swing3D: React.FC<{at: number; outAt?: number; outDur?: number; persp?: number; children: React.ReactNode}> = ({at, outAt, outDur = 14, persp = 1400, children}) => {
  const f = useStepped();
  if (f < at) return null;
  const sg = DIR === 'rtl' ? -1 : 1;
  const k = springP(f, at, CFG);
  let ry = sg * 80 * (1 - k);
  let tx = sg * 0.3 * W * (1 - k);
  let blur = 10 * Math.max(0, 1 - k);
  let op = clamp(k * 3);
  if (outAt !== undefined && f >= outAt) {
    const q = EG.inCubic(clamp((f - outAt) / Math.max(1, outDur)));
    ry += -sg * 75 * q;
    tx += -sg * 0.1 * W * q;
    blur += 12 * q;
    op *= 1 - clamp((q - 0.6) / 0.4);
    if (q >= 1) return null;
  }
  return (
    <AbsoluteFill style={{perspective: persp}}>
      <AbsoluteFill style={{transform: `translateX(${tx.toFixed(1)}px) rotateY(${ry.toFixed(3)}deg)`, transformOrigin: sg > 0 ? '100% 50%' : '0% 50%', filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined, opacity: op}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
