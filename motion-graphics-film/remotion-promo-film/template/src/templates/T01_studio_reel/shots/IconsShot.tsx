/* Shot 8 (R01 S08, f946-1056): the ICON BURST around a headline. Eight geometric icons burst out of the centre on a
   k220 c14 spring (about 15-20 % overshoot) with a 2 f stagger, then orbit the headline at 0.6 deg/f on an ellipse —
   the frame never parks. Icons are neutral shapes (circle, triangle, square, ring, cross, hexagon): swap in real
   product icons via `labels` + your own SVGs. The headline uses the 4 f accent-then-settle stagger. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha} from '../../../engine/ease';
import {springP} from '../../../engine/grammar/springs';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {H, W, Words, blurCss} from '../ui';

const BURST = {stiffness: 220, damping: 14, mass: 1};

const Glyph: React.FC<{i: number; c: string; d: string}> = ({i, c, d}) => {
  const P = [
    <circle key="a" cx={50} cy={50} r={26} fill={c} />,
    <path key="b" d="M50 22 L80 74 L20 74 Z" fill={c} strokeLinejoin="round" />,
    <rect key="c" x={26} y={26} width={48} height={48} rx={10} fill={c} />,
    <circle key="d" cx={50} cy={50} r={24} fill="none" stroke={c} strokeWidth={10} />,
    <path key="e" d="M50 22 V78 M22 50 H78" stroke={c} strokeWidth={12} strokeLinecap="round" />,
    <path key="f" d="M50 20 L76 35 V65 L50 80 L24 65 V35 Z" fill={c} />,
  ];
  return (
    <svg width={64} height={64} viewBox="0 0 100 100" style={{display: 'block'}}>
      {P[i % P.length]}
      <circle cx={50} cy={50} r={3} fill={d} opacity={0.6} />
    </svg>
  );
};

export const IconsShot: React.FC<{s: Extract<Scene, {kind: 'icons'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {body, sg} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.icons;
  const N = 8;
  const rx = 800;
  const ry = 340;
  return (
    <AbsoluteFill>
      <Words text={s.text} f={f} at={a + T.textAt + 4} size={104} y={H * 0.5 - 68} accentIdx={s.accentWord ?? -1} step={4} maxW={1000} glow />
      {Array.from({length: N}, (_, i) => {
        const at = a + T.burstAt + i * T.step;
        const p = springP(f, at, BURST);
        const ang = (i / N) * Math.PI * 2 - Math.PI / 2 + (sg * (T.orbitDegPerF * Math.max(0, l - T.burstAt) * Math.PI)) / 180;
        const x = W / 2 + Math.cos(ang) * rx * p;
        const y = H / 2 + Math.sin(ang) * ry * p;
        const sc = 0.3 + 0.7 * p;
        const size = 132;
        return (
          <div key={i} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${sc.toFixed(4)})`, opacity: Math.min(1, p * 3), filter: blurCss(Math.max(0, (1 - p) * 10)), borderRadius: 34, background: pal.surface, boxShadow: `0 20px 50px -18px rgba(0,0,0,0.6), inset 0 1.5px 0 ${alpha('#FFFFFF', 0.25)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2}}>
            <Glyph i={i} c={i % 2 ? pal.accent2 : pal.accent} d={pal.ink} />
            {s.labels?.[i] ? <div style={{fontFamily: body, fontWeight: 600, fontSize: 20, color: pal.inkSoft, lineHeight: 1.3}}>{s.labels[i]}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
