/* The typed caption narrator (R06 signature move 1): a FIXED layer outside the camera, lower-left (LTR) /
   lower-right (RTL, 6 % W from the right), two lines of mono 60 px (0.6 em advance = R06's 36 px), accent keywords,
   an accent block caret. Cadence = the plan's schedule: Latin 3 units on 3 consecutive frames @30 + 1 hold
   (22.5 units/s), Arabic whole words (1 / 8 f) — the full shaped words appear, never letters. The caret is solid
   while typing, hidden during the pause after a sentence end, blinks on the BEAT when idle, and captions are
   deleted fast (2 units/f) right before the next scene's transition. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {measure} from '../../engine/core';
import {alpha} from '../../engine/ease';
import {useT06} from './ctx';
import type {PlacedCaption} from './plan';
import {inPause, shownAt, Styled} from './timing';

type LineState = {n: number; caret: 'solid' | 'blink' | 'hidden' | 'none'};

const lineRun = (st: Styled, units: string[], n: number, accent: string, ink: string) => {
  const text = units.slice(0, n).join('');
  const runs: React.ReactNode[] = [];
  let cur = '';
  let on = st.accent[0] ?? false;
  for (let i = 0; i < text.length; i++) {
    const a = st.accent[i] ?? false;
    if (a !== on && cur) {
      runs.push(
        <span key={runs.length} style={{color: on ? accent : ink}}>
          {cur}
        </span>,
      );
      cur = '';
    }
    on = a;
    cur += text[i];
  }
  if (cur)
    runs.push(
      <span key={runs.length} style={{color: on ? accent : ink}}>
        {cur}
      </span>,
    );
  return {runs, text};
};

/** which caption owns frame f, and what each line shows */
const stateOf = (caps: PlacedCaption[], f: number) => {
  let c: PlacedCaption | null = null;
  for (const k of caps) if (f >= k.at - 30 && (c === null || f >= c.gone)) c = k;
  if (!c) return null;
  const t1 = f - c.at;
  const n1full = c.s1.units.length;
  const n2full = c.s2 ? c.s2.units.length : 0;
  let n1 = Math.min(n1full, shownAt(c.s1, t1));
  let n2 = c.s2 ? Math.min(n2full, shownAt(c.s2, f - c.l2At)) : 0;
  let line: 1 | 2 = c.s2 && f >= c.l2At ? 2 : 1;
  let caret: LineState['caret'] = 'blink';
  if (f >= c.deleteAt) {
    // delete 2 units per frame: line 2 first, then line 1
    let del = Math.max(0, (f - c.deleteAt + 1) * 2);
    const d2 = Math.min(n2, del);
    n2 -= d2;
    del -= d2;
    n1 = Math.max(0, n1 - del);
    line = n2 > 0 ? 2 : 1;
    caret = n1 + n2 > 0 ? 'solid' : 'blink';
  } else if (line === 1) {
    if (t1 < 0) caret = 'blink';
    else if (inPause(c.s1, t1)) caret = 'hidden';
    else caret = n1 < n1full ? 'solid' : 'blink';
  } else {
    const t2 = f - c.l2At;
    if (inPause(c.s2!, t2)) caret = 'hidden';
    else caret = n2 < n2full ? 'solid' : 'blink';
  }
  return {c, n1, n2, line, caret};
};

export const CaptionLayer: React.FC = () => {
  const {p, plan, pal, mono, sans, rtl} = useT06();
  const f = useCurrentFrame();
  const [a, b] = plan.capWindow;
  if (f < a || f >= b + 2) return null;
  const st = stateOf(plan.captions, f);
  const S = p.captionSize;
  const base2 = 963; // line-2 baseline (R06 glyph bands 836–893 / 918–977 at 60 px)
  const base1 = base2 - Math.round(S * 1.367);
  const margin = 113;
  const word = st?.c.word ?? false;
  const fam = word ? `'${sans}'` : `'${mono}', '${sans}'`;
  const wt = word ? 700 : 600;
  const lineEl = (y: number, content: React.ReactNode) => (
    <div
      style={{
        position: 'absolute',
        top: y - S * 0.875,
        [rtl ? 'right' : 'left']: margin,
        fontFamily: fam,
        fontSize: S,
        fontWeight: wt,
        lineHeight: 1,
        whiteSpace: 'pre',
        direction: rtl ? 'rtl' : 'ltr',
        textShadow: `0 0 18px ${alpha('#000000', 0.55)}`,
      }}
    >
      {content}
    </div>
  );
  let l1: React.ReactNode = null;
  let l2: React.ReactNode = null;
  let caretX = 0;
  let caretY = base1;
  let caretKind: LineState['caret'] = 'blink';
  const widthOf = (t: string) => measure(t, S, wt, word ? sans : mono);
  if (st) {
    const r1 = lineRun(st.c.l1, st.c.s1.units, st.n1, pal.accent, pal.ink);
    l1 = lineEl(base1, r1.runs);
    let tail = r1.text;
    if (st.c.l2 && st.c.s2) {
      const r2 = lineRun(st.c.l2, st.c.s2.units, st.n2, pal.accent, pal.ink);
      l2 = lineEl(base2, r2.runs);
      if (st.line === 2) tail = r2.text;
    }
    caretY = st.line === 2 ? base2 : base1;
    caretX = widthOf(tail);
    caretKind = st.caret;
  }
  // idle caret blinks on the beat: on for the first half of every beat
  const ph = (f - p.offsetF) / plan.beatLen;
  const blinkOn = ph - Math.floor(ph) < 0.5;
  const showCaret = f < b && (caretKind === 'solid' || (caretKind === 'blink' && blinkOn));
  const cw = S * 0.6;
  const caretStyle: React.CSSProperties = {
    position: 'absolute',
    top: caretY - S * 0.78,
    width: cw,
    height: S * 0.98,
    background: pal.accent,
    boxShadow: `0 0 12px ${alpha(pal.accent, 0.45)}`,
    [rtl ? 'right' : 'left']: margin + caretX + (caretX > 0 ? S * 0.04 : 0),
  };
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {l1}
      {l2}
      {showCaret ? <div style={caretStyle} /> : null}
    </div>
  );
};
