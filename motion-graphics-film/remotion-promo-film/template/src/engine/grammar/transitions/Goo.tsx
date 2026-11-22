/* Gooey morph (R02 split/merge, R05 logo morph +26 % wobble): one set of metaballs becomes another — a split, a
   merge, a re-layout — driven by a spring so the goo overshoots and wobbles (SPRING.GOO k60 c8.6 m2 = +26 %,
   HOUSE ≈ 10 %). Content on top stays crisp; the goo is only the body/shape. */
import React from 'react';
import {useStepped} from '../../style-context';
import {GooBlob, GooLayer, gooMorph} from '../glass';
import {SPRING, SpringCfg, springP} from '../springs';

export const GOO_DUR = 40;

export const GooMorph: React.FC<{at: number; a: GooBlob[]; b: GooBlob[]; cfg?: SpringCfg; fill?: string; rim?: string; std?: number}> = ({at, a, b, cfg = SPRING.GOO, fill, rim, std}) => {
  const f = useStepped();
  const p = springP(f, at, cfg);
  return <GooLayer blobs={gooMorph(a, b, p)} fill={fill} rim={rim} std={std} />;
};
