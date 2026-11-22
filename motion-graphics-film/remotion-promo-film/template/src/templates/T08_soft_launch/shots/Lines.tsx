/* Shots 7–9 · the closing lines (line1 → end). R08 S8 "ghost-then-ink": each word appears as a light grey ghost
   (opacity 0 → 0.35 in 3 f) and inks to the text colour over 10 f; stagger 5–7 f in READING order (right → left in
   Arabic); the line RE-CENTRES as it grows (10 f cubicOut on the revealed width). Line changes are 12 f crossfades.
   The 1.58 s dead hold at R08's end is replaced by a +0.5 %/s push and a looping hue glow behind the URL — the last
   second is alive. Type is tiny (endSize) against the giant keywords: the 15–19× scale range is the point. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W} from '../../../brand';
import {measure} from '../../../engine/core';
import {clamp, lerp, mix} from '../../../engine/ease';
import {ambientPush} from '../../../engine/grammar/ambient';
import {EG} from '../../../engine/grammar/easings';
import {useT08} from '../ctx';
import {LINE_STAGGER} from '../plan';
import {Halo, Mark} from '../ui';

const CY = 540;

const GhostLine: React.FC<{f: number; words: string[]; start: number; stagger: number; fadeAt?: number; size: number; rtlRow: boolean}> = ({f, words, start, stagger, fadeAt, size, rtlRow}) => {
  const {P, sans} = useT08();
  const gap = size * 0.32;
  const widths = words.map((w) => measure(w, size, 400, sans));
  const ats = words.map((_, i) => start + Math.round(i * stagger));
  const us: number[] = [];
  let acc = 0;
  widths.forEach((w) => {
    us.push(acc);
    acc += w + gap;
  });
  const total = (k: number) => (k <= 0 ? 0 : us[k - 1] + widths[k - 1]);
  const k = ats.filter((a) => f >= a).length;
  if (k === 0) return null;
  const R = lerp(total(k - 1), total(k), EG.cubicOut(clamp((f - ats[k - 1]) / 10)));
  const startEdge = rtlRow ? W / 2 + R / 2 : W / 2 - R / 2;
  const fade = fadeAt === undefined ? 1 : 1 - clamp((f - fadeAt) / 12);
  return (
    <>
      {words.map((w, i) => {
        const t = f - ats[i];
        if (t < 0) return null;
        const inkP = clamp((t - 3) / 10);
        const op = (t < 3 ? 0.35 * (t / 3) : lerp(0.35, 1, inkP)) * fade;
        const left = rtlRow ? startEdge - us[i] - widths[i] : startEdge + us[i];
        return (
          <span key={i} style={{position: 'absolute', left, top: CY - size, width: widths[i], fontFamily: sans, fontSize: size, fontWeight: 400, lineHeight: 2, whiteSpace: 'pre', direction: rtlRow ? 'rtl' : 'ltr', color: mix(P.palette.inkMute, P.palette.ink, inkP), opacity: op}}>
            {w}
          </span>
        );
      })}
    </>
  );
};

export const Lines: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sans} = useT08();
  const {t} = plan;
  if (f < t.line1) return null;
  const size = P.endSize;
  const dot = P.cta.url.lastIndexOf('.');
  const urlParts = dot > 0 ? [P.cta.url.slice(0, dot), P.cta.url.slice(dot)] : [P.cta.url];
  const urlW = urlParts.reduce((a, s) => a + measure(s, size, 400, sans), 0) + size * 0.32;
  const push = ambientPush(f, t.line1, 0.5);
  const glowO = clamp((f - (t.url + 16)) / 20);
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push.toFixed(5)})`, transformOrigin: '50% 50%'}}>
        <GhostLine f={f} words={P.lines.line1.split(/\s+/).filter(Boolean)} start={t.line1} stagger={LINE_STAGGER} fadeAt={t.line2} size={size} rtlRow={rtl} />
        {f >= t.line2 ? <GhostLine f={f} words={P.lines.line2.split(/\s+/).filter(Boolean)} start={t.line2} stagger={LINE_STAGGER + 0.5} fadeAt={t.url} size={size} rtlRow={rtl} /> : null}
        {f >= t.url ? (
          <>
            <div style={{position: 'absolute', left: W / 2 - 17, top: CY - size * 2.6, opacity: clamp((f - t.url) / 10)}}>
              <Mark size={34} mark={P.logo.mark} />
            </div>
            <GhostLine f={f} words={urlParts} start={t.url} stagger={12} size={size} rtlRow={false} />
            <div style={{position: 'absolute', inset: 0, opacity: glowO}}>
              <Halo x={W / 2 - urlW / 2 - 44} y={CY - size * 0.9} w={urlW + 88} h={size * 1.8} r={size} blur={30} thickness={4} o={0.55} />
            </div>
          </>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
