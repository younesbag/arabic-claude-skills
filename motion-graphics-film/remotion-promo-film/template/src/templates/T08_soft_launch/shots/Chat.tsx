/* Shot 6 · the result in a chat (cardRise → line1). R08 B6: hard cut to a white frame; the chosen card RISES from the
   bottom (216 px → 0 on CARD d20 k250, ≈ 12 px overshoot), lime chat bubbles stack one per 8 f (spring y 30 px), the
   column scrolls up (cubicInOut 60 f), two soft vertical rainbow bars frame it (22 % / 80 % W, 6 % W wide), and a hand
   cursor eases in (cubicOut 18 f) and CLICKS the primary pill — 3 f press to 0.9 (hinge 4), then the pill changes state. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {alpha, clamp, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {pressSquash} from '../../../engine/grammar/misc';
import {SPRING, springTo} from '../../../engine/grammar/springs';
import {useT08} from '../ctx';
import {CARD_H, CARD_W, Halo, ThumbCard} from '../ui';

const COL_W = 500;
const TOP = 120;
const B_H = 84;
const GAP = 18;

export const Chat: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sans} = useT08();
  const {t, m} = plan;
  if (f < t.cardRise || f >= t.line1) return null;
  const colX = (W - COL_W) / 2;
  const cardH = (COL_W * CARD_H) / CARD_W;
  const bubbles = [...P.chat.bubbles.slice(0, 4), P.chat.question];
  const ys: number[] = [];
  let y = TOP + cardH + GAP * 1.5;
  bubbles.forEach(() => {
    ys.push(y);
    y += B_H + GAP;
  });
  const pillsY = y + 6;
  const bottom = pillsY + 64;
  const scroll = m.scroll(f, Math.max(160, bottom - 860));
  const pillW = 214;
  const pill0X = rtl ? colX + COL_W - pillW : colX; // primary pill sits at the reading start
  const pill1X = rtl ? colX : colX + COL_W - pillW;
  const pillsAt = t.bub0 + bubbles.length * 8;
  // cursor: from below-right, cubicOut over 18 f, arriving 12 f before the press
  const cStart = t.press - 30;
  const q = EG.cubicOut(clamp((f - cStart) / 18));
  const tipX = pill0X + pillW * 0.62;
  const tipY = pillsY + 32 - scroll + 6;
  const cx = lerp(W - 160, tipX, q);
  const cy = lerp(H + 60, tipY, q);
  const sq = pressSquash(f, t.press, 0.9, 3, 9, 0.02);
  const pressed = f >= t.press + 3;
  const bar = (x: number) => (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: -80,
        width: 0.06 * W,
        height: H + 160,
        filter: 'blur(28px)',
        opacity: 0.5,
        backgroundImage: `linear-gradient(180deg, ${[...P.palette.glow, P.palette.glow[0], ...P.palette.glow, P.palette.glow[0]].join(', ')})`,
        backgroundSize: '100% 300%',
        backgroundPosition: `0 ${((f * 0.5) % 100).toFixed(2)}%`,
      }}
    />
  );
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      {bar(0.22 * W)}
      {bar(0.8 * W - 0.06 * W)}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(-scroll).toFixed(2)}px)`}}>
        <Halo x={colX} y={TOP} w={COL_W} h={cardH} r={30} blur={26} thickness={9} />
        <div style={{position: 'absolute', left: colX, top: TOP + m.cardRise(f), width: COL_W, height: cardH}}>
          <div style={{width: CARD_W, height: CARD_H, transformOrigin: '0 0', transform: `scale(${(COL_W / CARD_W).toFixed(4)})`}}>
            <ThumbCard title={P.result.title} meta={P.result.meta} image={P.result.image} idx={4} />
          </div>
        </div>
        {bubbles.map((txt, i) => {
          const at = t.bub0 + i * 8;
          if (f < at) return null;
          const lime = i % 2 === 0;
          const isQ = i === bubbles.length - 1;
          const startSide = rtl ? colX + COL_W - 420 : colX;
          const endSide = rtl ? colX : colX + COL_W - 420;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: lime || isQ ? startSide : endSide,
                top: ys[i] + springTo(f, at, 30, 0, SPRING.SNAP),
                width: 420,
                height: B_H,
                borderRadius: 30,
                padding: '0 26px',
                display: 'flex',
                alignItems: 'center',
                boxSizing: 'border-box',
                background: lime || isQ ? P.palette.accent : P.palette.surface,
                border: lime || isQ ? 'none' : `2px solid ${P.palette.line}`,
                color: lime || isQ ? P.palette.onAccent : P.palette.ink,
                fontFamily: sans,
                fontSize: 26,
                fontWeight: 400,
                lineHeight: 1.3,
                direction: rtl ? 'rtl' : 'ltr',
                opacity: clamp((f - at) / 4),
              }}
            >
              {txt}
            </div>
          );
        })}
        {f >= pillsAt
          ? [P.cta.label, P.chat.secondary].map((label, i) => {
              const at = pillsAt + i * 4;
              if (f < at) return null;
              const primary = i === 0;
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: primary ? pill0X : pill1X,
                    top: pillsY + springTo(f, at, 24, 0, SPRING.SNAP),
                    width: pillW,
                    height: 64,
                    borderRadius: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    background: primary ? (pressed ? P.palette.caret : P.palette.ink) : P.palette.surface,
                    border: primary ? 'none' : `2px solid ${P.palette.line}`,
                    color: primary ? '#FFFFFF' : P.palette.ink,
                    fontFamily: sans,
                    fontSize: 24,
                    fontWeight: 500,
                    direction: rtl ? 'rtl' : 'ltr',
                    opacity: clamp((f - at) / 4),
                    transform: primary ? `scale(${sq.toFixed(4)})` : undefined,
                    boxShadow: primary && pressed ? `0 0 0 8px ${alpha(P.palette.caret, 0.16)}` : undefined,
                  }}
                >
                  {label}
                </div>
              );
            })
          : null}
      </div>
      {P.demoLabel ? <div style={{position: 'absolute', left: 0, width: W, top: H - 46, textAlign: 'center', fontFamily: sans, fontSize: 16, color: P.palette.inkMute, direction: rtl ? 'rtl' : 'ltr'}}>{P.demoLabel}</div> : null}
      {/* the cursor (outside the scrolling column: it moves in screen space) */}
      {f >= cStart ? (
        <svg width={40} height={44} viewBox="0 0 40 44" style={{position: 'absolute', left: cx - 6, top: cy - 4, transform: `scale(${(pressed && f < t.press + 9 ? 0.9 : 1).toFixed(2)})`, transformOrigin: '6px 4px', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.25))'}}>
          <path d="M6 4 L6 34 L14 27 L20 40 L26 37 L20 25 L31 25 Z" fill={P.palette.ink} stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
