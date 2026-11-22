/* CRT collapse / open (R03 SM2, R06 S2 — @30 × 2): the picture squashes to a glowing line in 2 f, the line shrinks
   to a dot in 6 f (inCubic), one dark frame. Open: a line grows 58 → 99 % W in 5 f (spring k250 d16 m0.5), then
   the panel opens vertically in 6 f (cubic in-out). Glow `0 0 8px accent, 0 0 24px accent80`. Hinge: collapse ends
   ON the beat (R06 −1.1 f), open starts on it (0.0 f). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {alpha, clamp, lerp} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import {EG} from '../easings';
import {springP} from '../springs';

export const CRT_COLLAPSE_DUR = 9;
export const CRT_OPEN_DUR = 11;

const Line: React.FC<{w: number; h?: number; accent: string; op?: number; y?: number}> = ({w, h = 4, accent, op = 1, y = H / 2}) => (
  <div style={{position: 'absolute', left: W / 2 - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h, background: '#FFFFFF', opacity: op, boxShadow: `0 0 8px ${accent}, 0 0 24px ${alpha(accent, 0.5)}`}} />
);

/** outgoing content collapses like a CRT switching off; renders nothing after `at + 9` */
export const CRTCollapse: React.FC<{at: number; children: React.ReactNode; accent?: string; bg?: string}> = ({at, children, accent, bg}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const ac = accent ?? S.palette.accent;
  if (t < 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (t >= CRT_COLLAPSE_DUR) return null;
  const ground = bg ?? S.palette.dark;
  if (t < 2) {
    const q = EG.inCubic(clamp(t / 2));
    const sy = lerp(1, 0.004, q);
    return (
      <AbsoluteFill style={{background: ground}}>
        <AbsoluteFill style={{transform: `scaleY(${sy.toFixed(4)})`, filter: `brightness(${(1 + 1.5 * q).toFixed(3)})`}}>{children}</AbsoluteFill>
        <Line w={W} accent={ac} op={q} />
      </AbsoluteFill>
    );
  }
  if (t < 8) {
    const q = EG.inCubic(clamp((t - 2) / 6));
    const w = lerp(W, 10, q);
    return (
      <AbsoluteFill style={{background: ground}}>
        <Line w={w} h={lerp(4, 10, q)} accent={ac} />
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{background: ground}} />; // the one dark frame
};

/** incoming content opens like a CRT switching on */
export const CRTOpen: React.FC<{at: number; children: React.ReactNode; accent?: string; bg?: string}> = ({at, children, accent, bg}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const ac = accent ?? S.palette.accent;
  if (t < 0) return null;
  if (t >= CRT_OPEN_DUR) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ground = bg ?? S.palette.dark;
  if (t < 5) {
    const k = springP(t, 0, {stiffness: 250, damping: 16, mass: 0.5});
    return (
      <AbsoluteFill style={{background: ground}}>
        <Line w={W * lerp(0.58, 0.99, k)} accent={ac} />
      </AbsoluteFill>
    );
  }
  const q = EG.inOutCubic(clamp((t - 5) / 6));
  const sy = lerp(0.004, 1, q);
  return (
    <AbsoluteFill style={{background: ground}}>
      <AbsoluteFill style={{transform: `scaleY(${sy.toFixed(4)})`, filter: `brightness(${(2 - q).toFixed(3)})`}}>{children}</AbsoluteFill>
      <Line w={W * 0.99} accent={ac} op={1 - q} y={H / 2 - (H / 2) * sy} />
      <Line w={W * 0.99} accent={ac} op={1 - q} y={H / 2 + (H / 2) * sy} />
    </AbsoluteFill>
  );
};
