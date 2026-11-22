/* Shot 14 (R01 S14, f1828-1916): the GLASS BUTTON click. A cursor flies in from the foreground (12 f, focus pull),
   clicks at l = 66: +3 % scale in ONE frame, a glow whose brightness peaks 16 f later (R01: 108 -> 152 at +8 f @30),
   then a mono CTA line types under it (grapheme rate 60 cps — Latin, so letters are safe). The scene leaves by
   SHRINKING 1.0 -> 0.78 over the last 16 accelerating frames (plan.carry) into a cut on a kick. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springP} from '../../../engine/grammar/springs';
import {typeClock} from '../../../engine/grammar/typing';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {CursorMark, H, W, q} from '../ui';

export const ButtonShot: React.FC<{s: Extract<Scene, {kind: 'button'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, disp, mono, sg, rtl} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.button;
  const bw = 700;
  const bh = 190;
  const cx = W / 2;
  const cy = H * 0.42;
  const click = a + T.clickAt;
  const pop = 1 + 0.03 * (f >= click ? 1 - springP(f, click, SPRING.SNAP) * 0.98 : 0);
  const glow = f < click ? 0 : EG.cubicOut(q(f - click, 0, T.glowPeak)) * (1 - 0.7 * q(f - click, T.glowPeak, 40));
  const cp = EG.outExpo(q(l, T.cursorAt, T.cursorDur));
  const cs = lerp(3.2, 1, cp);
  const cb = 12 * (1 - cp);
  const tipX = lerp(cx + sg * 620, cx + sg * 90, cp);
  const tipY = lerp(cy + 360, cy + 40, cp);
  const intro = springP(f, a + 4, SPRING.SNAP);
  const t = typeClock(s.mono, f, click + 8, {mode: 'grapheme', cps: 60});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: bh / 2, transform: `scale(${(pop * (0.6 + 0.4 * intro)).toFixed(4)})`, opacity: Math.min(1, intro * 2), overflow: 'hidden', background: `linear-gradient(180deg, ${alpha('#FFFFFF', 0.26)}, ${alpha('#FFFFFF', 0.1)})`, backdropFilter: 'blur(18px) saturate(1.5)', boxShadow: `inset 0 1.5px 0 ${alpha('#FFFFFF', 0.9)}, inset 0 -10px 24px ${alpha('#FFFFFF', 0.22)}, 0 24px 60px -18px ${alpha(pal.dark, 0.7)}, 0 0 ${90 * glow}px ${30 * glow}px ${alpha(pal.accent, 0.65 * glow)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', filter: `brightness(${(1 + 0.4 * glow).toFixed(3)})`}}>
        <div style={{fontFamily: disp, fontWeight: 800, fontSize: 84, color: mix(pal.ink, '#FFFFFF', 0.2), lineHeight: 1.3}}>{s.label}</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: cy + bh / 2 + 90, textAlign: 'center', fontFamily: mono, fontWeight: 500, fontSize: 52, color: pal.inkSoft, direction: 'ltr', minHeight: 70, opacity: l >= T.clickAt + 8 ? 1 : 0}}>
        {t.shown}
        <span style={{display: 'inline-block', width: 5, height: 46, marginInlineStart: 4, verticalAlign: 'middle', background: pal.accent, opacity: Math.floor(l / 16) % 2 === 0 ? 1 : 0}} />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: H * 0.9, textAlign: 'center', fontFamily: mono, fontSize: 22, color: pal.inkSoft, opacity: 0.7, direction: rtl ? 'rtl' : 'ltr'}}>{P.demoLabel}</div>
      <CursorMark x={tipX} y={tipY} color={pal.accent2} scale={cs} blur={cb} press={f >= click && f < click + 6 ? 0.9 : 1} />
    </AbsoluteFill>
  );
};
