/* Zoom-through + iris (R03 SM3): whip ×9 in 12 f (inQuart) INTO a flat colour of the outgoing object (x, y), then an
   iris opens 0 → 1.25 × the frame diagonal in 11 f (inQuad) with a glowing rim (18 px glow, blur 10) revealing the
   next scene. The flat colour is fully opaque for ≤ 1 frame. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {alpha, clamp} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';

export const ZOOM_IRIS_DUR = 23;

export const ZoomThroughIris: React.FC<{at: number; x?: number; y?: number; ix?: number; iy?: number; from: React.ReactNode; to: React.ReactNode; fill?: string; rim?: string; depth?: number; whip?: number; iris?: number}> = ({
  at,
  x = W / 2,
  y = H / 2,
  ix = W / 2,
  iy = H / 2,
  from,
  to,
  fill,
  rim,
  depth = 9,
  whip = 12,
  iris = 11,
}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const col = fill ?? S.palette.accent;
  const rc = rim ?? S.palette.onDark;
  if (t < 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  if (t < whip) {
    const q = EG.inQuart(clamp(t / whip));
    const s = Math.exp(Math.log(depth) * q);
    const fo = clamp((t - (whip - 4)) / 3);
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: col}}>
        <AbsoluteFill style={{transform: `scale(${s.toFixed(4)})`, transformOrigin: `${x}px ${y}px`, filter: q > 0.05 ? `blur(${(q * 14).toFixed(2)}px)` : undefined}}>{from}</AbsoluteFill>
        <AbsoluteFill style={{background: col, opacity: fo}} />
      </AbsoluteFill>
    );
  }
  const far = Math.max(Math.hypot(ix, iy), Math.hypot(W - ix, iy), Math.hypot(ix, H - iy), Math.hypot(W - ix, H - iy));
  const q = EG.inQuad(clamp((t - whip + 1) / iris));
  const r = 1.25 * far * q;
  if (r >= far * 1.2 && t > whip + iris) return <AbsoluteFill>{to}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: col, overflow: 'hidden'}}>
      <AbsoluteFill style={{clipPath: `circle(${r.toFixed(1)}px at ${ix}px ${iy}px)`}}>{to}</AbsoluteFill>
      {r > 1 ? <div style={{position: 'absolute', left: ix - r, top: iy - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `3px solid ${alpha(rc, 0.9)}`, boxShadow: `0 0 18px ${alpha(rc, 0.8)}, inset 0 0 18px ${alpha(rc, 0.6)}`, filter: 'blur(1px)'}} /> : null}
    </AbsoluteFill>
  );
};
