/* Chapter 4 · CONTROL (f360-479). The lens INFLATES into a rounded glass panel, which SPLITS into a 2 x 3 grid of
   tiles on {420,30} through gooey necks; toggles land on 8ths (a tile fills its accent in 10 f while its icon pops
   1 -> 1.15 -> 1); then the whole grid MELTS (goo, 9 f) into one long pill that squashes 196 -> 150 px and springs back —
   the tab bar of chapter 5. Content is crisp on top of the goo; tiles are plain glass boxes once settled. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {GooBlob, GooLayer, gooMorph} from '../../../engine/grammar/glass';
import {springP, springTo} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {Box, BoxView, CX, CY, Glyph, box, lerpBox, q} from '../ui';
import {lensBox} from './Refract';

const PANEL: Box = box(CX, CY, 760, 480, 64, 0);
export const TABBAR: Box = box(CX, CY, 900, 150, 75, 0);
const TW = 216;
const TH = 196;
const GAP = 24;
const COLS = [-(TW + GAP), 0, TW + GAP];
const ROWS = [-(TH + GAP) / 2, (TH + GAP) / 2];

export const Control: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, sg, rtl} = useT02();
  const t = plan.t;
  if (f < t.inflate || f >= t.tabBar) return null;
  const tiles = P.states.grid.tiles;
  const centre = (i: number) => ({x: CX + sg * COLS[i % 3], y: CY + ROWS[Math.floor(i / 3)]});
  const inflate = springP(f, t.inflate, SP.size);
  // 1) inflate: lens -> panel
  if (f < t.split6) return <BoxView b={lerpBox(lensBox(t.inflate, plan, sg), PANEL, inflate)} />;
  const ps = springP(f, t.split6, SP.tiles);
  const necks = q(f, t.split6, 12);
  const melt = springP(f, t.melt, SP.tiles);
  const tileBoxes: Box[] = tiles.slice(0, 6).map((_, i) => {
    const c = centre(i);
    return lerpBox(box(CX, CY, 260, 220, 70, 0), box(c.x, c.y, TW, TH, 48, 0), ps);
  });
  const accentOf = [pal.accents[0], null, null, pal.accents[1], pal.accents[2]];
  // 3) melt into the pill: 6 circles -> 5 circles along the bar (goo), then the bar itself squashes and springs back
  if (f >= t.melt) {
    const a: GooBlob[] = tileBoxes.map((b) => ({x: b.x, y: b.y, r: 96}));
    const bl: GooBlob[] = [-352, -176, 0, 176, 352].map((o) => ({x: CX + sg * o, y: CY, r: 98}));
    if (f < t.wobble) return <GooLayer blobs={gooMorph(a, bl, melt)} std={14} fill="#FFFFFF" opacity={0.5} rim="rgba(255,255,255,0.95)" style={{filter: 'drop-shadow(0 18px 24px rgba(40,30,80,0.28))'}} />;
    const h = springTo(f, t.wobble, 196, TABBAR.h, SP.house);
    return <BoxView b={box(CX, CY, 900, h, h / 2, 0)} />;
  }
  return (
    <>
      {necks < 1 ? <GooLayer blobs={tileBoxes.map((b) => ({x: b.x, y: b.y, r: Math.min(b.w, b.h) * 0.46}))} std={14} fill="#FFFFFF" opacity={0.42 * (1 - necks)} rim="rgba(255,255,255,0.9)" /> : null}
      {tileBoxes.map((b, i) => {
        const at = t.toggles[i];
        const on = at !== undefined ? EG.cubicOut(q(f, at, 10)) : 0;
        const icon = at !== undefined ? 1 + 0.15 * Math.sin(Math.PI * q(f, at, 10)) : 1;
        const acc = accentOf[i] ?? pal.accents[0];
        const isFill = i === 1 || i === 2;
        const dark = i === 4; // the yellow tile uses dark ink
        return (
          <BoxView key={i} b={b} op={Math.min(1, 0.4 + ps)}>
            {on > 0 ? (
              isFill ? (
                <div style={{position: 'absolute', left: b.x - b.w / 2, width: b.w, top: b.y + b.h / 2 - b.h * on * (i === 1 ? 0.7 : 0.55), height: b.h * on * (i === 1 ? 0.7 : 0.55), background: alpha('#FFFFFF', 0.8)}} />
              ) : (
                <div style={{position: 'absolute', left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h, background: acc, opacity: on}} />
              )
            ) : null}
            <div style={{position: 'absolute', left: b.x - b.w / 2, top: b.y - b.h / 2, width: b.w, height: b.h, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 22, boxSizing: 'border-box', direction: rtl ? 'rtl' : 'ltr', opacity: ps}}>
              <div style={{transform: `scale(${icon})`, transformOrigin: rtl ? '100% 0%' : '0% 0%', width: 56, height: 56}}>
                <Glyph name={i === 1 || i === 2 ? 'dot' : i === 3 ? 'pause' : i === 5 ? 'search' : 'share'} size={56} color={on > 0.5 && !dark ? pal.onDark : pal.ink} />
              </div>
              <div style={{fontFamily: body, fontWeight: 700, fontSize: 26, lineHeight: 1.4, color: on > 0.5 && !dark && !isFill ? pal.onDark : pal.ink}}>{tiles[i]?.label}</div>
            </div>
          </BoxView>
        );
      })}
    </>
  );
};

