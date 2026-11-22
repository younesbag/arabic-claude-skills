/* Chapter 3 · REFRACT (f240-359). The glass circle becomes a LENS that hops (k300 c28) across huge black words that
   ROLL one per beat: the old word leaves upward (inCubic, 10 f, blur), the new one rises through a line mask on
   {420,32} — 18 f in all, the velocity PEAKS 4 f after the beat. The lens re-renders the same words magnified x1.18 inside
   its disc (shaping intact — a rendered copy, never letters) with a chromatic fringe. From f350 the words bend in
   perspective (rotateX 0 -> 18 deg) as the lens slides to the axis and inflates into chapter 4's panel.
   Word size = 25 % of the frame height, heavy; Arabic words get a +12 % line box for dots and hamzas. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {measure} from '../../../engine/core';
import {EG} from '../../../engine/grammar/easings';
import {Lens} from '../../../engine/grammar/glass';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import type {Plan} from '../plan';
import {SP} from '../plan';
import {Box, CX, CY, H, W, blurCss, box, q} from '../ui';
import {CIRCLE} from './Card';
import {D0} from './Actions';

const FRAC = [0.25, 0.4, 0.55, 0.65];
const R0 = D0 / 2;

/** the lens geometry at frame f (shared with chapter 4, which inflates it into a panel) */
export const lensBox = (f: number, plan: Plan, sg: number): Box => {
  const t = plan.t;
  const xs = FRAC.map((fr) => CX + sg * (fr - 0.5) * W);
  let x = CX;
  let from = CX;
  t.roll.forEach((rf, i) => {
    if (f >= rf) {
      x = from + (xs[i] - from) * springP(f, rf, SP.lens);
      from = xs[i];
    }
  });
  // after the 4th hop the lens slides to the axis while it grows (f350-364)
  const slide = EG.inOutCubic(q(f, t.bend, 14));
  if (f >= t.bend) x = xs[3] + (CX - xs[3]) * slide;
  const r = R0 * (1 + 0.15 * slide);
  return box(x, CY, r * 2, r * 2, r, 0);
};

export const Refract: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, disp, sg} = useT02();
  const t = plan.t;
  if (f < t.collapse + 14 || f >= t.inflate + 12) return null;
  const words = P.states.words.words;
  const size0 = 0.25 * H;
  // auto-fit: a word wider than 86 % of the frame shrinks to fit (measured after the font gate)
  const fit = (w: string) => size0 * Math.min(1, (0.86 * W) / Math.max(1, measure(w, size0, 800, disp)));
  const lh = size0 * 1.55;
  let k = -1;
  t.roll.forEach((rf, i) => {
    if (f >= rf) k = i;
  });
  const bend = 18 * EG.inOutCubic(q(f, t.bend, 16));
  const fade = 1 - EG.cubicOut(q(f, t.inflate, 10));
  const layer = (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: fade, transform: `perspective(1100px) rotateX(${bend.toFixed(2)}deg)`, transformOrigin: '50% 50%'}}>
      {[k - 1, k].map((wi) => {
        if (wi < 0 || wi > 3) return null;
        const rf = t.roll[wi];
        const isCur = wi === k;
        const pIn = springP(f, rf, SP.roll);
        // the word that is leaving started leaving at the NEXT roll
        const outP = !isCur ? EG.inCubic(q(f, t.roll[wi + 1], 10)) : 0;
        const ty = isCur ? (1 - pIn) * 110 : -outP * 120;
        if (!isCur && outP >= 1) return null;
        return (
          <div key={wi} style={{position: 'absolute', left: 0, top: CY - lh / 2, width: W, height: lh, overflow: 'hidden', pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: lh, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: disp, fontWeight: 800, fontSize: fit(words[wi]), lineHeight: `${lh}px`, color: pal.ink, transform: `translateY(${ty.toFixed(2)}%)`, filter: blurCss(isCur ? (1 - pIn) * 8 : outP * 6), opacity: isCur ? Math.min(1, pIn * 3) : 1 - outP * 0.5, direction: P.dir}}>
              {words[wi]}
            </div>
          </div>
        );
      })}
    </div>
  );
  const lb = f < t.roll[0] ? CIRCLE : lensBox(f, plan, sg);
  if (f >= t.inflate) return <>{layer}</>;
  const r = lb.w / 2;
  return (
    <>
      {layer}
      <div style={{position: 'absolute', left: lb.x - r, top: lb.y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: pal.lens, opacity: 0.96, boxShadow: '0 18px 40px -12px rgba(40,30,80,0.35)'}} />
      <Lens x={lb.x} y={lb.y} r={r} mag={1.18} fringe>
        {layer}
      </Lens>
    </>
  );
};
