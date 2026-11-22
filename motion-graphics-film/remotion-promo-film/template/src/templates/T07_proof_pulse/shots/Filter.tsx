/* Act 1→2 hinge — the filter (R07 B8, f404–440) and the wall that stays behind item 1.
   The panel dissolves into a wall of accent-outlined cards; the counter drops in and counts down in whole steps
   (R07 53 → 25 in 24 f, ≈ 1.3 per frame) while the rejected cards blink out at seeded frames; the noun morphs into
   the kept word (contrast face, crossfade + blur 6 f). The survivors converge toward the centre with a horizontal
   streak (9 f, inCubic) and item 1 rises out of them; afterwards they relax back, dimmed to 40 % and blurred +6 px. */
import React from 'react';
import {alpha, clamp, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springTo, SPRING} from '../../../engine/grammar/springs';
import {useT07} from '../ctx';
import {At, Layer, MiniCard, W, blurCss, q} from '../ui';

const COLS = 6;
const ROWS = 5;
const CELL_W = (W + 120) / COLS;
const CELL_H = 178;
const TOP = 200;

type Slot = {x: number; y: number; w: number; h: number; keep: boolean; gone: number};
const SLOTS: Slot[] = Array.from({length: COLS * ROWS}, (_, i) => {
  const c = i % COLS;
  const r = Math.floor(i / COLS);
  const w = 270 + 50 * rnd(i * 7 + 1);
  const h = 128 + 26 * rnd(i * 5 + 3);
  return {
    x: -60 + c * CELL_W + CELL_W / 2 + (rnd(i * 11 + 2) - 0.5) * 40 + (r % 2 ? 26 : -26),
    y: TOP + r * CELL_H + CELL_H / 2 + (rnd(i * 3 + 9) - 0.5) * 26,
    w,
    h,
    keep: rnd(i * 17 + 5) < 0.5,
    gone: rnd(i * 23 + 4),
  };
});

export const Filter: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT07();
  const {t} = plan;
  if (f < t.filter || f > t.item2 + 2) return null;
  const pal = P.palette;
  const cards = P.wall.length ? P.wall : P.items;
  const inK = EG.cubicOut(q(f, t.filter + 3, 10));
  // converge (kept → item1) then relax behind item 1
  const conv = EG.inCubic(q(f, t.kept, 9));
  const relax = EG.cubicOut(q(f, t.item1, 30));
  const pull = conv * (1 - 0.6 * relax) * 0.16;
  const vConv = f >= t.kept && f < t.item1 ? (EG.inCubic(q(f, t.kept, 9)) - EG.inCubic(q(f - 1, t.kept, 9))) * 0.16 : 0;
  const behind = EG.cubicOut(q(f, t.item1, 14));
  const wallBlur = lerp(8, 0.6, inK) + 4.5 * behind;
  const wallDim = lerp(1, 0.42, behind);
  const s = (1 + 0.035 * q(f, t.filter, 40)) * (1 - 0.12 * conv * (1 - relax));
  const out = EG.inQuad(q(f, t.item2 - 5, 6));
  return (
    <Layer style={{opacity: inK * (1 - out), transform: `scale(${(s * (1 + 0.35 * out)).toFixed(4)})`, transformOrigin: '50% 55%', filter: blurCss(20 * out)}}>
      <Layer style={{filter: `${blurCss(wallBlur) ?? ''} brightness(${wallDim.toFixed(3)})`}}>
        {SLOTS.map((sl, i) => {
          // rejected cards blink out between count and kept (off, flash on, off)
          let op = 1;
          if (!sl.keep) {
            const g = Math.round(lerp(t.count + 1, t.kept - 3, sl.gone));
            const dt = f - g;
            op = dt < 0 ? 1 : dt === 0 ? 0 : dt === 1 ? 0.55 : dt === 2 ? 0.15 : 0;
            if (op === 0) return null;
          }
          const cx = lerp(sl.x, W / 2, pull);
          const cy = lerp(sl.y, 600, pull * 0.8);
          const streak = Math.abs(sl.x - W / 2) * vConv * 0.35;
          const it = cards[(i * 3) % cards.length];
          return (
            <div key={i} style={{position: 'absolute', left: cx - sl.w / 2, top: cy - sl.h / 2, width: sl.w, height: sl.h, opacity: op, filter: streak > 0.3 ? `blur(${Math.min(18, streak).toFixed(2)}px)` : undefined, transform: `scale(${(1 - 0.25 * pull).toFixed(4)})`}}>
              <MiniCard it={{...it, hue: (it.hue ?? 0) + i * 29}} w={sl.w} h={sl.h} scale={1} outline={pal.accent} glow={1} />
            </div>
          );
        })}
      </Layer>
      <Title f={f} />
    </Layer>
  );
};

/** the counter title: number (accent) + noun → kept word (contrast face) */
const Title: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, serif, rtl} = useT07();
  const {t} = plan;
  if (f < t.count) return null;
  const pal = P.palette;
  const v = P.filter.values;
  const n = Math.round(lerp(v[0], v[v.length - 1], clamp((f - t.count) / 24)));
  const drop = springTo(f, t.count, -34, 0, SPRING.SNAP);
  const inB = 12 * (1 - EG.cubicOut(q(f, t.count, 8)));
  const morph = q(f, t.kept, 6);
  const num = rtl ? n.toLocaleString('ar-EG') : String(n);
  const tick = f < t.kept && f > t.count && n !== Math.round(lerp(v[0], v[v.length - 1], clamp((f - 1 - t.count) / 24))) ? 1 : 0;
  return (
    <At x={W / 2} y={112 + drop}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 20, direction: rtl ? 'rtl' : 'ltr', filter: blurCss(inB), opacity: EG.cubicOut(q(f, t.count, 4)), whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: sans, fontWeight: 700, fontSize: 100, color: pal.accent, letterSpacing: rtl ? 0 : '-0.02em', fontVariantNumeric: 'tabular-nums', display: 'inline-block', transform: `translateY(${(tick * -3).toFixed(1)}px)`, textShadow: `0 0 30px ${alpha(pal.accent, 0.5)}`}}>{num}</span>
        <span style={{position: 'relative', display: 'inline-block'}}>
          <span style={{fontFamily: sans, fontWeight: 700, fontSize: 100, color: pal.ink, letterSpacing: rtl ? 0 : '-0.02em', opacity: 1 - morph, filter: blurCss(6 * morph)}}>{P.filter.noun}</span>
          <span style={{position: 'absolute', [rtl ? 'right' : 'left']: 0, bottom: 0, fontFamily: serif, fontStyle: rtl ? 'normal' : 'italic', fontWeight: 400, fontSize: 108, color: pal.accent, opacity: morph, filter: blurCss(6 * (1 - morph)), whiteSpace: 'nowrap', textShadow: `0 0 26px ${alpha(pal.accent, 0.45)}`}}>{P.filter.kept}</span>
        </span>
      </div>
    </At>
  );
};

