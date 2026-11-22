/* T05 building blocks: the camera box (SIZE IS DRIVEN BY THE CAMERA, not by font-size changes — R05 SPEC §3), row layout
   from MEASURED token widths, token views (word / pill / icon / plus), placeholder icon glyphs, small frame maths. */
import React, {CSSProperties} from 'react';
import {alpha, clamp, hasArabic, mix} from '../../engine/ease';
import {measure} from '../../engine/core';
import {useT05} from './ctx';
import type {Tok} from './params';

export const W = 1920;
export const H = 1080;
/** the world font size: at camera 1 a line is a CLOSE-UP (R05: text ≈ 18 % H); pulled back to ≈ 0.34 it rests at ≈ 6 % H */
export const FS = 260;
export const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const blurCss = (px: number) => (px > 0.12 ? `blur(${px.toFixed(2)}px)` : undefined);

export const Layer: React.FC<{children?: React.ReactNode; style?: CSSProperties}> = ({children, style}) => <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}>{children}</div>;

/** the ONE camera of a block: scale `s` about (cx, cy) (default the frame centre) + translate (tx, ty) in screen px */
export const CamBox: React.FC<{s: number; cx?: number; cy?: number; tx?: number; ty?: number; rz?: number; blur?: number; children: React.ReactNode}> = ({s, cx = W / 2, cy = H / 2, tx = 0, ty = 0, rz = 0, blur = 0, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${rz.toFixed(3)}deg) scale(${s.toFixed(5)})`, filter: blurCss(blur)}}>{children}</div>
);

/* ───────── placeholder icon glyphs (a film brings its own LICENSED icons: replace this switch) ───────── */
export const Glyph: React.FC<{i: number; size: number; color: string; bg?: string}> = ({i, size, color, bg}) => {
  const k = ((i % 8) + 8) % 8;
  const shape = [
    <circle key="c" cx="50" cy="50" r="24" fill={color} />,
    <rect key="r" x="28" y="28" width="44" height="44" rx="8" fill={color} />,
    <path key="t" d="M50 24 L76 72 H24 Z" fill={color} />,
    <path key="d" d="M50 22 L78 50 L50 78 L22 50 Z" fill={color} />,
    <circle key="o" cx="50" cy="50" r="24" fill="none" stroke={color} strokeWidth={9} />,
    <path key="x" d="M50 24 V76 M24 50 H76" stroke={color} strokeWidth={11} strokeLinecap="round" />,
    <path key="h" d="M50 22 L72 36 V64 L50 78 L28 64 V36 Z" fill={color} />,
    <path key="s" d="M50 22 L57 42 H78 L61 55 L67 76 L50 63 L33 76 L39 55 L22 42 H43 Z" fill={color} />,
  ][k];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', flex: 'none', overflow: 'visible'}}>
      {bg ? <circle cx="50" cy="50" r="49" fill={bg} /> : null}
      {shape}
    </svg>
  );
};

/* ───────── rows of tokens ───────── */
export type Item = {tok: Tok; /** centre from the row's START edge along the reading direction */ c: number; w: number; h: number};
export const GAP = 0.3;
export const PILL_H = 1.3;
/** widths from measure() (never estimated). word: text; pill: text at 0.8 FS + 0.9 FS padding; icon/plus: 1.15 FS */
export const layoutRow = (toks: Tok[], fam: string, size = FS, weight = 400) => {
  const gap = GAP * size;
  let cur = 0;
  const items: Item[] = toks.map((tok) => {
    let w: number;
    if (tok.kind === 'word') w = measure(tok.text, size, weight, fam);
    else if (tok.kind === 'pill') w = measure(tok.text, size * 0.8, 700, fam) + size * 0.9;
    else w = size * 1.15;
    const it: Item = {tok, c: cur + w / 2, w, h: tok.kind === 'pill' ? size * PILL_H : tok.kind === 'word' ? size * 1.2 : size * 1.15};
    cur += w + gap;
    return it;
  });
  return {items, total: Math.max(0, cur - gap), gap};
};
/** screen x of an item's centre when the row's START edge is at `start` (LTR: grows right; RTL: grows left) */
export const itemX = (it: Item, start: number, rtl: boolean) => (rtl ? start - it.c : start + it.c);
/** the START edge that centres a row of total width `total` at cx */
export const centredStart = (total: number, rtl: boolean, cx = W / 2) => (rtl ? cx + total / 2 : cx - total / 2);

/** `color` = a word's text colour; `fill` = the fill of pills / the plus disc (default accent) */
export const TokenView: React.FC<{it: Item; x: number; y: number; size?: number; color: string; fill?: string; scale?: number; opacity?: number; blur?: number; style?: CSSProperties}> = ({it, x, y, size = FS, color, fill, scale = 1, opacity = 1, blur = 0, style}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const base: CSSProperties = {position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${scale.toFixed(4)})`, opacity, filter: blurCss(blur), ...style};
  const tok = it.tok;
  if (tok.kind === 'word') {
    return <div style={{...base, fontFamily: sans, fontWeight: 400, fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap', color, direction: hasArabic(tok.text) ? 'rtl' : rtl ? 'rtl' : 'ltr'}}>{tok.text}</div>;
  }
  if (tok.kind === 'pill') {
    return (
      <div style={{...base, height: it.h, width: it.w, borderRadius: it.h * 0.3, background: fill ?? pal.accent, color: pal.onAccent, fontFamily: sans, fontWeight: 700, fontSize: size * 0.8, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', direction: hasArabic(tok.text) ? 'rtl' : rtl ? 'rtl' : 'ltr'}}>
        {tok.text}
      </div>
    );
  }
  if (tok.kind === 'icon') {
    return (
      <div style={{...base, width: it.w, height: it.h}}>
        <Glyph i={tok.glyph} size={it.w} color={pal.onAccent} bg={mix(pal.ink, pal.bg, 0.05)} />
      </div>
    );
  }
  // plus disc (accent, white cross) — the hero of the hand-off
  return (
    <div style={{...base, width: it.w, height: it.h, borderRadius: '50%', background: fill ?? pal.accent}}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" style={{display: 'block'}}>
        <path d="M50 26 V74 M26 50 H74" stroke={pal.onAccent} strokeWidth={9} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/** accent → ink "dried" state: a word is the accent for `dur` frames of drying (R05 19–25 f) — one opaque colour */
export const dry = (f: number, at: number, accent: string, ink: string, dur = 38) => (f < at ? accent : mix(accent, ink, q(f, at, dur) * q(f, at, dur) * (3 - 2 * q(f, at, dur))));
/** the row's alpha gradient sweep (a trailing word appears left→right, RTL right→left) */
export const sweepMask = (p: number, rtl: boolean): CSSProperties => {
  const e = (p * 130 - 15).toFixed(1); // 0..1 → −15 %..115 % so the soft edge fully clears
  const g = `linear-gradient(${rtl ? 'to left' : 'to right'}, #000 ${e}%, rgba(0,0,0,0) ${(Number(e) + 15).toFixed(1)}%)`;
  return {WebkitMaskImage: g, maskImage: g};
};
export const soft = (c: string, a: number) => alpha(c, a);

/** generic placeholder mark (disc over three bars); a film passes its own SVG path (100×100 box) via props.mark */
export const MARK_PLACEHOLDER = 'M50 8 a20 20 0 1 0 0.01 0 Z M14 56 h72 v10 h-72 Z M22 72 h56 v10 h-56 Z M30 88 h40 v8 h-40 Z';
