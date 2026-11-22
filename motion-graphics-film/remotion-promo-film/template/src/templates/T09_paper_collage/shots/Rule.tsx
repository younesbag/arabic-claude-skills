/* Scenes 11–12 · the rule demo and the use-case sheet (frames rulePan → torn). R09 S8 "stamps and a state machine": the
   collage has just PANNED up (index: vertical pan 16 f cubicInOut); a wide event card with tape rises in (RISE), empty
   slot rings DRAW ON (20 f each), avatars fill them, a divider draws, the traffic light walks red → yellow → green with a
   glow, rubber stamps SLAM at 2× → 1 in 8 f (tilted), confetti bursts on ones and the character jumps (replacement pose).
   Then R09's sheet slide (10 f expoOut, hard shadow): a graph-paper sheet arrives over everything and stickers land on
   it one per 8th. All scenes are additive until the next paper transition. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp} from '../../../engine/ease';
import {sway} from '../../../engine/grammar/ambient';
import {Confetti} from '../../../engine/grammar/fx';
import {PaperBG, Stamp, Tape} from '../../../engine/grammar/paper';
import {SheetSlide} from '../../../engine/grammar/transitions/Paper';
import {useStepped} from '../../../engine/style-context';
import {useT09} from '../ctx';
import {SHEET_DUR} from '../plan';
import {Avatar, Char, Cut, Light, Ones} from '../ui';

const CARD = {cx: 960, cy: 520, w: 1040, h: 640};
const SLOT_D = 118;

const UseCases: React.FC = () => {
  const {P, plan, X, rtl, ui} = useT09();
  const {m, e} = plan;
  const fs = useStepped();
  const pal = P.palette;
  const spots: [number, number][] = [[340, 300], [740, 230], [1120, 320], [1520, 250], [520, 680], [960, 740], [1400, 670]];
  const cols = [pal.c1, pal.c2, pal.c3, pal.navy, pal.success, pal.alarm, pal.c2];
  return (
    <AbsoluteFill style={{background: pal.paper, backgroundImage: `linear-gradient(${pal.paper2} 2px, transparent 2px), linear-gradient(90deg, ${pal.paper2} 2px, transparent 2px)`, backgroundSize: '64px 64px'}}>
      {P.useCases.slice(0, 7).map((label, i) => {
        const at = e(63 + i);
        if (fs < at) return null;
        const [x, y] = spots[i];
        const sw = sway(fs, 20 + i, 1.5, 4, 0.5, 1);
        return (
          <Cut key={i} cx={X(x)} cy={y} w={290} h={150} s={m.pop(fs, at)} rot={(i % 2 ? 1 : -1) * (4 + (i % 3) * 2) + sw.rz} dx={sw.dx} dy={sw.dy}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: cols[i], color: '#FFFFFF', fontFamily: ui, fontSize: 48, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: rtl ? 'rtl' : 'ltr', whiteSpace: 'nowrap'}}>{label}</div>
          </Cut>
        );
      })}
    </AbsoluteFill>
  );
};

export const Rule: React.FC = () => {
  const {P, plan, sg, rtl, X, ui, display} = useT09();
  const {t, m, e} = plan;
  const fs = useStepped();
  const pal = P.palette;
  const on = fs >= t.green ? 2 : fs >= t.yellow ? 1 : fs >= t.red ? 0 : -1;
  const cardDy = 560 * m.rise(fs, t.card);
  const lx = (x: number) => (rtl ? CARD.w - x : x); // card-local x, mirrored for RTL
  const slotCx = (i: number) => lx((CARD.w - (4 * SLOT_D + 3 * 44)) / 2 + SLOT_D / 2 + i * (SLOT_D + 44));
  const dp = clamp((fs - t.divider) / 16);
  const stateColor = on === 0 ? pal.alarm : on === 1 ? pal.c1 : on === 2 ? pal.success : pal.inkSoft;
  const jump = fs >= t.stamp2 && fs < t.stamp2 + 70 ? -70 * Math.abs(Math.sin((fs - t.stamp2) * 0.11)) : 0;
  const swH = sway(fs, 31, 1.5, 4, 0.5, 1);
  return (
    <AbsoluteFill>
      <PaperBG kind="white" seed={13} style={{background: pal.paper}} />
      {fs >= t.card ? (
        <>
          <Cut cx={CARD.cx} cy={CARD.cy} w={CARD.w} h={CARD.h} dy={cardDy} border={10} shadow={10}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: pal.sticker, direction: rtl ? 'rtl' : 'ltr', fontFamily: ui}}>
              <div style={{position: 'absolute', top: 40, [rtl ? 'right' : 'left']: 52, fontSize: 52, fontWeight: 700, color: pal.ink}}>{P.card.title}</div>
              <svg width={CARD.w} height={CARD.h} style={{position: 'absolute', inset: 0}}>
                {[0, 1, 2, 3].map((i) => {
                  const p = clamp((fs - e(47 + i) + 0) / 20);
                  const C = Math.PI * (SLOT_D - 6);
                  return <circle key={i} cx={slotCx(i)} cy={290} r={(SLOT_D - 6) / 2} fill="none" stroke={pal.inkSoft} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - p)} />;
                })}
                <line x1={lx(60)} y1={470} x2={lx(60) + sg * (CARD.w - 120) * dp} y2={470} stroke={pal.c3} strokeWidth={8} strokeLinecap="round" strokeDasharray="22 14" />
              </svg>
              {P.card.avatars.map((name, i) => {
                const at = e(51 + i);
                if (fs < at) return null;
                const k = m.pop(fs, at);
                return (
                  <div key={i} style={{position: 'absolute', left: slotCx(i) - SLOT_D / 2, top: 290 - SLOT_D / 2, width: SLOT_D, height: SLOT_D, transform: `scale(${k.toFixed(3)})`}}>
                    <Avatar name={name} hue={i} d={SLOT_D} />
                  </div>
                );
              })}
              {fs >= t.divider ? <div style={{position: 'absolute', top: 486, [rtl ? 'right' : 'left']: 60, fontSize: 34, fontWeight: 700, color: pal.c3, opacity: dp}}>{P.card.min}</div> : null}
              {on >= 0 ? <div style={{position: 'absolute', bottom: 46, [rtl ? 'right' : 'left']: 52, fontSize: 56, fontWeight: 800, color: stateColor, fontFamily: display}}>{P.card.states[Math.max(0, on)]}</div> : null}
            </div>
          </Cut>
          <Tape x={CARD.cx - 430} y={CARD.cy - CARD.h / 2 + 12 + cardDy} rot={-7} seed={3} />
          <Tape x={CARD.cx + 430} y={CARD.cy - CARD.h / 2 + 8 + cardDy} rot={6} seed={5} />
        </>
      ) : null}
      {fs >= t.light ? (
        <Cut cx={X(1640)} cy={520} w={170} h={400} dy={640 * m.rise(fs, t.light)}>
          <Light on={on} />
        </Cut>
      ) : null}
      {fs >= t.stamp1 ? <Stamp text={P.card.stamps[0]} at={t.stamp1} x={CARD.cx - 250} y={CARD.cy + 250} rot={-5} size={64} color={pal.alarm} font={display} /> : null}
      {fs >= t.stamp2 ? <Stamp text={P.card.stamps[1]} at={t.stamp2} x={CARD.cx + 250} y={CARD.cy + 260} rot={4} size={68} color={pal.success} font={display} /> : null}
      {fs >= t.stamp2 ? (
        <Cut cx={X(230)} cy={900} w={300} h={553} s={m.pop(fs, t.stamp2)} dy={jump + swH.dy} dx={swH.dx} rot={swH.rz}>
          <Char pose="jump" />
        </Cut>
      ) : null}
      <Ones>
        <Confetti at={t.stamp2} x={CARD.cx} y={CARD.cy - 120} n={70} seed={4} colors={[pal.c1, pal.c2, pal.c3, pal.alarm, pal.loud]} />
      </Ones>
      {/* scene 12: the graph-paper sheet slides over everything (R09 sheet slide) */}
      {fs >= t.sheet ? (
        <SheetSlide at={t.sheet} dur={SHEET_DUR} from={rtl ? 'start' : 'end'} shadow={30}>
          <UseCases />
        </SheetSlide>
      ) : null}
    </AbsoluteFill>
  );
};
