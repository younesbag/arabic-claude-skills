/* Shot 5 · colour flood + peak-velocity carousel (flood → cardRise). R08 S5/S6:
   - a circle of the accent colour grows out of the object and covers the frame in 6 f (inExpo) — the next scene is
     already INSIDE the circle (ColourFlood clips its children), so the flood never ends on a flat plate;
   - a small card grows at a constant 15 px/f (264 → 483 px);
   - the camera then launches sideways AT PEAK VELOCITY (≈ 238 px/f on the first frame, no acceleration), decelerates
     over 51 f across 4,491 px with directional blur ∝ speed, and the chosen card stops centred. Cards enter from the
     reading-forward side (mirrored for RTL). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W} from '../../../brand';
import {MoBlur} from '../../../engine/grammar/optics';
import {ColourFlood} from '../../../engine/grammar/transitions/ColourFlood';
import {useT08} from '../ctx';
import {PAN_DIST, FLOOD_DUR} from '../plan';
import {RIM_Y, BOWL_R} from './Object';
import {CARD_H, CARD_W, ThumbCard} from '../ui';

export const Carousel: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sg} = useT08();
  const {t, m} = plan;
  if (f < t.flood || f >= t.cardRise) return null;
  const pitch = PAN_DIST / 4;
  const off = sg * m.panX(f);
  const vx = sg * (m.panX(f) - m.panX(f - 1));
  const cards = [...P.alternates.map((a) => ({...a, meta: undefined as string | undefined})), {...P.result}];
  const growing = f < t.pan;
  const w0 = m.growW(f);
  return (
    <AbsoluteFill>
      <ColourFlood at={t.flood} x={W / 2} y={RIM_Y + BOWL_R * 0.5} r0={70} dur={FLOOD_DUR} color={P.palette.accent}>
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <MoBlur vx={vx} vy={0}>
            {cards.map((c, i) => {
              if (i > 0 && growing) return null; // the others exist only once the camera launches
              const s = i === 0 && growing ? w0 / CARD_W : 1;
              const cx = W / 2 + sg * i * pitch + off;
              return (
                <div key={i} style={{position: 'absolute', left: cx - CARD_W / 2, top: 540 - CARD_H / 2, width: CARD_W, height: CARD_H, transform: `scale(${s.toFixed(4)})`}}>
                  <ThumbCard title={c.title} meta={i === 4 ? P.result.meta : undefined} image={c.image} idx={i} />
                </div>
              );
            })}
          </MoBlur>
        </AbsoluteFill>
      </ColourFlood>
    </AbsoluteFill>
  );
};
