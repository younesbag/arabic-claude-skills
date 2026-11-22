/* S9–S10 · Ch.04 the steps (f861–1100): the pull-back from the macro plate LANDS here (×1.28 → 1, quartOut over the
   39 f the scene fades in); the headline sits in a cream card (Chrome `card`) because the plate is textured; a
   cut-away section draws (rafter lines with stroke draw, a bolt, three labels staggered 14 f); then the assembly:
   two rails draw and six panels DROP onto them with ease-out, stagger 6 f. Camera: linear push +3 % over the chapter. */
import React from 'react';
import {alpha, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springTo} from '../../../engine/grammar/springs';
import {stagger} from '../../../engine/grammar/stagger';
import {arriveCam} from '../cams';
import {useT04} from '../ctx';
import {At, Layer, OutlineDraw, Pill, QuadGrid, World, centroid, insetQuad, polyPath, q, quadPt} from '../ui';

export const Steps: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, rtl, sg} = useT04();
  const win = plan.scene.steps;
  if (!win || f < win.from || f >= win.to) return null;
  const {t} = plan;
  const pal = P.palette;
  const plate = P.plates.steps;
  const dir = rtl ? 'rtl' : 'ltr';
  const op = q(f, win.from, win.xin);
  const cam = arriveCam(f, plan, plate.focus, sg, t.pull + 39);
  const cen = centroid(plate.quad);

  // cut-away section box (world coordinates, around the quad centre)
  const bw = 760;
  const bh = 300;
  const bx = cen[0] - bw / 2;
  const by = cen[1] - bh / 2;
  const boxIn = springTo(f, t.cut, 0.85, 1, SPRING.SNAP);
  const boxOp = Math.min(1, q(f, t.cut, 8)) * (1 - q(f, t.assembly - 14, 12));
  const line = (x0: number, y0: number, x1: number, y1: number) => `M ${bx + x0} ${by + y0} L ${bx + x1} ${by + y1}`;
  const rafter1 = EG.cubicOut(q(f, t.cut + 6, 16));
  const rafter2 = EG.cubicOut(q(f, t.cut + 14, 16));
  const bolt = EG.cubicOut(q(f, t.cut + 28, 12));

  // assembly: rails + six panels dropping in
  const inner = insetQuad(plate.quad, 0.1);
  const railP = EG.cubicOut(q(f, t.assembly, 18));
  const rail = (v: number) => polyPath([quadPt(inner, 0, v), quadPt(inner, 1, v)], false);

  return (
    <World plate={plate} name="steps" pal={pal} cam={cam} opacity={op}>
      {f >= t.cut && boxOp > 0 ? (
        <>
          <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: 26, background: alpha(pal.dark, 0.82), border: `2px solid ${alpha(pal.card, 0.5)}`, transform: `scale(${boxIn.toFixed(4)})`, opacity: boxOp, boxShadow: '0 30px 80px rgba(0,0,0,0.3)'}} />
          <Layer style={{opacity: boxOp}}>
            <OutlineDraw d={line(50, 200, 710, 200)} p={rafter1} color={pal.card} width={12} />
            <OutlineDraw d={line(50, 250, 710, 250)} p={rafter2} color={alpha(pal.card, 0.8)} width={12} />
            <OutlineDraw d={line(380, 90, 380, 200)} p={bolt} color={pal.amber} width={10} glow={10} />
            <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <circle cx={bx + 380} cy={by + 84} r={16 * bolt} fill={pal.amber} />
            </svg>
          </Layer>
          {P.steps.items.map((label, i) => {
            const at = t.cut + 30 + i * 14;
            const u = (i + 0.5) / 3;
            return (
              <At key={i} x={bx + (rtl ? 1 - u : u) * bw} y={by - 34} style={{opacity: q(f, at, 6) * boxOp, transform: `translate(-50%, ${(-50 + 10 * (1 - q(f, at, 6))).toFixed(1)}%)`}}>
                <Pill text={label} font={sans} size={26} pal={pal} dir={dir} />
              </At>
            );
          })}
        </>
      ) : null}
      {f >= t.assembly ? (
        <>
          <OutlineDraw d={rail(0.3)} p={railP} color={pal.ink} width={8} />
          <OutlineDraw d={rail(0.7)} p={railP} color={pal.ink} width={8} />
          <QuadGrid
            quad={inner}
            cols={3}
            rows={2}
            cell={96}
            gap={10}
            radius={8}
            render={(i, j) => {
              const idx = j * 3 + (rtl ? 2 - i : i);
              const at = t.assembly + 14 + stagger(idx, 6);
              if (f < at) return null;
              const d = EG.outExpo(q(f, at, 24));
              return {fill: pal.dark, op: q(f, at, 6), dy: lerp(-160, 0, d), stroke: alpha(pal.card, 0.5)};
            }}
          />
        </>
      ) : null}
    </World>
  );
};
