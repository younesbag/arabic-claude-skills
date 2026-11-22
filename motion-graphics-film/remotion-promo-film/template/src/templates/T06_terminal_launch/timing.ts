/* T06 pure timing helpers (no React): caption markup, the R06 typing clock, the stage camera evaluator.
   Imported by plan.ts (declarations for tools/signature.py) AND by the components, so what is declared is what renders. */
import {clamp, hasArabic, lerp} from '../../engine/ease';
import {graphemes, wordUnits} from '../../engine/grammar/typing';

/* ───────── caption markup: `*accent*` spans ───────── */
export type Styled = {text: string; accent: boolean[]};
/** strips `*` and returns the text with a per-code-unit accent mask */
export const parseMarkup = (s: string): Styled => {
  let on = false;
  let text = '';
  const accent: boolean[] = [];
  for (const ch of s) {
    if (ch === '*') {
      on = !on;
      continue;
    }
    text += ch;
    for (let i = 0; i < ch.length; i++) accent.push(on);
  }
  return {text, accent};
};

/* ───────── the typing clock ───────── */
export type TypeSchedule = {units: string[]; appear: number[]; pauses: [number, number][]; end: number};
const SENTENCE_END = /[.?!؟。]\s*$/;
/**
 * When each unit appears (frames relative to `at`). Latin: graphemes on the R06 cadence — 3 units on 3
 * consecutive frames @30 then 1 hold = 3 units per 8 f @60 (22.5 units/s); Arabic: whole words, 1 word / `every` f.
 * After a sentence end the clock pauses `pause` f with the caret hidden (R06: "after a period the cursor
 * disappears ~3 f" @30).
 */
export const typeSchedule = (text: string, o: {fps?: number; pause?: number; every?: number; word?: boolean} = {}): TypeSchedule => {
  const fps = o.fps ?? 60;
  const k = fps / 30;
  const word = o.word ?? hasArabic(text);
  const units = word ? wordUnits(text) : graphemes(text);
  const pause = o.pause ?? Math.round(3 * k);
  const every = o.every ?? Math.round(4 * k);
  const appear: number[] = [];
  const pauses: [number, number][] = [];
  let t = 0;
  let inBurst = 0;
  for (let i = 0; i < units.length; i++) {
    appear.push(t);
    if (word) t += every;
    else {
      inBurst++;
      t += k;
      if (inBurst === 3) {
        t += k; // the one hold frame (@30) after 3 units: gaps 2, 2, 4 f @60 → 22.5 units/s
        inBurst = 0;
      }
    }
    const u = units[i];
    const next = units[i + 1];
    // a Latin sentence end is followed by a space unit: the pause (caret hidden) sits between the two
    if (!word && SENTENCE_END.test(u) && next === ' ') {
      pauses.push([t, t + pause]);
      t += pause;
      inBurst = 0;
    }
    if (word && SENTENCE_END.test(u.trim()) && i < units.length - 1) {
      pauses.push([t, t + pause]);
      t += pause;
    }
  }
  return {units, appear, pauses, end: appear.length ? appear[appear.length - 1] : 0};
};
/** number of units visible at local frame t */
export const shownAt = (s: TypeSchedule, t: number) => {
  if (t < 0) return 0;
  let n = 0;
  while (n < s.appear.length && s.appear[n] <= t) n++;
  return n;
};
export const inPause = (s: TypeSchedule, t: number) => s.pauses.some(([a, b]) => t >= a && t < b);

/** UI prompt typing (R06 prompt f139–178 @30: ≈ 0.45 units/f @60 = 27 units/s), Latin graphemes / Arabic words */
export const uiType = (text: string, t: number, rate = 0.45) => {
  const ar = hasArabic(text);
  const units = ar ? wordUnits(text) : graphemes(text);
  const n = t < 0 ? 0 : Math.min(units.length, Math.floor(t * (ar ? rate / 5 : rate)) + 1);
  return {shown: units.slice(0, n).join(''), n, total: units.length, done: n >= units.length};
};
export const uiTypeDur = (text: string, rate = 0.45) => {
  const ar = hasArabic(text);
  const n = ar ? wordUnits(text).length : graphemes(text).length;
  return Math.ceil(n / (ar ? rate / 5 : rate));
};

/* ───────── the stage camera: sequential segments + a linear push + declared whip blur ───────── */
export type Cam = {x: number; y: number; s: number};
export type CamSeg = {at: number; dur: number; to: Partial<Cam>; e: (q: number) => number};
/** `sway`: a slow drift in SCREEN px (ax, ay) over `period` frames, faded out over 20 f before `until` (so a whip
 *  still lands exactly on its target) */
export type CamSpec = {base: Cam; t0: number; push: number; segs: CamSeg[]; fps?: number; sway?: {ax: number; ay: number; period: number; until?: number}};

/** camera at frame f: each segment eases from wherever the previous left the camera to its target (scale in log
 *  space); a push (%/s) multiplies the zoom through every hold so the camera never parks */
export const camAtF = (c: CamSpec, f: number): Cam => {
  let st: Cam = {...c.base};
  for (const seg of c.segs) {
    if (f <= seg.at) break;
    const q = clamp((f - seg.at) / Math.max(1, seg.dur));
    const k = seg.e(q);
    const to: Cam = {x: seg.to.x ?? st.x, y: seg.to.y ?? st.y, s: seg.to.s ?? st.s};
    st = {x: lerp(st.x, to.x, k), y: lerp(st.y, to.y, k), s: Math.exp(lerp(Math.log(st.s), Math.log(to.s), k))};
    if (q < 1) break;
  }
  const fps = c.fps ?? 60;
  const rate = Math.log(1 + c.push / 100) / fps;
  const s = st.s * Math.exp(rate * Math.max(0, f - c.t0));
  if (c.sway) {
    const t = Math.max(0, f - c.t0);
    const fade = c.sway.until !== undefined ? clamp((c.sway.until - f) / 20) : 1;
    const ph = (2 * Math.PI * t) / c.sway.period;
    // eased-in from zero velocity at t0 (1 − cos) so the drift never jolts a boundary
    const ramp = clamp(t / 30);
    st = {...st, x: st.x + ((c.sway.ax * Math.sin(ph) * ramp * fade) / s), y: st.y + ((c.sway.ay * (1 - Math.cos(ph * 0.71)) * 0.5 * ramp * fade) / s)};
  }
  return {...st, s};
};
