/* Chapter 5 · NAVIGATE (f480-599). The pill is now a TAB BAR (icons fade in over 10 f); a glass selection lens HOPS
   between tabs in 8-10 f on {380,26} (0 -> 1 -> 3 -> 2), stretching x1.2 in flight and MAGNIFYING each icon it crosses;
   the bar then blurs and expands into chapter 6's card (f570). Tab order runs from the reading-start side (right to left
   in RTL). Icons are neutral glyphs; labels are the user's. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {BoxView, CX, CY, Glyph, GlyphName, blurCss, box, q} from '../ui';
import {TABBAR} from './Control';

const ORDER = [0, 1, 3, 2]; // Home -> Search -> Profile -> Activity
const ICONS: GlyphName[] = ['dot', 'search', 'share', 'heart'];

export const Tabs: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, sg, rtl} = useT02();
  const t = plan.t;
  if (f < t.tabBar || f >= t.expandBar + 8) return null;
  const labels = P.states.tabs.labels;
  const tx = (i: number) => CX + sg * (-337.5 + 225 * i);
  const out = 1 - EG.cubicOut(q(f, t.expandBar, 6));
  // lens position: hop k moves ORDER[k] -> ORDER[k+1]
  let lensX = tx(ORDER[0]);
  let from = ORDER[0];
  let mid = 0;
  t.hops.forEach((hf, k) => {
    if (f >= hf) {
      const to = ORDER[k + 1];
      const p = springP(f, hf, SP.hop);
      lensX = lerp(tx(from), tx(to), p);
      mid = Math.sin(Math.PI * Math.min(1, q(f, hf, 10)));
      from = to;
    }
  });
  const lensIn = springP(f, t.tabBar + 8, SP.house);
  const b = f < t.expandBar ? TABBAR : null;
  return (
    <>
      {b ? <BoxView b={b} /> : null}
      <div style={{opacity: out}}>
        {lensIn > 0.01 ? <BoxView b={box(lensX, CY, 200 * (1 + 0.2 * mid) * Math.min(1, lensIn), 112 * (1 - 0.08 * mid) * Math.min(1, lensIn), 56, 0)} style={{background: alpha('#FFFFFF', 0.28)}} /> : null}
        {labels.map((lb, i) => {
          const at = t.tabBar + 6 + i * 2;
          const k = EG.cubicOut(q(f, at, 10));
          const prox = Math.max(0, 1 - Math.abs(lensX - tx(i)) / 120);
          const mag = 1 + 0.28 * prox * (0.4 + 0.6 * mid);
          return (
            <div key={i} style={{position: 'absolute', left: tx(i) - 100, top: CY - 55, width: 200, height: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, opacity: k, filter: blurCss((1 - k) * 8), transform: `scale(${mag.toFixed(4)})`, direction: rtl ? 'rtl' : 'ltr'}}>
              <Glyph name={ICONS[i]} size={44} color={mix(pal.ink, pal.accents[0], prox)} fill />
              <div style={{fontFamily: body, fontWeight: 700, fontSize: 22, lineHeight: 1.4, color: mix(pal.inkSoft, pal.accents[0], prox)}}>{lb}</div>
            </div>
          );
        })}
      </div>
    </>
  );
};
