/* Row blocks: CONVEYOR (a sentence that grows while it slides) and HAND-OFF (the last token becomes the next subject).
   Token widths come from measure() (font-gated), so the row centre is COMPUTED, never guessed. In RTL the sentence grows
   leftwards and the row slides RIGHT (every horizontal move is multiplied by sg). Frame-pure. */
import React from 'react';
import {E, clamp, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT05} from '../ctx';
import type {BlockSpec} from '../params';
import {HERO, conveyorPops, popScale} from '../plan';
import {CamBox, H, TokenView, W, centredStart, dry, itemX, layoutRow, q} from '../ui';

type BS<K extends BlockSpec['kind']> = Extract<BlockSpec, {kind: K}>;
const S_REST = 0.34; // the resting camera of a sentence row (text ≈ 6 % H)

/** CONVEYOR (≥ 132 f): a token POPs every 24–54 f (1.22× peak at +12 f, 1.0 at +36 f) while the row translates so its
 *  centre stays on the frame centre — the moves overlap (sine.inOut, ≈ 1.6× the pop cadence), so the row never parks
 *  (R05 SM1: pan −42 %W over 66 f @30). New words enter accent and dry to ink over 38 f (colour = state). */
export const Conveyor: React.FC<{lf: number; spec: BS<'conveyor'>}> = ({lf, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const {items} = layoutRow(spec.tokens, sans);
  const at = conveyorPops(spec);
  const mid = (i: number) => (items[i].c + items[i].w / 2) / 2; // row centre when tokens 0..i exist
  let off = mid(0);
  for (let i = 1; i < items.length; i++) off += (mid(i) - mid(i - 1)) * E.sineInOut(q(lf, at[i], 52));
  const start = rtl ? W / 2 + off : W / 2 - off;
  return (
    <CamBox s={S_REST}>
      {items.map((it, i) => {
        if (lf < at[i]) return null;
        const color = it.tok.kind === 'word' ? dry(lf, at[i], pal.accent, pal.ink, 38) : pal.ink;
        return <TokenView key={i} it={it} x={itemX(it, start, rtl)} y={H / 2} color={color} scale={popScale(lf, at[i])} opacity={clamp((lf - at[i]) / 3)} />;
      })}
    </CamBox>
  );
};

/** HAND-OFF (24 f): the siblings accelerate away (−20 %W, inCubic 24 f), blur 0 → 10 px and fade in 16 f (sharpness −86 %,
 *  isotropic blur); the hero token scales ×2.8 to the frame centre on {80, 10, 0.5} (22 f, no visible overshoot) and is the
 *  next block's subject — no cut. The row is the CONVEYOR's final state (same tokens). */
export const HandOff: React.FC<{lf: number; spec: BS<'handOff'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const {items, total} = layoutRow(spec.tokens, sans);
  const start = centredStart(total, rtl);
  const acc = EG.inCubic(q(lf, 0, 24));
  const k = springP(lf, 0, HERO);
  const sibX = -sg * (0.2 * W) / S_REST * acc;
  const sibBlur = (10 / S_REST) * acc;
  const sibOp = 1 - q(lf, 0, 16);
  const hero = items[spec.hero] ?? items[items.length - 1];
  const hx0 = itemX(hero, start, rtl);
  return (
    <CamBox s={S_REST}>
      {items.map((it, i) => {
        if (it === hero) return null;
        return <TokenView key={i} it={it} x={itemX(it, start, rtl) + sibX} y={H / 2} color={pal.ink} opacity={sibOp} blur={sibBlur} />;
      })}
      <TokenView it={hero} x={lerp(hx0, W / 2, k)} y={H / 2} color={pal.ink} scale={lerp(1, 2.8, k)} />
    </CamBox>
  );
};
