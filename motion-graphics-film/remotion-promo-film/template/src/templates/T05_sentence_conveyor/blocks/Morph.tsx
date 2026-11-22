/* MORPH-TO-MARK (70 f): a pill (a chain of blobs) and a circle (the arrow button) MERGE as goo (SVG blur + alpha threshold
   via the grammar's GooLayer/gooMorph, driven by SPRING.GOO so the merge WOBBLES) and become the film's OWN mark (passed as an
   SVG path, 100×100 box; 'placeholder' = generic disc over bars). The mark's height rides SPRING.GOO from 0.23 → 1 (+26 %
   overshoot, visible wobble); the crisp mark takes over from the goo at f20 (8 f cross-fade). R05's morph is shaped to
   ITS logo — this block is the technique only; the hinge (the goo starts) sits on a downbeat. Frame-pure. */
import React from 'react';
import {clamp} from '../../../engine/ease';
import {GooBlob, GooLayer, gooMorph} from '../../../engine/grammar/glass';
import {SPRING, springP, springTo} from '../../../engine/grammar/springs';
import {useT05} from '../ctx';
import type {BlockSpec} from '../params';
import {CamBox, H, MARK_PLACEHOLDER, W, q} from '../ui';

type BS<K extends BlockSpec['kind']> = Extract<BlockSpec, {kind: K}>;

const CX = W / 2;
const CY = H / 2;
/** the pill as a chain of overlapping blobs + the arrow disc apart from it */
const A: GooBlob[] = [
  {x: CX - 250, y: CY, r: 92},
  {x: CX - 120, y: CY, r: 92},
  {x: CX + 10, y: CY, r: 92},
  {x: CX + 140, y: CY, r: 92},
  {x: CX + 420, y: CY, r: 92},
];
/** the merged body: one compact cluster where the mark will stand */
const B: GooBlob[] = [
  {x: CX - 40, y: CY + 10, r: 130},
  {x: CX + 10, y: CY - 30, r: 150},
  {x: CX + 30, y: CY + 20, r: 140},
  {x: CX - 10, y: CY, r: 150},
  {x: CX + 40, y: CY - 10, r: 130},
];

export const MorphToMark: React.FC<{lf: number; spec: BS<'morphToMark'>}> = ({lf}) => {
  const {P} = useT05();
  const pal = P.palette;
  const d = P.mark === 'placeholder' ? MARK_PLACEHOLDER : P.mark;
  const p = springP(lf, 0, SPRING.GOO);
  const gooOp = 1 - q(lf, 20, 8);
  const markK = springTo(lf, 12, 0.23, 1, SPRING.GOO); // height 15.9 → 69 %H (R05), +26 %
  const size = 0.69 * H * markK;
  const markOp = clamp((lf - 12) / 8);
  return (
    <CamBox s={1}>
      {gooOp > 0 ? <GooLayer blobs={gooMorph(A, B, p)} std={20} fill={pal.accent} rim={pal.accent} opacity={gooOp} /> : null}
      <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', left: CX - size / 2, top: CY - size / 2, overflow: 'visible', opacity: markOp}}>
        <path d={d} fill={pal.ink} fillRule="evenodd" />
      </svg>
    </CamBox>
  );
};
