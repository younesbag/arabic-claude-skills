/* Shot 4 · the metaphor object (rollCut → flood + 6). R08 S3/S4:
   - the object swings in ROTATING (the roll continues across the cut): rz −88° → +8.4° → 0 on SWING8 (d16 k180; +8.4° overshoot), pivot
     on its flat edge; mirrored for RTL;
   - status line types grey → ink; the card carries the hue-cycling halo;
   - items are tossed every 12 f on TRUE parabolas (g 0.8 px/f², v0 21 px/f) and pass BEHIND the object's front —
     back rim → items → front are three layers with the same transform; each catch kicks the object ±4° (spring 200/10).
   Layers use the palette only; a real object image (`metaphor.image`) replaces the placeholder bowl as the front layer. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {W} from '../../../brand';
import {clamp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {TypeLine, defaultTypeMode, typeClock} from '../../../engine/grammar/typing';
import {useT08} from '../ctx';
import {FLOOD_DUR, tossY} from '../plan';
import {Halo} from '../ui';

export const CARD = {x: 340, y: 160, w: 1240, h: 760, r: 56};
export const RIM_Y = 594; // world y of the object's flat edge (55 % H)
export const BOWL_R = 220; // Ø 440 = 23 % W

export const ObjectShot: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sg, sans} = useT08();
  const {t, m, tosses} = plan;
  if (f < t.rollCut || f >= t.flood + FLOOD_DUR) return null;
  const rz = sg * m.swing(f) + m.kick(f);
  const pose: React.CSSProperties = {position: 'absolute', left: W / 2 - BOWL_R, top: RIM_Y, width: BOWL_R * 2, height: BOWL_R, transformOrigin: '50% 0%', transform: `rotate(${rz.toFixed(3)}deg)`};
  const dark = mix(P.palette.object, '#000000', 0.28);
  const st = P.metaphor.status;
  const stMode = defaultTypeMode(st, 34);
  const stN = typeClock(st, 1e6, 0, {mode: stMode, cps: 45, every: 7}).units.length;
  const stDur = stMode === 'word' ? stN * 7 : Math.ceil((stN * 60) / 45);
  const stColor = mix(P.palette.inkMute, P.palette.ink, EG.sineInOut(clamp((f - (t.status + stDur * 0.5)) / 22)));
  const edgeX = rtl ? CARD.x + CARD.w - 64 : CARD.x + 64;
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <Halo x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} r={CARD.r} blur={30} thickness={12} />
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: CARD.r, background: P.palette.surface, boxShadow: '0 24px 60px rgba(20,22,30,0.10)'}} />
      <div style={{position: 'absolute', top: 119 - 16, [rtl ? 'right' : 'left']: CARD.x, fontFamily: sans, fontSize: 24, fontWeight: 500, color: P.palette.inkMute, direction: rtl ? 'rtl' : 'ltr', whiteSpace: 'nowrap'}}>{P.metaphor.label}</div>
      <TypeLine text={st} at={t.status} x={edgeX} y={CARD.y + 84} size={34} weight={400} font={sans} mode={stMode} cps={45} every={7} caret={false} color={stColor} dir={rtl ? 'rtl' : 'ltr'} />
      {/* layer 1: the back rim of the placeholder bowl */}
      {P.metaphor.image ? null : (
        <div style={pose}>
          <div style={{position: 'absolute', left: 0, top: -14, width: '100%', height: 28, borderRadius: '50%', background: dark}} />
        </div>
      )}
      {/* layer 2: the tossed items — real parabolas, hidden below the rim at launch and at landing */}
      {tosses.map((o, i) => {
        const tt = f - o.at;
        if (tt < 0 || tt > o.land - o.at + 6) return null;
        const y = RIM_Y + tossY(tt, o.r);
        const x = W / 2 + o.x + o.vx * tt;
        return <div key={i} style={{position: 'absolute', left: x - o.r, top: y - o.r, width: o.r * 2, height: o.r * 2, borderRadius: '50%', background: P.palette.items[o.color % P.palette.items.length], boxShadow: 'inset -6px -8px 0 rgba(0,0,0,0.08)'}} />;
      })}
      {/* layer 3: the front of the object (occludes the items) */}
      {P.metaphor.image ? (
        <div style={pose}>
          <Img src={staticFile(P.metaphor.image)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 0%'}} />
        </div>
      ) : (
        <div style={pose}>
          <div style={{position: 'absolute', inset: 0, borderRadius: `0 0 ${BOWL_R}px ${BOWL_R}px`, background: `linear-gradient(160deg, ${mix(P.palette.object, '#FFFFFF', 0.18)}, ${P.palette.object} 55%, ${dark})`}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
