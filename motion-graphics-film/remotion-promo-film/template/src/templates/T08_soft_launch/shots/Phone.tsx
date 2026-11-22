/* Shots 1–2 · the phone (frames 0 → caretCut). R08 S1 "start mid-move": the film opens already 8 % into a 3.7×
   pull-out + roll-level + rack-focus on a tilted input pill; the prompt types from frame 0 (0.75 chars/f, Arabic:
   masked graphemes at this size so every joined form stays correct), a selection block trails the caret, and the
   pill carries the hue-cycling halo. The shot ends on a hard cut (hinge 1) — the caret becomes the giant caret. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W} from '../../../brand';
import {TypeLine, defaultTypeMode, typeClock} from '../../../engine/grammar/typing';
import {useT08} from '../ctx';
import {Halo, Mark} from '../ui';

/** design-space geometry (world = 1920×1080 at scale 1) */
export const PHONE = {x: 700, w: 520, top: 54, h: 1100, r: 64};
export const PILL = {x: 726, w: 468, h: 116, r: 44};
const TEXT = 22;
const CPS = 45; // R08 B2: 0.75 chars/f

export const Phone: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sg, sans} = useT08();
  const {t, m} = plan;
  if (f >= t.caretCut) return null;
  const cam = m.openCam(f);
  const pillTop = 195 - PILL.h / 2;
  // prompt lines type one after another from frame 0
  const lines = P.phone.prompt.slice(0, 3);
  let at = 0;
  const rows = lines.map((text, i) => {
    const mode = defaultTypeMode(text, TEXT);
    const n = typeClock(text, 1e6, 0, {mode, cps: CPS, every: 7}).units.length;
    const dur = mode === 'word' ? n * 7 : Math.ceil((n * 60) / CPS);
    const row = {text, at, end: at + dur, y: 195 + (i - (lines.length - 1) / 2) * 34};
    at += dur + 4;
    return row;
  });
  const xStart = rtl ? PILL.x + PILL.w - 92 : PILL.x + 92;
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '0 0',
          transform: `translate(960px, 540px) scale(${cam.s.toFixed(5)}) rotate(${(cam.rz * sg).toFixed(3)}deg) translate(-960px, -${cam.cy.toFixed(2)}px)`,
          filter: cam.blur > 0.2 ? `blur(${cam.blur.toFixed(2)}px)` : undefined,
        }}
      >
        {/* the phone */}
        <div style={{position: 'absolute', left: PHONE.x, top: PHONE.top, width: PHONE.w, height: PHONE.h, borderRadius: PHONE.r, background: P.palette.surface, border: `3px solid ${P.palette.line}`, boxShadow: '0 30px 80px rgba(20,22,30,0.12)'}} />
        <div style={{position: 'absolute', left: PHONE.x + 44, top: PHONE.top + 26, fontFamily: sans, fontSize: 20, fontWeight: 500, color: P.palette.ink, direction: 'ltr'}}>{P.phone.time}</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: PHONE.x + 44, top: 330 + i * 64, width: PHONE.w - 88 - i * 90, height: 22, borderRadius: 11, background: P.palette.line, opacity: 0.7}} />
        ))}
        {P.demoLabel ? <div style={{position: 'absolute', left: PHONE.x, width: PHONE.w, top: 760, textAlign: 'center', fontFamily: sans, fontSize: 16, color: P.palette.inkMute, direction: rtl ? 'rtl' : 'ltr'}}>{P.demoLabel}</div> : null}
        {/* the input pill: halo, body, mark, typed prompt */}
        <Halo x={PILL.x} y={pillTop} w={PILL.w} h={PILL.h} r={PILL.r} />
        <div style={{position: 'absolute', left: PILL.x, top: pillTop, width: PILL.w, height: PILL.h, borderRadius: PILL.r, background: P.palette.surface, boxShadow: '0 2px 10px rgba(20,22,30,0.08)'}} />
        <div style={{position: 'absolute', top: 195 - 18, [rtl ? 'right' : 'left']: (rtl ? W - (PILL.x + PILL.w) : PILL.x) + 26, width: 36, height: 36}}>
          <Mark size={36} mark={P.logo.mark} />
        </div>
        {rows.map((r, i) => (
          <TypeLine
            key={i}
            text={r.text}
            at={r.at}
            x={xStart}
            y={r.y}
            size={TEXT}
            weight={400}
            font={sans}
            mode={defaultTypeMode(r.text, TEXT)}
            cps={CPS}
            every={7}
            caret={f >= r.at && (f < r.end + 20 || i === rows.length - 1)}
            caretColor={P.palette.caret}
            color={P.palette.ink}
            selection={f < r.end + 6 ? {k: 3, color: P.palette.selection[0]} : undefined}
            dir={rtl ? 'rtl' : 'ltr'}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
