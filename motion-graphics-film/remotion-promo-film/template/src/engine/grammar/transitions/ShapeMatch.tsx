/* Shape-match hand-off (R04 S8/S14): a SHARED element lives on a top layer across the boundary, travelling from its
   rect in the outgoing scene (a) to its rect in the incoming one (b), while the two scenes cross-fade 16 f
   underneath. 0 hard cuts — the eye rides the shape. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ease, clamp} from '../../ease';
import {useStepped} from '../../style-context';
import {Rect, matchRect} from '../../transitions';
import {EG} from '../easings';

export const SHAPE_MATCH_DUR = 16;

export const ShapeMatch: React.FC<{at: number; dur?: number; a: Rect; b: Rect; from: React.ReactNode; to: React.ReactNode; shape: (r: Rect, p: number) => React.ReactNode; e?: Ease}> = ({at, dur = SHAPE_MATCH_DUR, a, b, from, to, shape, e = EG.sineInOut}) => {
  const f = useStepped();
  const q = clamp((f - at) / Math.max(1, dur));
  const x = e(q);
  const r = matchRect(x, a, b);
  return (
    <AbsoluteFill>
      {x < 1 ? <AbsoluteFill style={{opacity: 1 - x}}>{from}</AbsoluteFill> : null}
      {x > 0 ? <AbsoluteFill style={{opacity: x}}>{to}</AbsoluteFill> : null}
      <AbsoluteFill style={{pointerEvents: 'none'}}>{shape(r, x)}</AbsoluteFill>
    </AbsoluteFill>
  );
};
