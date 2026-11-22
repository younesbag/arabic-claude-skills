/* a6 · Typing clock — Arabic-safe. Rates measured: R01 2 chars/f @30 (60 cps), R07 1.5 chars/f @60 (90 cps, UI
   prompt), R08 0.75 chars/f (45 cps), R02 1 char / 3 f (20 cps), R06 caption 3-on/1-off = 22.5 units/s.
   Shaping is never broken:
   - 'word' (default for Arabic ≥ 36 px): whole words appear (R05 retype, R08) — 1 word / 6–8 f.
   - 'grapheme': Intl.Segmenter graphemes. Latin: the prefix string is rendered. Arabic: the FULL string is rendered
     and a moving mask clips the tail from the reading-start edge, so every visible letter keeps its in-word joining
     form (the mask edge is placed with measure(prefix + ZWJ), which forces the last letter's connecting form).
     Pass arabic: 'real' for true field-typing (the prefix string — each new letter reshapes the previous one, which
     is how an Arabic text field really looks).
   - 'r06': the R06 cadence — 3 units on 3 consecutive frames, 1 hold (@30) → 3 units per 8 f @60. */
import React, {CSSProperties} from 'react';
import {DIR, FPS} from '../../brand';
import {measure} from '../core';
import {alpha, clamp, hasArabic} from '../ease';
import {familyOf, monoOf, useStepped, useStyle} from '../style-context';
import {springP} from './springs';

export type TypeMode = 'grapheme' | 'word' | 'r06';
const ZWJ = '‍';

let seg: Intl.Segmenter | null = null;
/** grapheme clusters (never splits a base letter from its marks) */
export const graphemes = (s: string): string[] => {
  if (!seg) seg = new Intl.Segmenter('ar', {granularity: 'grapheme'});
  return Array.from(seg.segment(s), (x) => x.segment);
};
/** words WITH their trailing whitespace, so joining the first k reproduces the prefix exactly */
export const wordUnits = (s: string): string[] => s.match(/\S+\s*|\s+/g) ?? [];

/** default mode: whole words for Arabic at ≥ 36 px (and any Arabic when size unknown), graphemes otherwise */
export const defaultTypeMode = (text: string, size = 48): TypeMode => (hasArabic(text) && size >= 36 ? 'word' : 'grapheme');

export type TypeOpts = {mode?: TypeMode; cps?: number; every?: number; fps?: number; arabic?: 'mask' | 'real'};

/** how much of `text` is typed at frame f (typing from `at`). Returns the units, how many are shown, the prefix
 *  string, and — for Arabic in grapheme/mask mode — `mask: true` (render `full`, clip at the prefix edge). */
export const typeClock = (text: string, f: number, at: number, o: TypeOpts = {}) => {
  const {mode = defaultTypeMode(text), cps = 22.5, every = 7, fps = FPS, arabic = 'mask'} = o;
  const ar = hasArabic(text);
  const units = mode === 'word' || (mode === 'r06' && ar) ? wordUnits(text) : graphemes(text);
  const t = f - at;
  let n: number;
  if (t < 0) n = 0;
  else if (mode === 'word') n = Math.floor(t / Math.max(1, every)) + 1;
  else if (mode === 'r06') {
    const cyc = Math.round((8 * fps) / 60); // 8 f @60 = 4 f @30
    const step = cyc / 4;
    n = 3 * Math.floor(t / cyc) + Math.min(3, Math.floor((t % cyc) / step) + 1);
  } else n = Math.floor((t * cps) / fps) + 1;
  n = Math.max(0, Math.min(units.length, n));
  const shown = units.slice(0, n).join('');
  return {units, n, shown, full: text, done: n >= units.length, mask: ar && mode === 'grapheme' && arabic === 'mask' && n < units.length && n > 0};
};

/** deleting from the end: per = frames per grapheme (R05 1 / 2.3 f @30 → 4.6 @60); Arabic deletes whole words
 *  unless mode 'grapheme' (deleting a letter correctly reshapes the new last letter — valid shaping) */
export const deleteClock = (text: string, f: number, at: number, per = 4.6, mode: TypeMode = hasArabic(text) ? 'word' : 'grapheme') => {
  const units = mode === 'word' ? wordUnits(text) : graphemes(text);
  const gone = f < at ? 0 : Math.floor((f - at) / Math.max(0.5, per)) + 1;
  return units.slice(0, Math.max(0, units.length - gone)).join('');
};

/** a typed line with caret and optional selection trail. Anchored at x = the READING-START edge (right edge in
 *  RTL), y = the line's vertical centre. Frames are local (the Sequence it renders in). */
export const TypeLine: React.FC<{
  text: string;
  at: number;
  x: number;
  y: number;
  size?: number;
  weight?: number;
  font?: string;
  mono?: boolean;
  color?: string;
  mode?: TypeMode;
  cps?: number;
  every?: number;
  arabic?: 'mask' | 'real';
  caret?: boolean;
  caretColor?: string;
  /** caret blink period in frames once idle (e.g. the beat length) */
  blink?: number;
  /** highlight the last k units (R08 lavender block): {k, color} */
  selection?: {k: number; color?: string};
  /** start deleting at this frame (whole words for Arabic) */
  deleteAt?: number;
  deletePer?: number;
  dir?: 'rtl' | 'ltr';
  style?: CSSProperties;
}> = ({text, at, x, y, size = 48, weight, font, mono = false, color, mode, cps, every, arabic, caret = true, caretColor, blink = 32, selection, deleteAt, deletePer, dir, style}) => {
  const S = useStyle();
  const f = useStepped();
  const fam = font ?? (mono ? monoOf(S) : familyOf(S, false));
  const wt = weight ?? S.type.rest;
  const ar = hasArabic(text);
  const d = dir ?? (ar ? 'rtl' : DIR === 'rtl' && !/[A-Za-z0-9]/.test(text) ? 'rtl' : 'ltr');
  const rtl = d === 'rtl';
  const m = mode ?? defaultTypeMode(text, size);
  const deleting = deleteAt !== undefined && f >= deleteAt;
  const tc = typeClock(text, f, at, {mode: m, cps, every, arabic});
  const shown = deleting ? deleteClock(text, f, deleteAt!, deletePer, m === 'r06' ? (ar ? 'word' : 'grapheme') : m) : tc.shown;
  const typing = !deleting && tc.n > 0 && !tc.done;
  const w = tc.mask && !deleting ? measure(shown + ZWJ, size, wt, fam) : measure(shown, size, wt, fam);
  const fullW = measure(text, size, wt, fam);
  const lh = 1.35;
  const top = y - (size * lh) / 2;
  const base: CSSProperties = {position: 'absolute', top, fontFamily: fam, fontSize: size, fontWeight: wt, lineHeight: lh, whiteSpace: 'pre', color: color ?? S.palette.ink, direction: rtl ? 'rtl' : 'ltr'};
  const pos: CSSProperties = rtl ? {right: 1920 - x} : {left: x};
  let body: React.ReactNode;
  if (tc.mask && !deleting) {
    const feather = size * 0.18;
    const edge = clamp((w + feather * 0.5) / Math.max(1, fullW)) * 100;
    const mk = `linear-gradient(${rtl ? 'to left' : 'to right'}, #000 ${Math.max(0, edge - (feather / fullW) * 100).toFixed(2)}%, rgba(0,0,0,0) ${edge.toFixed(2)}%)`;
    body = <span style={{...base, ...pos, WebkitMaskImage: mk, maskImage: mk}}>{text}</span>;
  } else body = <span style={{...base, ...pos}}>{shown}</span>;
  let sel: React.ReactNode = null;
  if (selection && tc.n > 0) {
    const units = tc.units.slice(0, deleting ? undefined : tc.n);
    const k = Math.min(selection.k, units.length);
    const w0 = measure(units.slice(0, units.length - k).join(''), size, wt, fam);
    const w1 = measure(units.join(''), size, wt, fam);
    const left = rtl ? x - w1 : x + w0;
    sel = <div style={{position: 'absolute', left, top: top + size * 0.1, width: Math.max(0, w1 - w0), height: size * lh * 0.82, borderRadius: size * 0.1, background: selection.color ?? alpha(S.palette.accent, 0.3)}} />;
  }
  const cx = rtl ? x - w - size * 0.08 : x + w + size * 0.04;
  // a real caret stays solid while typing and blinks when idle
  const vis = caret && (typing || Math.floor(f / Math.max(1, blink / 2)) % 2 === 0);
  return (
    <div style={{position: 'absolute', inset: 0, ...style}}>
      {sel}
      {body}
      {vis ? <div style={{position: 'absolute', left: cx, top: top + size * 0.14, width: Math.max(2, size * 0.06), height: size * lh * 0.75, borderRadius: 2, background: caretColor ?? S.palette.accent}} /> : null}
    </div>
  );
};

/** key-cast chip (R02): a key label pops on the house spring and fades after `dur` */
export const KeyCast: React.FC<{label: string; at: number; x: number; y: number; dur?: number; size?: number; dark?: boolean}> = ({label, at, x, y, dur = 40, size = 30, dark = true}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < at || f > at + dur + 12) return null;
  const k = springP(f, at, 'POP');
  const out = clamp((f - at - dur) / 12);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * k).toFixed(4)})`,
        opacity: clamp(k * 3) * (1 - out),
        padding: `${size * 0.3}px ${size * 0.6}px`,
        borderRadius: size * 0.35,
        fontFamily: monoOf(S),
        fontSize: size,
        fontWeight: 600,
        color: dark ? S.palette.onDark : S.palette.ink,
        background: dark ? alpha(S.palette.dark, 0.82) : alpha(S.palette.surface, 0.9),
        border: `1.5px solid ${alpha(dark ? S.palette.onDark : S.palette.ink, 0.25)}`,
        whiteSpace: 'nowrap',
        direction: 'ltr',
      }}
    >
      {label}
    </div>
  );
};

/** measured typing rates (units per second @60) */
export const TYPE_RATES = {studioReel: 60, uiPrompt: 90, softLaunch: 45, morphLoop: 20, terminalCaption: 22.5, arabicWordEvery: 7} as const;
