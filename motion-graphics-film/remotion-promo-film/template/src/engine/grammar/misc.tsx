/* a16 · Misc instruments measured in the references: colour as STATE (accent → ink in 19–25 f, one opaque layer —
   R05), a token conveyor (R05 SM1), a focus rail list (R05 SM6), a metronome HUD (R02 SM5), press squash (R01 SM7),
   parabolic physics (R08 S4), fixed chapter chrome (R04 S9), a caption layer outside the camera (R06), and a
   homography helper to paint data onto a plate in perspective (R04 Ch.01). */
import React, {CSSProperties} from 'react';
import {DIR, H, W} from '../../brand';
import {Ease, alpha, clamp, hasArabic, lerp, mix} from '../ease';
import {familyOf, monoOf, useStepped, useStyle} from '../style-context';
import {measure} from '../core';
import {EG} from './easings';
import type {Grid} from './beat';
import {springP} from './springs';

/** colour as state: `accent` at `at`, settling to `ink` over `dur` f (19–25 f measured) — ONE opaque colour */
export const colorState = (f: number, at: number, accent: string, ink: string, dur = 22, e: Ease = EG.sineInOut) => (f < at ? ink : mix(accent, ink, e(clamp((f - at) / Math.max(1, dur)))));

/** press squash (R01 SM7): scale down to `depth` in `down` f, recover in `recover` f (+ an optional overshoot) */
export const pressSquash = (f: number, at: number, depth = 0.74, down = 3, recover = 12, over = 0.03) => {
  const t = f - at;
  if (t < 0 || t > down + recover + 8) return 1;
  if (t < down) return lerp(1, depth, EG.cubicOut(t / down));
  const q = clamp((t - down) / recover);
  return lerp(depth, 1 + over, EG.cubicOut(q)) - over * clamp((t - down - recover) / 8);
};

/** parabola (R08 S4): position of a thrown object; g px/f² (0.8 measured) */
export const parabola = (f: number, at: number, o: {x0: number; y0: number; vx: number; vy: number; g?: number}) => {
  const t = Math.max(0, f - at);
  const g = o.g ?? 0.8;
  return {x: o.x0 + o.vx * t, y: o.y0 + o.vy * t + 0.5 * g * t * t, vx: o.vx, vy: o.vy + g * t};
};

/** a sentence as a conveyor: tokens pop in every `every` f (POP spring) and the row slides (sine in-out over
 *  `move` f, overlapping) so the newest token heads to x — continuous motion, never a parked row (R05 SM1) */
export const Conveyor: React.FC<{words: string[]; at: number; every?: number; move?: number; x?: number; y: number; size?: number; weight?: number; font?: string; color?: string; gap?: number; dir?: 'rtl' | 'ltr'}> = ({
  words,
  at,
  every = 24,
  move = 44,
  x = W / 2,
  y,
  size = 72,
  weight,
  font,
  color,
  gap = 0.3,
  dir,
}) => {
  const S = useStyle();
  const f = useStepped();
  const fam = font ?? familyOf(S);
  const wt = weight ?? S.type.key;
  const rtl = (dir ?? (hasArabic(words.join(' ')) ? 'rtl' : DIR)) === 'rtl';
  const widths = words.map((w) => measure(w, size, wt, fam));
  const g = gap * size;
  // centre of token i measured from the row start (reading order)
  const centres: number[] = [];
  let acc = 0;
  widths.forEach((w) => {
    centres.push(acc + w / 2);
    acc += w + g;
  });
  // row offset: sum of partial moves toward each popped token's centre
  let off = centres[0] ?? 0;
  for (let i = 1; i < words.length; i++) off += (centres[i] - centres[i - 1]) * EG.sineInOut(clamp((f - (at + i * every)) / Math.max(1, move)));
  return (
    <>
      {words.map((w, i) => {
        const t0 = at + i * every;
        if (f < t0) return null;
        const k = springP(f, t0, 'POP');
        const cx = rtl ? x + off - centres[i] : x - off + centres[i];
        return (
          <span
            key={i}
            style={{position: 'absolute', left: cx - widths[i] / 2, top: y - size * 0.7, fontFamily: fam, fontSize: size, fontWeight: wt, lineHeight: 1.4, whiteSpace: 'nowrap', direction: hasArabic(w) ? 'rtl' : 'ltr', color: color ?? S.palette.ink, transform: `scale(${(0.5 + 0.5 * k).toFixed(4)})`, opacity: clamp(k * 3)}}
          >
            {w}
          </span>
        );
      })}
    </>
  );
};

/** a vertical focus rail (R05 SM6): the active row advances every `step` f (listStep 18 f @30 → 36 @60); row
 *  pitch 10.9 % H; opacity by distance [1, .5, .25, .08] */
export const FocusRail: React.FC<{items: string[]; at: number; step?: number; move?: number; x: number; y: number; size?: number; pitch?: number; ops?: number[]; color?: string; weight?: number; align?: 'start' | 'center'}> = ({
  items,
  at,
  step = 36,
  move = 30,
  x,
  y,
  size = 64,
  pitch = 0.109 * H,
  ops = [1, 0.5, 0.25, 0.08],
  color,
  weight,
  align = 'start',
}) => {
  const S = useStyle();
  const f = useStepped();
  let idx = 0;
  for (let i = 1; i < items.length; i++) idx += EG.listStep(clamp((f - (at + i * step)) / Math.max(1, move)));
  const rtl = DIR === 'rtl';
  return (
    <>
      {items.map((t, i) => {
        const d = i - idx;
        const a = Math.abs(d);
        if (a > ops.length) return null;
        const lo = Math.floor(a);
        const op = lerp(ops[Math.min(lo, ops.length - 1)], ops[Math.min(lo + 1, ops.length - 1)] ?? 0, a - lo);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              [align === 'center' ? 'left' : rtl ? 'right' : 'left']: align === 'center' ? x : rtl ? W - x : x,
              top: y + d * pitch - size * 0.7,
              transform: align === 'center' ? 'translateX(-50%)' : undefined,
              fontFamily: familyOf(S),
              fontSize: size,
              fontWeight: weight ?? (a < 0.5 ? S.type.key : S.type.rest),
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
              direction: hasArabic(t) ? 'rtl' : 'ltr',
              color: color ?? S.palette.ink,
              opacity: op,
            }}
          >
            {t}
          </div>
        );
      })}
    </>
  );
};

/** metronome HUD (R02 SM5): `beatsPerBar` dots stepping every beat (active ×1.25), bar label "0N/08" — decorative
 *  Latin mono, ≥ 16 px, declared as a HUD layer (exempt from the 34/36 px reading floor) */
export const MetronomeHUD: React.FC<{grid: Grid; x: number; y: number; bars?: number; label?: string; color?: string; size?: number}> = ({grid, x, y, bars = 8, label, color, size = 18}) => {
  const S = useStyle();
  const f = useStepped();
  const c = color ?? S.palette.inkSoft;
  const beat = Math.max(0, Math.floor((f - grid.offsetF) / grid.beatLen));
  const inBar = beat % grid.beatsPerBar;
  const bar = Math.floor(beat / grid.beatsPerBar) % bars;
  const pulse = grid.pulse(f, 10);
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.7, direction: 'ltr', fontFamily: monoOf(S), fontSize: size, color: c, letterSpacing: 1}}>
      {Array.from({length: grid.beatsPerBar}, (_, i) => (
        <div key={i} style={{width: size * 0.5, height: size * 0.5, borderRadius: '50%', background: i === inBar ? c : alpha(c, 0.3), transform: `scale(${i === inBar ? 1 + 0.25 * pulse : 1})`}} />
      ))}
      <span>{`${String(bar + 1).padStart(2, '0')}/${String(bars).padStart(2, '0')}`}</span>
      {label ? <span style={{opacity: 0.7}}>{label}</span> : null}
    </div>
  );
};

/** fixed chapter chrome (R04 S9): kicker "0N · WORD" and a 2-line headline pinned to IDENTICAL pixel rows in every
 *  chapter; headline in 5 f (outCubic, 8 px, blur 6 → 0), out 7 f (inCubic). RTL: anchored top-right. */
export const ChapterChrome: React.FC<{kicker: string; line1: string; line2?: string; at: number; outAt?: number; accent?: string; top?: number; margin?: number; size?: number}> = ({
  kicker,
  line1,
  line2,
  at,
  outAt,
  accent,
  top = 0.12 * H,
  margin = 0.054 * W,
  size = 64,
}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < at) return null;
  const inQ = EG.cubicOut(clamp((f - at) / 5));
  const outQ = outAt === undefined ? 0 : EG.inCubic(clamp((f - outAt) / 7));
  if (outQ >= 1) return null;
  const rtl = DIR === 'rtl';
  const side: CSSProperties = rtl ? {right: margin, textAlign: 'right'} : {left: margin, textAlign: 'left'};
  const ty = 8 * (1 - inQ) - 8 * outQ;
  const bl = 6 * (1 - inQ) + 6 * outQ;
  const line = (t: string, row: number, col: string, w: number) => (
    <div style={{position: 'absolute', ...side, top: top + row, fontFamily: familyOf(S), fontSize: size, fontWeight: w, lineHeight: 1.3, whiteSpace: 'nowrap', color: col, direction: hasArabic(t) ? 'rtl' : 'ltr', transform: `translateY(${ty.toFixed(2)}px)`, filter: bl > 0.2 ? `blur(${bl.toFixed(2)}px)` : undefined, opacity: inQ * (1 - outQ)}}>{t}</div>
  );
  return (
    <>
      <div style={{position: 'absolute', ...side, top: top - size * 0.75, fontFamily: monoOf(S), fontSize: size * 0.34, letterSpacing: 2, color: S.palette.inkSoft, direction: 'ltr', opacity: inQ * (1 - outQ)}}>{kicker}</div>
      {line(line1, 0, S.palette.ink, S.type.key)}
      {line2 ? line(line2, size * 1.3, accent ?? S.palette.accent, S.type.key) : null}
    </>
  );
};

/** a caption layer OUTSIDE the camera (R06): lower-right in RTL (lower-left LTR), fades in/out in 6 f */
export const CaptionLayer: React.FC<{text: string; at: number; end: number; size?: number; margin?: number; bottom?: number; color?: string; bg?: string}> = ({text, at, end, size = 36, margin = 0.054 * W, bottom = 0.08 * H, color, bg}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < at || f > end) return null;
  const o = clamp((f - at) / 6) * (1 - clamp((f - (end - 6)) / 6));
  const rtl = DIR === 'rtl';
  return (
    <div style={{position: 'absolute', [rtl ? 'right' : 'left']: margin, bottom, padding: `${size * 0.2}px ${size * 0.45}px`, borderRadius: size * 0.2, background: bg ?? alpha(S.palette.dark, 0.72), color: color ?? S.palette.onDark, fontFamily: familyOf(S, false), fontSize: size, fontWeight: 500, lineHeight: 1.35, direction: hasArabic(text) ? 'rtl' : 'ltr', opacity: o, whiteSpace: 'nowrap'}}>{text}</div>
  );
};

/** homography: CSS matrix3d mapping the rect (0,0)-(w,h) onto a quad [tl, tr, br, bl] (screen px). Put the overlay in
 *  a div of size w×h at left/top 0 with transform-origin 0 0 and this transform (R04: data painted onto the world). */
export const quadToMatrix3d = (w: number, h: number, q: [[number, number], [number, number], [number, number], [number, number]]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  // square → quad (Heckbert), then pre-scale by 1/w, 1/h
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (sx * dy2 - dx2 * sy) / den;
  const hh = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + hh * x3;
  const c = x0;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + hh * y3;
  const f = y0;
  // column-major matrix3d with the unit square scaled to w×h
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join(',')})`;
};
