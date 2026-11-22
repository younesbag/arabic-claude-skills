/* S6–S8 · isolate to the void, the exploded view, the macro dive (f560–900).
   S6 isolate: the plate dissolves to a flat void (25–40 f) while the hero lifts off it (shadow grows) and tilts in 3D.
   S7 Ch.03 exploded view: three layers separate on an OVERDAMPED spring (st 100 d 40 m 0.5, stagger 8 f, span 43 → 70 %H
      over ~130 f); leader lines + labels draw AFTER each layer settles.
   S8 dive: layers recombine, the hero is approached ×5.3 while a separate MACRO plate takes over (radial-DOF mask,
      ×1.2 → 5.3 sine.inOut 35 f), lateral glide −105 %W linear 89 f, pull-back ×0.28 quad.out 39 f onto the next plate
      (that plate's scene fades in over the last 39 f — plan.scene).
   The hero is a rebuilt object (a stack of three layers), never a photograph. */
import React from 'react';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {macroCam} from '../cams';
import {useT04} from '../ctx';
import {H, Layer, Pill, W, World, centroid, q} from '../ui';

const GAP = 300; // layer separation at rest (translateZ px; ≈ 0.53× on screen at rotateX 58°)
const HW = 560;
const HH = 340;

export const Explode: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, rtl, sg} = useT04();
  const win = plan.scene.explode;
  if (f < win.from || f >= win.to) return null;
  const {t, m} = plan;
  const pal = P.palette;
  const op = q(f, win.from, win.xin);
  const dir = rtl ? 'rtl' : 'ltr';
  const heroFrom = centroid(P.plates.target.quad);

  // hero pose: lifts from the plate position, centres, tilts (sine.inOut), recombines and is approached in the dive
  const lift = EG.cubicOut(q(f, t.isolate, 30));
  const settle = EG.quartOut(q(f, t.isolate, 44));
  const tilt = EG.sineInOut(q(f, t.isolate + 10, 42)) * (1 - EG.sineInOut(q(f, t.dive - 12, 28)));
  const recomb = EG.inOutCubic(q(f, t.dive - 16, 24));
  const approach = 1 + 4.3 * EG.sineInOut(q(f, t.dive, 35));
  const heroX = lerp(heroFrom[0], W / 2, settle);
  const heroY = lerp(heroFrom[1], H * 0.52, settle);
  const heroS = lerp(0.34, 1, settle) * approach;
  const heroOp = Math.min(1, q(f, t.isolate - 6, 6)) * (1 - q(f, t.dive + 8, 22));

  const layerFill = [alpha(pal.card, 0.6), pal.dark, mix(pal.inkSoft, pal.bg, 0.35)];
  const layerZ = (i: number) => (1 - i) * GAP * m.layer(f, i) * (1 - recomb);

  // macro plate (S8)
  const macroOp = q(f, t.dive + 10, 22);
  const dofR = f < t.pull ? lerp(900, 380, EG.sineInOut(q(f, t.dive, 35))) : lerp(380, 1500, q(f, t.pull, 30));

  return (
    <>
      <Layer style={{background: pal.bg, opacity: op}} />
      {f >= t.dive ? <World plate={P.plates.macro} name="macro" pal={pal} cam={macroCam(f, plan, P.plates.macro.focus, sg)} opacity={macroOp} dof={{x: W / 2, y: H / 2, r: dofR, blur: 14}} /> : null}
      {heroOp > 0 ? (
        <Layer style={{perspective: 1600, perspectiveOrigin: '50% 50%', opacity: heroOp}}>
          <div style={{position: 'absolute', left: heroX - HW / 2, top: heroY - HH / 2, width: HW, height: HH, transformStyle: 'preserve-3d', transform: `scale(${heroS.toFixed(4)}) rotateX(${(58 * tilt).toFixed(2)}deg) rotateZ(${(-sg * 32 * tilt).toFixed(2)}deg)`}}>
            {/* ground shadow grows with the lift */}
            <div style={{position: 'absolute', inset: 0, borderRadius: 16, transform: `translateZ(-${(GAP + 20).toFixed(0)}px)`, boxShadow: `0 ${(40 * lift).toFixed(0)}px ${(90 * lift).toFixed(0)}px ${alpha(pal.dark, 0.32 * lift)}`}} />
            {[2, 1, 0].map((i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 16,
                  background: layerFill[i],
                  border: `2px solid ${alpha(pal.ink, 0.35)}`,
                  backgroundImage: i === 1 ? `repeating-linear-gradient(90deg, transparent 0 68px, ${alpha(pal.card, 0.28)} 68px 70px), repeating-linear-gradient(0deg, transparent 0 68px, ${alpha(pal.card, 0.28)} 68px 70px)` : undefined,
                  transform: `translateZ(${layerZ(i).toFixed(1)}px)`,
                  boxShadow: i === 0 ? `0 0 40px ${alpha(pal.amber, 0.25)}` : undefined,
                }}
              />
            ))}
          </div>
        </Layer>
      ) : null}
      {/* leader lines + labels after each layer settles */}
      {f >= t.leaders && f < t.dive + 6
        ? [0, 1, 2].map((i) => {
            const at = t.leaders + i * 8;
            const p = EG.cubicOut(q(f, at, 14));
            const ay = H * 0.52 - (1 - i) * GAP * 0.53;
            const ax = W / 2 + sg * 250;
            const lx = W / 2 + sg * 470;
            const x2 = lerp(ax, lx, p);
            const o = 1 - q(f, t.dive - 12, 10);
            return (
              <Layer key={i} style={{pointerEvents: 'none', opacity: o}}>
                <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <line x1={ax} y1={ay} x2={x2} y2={ay} stroke={pal.ink} strokeWidth={2.5} strokeLinecap="round" />
                  <circle cx={ax} cy={ay} r={7} fill={pal.amber} stroke={pal.ink} strokeWidth={2} />
                </svg>
                <div style={{position: 'absolute', left: lx + sg * 12, top: ay, transform: `translate(${rtl ? '-100%' : '0'}, -50%)`, opacity: q(f, at + 10, 6)}}>
                  <Pill text={P.explode.layers[i]} font={sans} size={28} pal={pal} dir={dir} />
                </div>
              </Layer>
            );
          })
        : null}
    </>
  );
};
