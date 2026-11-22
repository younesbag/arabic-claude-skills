/* Shot 1 (R01 S01, f1-88): the SNAP-THEN-DRIFT headline with three labelled cursors.
   camera: logScale 1.60 -> 1.0 on snapDrift (19 % of the zoom in the FIRST frame, 42 % by frame 4) over 72 f, then a
   +3.5 %/s creep — the frame is never parked; directional zoom-blur on the snap frames.
   words: accent-then-settle, 4 f stagger, reading order (right to left in RTL).
   cursors: snapDrift2 entry over 48 f at 2/4/16 f (reading-start side), 3 % overshoot, hand noise; in the last
   44 f the text drifts +24 px and fades while the cursors converge on the centre (they hand over to the next scene). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lerp} from '../../../engine/ease';
import {ambientPush} from '../../../engine/grammar/ambient';
import {EG, logScale} from '../../../engine/grammar/easings';
import {scaleBlur} from '../../../engine/grammar/optics';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {CursorMark, H, W, Words, blurCss, cursorPos, q} from '../ui';

export const Headline: React.FC<{s: Extract<Scene, {kind: 'headline'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, sg} = useT01();
  const {a, L} = useShot();
  const l = f - a;
  const T = TM.headline;
  const camAt = (x: number) => logScale(x, 0, T.snap, 1.6, 1, EG.snapDrift) * ambientPush(x, T.snap, 3.5);
  const cam = camAt(l);
  const zb = scaleBlur(camAt(l - 1), cam, 900);
  const outQ = EG.cubicOut(q(l, L - T.outLead, 16));
  const conv = EG.snapDrift(q(l, L - T.outLead, 24));
  // homes around the text (mirrored in RTL); entries from the reading-start side / below
  const start = W / 2 - sg * 0.6 * W;
  const homes: [number, number][] = [
    [W / 2 + sg * 330, H * 0.3],
    [W / 2 - sg * 400, H * 0.66],
    [W / 2 + sg * 60, H * 0.74],
  ];
  const froms: [number, number][] = [
    [start, H * 0.12],
    [W / 2 + sg * 0.6 * W, H * 0.86],
    [W / 2, H * 1.15],
  ];
  return (
    <AbsoluteFill style={{transform: `scale(${cam.toFixed(4)})`, filter: blurCss(zb)}}>
      <Words text={s.text} f={f} at={a + 6} size={140} y={H * 0.5 - 200} accentIdx={s.accentWord ?? -1} step={T.step} maxW={1400} glow op={1 - 0.85 * outQ} dy={24 * outQ} />
      {P.cursors.slice(0, 3).map((c, i) => {
        const p = cursorPos(f, a + T.cursorAt[i], froms[i], homes[i], T.cursorDur, i + 1);
        const x = lerp(p.x, W / 2, conv);
        const y = lerp(p.y, H / 2, conv);
        const pv = cursorPos(f - 1, a + T.cursorAt[i], froms[i], homes[i], T.cursorDur, i + 1);
        const speed = Math.hypot(p.x - pv.x, p.y - pv.y);
        return <CursorMark key={i} x={x} y={y} name={c.name} color={c.color} blur={Math.min(8, speed * 0.06)} />;
      })}
    </AbsoluteFill>
  );
};
