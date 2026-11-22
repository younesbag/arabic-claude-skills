/* The permanent back plane (R07 §3): base ground, a radial glow behind the hero that follows the act, a vignette,
   a faint accent dot grid on the wall/item/compat scenes, drifting embers + smoke on the end card. It is never
   flat and never sharp-edged: it is the soft plane of the depth stack. */
import React from 'react';
import {alpha, clamp, lerp, rnd} from '../../../engine/ease';
import {useT07} from '../ctx';
import {H, Layer, W, q} from '../ui';

export const Background: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT07();
  const {t} = plan;
  const pal = P.palette;
  // glow centre/strength per act (hook centre → panel → items under the card → end card top)
  const endK = q(f, t.logo, 30);
  const gy = lerp(lerp(46, 52, q(f, t.filter, 30)), 30, endK);
  const gs = lerp(0.85, 1.25, endK) * (f >= t.filter && f < t.logo ? 0.95 : 1);
  // dot grid: wall, items and compatibility scenes (R07: faint red dot pattern)
  const dots = clamp(q(f, t.filter, 12) - q(f, t.implode + 6, 4)) * (f >= t.spot && f < t.compat ? 0.35 : 1);
  const s = f / 60;
  return (
    <Layer style={{background: pal.bg, overflow: 'hidden'}}>
      <Layer style={{background: `radial-gradient(${46 * gs}% ${58 * gs}% at 50% ${gy}%, ${alpha(pal.glow, 0.95)}, ${alpha(pal.glow, 0.35)} 45%, ${alpha(pal.glow, 0)} 75%)`}} />
      {dots > 0 ? (
        <Layer style={{opacity: dots, overflow: 'hidden', WebkitMaskImage: 'radial-gradient(75% 80% at 50% 55%, #000 30%, rgba(0,0,0,0.25) 100%)', maskImage: 'radial-gradient(75% 80% at 50% 55%, #000 30%, rgba(0,0,0,0.25) 100%)'}}>
          <div style={{position: 'absolute', left: -30, top: -30, width: W + 60, height: H + 60, backgroundImage: `radial-gradient(${alpha(pal.accent, 0.2)} 1.5px, rgba(0,0,0,0) 2px)`, backgroundSize: '30px 30px', transform: `translate(${((s * 6) % 30).toFixed(3)}px, ${((s * 3.6) % 30).toFixed(3)}px)`}} />
        </Layer>
      ) : null}
      {f >= t.logo - 2 ? <EndAtmosphere f={f} /> : null}
      <Layer style={{background: 'radial-gradient(115% 100% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)'}} />
    </Layer>
  );
};

/** end card: two slow smoke blobs + rising embers (R07 f1020–1200) */
const EndAtmosphere: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT07();
  const pal = P.palette;
  const t0 = plan.t.logo;
  const k = q(f, t0, 20);
  const s = (f - t0) / 60;
  return (
    <Layer style={{opacity: k}}>
      <Layer style={{background: `radial-gradient(38% 30% at ${50 + 6 * Math.sin(s * 0.5)}% ${34 + 3 * Math.cos(s * 0.4)}%, ${alpha(pal.accent, 0.16)}, rgba(0,0,0,0) 70%)`, filter: 'blur(30px)'}} />
      <Layer style={{background: `radial-gradient(30% 40% at ${42 - 5 * Math.sin(s * 0.3)}% ${62 + 4 * Math.sin(s * 0.45)}%, ${alpha(pal.glow, 0.5)}, rgba(0,0,0,0) 70%)`, filter: 'blur(40px)'}} />
      {Array.from({length: 44}, (_, i) => {
        const period = 300 + 260 * rnd(i * 3 + 7);
        const ph = ((f + rnd(i * 5 + 1) * period) % period) / period;
        const x = rnd(i * 11 + 2) * W + Math.sin(ph * 6.28 + i) * 26;
        const y = H * (1.04 - ph * 1.1);
        const sz = 2.5 + 4 * rnd(i * 13 + 3);
        const c = i % 3 === 0 ? pal.climax : pal.accent;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: alpha(c, 0.85 * Math.sin(Math.PI * ph)), boxShadow: `0 0 ${sz * 3}px ${alpha(c, 0.6)}`}} />;
      })}
    </Layer>
  );
};
