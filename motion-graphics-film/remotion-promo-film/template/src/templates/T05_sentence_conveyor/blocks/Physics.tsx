/* Physics blocks: CLICK (the disc is pressed, flips state colour on a downbeat, rebounds with a bloom) and BURST (a radial
   burst of icons on dashed orbit rings + a counter, the disc sinking under a soft camera tilt). Frame-pure; seeded jitter. */
import React from 'react';
import {alpha, clamp, E, lerp, mix, rnd, toAr} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP, springTo} from '../../../engine/grammar/springs';
import {useT05} from '../ctx';
import type {BlockSpec} from '../params';
import {BLOOM, CURSOR, RELEASE, SINK} from '../plan';
import {CamBox, FS, Glyph, H, Layer, W, blurCss, q} from '../ui';

type BS<K extends BlockSpec['kind']> = Extract<BlockSpec, {kind: K}>;
const D = 330; // the hero disc at camera 1 (≈ the ×2.8 hero of the hand-off at 0.34)

const Cursor: React.FC<{x: number; y: number; s: number; fill: string; edge: string}> = ({x, y, s, fill, edge}) => (
  <svg width={80} height={100} viewBox="0 0 30 42" style={{position: 'absolute', left: x, top: y, transformOrigin: '0 0', transform: `scale(${(2.3 * s).toFixed(3)})`, overflow: 'visible'}}>
    <path d="M1 1 L1 33 L9.5 25.5 L15.5 39 L21 36.5 L15 23.5 L26.5 23.5 Z" fill={fill} stroke={edge} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** CLICK (80 f): the cursor rises from the bottom right on an overdamped spring (38 f, y 91 → 57 %H); the disc is PRESSED
 *  1 → 0.7 (20 f, inCubic, ending on the flip), its colour FLIPS accent → state2 at `flipAt` (a downbeat — the composer
 *  shifts the block so it lands on one), then it rebounds on {120, 8} to 1 (peak ≈ 1.1) with a bloom 0 → 18 %H (28 f, ≈ +21 %). */
export const Click: React.FC<{lf: number; spec: BS<'click'>}> = ({lf, spec}) => {
  const {P, rtl} = useT05();
  const pal = P.palette;
  const flip = spec.flipAt ?? 54;
  const press = lf < flip ? lerp(1, 0.7, EG.inCubic(q(lf, flip - 20, 20))) : springTo(lf, flip, 0.7, 1, RELEASE);
  const flipped = lf >= flip;
  const cy = lerp(0.91 * H, 0.57 * H, springP(lf, 0, CURSOR));
  const cx = W / 2 + (rtl ? -1 : 1) * 40;
  const bloom = flipped ? springTo(lf, flip, 0, 0.18 * H, BLOOM) : 0;
  const R = D / 2;
  const fill = flipped ? pal.state2 : pal.accent;
  return (
    <CamBox s={1}>
      {bloom > 1 ? <div style={{position: 'absolute', left: W / 2 - R - bloom, top: H / 2 - R - bloom, width: 2 * (R + bloom), height: 2 * (R + bloom), borderRadius: '50%', background: `radial-gradient(circle closest-side, ${alpha(pal.state2, 0.5)} 55%, ${alpha(pal.state2, 0)} 100%)`}} /> : null}
      <div style={{position: 'absolute', left: W / 2 - R, top: H / 2 - R, width: D, height: D, borderRadius: '50%', background: fill, transform: `scale(${press.toFixed(4)})`}}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{display: 'block'}}>
          <path d="M50 26 V74 M26 50 H74" stroke={pal.onAccent} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </div>
      <Cursor x={cx} y={cy} s={lf >= flip - 20 && lf < flip + 6 ? 0.92 : 1} fill={pal.ink} edge={pal.bg} />
    </CamBox>
  );
};

/** BURST (110 f): the camera tilts up (the disc sinks +35 %H on a soft spring, 44 f); n ≈ 25 icons radiate from the disc along
 *  2–3 dashed orbit rings (expo.out 48 f, rings staggered 0 / 6 / 12 f, seeded angles); the counter ramps on expo.out (44 f)
 *  with the headline drying accent → ink (sine.inOut 50 f); the last 10 f blur + fade to an empty frame. */
export const Burst: React.FC<{lf: number; dur: number; spec: BS<'burst'>}> = ({lf, dur, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const n = spec.n ?? 25;
  const rings = [
    {r: 300, count: Math.round(n * 0.28), at: 6},
    {r: 470, count: Math.round(n * 0.32), at: 12},
    {r: 660, count: n - Math.round(n * 0.28) - Math.round(n * 0.32), at: 18},
  ];
  const sink = springTo(lf, 4, 0, 0.35 * H, SINK);
  const exit = q(lf, dur - 10, 10);
  const v = lerp(spec.counter.from, spec.counter.to, EG.outExpo(q(lf, 8, 44)));
  const text = `${rtl ? toAr(Math.round(v)) : Math.round(v)} ${spec.counter.label}`;
  const headColor = mix(pal.accent, pal.ink, E.sineInOut(q(lf, 8, 50)));
  let gi = 0;
  return (
    <Layer style={{opacity: 1 - exit, filter: blurCss(10 * exit)}}>
      <CamBox s={1} ty={sink}>
        <div style={{position: 'absolute', left: W / 2 - D / 2, top: H / 2 - D / 2, width: D, height: D, borderRadius: '50%', background: pal.state2}} />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {rings.map((rg, ri) => {
            const e = EG.outExpo(q(lf, rg.at, 48));
            return <circle key={ri} cx={W / 2} cy={H / 2} r={Math.max(1, rg.r * e)} fill="none" stroke={pal.mute} strokeWidth={3} strokeDasharray="7 16" opacity={0.9 * clamp(e * 4)} />;
          })}
        </svg>
        {rings.map((rg, ri) =>
          Array.from({length: rg.count}, (_, j) => {
            const idx = gi++;
            const a = ((j + rnd(ri * 31 + j + 1) * 0.6) / rg.count) * Math.PI * 2 + ri * 0.4;
            const e = EG.outExpo(q(lf, rg.at, 48));
            const x = W / 2 + Math.cos(a) * rg.r * e;
            const y = H / 2 + Math.sin(a) * rg.r * e;
            return (
              <div key={`${ri}-${j}`} style={{position: 'absolute', left: x - 65, top: y - 65, width: 130, height: 130, opacity: clamp(e * 5), transform: `scale(${(0.5 + 0.5 * e).toFixed(3)})`}}>
                <Glyph i={idx} size={130} color={pal.onAccent} bg={pal.ink} />
              </div>
            );
          }),
        )}
      </CamBox>
      {/* the counter (screen space, above the sinking disc) */}
      <div style={{position: 'absolute', left: 0, top: 0.16 * H, width: W, textAlign: 'center', fontFamily: sans, fontWeight: 500, fontSize: FS * 0.7, lineHeight: 1.2, color: headColor, direction: rtl ? 'rtl' : 'ltr', fontVariantNumeric: 'tabular-nums', opacity: q(lf, 4, 6)}}>{text}</div>
    </Layer>
  );
};
