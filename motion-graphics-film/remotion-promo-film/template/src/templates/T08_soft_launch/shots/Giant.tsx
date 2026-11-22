/* Shot 3 · giant keywords (caretCut → rollCut). R08 S2 caret match-cut: one full-height caret on a white frame, then
   the words type on with a gradient selection block behind the newest one while the CAMERA RIDES THE CARET — camera x
   = a sum of critically-damped springs (d26 k300), one per typed unit, so it lurches after each word and settles;
   horizontal motion blur when |v| > 60 px/f. Words appear WHOLE (Arabic shaping stays intact at 30 % H). The shot
   leaves on R08 S3's accelerating roll (0 → 16.8°, cubicIn, 18 f) and the cut lands at max angular velocity. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {measure} from '../../../engine/core';
import {alpha, clamp} from '../../../engine/ease';
import {MoBlur} from '../../../engine/grammar/optics';
import {springP} from '../../../engine/grammar/springs';
import {wordUnits} from '../../../engine/grammar/typing';
import {rollOut} from '../../../engine/grammar/transitions/RollMatch';
import {useT08} from '../ctx';
import {CAM_SPRING, ROLL_OUT, WORD_EVERY} from '../plan';

export const Giant: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sg, sans} = useT08();
  const {t} = plan;
  if (f < t.caretCut || f >= t.rollCut) return null;
  const size = P.giantSize;
  const wt = 500;
  const units = wordUnits(P.keywords.join(' '));
  const widths = units.map((u) => measure(u, size, wt, sans));
  const cum = [0];
  widths.forEach((w, i) => cum.push(cum[i] + w));
  const ats = units.map((_, i) => t.kw0 + i * WORD_EVERY);
  const ax0 = rtl ? W * 0.58 : W * 0.42; // where the reading starts on screen (the caret starts here)
  const K = W * 0.62 - W * 0.42; // room to the right of the start before the camera moves (px along reading)
  const tgt = cum.slice(1).map((c) => Math.max(0, c - K));
  const camU = (ff: number) => tgt.reduce((a, g, i) => a + (g - (i ? tgt[i - 1] : 0)) * springP(ff, ats[i], CAM_SPRING), 0);
  const cu = camU(f);
  const v = cu - camU(f - 1);
  const vx = Math.abs(v) > 60 ? v : 0;
  const n = ats.filter((a) => f >= a).length;
  const edge = (u: number) => ax0 + sg * (u - cu); // screen x of reading position u
  const cy = H * 0.44;
  const cw = Math.max(8, size * 0.035);
  const typing = n > 0 && f < ats[n - 1] + WORD_EVERY;
  const caretOn = typing || Math.floor(f / 16) % 2 === 0;
  const e0 = n > 0 ? edge(cum[n - 1]) : 0;
  const e1 = edge(cum[n]);
  const ro = rollOut(f, t.rollCut, ROLL_OUT);
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: '50% 120%', transform: `translateY(${ro.ty.toFixed(1)}px) rotate(${(ro.rz * sg).toFixed(3)}deg) scale(${ro.s.toFixed(4)})`, filter: ro.blur > 0.2 ? `blur(${ro.blur.toFixed(2)}px)` : undefined}}>
        <MoBlur vx={vx} vy={0}>
          {n > 0 ? (
            <div
              style={{
                position: 'absolute',
                left: Math.min(e0, e1),
                width: Math.abs(e1 - e0),
                top: cy - size * 0.58,
                height: size * 1.1,
                borderRadius: size * 0.05,
                background: `linear-gradient(${rtl ? 'to left' : 'to right'}, ${alpha(P.palette.selection[0], 0)}, ${P.palette.selection[1]})`,
              }}
            />
          ) : null}
          {units.map((u, i) => {
            if (f < ats[i]) return null;
            const x0 = edge(cum[i]);
            return (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  left: rtl ? x0 - widths[i] : x0,
                  top: cy - size * 0.5,
                  width: widths[i],
                  fontFamily: sans,
                  fontSize: size,
                  fontWeight: wt,
                  lineHeight: 1,
                  whiteSpace: 'pre',
                  color: P.palette.ink,
                  direction: rtl ? 'rtl' : 'ltr',
                  opacity: clamp((f - ats[i]) / 3),
                }}
              >
                {u}
              </span>
            );
          })}
          {caretOn ? <div style={{position: 'absolute', left: rtl ? e1 - cw : e1, top: cy - size * 0.5, width: cw, height: size * 0.98, borderRadius: cw / 2, background: P.palette.caret}} /> : null}
        </MoBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
