/* Chapter 6 · MEASURE (f600-719). The tab bar blurs and expands into a data card (f570). Seven bars spring up on the
   HOUSE spring with a 2.2 f stagger (start offsets 0,2,5,7,9,11,13 — 9.8 % overshoot, settle ~23 f); the total counts
   up over 50 f (outCubic, rolling-digit blur) and then KEEPS TICKING +1..3 every 3 f (a living tail, set
   `chart.liveTail: false` for a real sourced figure); ONE specular glare crosses the card (f612-626, 115 deg, 15 f);
   a tooltip + accent bar hops between three bars on 8ths; at f690 the card SMEARS upward (vertical gaussian, 8 f inQuad)
   and leaves — chapter 7's field rises through the same smear from below. Bars mirror in RTL (start side first). */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {Glint} from '../../../engine/grammar/fx';
import {liveTail} from '../../../engine/grammar/counters';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {BAR_OFFS, SP} from '../plan';
import {BoxView, CX, CY, H, VSmear, blurCss, box, fmtNum, lerpBox, q} from '../ui';
import {TABBAR} from './Control';

export const CHART = box(CX, CY, 820, 470, 56, 0);
const BAR_W = 58;
const BAR_MAX = 190;

export const Chart: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, disp, sg, rtl} = useT02();
  const t = plan.t;
  if (f < t.expandBar || f >= t.smear + 14) return null;
  const S = P.states.chart;
  const vmax = Math.max(...S.values);
  const grow = springP(f, t.expandBar, SP.size);
  const b = lerpBox(TABBAR, CHART, grow);
  const total = S.values.reduce((a, c) => a + c, 0);
  const cnt = EG.cubicOut(q(f, t.counter, 50));
  const tail = S.liveTail === false ? 0 : liveTail(f, t.counter + 60, 0, 3, [1, 3], 7);
  const val = Math.round(total * cnt) + tail;
  const digitBlur = (1 - cnt) * 3.2;
  const bx = (i: number) => CX + sg * (-(6 * (BAR_W + 26)) / 2 + i * (BAR_W + 26));
  const by = CY + 130; // bar baseline
  const tipIdx = [3, 4, 6];
  let tip = -1;
  let tipX = bx(3);
  t.tips.forEach((tf, k) => {
    if (f >= tf) {
      const prevI = k === 0 ? tipIdx[0] : tipIdx[k - 1];
      const p = k === 0 ? 1 : springP(f, tf, SP.hop);
      tipX = lerp(bx(prevI), bx(tipIdx[k]), p);
      tip = p > 0.5 ? tipIdx[k] : prevI;
    }
  });
  const so = EG.inQuad(q(f, t.smear, 8));
  const content = (
    <div style={{position: 'absolute', inset: 0, opacity: q(f, t.expandBar + 10, 8)}}>
      <div style={{position: 'absolute', left: CX - 370, top: CY - 200, width: 740, direction: rtl ? 'rtl' : 'ltr', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <div>
          <div style={{fontFamily: disp, fontWeight: 800, fontSize: 36, color: pal.ink, lineHeight: 1.4}}>{S.title}</div>
          <div style={{fontFamily: body, fontWeight: 500, fontSize: 22, color: pal.inkSoft, lineHeight: 1.4}}>{S.subtitle}</div>
        </div>
        <div style={{fontFamily: disp, fontWeight: 800, fontSize: 58, color: pal.ink, direction: 'ltr', fontVariantNumeric: 'tabular-nums', filter: blurCss(digitBlur), lineHeight: 1.2}}>
          {fmtNum(val, rtl)}
          {S.unit ? <span style={{fontSize: 28, marginInlineStart: 8, color: pal.inkSoft}}>{S.unit}</span> : null}
        </div>
      </div>
      {S.values.map((v, i) => {
        const p = springP(f, t.bars + BAR_OFFS[i], SP.house);
        const h = (v / vmax) * BAR_MAX * p;
        const on = i === tip;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: bx(i) - BAR_W / 2, top: by - Math.max(0, h), width: BAR_W, height: Math.max(0, h), borderRadius: 16, background: on ? pal.accents[0] : mix(pal.accents[0], '#FFFFFF', 0.55), opacity: on ? 1 : 0.85}} />
            <div style={{position: 'absolute', left: bx(i) - 30, top: by + 14, width: 60, textAlign: 'center', fontFamily: body, fontWeight: 600, fontSize: 20, color: pal.inkSoft, lineHeight: 1.4}}>{S.days[i]}</div>
          </React.Fragment>
        );
      })}
      {tip >= 0 ? (
        <div style={{position: 'absolute', left: tipX - 56, top: by - (S.values[tip] / vmax) * BAR_MAX - 64, width: 112, height: 48, borderRadius: 16, background: pal.dark, color: pal.onDark, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: body, fontWeight: 700, fontSize: 24, direction: 'ltr', boxShadow: '0 10px 24px -8px rgba(0,0,0,0.4)'}}>{fmtNum(S.values[tip], rtl)}</div>
      ) : null}
      {P.demoLabel ? <div style={{position: 'absolute', left: CX - 370, top: CY + 190, fontFamily: body, fontWeight: 600, fontSize: 18, color: alpha(pal.ink, 0.5)}}>{P.demoLabel}</div> : null}
    </div>
  );
  return (
    <VSmear s={Math.min(40, 45 * so)}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - Math.max(0, (so - 0.7) / 0.3), transform: `translateY(${(-so * 0.55 * H).toFixed(1)}px)`}}>
        <BoxView b={b}>{null}</BoxView>
        <div style={{position: 'absolute', left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h, borderRadius: Math.min(b.r, b.h / 2), overflow: 'hidden', pointerEvents: 'none'}}>
          <Glint at={t.glare} dur={15} angle={115} strength={0.55} width={12} />
        </div>
        {content}
      </div>
    </VSmear>
  );
};
