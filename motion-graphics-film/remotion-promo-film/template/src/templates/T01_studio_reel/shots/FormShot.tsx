/* Shot 5 (R01 S05, f472-678): the DOF FLY-IN with a focus pull + a slider drag. A large 3D-style cursor starts
   x11.4 in the foreground, out of focus (blur 18 px) and flies to the slider handle on outCubic over 76 f, sharpening
   exactly on arrival (blur 18 -> 4 -> 0). Then it drags the handle; the value counter follows. A headline with ONE glow
   word builds with the 4 f accent-then-settle stagger. Dark art direction by default (scene.art). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, lerp, mix, toAr} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {CursorMark, H, W, Words, blurCss, q} from '../ui';

const CARD = {w: 960, h: 560};

export const FormShot: React.FC<{s: Extract<Scene, {kind: 'form'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, body, disp, mono, sg, rtl} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.form;
  const cx = W / 2 - CARD.w / 2;
  const cy = H * 0.4;
  const trackW = CARD.w - 200;
  const trackY = cy + CARD.h - 120;
  const dragP = EG.inOutQuad(q(l, T.dragAt, T.dragDur));
  const hx = W / 2 - sg * (trackW / 2) + sg * trackW * dragP;
  const value = Math.round(lerp(s.slider.from, s.slider.to, dragP));
  const cardIn = EG.cubicOut(q(l, 6, 18));
  // the fly-in: x11.4 -> 1, blur 18 -> 4 -> 0, ends ON the handle at rest position (start of the drag)
  const p = EG.cubicOut(q(l, 0, T.flyDur));
  const sc = Math.exp(Math.log(11.4) * (1 - p));
  const blur = p < 0.55 ? lerp(18, 4, p / 0.55) : lerp(4, 0, (p - 0.55) / 0.45);
  const hx0 = W / 2 - sg * (trackW / 2);
  const fromX = W / 2 + sg * 420;
  const fromY = H * 0.62;
  const tipX = lerp(fromX, hx, p);
  const tipY = lerp(fromY, trackY, p);
  const glow = 0.5 + 0.5 * Math.sin((l / 60) * Math.PI * 1.4);
  return (
    <AbsoluteFill>
      <Words text={s.text} f={f} at={a + T.wordsAt} size={100} y={H * 0.1} accentIdx={s.accentWord ?? -1} step={4} maxW={1500} glow />
      <div style={{position: 'absolute', left: cx, top: cy, width: CARD.w, height: CARD.h, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 40}px)`, borderRadius: 36, background: pal.surface, boxShadow: `0 40px 100px -30px rgba(0,0,0,0.7), 0 0 0 1.5px ${alpha(pal.ink, 0.1)}, 0 0 ${60 * glow}px ${alpha(pal.accent, 0.18)}`, direction: rtl ? 'rtl' : 'ltr', padding: '44px 60px'}}>
        {s.fields.slice(0, 2).map((fl, i) => (
          <div key={i} style={{marginBottom: 26}}>
            <div style={{fontFamily: body, fontWeight: 600, fontSize: 28, color: pal.inkSoft, marginBottom: 10}}>{fl}</div>
            <div style={{height: 64, borderRadius: 18, background: alpha(pal.ink, 0.06), border: `1.5px solid ${alpha(pal.ink, 0.1)}`, display: 'flex', alignItems: 'center', padding: '0 22px'}}>
              <div style={{height: 14, width: `${58 - i * 22}%`, borderRadius: 7, background: alpha(pal.ink, 0.22)}} />
            </div>
          </div>
        ))}
        <div style={{fontFamily: body, fontWeight: 600, fontSize: 28, color: pal.inkSoft}}>{s.slider.label}</div>
      </div>
      <div style={{position: 'absolute', left: W / 2 - trackW / 2, top: trackY - 5, width: trackW, height: 10, borderRadius: 5, background: alpha(pal.ink, 0.14), opacity: cardIn}} />
      <div style={{position: 'absolute', left: Math.min(hx0, hx), top: trackY - 5, width: Math.abs(hx - hx0), height: 10, borderRadius: 5, background: pal.accent, opacity: cardIn}} />
      <div style={{position: 'absolute', left: hx - 24, top: trackY - 24, width: 48, height: 48, borderRadius: '50%', background: '#FFFFFF', boxShadow: `0 6px 20px rgba(0,0,0,0.5), 0 0 ${30 * dragP}px ${alpha(pal.accent, 0.8)}`, opacity: cardIn}} />
      <div style={{position: 'absolute', left: hx, top: trackY - 78, transform: 'translateX(-50%)', padding: '4px 20px', borderRadius: 16, background: pal.accent, color: pal.dark, fontFamily: mono, fontWeight: 800, fontSize: 38, direction: 'ltr', opacity: cardIn * (0.5 + 0.5 * q(l, T.dragAt - 6, 6))}}>{rtl ? toAr(value) : value}</div>
      <CursorMark x={tipX} y={tipY} color={mix(pal.accent, '#FFFFFF', 0.15)} scale={sc} blur={blur} />
      {P.demoLabel ? <div style={{position: 'absolute', left: cx + 20, top: cy + CARD.h + 26, fontFamily: body, fontWeight: 700, fontSize: 22, color: pal.inkSoft, filter: blurCss(0)}}>{P.demoLabel}</div> : null}
    </AbsoluteFill>
  );
};
