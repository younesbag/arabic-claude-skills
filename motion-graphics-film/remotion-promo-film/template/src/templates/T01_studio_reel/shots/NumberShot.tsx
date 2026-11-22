/* Shot 3 (R01 S03, f192-316): the HERO NUMBER that physically lands. DropCounter: counts from about 87 % of itself to
   the value over 30 f (outQuad) while it falls 250 px onto its line on a spring, squashes 7 % on landing, speed blur
   16 -> 2.5 px. A pill pops beside it. Then the number shrinks to 0.45 in 16 f (inCubic) with a RACK FOCUS tied to
   scale (big = soft, small = sharp), a secondary card grows beneath it (SNAP spring) and corner brackets draw around it
   (12 f). A live figure on the card keeps ticking after it lands. The number is the user's REAL, sourced figure. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, lerp, toAr} from '../../../engine/ease';
import {DropCounter, LiveTail} from '../../../engine/grammar/counters';
import {EG} from '../../../engine/grammar/easings';
import {blurFromScale} from '../../../engine/grammar/optics';
import {SPRING, springTo} from '../../../engine/grammar/springs';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {Draw, H, W, blurCss, q} from '../ui';

const CARD = {w: 940, h: 340};

export const NumberShot: React.FC<{s: Extract<Scene, {kind: 'number'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, disp, body, rtl, sg} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.number;
  const shrink = EG.inCubic(q(l, T.shrinkAt, T.shrinkDur));
  const drift = 1 - 0.002 * Math.max(0, Math.min(28, l - (T.at + T.dur)));
  const sc = lerp(1, 0.45, shrink) * (l < T.shrinkAt ? drift : 1);
  const blur = blurFromScale(sc, 0.45, 3) * Math.min(1, Math.max(0, (l - T.shrinkAt) / 3)) * (1 - shrink * 0.98);
  const y0 = H * 0.42;
  const y1 = H * 0.2;
  const y = lerp(y0, y1, shrink);
  const fmt = (n: number) => `${rtl ? toAr(Math.round(n)) : Math.round(n)}${s.unit ?? ''}`;
  const pillS = springTo(f, a + T.pillAt, 0.4, 1, SPRING.POP);
  const cardS = springTo(f, a + T.cardAt, 0.6, 1, SPRING.SNAP);
  const cardOp = q(l, T.cardAt, 6);
  const cardY = H * 0.62;
  const cx = W / 2 - CARD.w / 2;
  const cy = cardY - CARD.h / 2;
  const br = (x: number, yy: number, dx: number, dy: number) => `M ${x + dx * 70} ${yy} L ${x} ${yy} L ${x} ${yy + dy * 70}`;
  const bp = EG.cubicOut(q(l, T.bracketAt, T.bracketDur));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${sc.toFixed(4)})`, transformOrigin: `${W / 2}px ${y}px`, filter: blurCss(blur)}}>
        <div style={{position: 'absolute', left: 0, top: y - y0, width: W, height: H}}>
          <DropCounter x={W / 2} y={y0} size={300} weight={800} font={disp} color={pal.ink} ar={rtl} from={Math.round(s.value * 0.87)} to={s.value} at={a + T.at} dur={T.dur} fmt={fmt} />
        </div>
      </div>
      <div style={{position: 'absolute', left: W / 2, top: lerp(y0 + 210, y1 + 110, shrink), transform: `translate(-50%, -50%) scale(${pillS.toFixed(4)})`, opacity: Math.min(1, pillS * 2), padding: '10px 34px', borderRadius: 999, background: pal.accent, color: pal.surface, fontFamily: body, fontWeight: 700, fontSize: 40, whiteSpace: 'nowrap'}}>{s.pill}</div>
      <div style={{position: 'absolute', left: cx, top: cy, width: CARD.w, height: CARD.h, transform: `scale(${cardS.toFixed(4)})`, opacity: cardOp, borderRadius: 32, background: pal.surface, boxShadow: `0 40px 90px -30px ${alpha(pal.dark, 0.45)}, 0 0 0 1.5px ${alpha(pal.ink, 0.08)}`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, padding: '0 56px', direction: rtl ? 'rtl' : 'ltr'}}>
        <div style={{fontFamily: disp, fontWeight: 800, fontSize: 52, color: pal.ink, lineHeight: 1.3}}>{s.card.title}</div>
        <div style={{fontFamily: body, fontWeight: 500, fontSize: 32, color: pal.inkSoft, lineHeight: 1.4}}>{s.card.sub}</div>
        {P.demoLabel ? <div style={{fontFamily: body, fontWeight: 700, fontSize: 22, color: pal.inkSoft, opacity: 0.8}}>{P.demoLabel}</div> : null}
      </div>
      {l >= T.cardAt + 16 ? <LiveTail x={W / 2 + sg * (CARD.w / 2 - 190)} y={cardY} size={54} weight={800} font={disp} color={pal.accent} ar={rtl} base={s.value * 38} at={a + T.cardAt + 16} every={4} step={[1, 3]} seed={3} /> : null}
      <Draw d={br(cx - 26, cy - 26, 1, 1)} p={bp} stroke={pal.accent2} />
      <Draw d={br(cx + CARD.w + 26, cy - 26, -1, 1)} p={bp} stroke={pal.accent2} />
      <Draw d={br(cx - 26, cy + CARD.h + 26, 1, -1)} p={bp} stroke={pal.accent2} />
      <Draw d={br(cx + CARD.w + 26, cy + CARD.h + 26, -1, -1)} p={bp} stroke={pal.accent2} />
    </AbsoluteFill>
  );
};
