/* Shot 4 (R01 S04, f316-472): POP - DRIFT - POP. A generic gradient shape (no mascot) grows in two 5-frame pops (POP
   spring) separated by a slow +0.35 %/f creep, so its scale is alive instead of one tween; three translucent cards
   drift at parallax speeds (z-layers: back cards defocused, front sharp); caption chips swap every 2 beats (old out
   up + blur, new in from below); the last 16 f push into the shape before the carried cut. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springP} from '../../../engine/grammar/springs';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {H, W, blurCss, q} from '../ui';

export const ShapeShot: React.FC<{s: Extract<Scene, {kind: 'shape'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {body, sg, plan} = useT01();
  const {a, L, pal} = useShot();
  const l = f - a;
  const T = TM.shape;
  const S =
    0.2 +
    0.5 * springP(f, a, SPRING.SNAP) +
    0.003 * Math.min(l, T.pops[0]) +
    0.35 * springP(f, a + T.pops[0], SPRING.POP) +
    0.004 * Math.max(0, l - (T.pops[0] + 10)) +
    0.55 * springP(f, a + T.pops[1], SPRING.POP);
  const push = 1 + 0.8 * EG.inCubic(q(l, L - T.pushLead, T.pushLead));
  const D = 380;
  const chipEvery = Math.round(plan.beat * T.chipBeats);
  const k = Math.floor(l / chipEvery);
  const within = l - k * chipEvery;
  const inQ = EG.outExpo(q(within, 0, 12));
  const outQ = EG.inCubic(q(within, chipEvery - 8, 8));
  const chips = s.chips.length ? s.chips : [''];
  const txt = chips[k % chips.length];
  const cards = [
    {x: W / 2 - sg * 560, y: H * 0.3, w: 360, h: 220, z: 0, par: 0.6, at: 10},
    {x: W / 2 + sg * 600, y: H * 0.36, w: 320, h: 200, z: 1, par: 1.1, at: 16},
    {x: W / 2 + sg * 470, y: H * 0.72, w: 400, h: 190, z: 0, par: 0.8, at: 22},
  ];
  return (
    <AbsoluteFill style={{transform: `scale(${push.toFixed(4)})`}}>
      {cards.map((c, i) => {
        const p = springP(f, a + c.at, SPRING.CARD);
        const sway = Math.sin((l / 60) * 2 * Math.PI * 0.35 + i * 1.7) * 14 * c.par;
        return (
          <div key={i} style={{position: 'absolute', left: c.x - c.w / 2, top: c.y - c.h / 2 + sway, width: c.w, height: c.h, transform: `scale(${(0.5 + 0.5 * p).toFixed(4)})`, opacity: Math.min(1, p * 2) * (c.z ? 1 : 0.8), filter: blurCss(c.z ? 0 : 6), borderRadius: 30, background: alpha(pal.surface, 0.72), boxShadow: `inset 0 1.5px 0 ${alpha('#FFFFFF', 0.7)}, 0 24px 60px -24px ${alpha(pal.dark, 0.55)}`, padding: 26, display: 'flex', flexDirection: 'column', gap: 16}}>
            <div style={{width: 54, height: 54, borderRadius: 18, background: i % 2 ? pal.accent2 : pal.accent}} />
            <div style={{height: 16, width: '78%', borderRadius: 8, background: alpha(pal.ink, 0.16)}} />
            <div style={{height: 16, width: '52%', borderRadius: 8, background: alpha(pal.ink, 0.1)}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: W / 2 - D / 2, top: H * 0.46 - D / 2, width: D, height: D, transform: `scale(${S.toFixed(4)}) rotate(${(Math.sin(l / 40) * 4).toFixed(2)}deg)`, borderRadius: '44% 56% 52% 48% / 50% 46% 54% 50%', background: `radial-gradient(120% 120% at 30% 25%, ${mix(pal.accent2, '#FFFFFF', 0.35)}, ${pal.accent} 55%, ${mix(pal.accent, pal.dark, 0.45)})`, boxShadow: `0 40px 90px -20px ${alpha(pal.accent, 0.55)}, inset 0 -18px 40px ${alpha(pal.dark, 0.3)}`}} />
      <div style={{position: 'absolute', left: W / 2, top: H * 0.86, transform: `translate(-50%, -50%) translateY(${((1 - inQ) * 40 - outQ * 36).toFixed(2)}px)`, opacity: inQ * (1 - outQ), filter: blurCss(10 * (1 - inQ) + 8 * outQ), padding: '12px 40px', borderRadius: 999, background: alpha(pal.surface, 0.9), color: pal.ink, fontFamily: body, fontWeight: 700, fontSize: 40, whiteSpace: 'nowrap'}}>{txt}</div>
    </AbsoluteFill>
  );
};
