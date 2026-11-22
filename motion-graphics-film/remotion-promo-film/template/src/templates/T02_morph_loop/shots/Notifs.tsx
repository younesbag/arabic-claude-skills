/* Chapter 8 · MERGE (f825-959) — and the loop seam. The thin pill at the top (from chapter 7) becomes the first
   notification CARD (pill 4 f -> card 6 f); two more DROP in from above on the stack spring {300,24}, each pushing the
   stack down; then the stack MELTS (cards narrow to discs, goo merge, 870-884) into one blob that shrinks to the lens
   (887-902); the lens travels along the title's reading direction WRITING it (mask follows the lens, 905-923, and the
   lens magnifies the text under it); then the text rolls up and warps away with a vertical smear (930-950) while the lens
   returns to the axis and shrinks to a POINT (947-956) — f(end) is an empty frame == f0, where chapter 1's drop is born.
   `loop: false` keeps the title on screen. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {measure} from '../../../engine/core';
import {alpha, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {GooLayer, Lens} from '../../../engine/grammar/glass';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {BoxView, CX, CY, H, VSmear, W, blurCss, box, lerpBox, q} from '../ui';
import {PILL_TOP, TOP_Y} from './Search';

const SLOT = 128;
const CARD_W = 640;
const CARD_H = 112;
const LENS_R = 44;

export const Notifs: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, disp, rtl, sg} = useT02();
  const t = plan.t;
  if (f < t.drops[0]) return null;
  const S = P.states.notifs;
  const loop = P.loop;

  // ---- title geometry (measured after the font gate) ----
  const size170 = 170;
  const w170 = measure(S.title, size170, 800, disp);
  const tsize = size170 * Math.min(1, 1500 / Math.max(1, w170));
  const Wt = w170 * (tsize / size170);
  const xs = CX - sg * (Wt / 2 + 6);
  const xe = CX + sg * (Wt / 2 + 6);

  // ---- phase 1: the stack ----
  if (f < t.melt2 + 6) {
    const melt = q(f, t.melt2, 6);
    return (
      <>
        {S.items.map((it, j) => {
          const age = f - t.drops[j];
          if (age < 0) return null;
          let push = 0;
          for (let m = j + 1; m < 3; m++) push += springP(f, t.drops[m], SP.stack);
          const fall = j === 0 ? 1 : springP(f, t.drops[j], SP.stack);
          const y = TOP_Y + SLOT * push - (1 - fall) * 260;
          const grow = EG.outExpo(q(age, 4, 6));
          const w = lerp(PILL_TOP.w, CARD_W, grow) * (1 - 0.8 * EG.inCubic(melt));
          const h = lerp(PILL_TOP.h, CARD_H, grow);
          const k = EG.cubicOut(q(age, 8, 6)) * (1 - q(f, t.melt2, 4));
          return (
            <BoxView key={j} b={box(CX, y, w, h, Math.min(40, h / 2), 0)}>
              <div style={{position: 'absolute', left: CX - CARD_W / 2 + 28, width: CARD_W - 56, top: y - CARD_H / 2, height: CARD_H, display: 'flex', alignItems: 'center', gap: 20, direction: rtl ? 'rtl' : 'ltr', opacity: k, filter: blurCss((1 - k) * 6)}}>
                <div style={{width: 56, height: 56, borderRadius: 18, flex: 'none', background: [pal.accents[0], pal.accents[1], pal.accents[3]][j]}} />
                <div>
                  <div style={{fontFamily: body, fontWeight: 700, fontSize: 30, color: pal.ink, lineHeight: 1.4}}>{it.title}</div>
                  <div style={{fontFamily: body, fontWeight: 500, fontSize: 22, color: pal.inkSoft, lineHeight: 1.4}}>{it.sub}</div>
                </div>
              </div>
            </BoxView>
          );
        })}
      </>
    );
  }
  // ---- phase 2: three discs merge into one blob (goo), 870-884 ----
  if (f < t.shrink) {
    const p = springP(f, t.melt2 + 6, SP.tiles);
    const blobs = [0, 1, 2].map((j) => ({x: CX, y: lerp(TOP_Y + SLOT * (2 - j), CY, p), r: 56}));
    return <GooLayer blobs={blobs} std={14} fill="#FFFFFF" opacity={0.5} rim="rgba(255,255,255,0.95)" style={{filter: 'drop-shadow(0 18px 24px rgba(40,30,80,0.28))'}} />;
  }
  // ---- phase 3+: the lens writes the title ----
  const shrinkP = springP(f, t.shrink, SP.size);
  const travel = springP(f, t.shrink + 4, SP.hop);
  const wp = EG.inOutCubic(q(f, t.title, 18));
  const roll = loop ? EG.inCubic(q(f, t.rollOut, 20)) : 0;
  let lx = lerp(CX, xs, travel);
  if (f >= t.title) lx = lerp(xs, xe, wp);
  if (loop && f >= t.rollOut) lx = lerp(xe, CX, EG.inOutCubic(q(f, t.rollOut, 20)));
  const r0 = lerp(56, LENS_R, shrinkP);
  const pointK = loop ? 1 - EG.inCubic(q(f, t.point, 9)) : 1 - q(f, t.title + 20, 6);
  const r = r0 * Math.max(0, pointK);
  const clip = f < t.title + 18 ? (sg > 0 ? `inset(0 ${W - lx}px 0 0)` : `inset(0 0 0 ${lx}px)`) : undefined;
  const subK = EG.cubicOut(q(f, t.title + 10, 10));
  const layer = (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H}}>
      <VSmear s={Math.min(30, 34 * roll)}>
        <div style={{position: 'absolute', inset: 0, clipPath: clip, transform: `translateY(${(-roll * 0.55 * H).toFixed(1)}px) perspective(1000px) rotateX(${(roll * 24).toFixed(1)}deg)`, opacity: 1 - Math.max(0, (roll - 0.6) / 0.4)}}>
          <div style={{position: 'absolute', left: 0, width: W, top: CY - tsize * 0.85, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: disp, fontWeight: 800, fontSize: tsize, lineHeight: 1.55, color: pal.ink, direction: P.dir}}>{S.title}</div>
          <div style={{position: 'absolute', left: 0, width: W, top: CY + tsize * 0.55, textAlign: 'center', fontFamily: body, fontWeight: 500, fontSize: 46, lineHeight: 1.5, color: pal.inkSoft, opacity: subK, direction: P.dir}}>{S.subtitle}</div>
        </div>
      </VSmear>
    </div>
  );
  return (
    <>
      {layer}
      {f < t.shrink + 4 && shrinkP < 1 ? <BoxView b={lerpBox(box(CX, CY, 112, 112, 56, 0), box(CX, CY, LENS_R * 2, LENS_R * 2, LENS_R, 0), shrinkP)} /> : null}
      {r > 0.6 && f >= t.shrink + 4 ? (
        <>
          <div style={{position: 'absolute', left: lx - r, top: CY - r, width: r * 2, height: r * 2, borderRadius: '50%', background: pal.lens, opacity: 0.96, boxShadow: `0 14px 30px -10px rgba(40,30,80,0.35), inset 0 1.5px 0 ${alpha('#FFFFFF', 0.9)}`}} />
          <Lens x={lx} y={CY} r={r} mag={1.25} fringe>
            {layer}
          </Lens>
        </>
      ) : null}
    </>
  );
};
