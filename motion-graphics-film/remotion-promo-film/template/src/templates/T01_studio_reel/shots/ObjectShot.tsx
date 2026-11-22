/* Shot 11 (R01 S11, f1354-1462): the 3D OBJECT approach + flip. A generic coin (the user's own object goes here — never
   R01's coin design) flies at the camera x4.7 in AREA (scale 0.46 -> 1) in 32 f with a focus pull, then turns
   0 -> 180 deg about Y over 100 f (sine in-out; edge-on mid-turn, then face-on again) while horizontal light streaks
   on separate depth planes slide behind it at different speeds (parallax). Pure CSS 3D (perspective + stacked
   discs for the rim): frame-pure, no WebGL. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {Mark, H, W, blurCss, q} from '../ui';

const D = 440;

export const ObjectShot: React.FC<{s: Extract<Scene, {kind: 'object'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, body, sg} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.object;
  const ap = EG.outExpo(q(l, 0, T.approachDur));
  const sc = lerp(0.46, 1, ap);
  const blur = 10 * (1 - EG.cubicOut(q(l, 0, T.approachDur)));
  const rot = 180 * EG.sineInOut(q(l, T.rotAt, T.rotDur)) + 0.12 * Math.max(0, l - (T.rotAt + T.rotDur));
  const face = (back: boolean): React.CSSProperties => ({position: 'absolute', inset: 0, borderRadius: '50%', backfaceVisibility: 'hidden', transform: back ? `rotateY(180deg) translateZ(${18}px)` : `translateZ(${18}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `radial-gradient(120% 120% at 30% 25%, ${mix(back ? pal.accent2 : pal.accent, '#FFFFFF', 0.4)}, ${back ? pal.accent2 : pal.accent} 58%, ${mix(back ? pal.accent2 : pal.accent, pal.dark, 0.5)})`, boxShadow: `inset 0 0 0 10px ${alpha('#FFFFFF', 0.25)}, inset 0 0 40px ${alpha(pal.dark, 0.3)}`});
  const streaks = [
    {y: H * 0.3, w: 1100, h: 7, sp: 3.2, z: -260, o: 0.5},
    {y: H * 0.42, w: 1500, h: 4, sp: 5.5, z: -120, o: 0.4},
    {y: H * 0.58, w: 900, h: 9, sp: 2.4, z: -320, o: 0.45},
    {y: H * 0.7, w: 1300, h: 5, sp: 4.6, z: -180, o: 0.35},
    {y: H * 0.5, w: 1700, h: 3, sp: 7.5, z: 60, o: 0.3},
  ];
  return (
    <AbsoluteFill>
      {streaks.map((st, i) => {
        const x = ((l * st.sp * sg + i * 420) % (W + st.w + 200)) - st.w;
        const xx = sg > 0 ? x : W - x - st.w;
        return <div key={i} style={{position: 'absolute', left: xx, top: st.y, width: st.w, height: st.h, borderRadius: st.h, background: `linear-gradient(90deg, rgba(0,0,0,0), ${alpha(i % 2 ? pal.accent2 : pal.accent, st.o)}, rgba(0,0,0,0))`, filter: blurCss(st.z > 0 ? 3 : 1.5), transform: `translateZ(${st.z}px)`}} />;
      })}
      <div style={{position: 'absolute', left: W / 2 - D / 2, top: H * 0.46 - D / 2, width: D, height: D, perspective: 1400, filter: blurCss(blur), transform: `scale(${sc.toFixed(4)})`}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${rot.toFixed(2)}deg) rotateX(${(Math.sin(l / 50) * 5).toFixed(2)}deg)`}}>
          {Array.from({length: 9}, (_, k) => (
            <div key={k} style={{position: 'absolute', inset: 0, borderRadius: '50%', background: mix(pal.accent, pal.dark, 0.45 + 0.04 * k), transform: `translateZ(${(k - 4) * 4}px)`}} />
          ))}
          <div style={face(false)}>
            <Mark size={D * 0.5} a="#FFFFFF" b={pal.dark} src={P.logo.mark} />
          </div>
          <div style={face(true)}>
            <Mark size={D * 0.5} a={pal.dark} b="#FFFFFF" src={P.logo.mark} />
          </div>
        </div>
      </div>
      {s.caption ? <div style={{position: 'absolute', left: 0, width: W, top: H * 0.86, textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 44, color: pal.ink, opacity: q(l, T.rotAt + 30, 12)}}>{s.caption}</div> : null}
    </AbsoluteFill>
  );
};
