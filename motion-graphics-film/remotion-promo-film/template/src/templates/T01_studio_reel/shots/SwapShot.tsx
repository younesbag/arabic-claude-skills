/* Shot 7 (R01 S07, f790-946): "VERB your NOUN with [disc][NAME]" — the sentence builds by words (4 f stagger,
   accent-then-settle), then the NAME PILL swaps through an ACCELERATING list (measured 48/24/20/20/24 f). Each swap:
   the old name wipes up out of the clipped pill (8 f, inCubic) while the new one rises in (outExpo, 12 f) and the
   coloured disc tucks in on a spring 2 f later. The pill has a fixed width (the longest name, measured after the font
   gate) so nothing reflows; words stay whole in Arabic and the row runs in reading order (right to left in RTL). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, mix} from '../../../engine/ease';
import {measure} from '../../../engine/core';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springTo} from '../../../engine/grammar/springs';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM, swapTimes} from '../plan';
import {H, W, blurCss, q} from '../ui';

export const SwapShot: React.FC<{s: Extract<Scene, {kind: 'swap'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {disp, body, rtl} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.swap;
  const size = 84;
  const names = s.names.length ? s.names : [''];
  const times = swapTimes(names.length);
  let k = -1;
  times.forEach((t, j) => {
    if (l >= t) k = j;
  });
  const words = s.before.split(/\s+/).filter(Boolean);
  const pillW = Math.max(...names.map((n) => measure(n, size * 0.82, 700, body))) + size * 1.1 + 70;
  const pillH = size * 1.55;
  const at = k >= 0 ? times[k] : 0;
  const within = l - at;
  const inQ = k >= 0 ? EG.outExpo(q(within, 0, T.wipe)) : 0;
  const prev = k > 0 ? names[(k - 1) % names.length] : null;
  const cur = k >= 0 ? names[k % names.length] : '';
  const outQ = EG.inCubic(q(within, 0, 8));
  const disc = k >= 0 ? springTo(f, a + at + 2, 0, 1, SPRING.POP) : 0;
  const hue = (i: number) => mix(pal.accent, pal.accent2, ((i * 0.37) % 1));
  const pillIn = springTo(f, a + T.first - 6, 0.6, 1, SPRING.SNAP);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: H * 0.5 - pillH / 2, height: pillH, display: 'flex', justifyContent: 'center', alignItems: 'center', direction: rtl ? 'rtl' : 'ltr', columnGap: size * 0.3, flexWrap: 'nowrap', fontFamily: disp, fontWeight: 800, fontSize: size, whiteSpace: 'nowrap', width: W}}>
        {words.map((w, i) => {
          const st = a + T.wordsAt + i * T.step;
          const p = EG.cubicOut(q(f, st, 8));
          const settle = st + T.step + 2;
          const c = f < settle ? pal.accent : mix(pal.accent, pal.ink, EG.sineInOut(q(f, settle, 6)));
          return <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(0.3 * size * (1 - p)).toFixed(2)}px)`, filter: blurCss(8 * (1 - p)), color: c}}>{w}</span>;
        })}
        <div style={{position: 'relative', width: pillW, height: pillH, borderRadius: pillH / 2, overflow: 'hidden', background: pal.surface, boxShadow: `0 20px 50px -18px ${alpha(pal.dark, 0.5)}, 0 0 0 1.5px ${alpha(pal.ink, 0.08)}`, transform: `scale(${pillIn.toFixed(4)})`, opacity: Math.min(1, pillIn * 2), direction: rtl ? 'rtl' : 'ltr'}}>
          {[{n: prev, up: true, j: k - 1}, {n: cur, up: false, j: k}].map((it, idx) => {
            if (!it.n || (it.up && outQ >= 1)) return null;
            const ty = it.up ? -outQ * pillH : (1 - inQ) * pillH;
            return (
              <div key={idx} style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: size * 0.28, padding: `0 ${size * 0.3}px`, transform: `translateY(${ty.toFixed(2)}px)`, opacity: it.up ? 1 - outQ * 0.6 : 1, filter: blurCss(it.up ? outQ * 6 : (1 - inQ) * 8)}}>
                <div style={{width: size * 0.82, height: size * 0.82, borderRadius: '50%', flex: 'none', background: hue(it.j), color: pal.surface, fontFamily: body, fontWeight: 800, fontSize: size * 0.44, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${it.up ? 1 : disc})`}}>{Array.from(it.n)[0]}</div>
                <div style={{fontFamily: body, fontWeight: 700, fontSize: size * 0.82, color: pal.ink, lineHeight: 1.3}}>{it.n}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
