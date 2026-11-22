/* BRAND — identity only: canvas, reading direction, font files, the product's raw colours and logo.
   It holds NO look. How the film looks (palette roles, backdrops, type scale, motion, texture, transitions) is
   THIS film's style, written in docs/STYLE.md and transcribed into src/style.ts.
   Take every value here from the product's real sources (logo SVG, live CSS tokens) — never invent a brand colour. */
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const FPS = 60;
export const W = 1920;
export const H = 1080;

/** 'rtl' for Arabic/Hebrew/Persian, 'ltr' otherwise. KLine, pills, counters, wipes and cursors follow it. */
export const DIR: 'rtl' | 'ltr' = 'rtl';

/** A family with real Arabic + Latin shaping at 400/500/700/800 (Tajawal, OFL). Files live in public/fonts.
 *  A style may add a display family and a mono family (code/prompt text): add their files here and name them in
 *  style.type.displayFamily / style.type.monoFamily. FontGate waits for every family listed in FILES. */
export const FONT = 'Tajawal';
export const FILES: {family: string; w: string; file: string; range?: string}[] = ['400', '500', '700', '800'].flatMap((w) => [
  {family: FONT, w, file: `fonts/tajawal-arabic-${w}-normal.woff2`, range: 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41'},
  {family: FONT, w, file: `fonts/tajawal-latin-${w}-normal.woff2`, range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'},
]);
let loaded = false;
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const f of FILES) loadFont({family: f.family, url: staticFile(f.file), weight: f.w, unicodeRange: f.range});
};
/** strings the font gate waits on before any text is measured (one per script you use) */
export const FONT_PROBES = ['ابتثجح أبجد هوز', 'Brand 0123'];

/** The product's RAW colours, copied from its real sources (logo SVG / CSS tokens) with the source noted per line.
 *  PLACEHOLDER: these neutral values are not a brand. Replace them, then map them to roles in src/style.ts. */
export const BRAND_COLORS: Record<string, string> = {
  primary: '#4B5563', // placeholder — e.g. `--brand-primary` in the product's CSS
  secondary: '#9CA3AF', // placeholder
  ink: '#111827', // placeholder — the product's text colour
  paper: '#F9FAFB', // placeholder — the product's page background
};

/** The real logo file (SVG preferred) under public/. PLACEHOLDER path: the file does not exist until you add it. */
export const LOGO = 'brand/logo.svg';
