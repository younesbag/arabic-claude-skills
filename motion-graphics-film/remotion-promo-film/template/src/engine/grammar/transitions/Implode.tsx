/* Implode → flash (R07 S12, the film's climax): the layers tilt (rotateX/Y ±35°, translateZ +300) in 10 f, then
   everything collapses to one point (scale 1 → 0.05, cubicIn, 7 f), a point glow, a 1–2 f warm flash (only if the
   style allows flashes of that length — flashes are punctuation, ≤ 3 per film) and a star flare. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {alpha, clamp, lerp} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';
import {LensFlare} from '../fx';

export const IMPLODE_DUR = 10 + 7 + 2;

export const ImplodeFlash: React.FC<{at: number; x?: number; y?: number; tilt?: number; pull?: number; flash?: number; color?: string; children: React.ReactNode}> = ({at, x = W / 2, y = H / 2, tilt = 10, pull = 7, flash = 2, color, children}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const warm = color ?? '#FFE9C4';
  if (t < 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const qt = EG.cubicOut(clamp(t / tilt));
  const qp = EG.inCubic(clamp((t - tilt) / pull));
  const allowFlash = S.flashMaxFrames >= flash;
  const tf = t - tilt - pull; // frames since the collapse
  return (
    <AbsoluteFill style={{perspective: 1400}}>
      {qp < 1 ? (
        <AbsoluteFill
          style={{
            transformOrigin: `${x}px ${y}px`,
            transform: `translateZ(${(300 * qt).toFixed(1)}px) rotateX(${(35 * qt).toFixed(2)}deg) rotateY(${(-35 * qt).toFixed(2)}deg) scale(${lerp(1, 0.05, qp).toFixed(4)})`,
            filter: qp > 0.1 ? `blur(${(qp * 6).toFixed(2)}px) brightness(${(1 + qp).toFixed(2)})` : undefined,
            opacity: 1 - clamp((qp - 0.85) / 0.15),
          }}
        >
          {children}
        </AbsoluteFill>
      ) : null}
      {tf >= -2 && tf < 24 ? <div style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, ${warm}, ${alpha(warm, 0)} 70%)`, opacity: 1 - clamp(tf / 24)}} /> : null}
      {allowFlash && tf >= 0 && tf < flash ? <AbsoluteFill style={{background: warm, opacity: 0.9 - 0.4 * tf}} /> : null}
      <LensFlare at={at + tilt + pull} x={x} y={y} color={warm} />
    </AbsoluteFill>
  );
};
