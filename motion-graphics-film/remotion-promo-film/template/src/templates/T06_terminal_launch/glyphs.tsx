/* T06 glyph machinery: an original 5×7 dot-matrix font for Latin wordmarks (pixel effects are ONLY for the
   Latin/brand mark — Arabic stays live shaped text), the placeholder circle-square mark (vector tile + a pixel-art
   raster that can "pixel-flip"), a char-built shaded sphere (the hero graphic), a matrix character field and the
   glyph scramble. Everything is seeded by the frame (rnd), never Math.random. */
import React from 'react';
import {rnd} from '../../engine/ease';
import {useT06} from './ctx';
import type {LogoSpec} from './params';

/* ───────── 5×7 dot-matrix font (rows 0–6 above the baseline, 7–8 descenders) ───────── */
const F: Record<string, string> = {
  a: '..... ..... .###. ....# .#### #...# .####',
  b: '#.... #.... ####. #...# #...# #...# ####.',
  c: '..... ..... .#### #.... #.... #.... .####',
  d: '....# ....# .#### #...# #...# #...# .####',
  e: '..... ..... .###. #...# ##### #.... .####',
  f: '..##. .#... ####. .#... .#... .#... .#...',
  g: '..... ..... .#### #...# #...# .#### ....# .###.',
  h: '#.... #.... ####. #...# #...# #...# #...#',
  i: '..#.. ..... .##.. ..#.. ..#.. ..#.. .###.',
  j: '...#. ..... ..##. ...#. ...#. ...#. #..#. .##..',
  k: '#.... #.... #..#. #.#.. ##... #.#.. #..#.',
  l: '.##.. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
  m: '..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#',
  n: '..... ..... ####. #...# #...# #...# #...#',
  o: '..... ..... .###. #...# #...# #...# .###.',
  p: '..... ..... ####. #...# #...# ####. #.... #....',
  q: '..... ..... .#### #...# #...# .#### ....# ....#',
  r: '..... ..... #.##. ##..# #.... #.... #....',
  s: '..... ..... .#### #.... .###. ....# ####.',
  t: '.#... .#... ####. .#... .#... .#..# ..##.',
  u: '..... ..... #...# #...# #...# #...# .####',
  v: '..... ..... #...# #...# #...# .#.#. ..#..',
  w: '..... ..... #...# #...# #.#.# #.#.# .#.#.',
  x: '..... ..... #...# .#.#. ..#.. .#.#. #...#',
  y: '..... ..... #...# #...# #...# .#### ....# .###.',
  z: '..... ..... ##### ...#. ..#.. .#... #####',
  '0': '.###. #...# #..## #.#.# ##..# #...# .###.',
  '1': '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
  '2': '.###. #...# ....# ...#. ..#.. .#... #####',
  '3': '####. ....# ....# .###. ....# ....# ####.',
  '4': '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
  '5': '##### #.... ####. ....# ....# #...# .###.',
  '6': '.###. #.... #.... ####. #...# #...# .###.',
  '7': '##### ....# ...#. ..#.. .#... .#... .#...',
  '8': '.###. #...# #...# .###. #...# #...# .###.',
  '9': '.###. #...# #...# .#### ....# ....# .###.',
  '.': '..... ..... ..... ..... ..... ..... ..#..',
  '-': '..... ..... ..... .###. ..... ..... .....',
  '_': '..... ..... ..... ..... ..... ..... #####',
  ' ': '..... ..... ..... ..... ..... ..... .....',
};
/** on-cells of a glyph: [col, row] */
export const glyphCells = (ch: string): [number, number][] => {
  const g = F[ch.toLowerCase()] ?? F[' '];
  const out: [number, number][] = [];
  g.split(' ').forEach((row, r) => row.split('').forEach((c, col) => c === '#' && out.push([col, r])));
  return out;
};
export const pixelWidthCells = (text: string) => Math.max(0, Array.from(text).length * 6 - 1);
export const isPixelable = (text: string) => /^[A-Za-z0-9.\-_ ]+$/.test(text);

export type Cell = {x: number; y: number; ch: number; col: number; row: number; bright: boolean};
/** every lit cell of a word, world-positioned: left edge x0, top y0, cell size c */
export const wordCells = (text: string, x0: number, y0: number, c: number, brightFrom = 0): Cell[] => {
  const cells: Cell[] = [];
  Array.from(text).forEach((ch, i) =>
    glyphCells(ch).forEach(([col, row]) => cells.push({x: x0 + (i * 6 + col) * c, y: y0 + row * c, ch: i, col: i * 6 + col, row, bright: i >= brightFrom})),
  );
  return cells;
};

/** the dot-matrix wordmark: `vis(cell) → opacity` lets callers decode/dissolve cell by cell */
export const PixelWord: React.FC<{
  text: string;
  x: number;
  y: number;
  cell: number;
  brightFrom?: number;
  vis?: (c: Cell) => number;
  dy?: (c: Cell) => number;
  color?: string;
  dim?: string;
}> = ({text, x, y, cell, brightFrom = 0, vis, dy, color, dim}) => {
  const {pal} = useT06();
  const cells = wordCells(text, 0, 0, cell, brightFrom);
  const w = pixelWidthCells(text) * cell;
  const s = cell * 0.86;
  return (
    <svg width={w + cell} height={cell * 9} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}>
      {cells.map((c, i) => {
        const o = vis ? vis(c) : 1;
        if (o <= 0.01) return null;
        return <rect key={i} x={c.x + (cell - s) / 2} y={c.y + (cell - s) / 2 + (dy ? dy(c) : 0)} width={s} height={s} rx={1.5} fill={c.bright ? color ?? pal.ink : dim ?? pal.inkSoft} opacity={o} />;
      })}
    </svg>
  );
};

/* ───────── the mark: vector tile + pixel raster ───────── */
/** the placeholder mark sampled at unit coords (u, v ∈ [−1, 1]) rotated by `rot` rad: 0 = off, 1 = ink, 2 = light */
export const markSample = (u: number, v: number, rot = 0) => {
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  const x = u * cr + v * sr;
  const y = -u * sr + v * cr;
  const d = Math.hypot(u, v);
  if (Math.max(Math.abs(x), Math.abs(y)) < 0.2) return 1; // the square (rotates → diamond)
  if (d > 0.52 && d < 0.74) return 1; // the ring
  if (d >= 0.74 && d < 0.8 && v < 0) return 2; // a light rim on the ring's top
  return 0;
};

/** vector icon tile: accent rounded square with the mark in onAccent (or a user path) */
export const MarkTile: React.FC<{x: number; y: number; size: number; logo: LogoSpec; o?: number; scale?: number; style?: React.CSSProperties}> = ({x, y, size, logo, o = 1, scale = 1, style}) => {
  const {pal} = useT06();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.16, background: pal.accent, opacity: o, transform: `scale(${scale})`, boxShadow: `0 0 ${size * 0.25}px ${pal.accent}44`, ...style}}>
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', inset: 0}}>
        {logo.kind === 'path' ? (
          <path d={logo.d} fill={pal.onAccent} transform={`translate(-50 -50) scale(${100 / (logo.viewBox ?? 100)})`} />
        ) : (
          <g fill="none" stroke={pal.onAccent}>
            <circle r={21} strokeWidth={9} />
            <rect x={-8} y={-8} width={16} height={16} fill={pal.onAccent} stroke="none" />
          </g>
        )}
      </svg>
    </div>
  );
};

/** pixel-art mark on an accent tile (R06's pixel "core" tile technique); `rot` pixel-rotates it (the flip) and
 *  `mask` hides pixels (dissolve / shrink). Drawn in `n × m` cells. */
export const PixelMark: React.FC<{x: number; y: number; w: number; h: number; rot?: number; cols?: number; rows?: number; o?: number; shadow?: boolean; keep?: (i: number, j: number) => boolean}> = ({
  x,
  y,
  w,
  h,
  rot = 0,
  cols = 20,
  rows = 15,
  o = 1,
  shadow = true,
  keep,
}) => {
  const {pal} = useT06();
  const cw = w / cols;
  const chh = h / rows;
  const aspect = w / h;
  const px: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (keep && !keep(i, j)) continue;
      const u = ((i + 0.5) / cols) * 2 - 1;
      const v = ((j + 0.5) / rows) * 2 - 1;
      const m = markSample(u * aspect * 1.08, v * 1.08, rot);
      if (m === 0) continue;
      px.push(<rect key={`${i}-${j}`} x={i * cw} y={j * chh} width={cw + 0.4} height={chh + 0.4} fill={m === 1 ? pal.onAccent : '#FFFFFF'} opacity={m === 1 ? 0.92 : 0.55} />);
    }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      {shadow ? <div style={{position: 'absolute', left: 20, top: 20, width: w, height: h, background: pal.accent, opacity: 0.32}} /> : null}
      <div style={{position: 'absolute', inset: 0, background: pal.accent, boxShadow: `0 0 60px ${pal.accent}55`}} />
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="pmgrid" width={cw} height={chh} patternUnits="userSpaceOnUse">
            <rect width={cw} height={chh} fill="none" stroke="#000" strokeOpacity={0.08} strokeWidth={1} />
          </pattern>
        </defs>
        {px}
        <rect width={w} height={h} fill="url(#pmgrid)" />
      </svg>
    </div>
  );
};

/* ───────── char-built sphere (the hero graphic) ───────── */
const RAMP = ' .:-=+*#%@';
/** rows of [char, level 0–3] for a lit sphere drawn on `cols × rows` cells (the caller picks cols/rows so that
 *  cols × advance ≈ rows × line pitch, i.e. the sphere is round on screen); `f` flickers a few cells */
export const asciiSphere = (cols: number, rows: number, f: number, spin = 0): {ch: string; lv: number}[][] => {
  const out: {ch: string; lv: number}[][] = [];
  const L = [-0.45, -0.6, 0.66];
  const ln = Math.hypot(...L);
  for (let j = 0; j < rows; j++) {
    const row: {ch: string; lv: number}[] = [];
    for (let i = 0; i < cols; i++) {
      const x = ((i + 0.5) / cols) * 2 - 1;
      const y = ((j + 0.5) / rows) * 2 - 1;
      const r2 = x * x + y * y;
      if (r2 > 1) {
        row.push({ch: ' ', lv: 0});
        continue;
      }
      const z = Math.sqrt(1 - r2);
      // latitude bands turn it into a "globe of rows" (the R06 ASCII cloud is row-striped); longitude bands
      // turn with `spin` so the characters keep changing through the hold (a living graphic, never a still)
      const lon = Math.atan2(x, z);
      const band = (0.72 + 0.28 * Math.cos(y * 17 + 0.6)) * (0.82 + 0.18 * Math.cos(lon * 6 + spin));
      let d = Math.max(0, (x * L[0] + y * L[1] + z * L[2]) / ln) * band;
      d = Math.min(0.999, d * 1.05 + 0.08);
      const flick = rnd(i * 7.3 + j * 13.1 + Math.floor(f / 4) * 0.77) < 0.05 ? 1 : 0;
      const k = Math.min(RAMP.length - 1, Math.floor(d * RAMP.length) + flick);
      row.push({ch: RAMP[k], lv: k >= 8 ? 3 : k >= 6 ? 2 : k >= 3 ? 1 : 0});
    }
    out.push(row);
  }
  return out;
};

/* ───────── matrix field + scramble ───────── */
const NOISE = '@#%*+=-:.~<>/\\|[]{}$&!?;^';
/** a row of noise characters (seeded, changes every `step` frames) */
export const noiseRow = (n: number, seed: number, f: number, step = 2, density = 0.72) => {
  let s = '';
  const t = Math.floor(f / step);
  for (let i = 0; i < n; i++) s += rnd(seed * 31.7 + i * 3.1 + t * 0.913) < density ? NOISE[Math.floor(rnd(seed * 7.9 + i * 1.3 + t * 2.17) * NOISE.length)] : ' ';
  return s;
};
/** Latin scramble: char i shows noise until its lock frame, then the real char (spaces/punctuation stay) */
export const scrambleText = (text: string, f: number, lock: (i: number) => number, seed = 1, step = 2) =>
  Array.from(text)
    .map((ch, i) => (f >= lock(i) || /[\s.,·:/]/.test(ch) ? ch : NOISE[Math.floor(rnd(seed * 5.3 + i * 11.7 + Math.floor(f / step) * 3.3) * NOISE.length)]))
    .join('');

/** the full-frame matrix character field of the big glitch (R06 S9 f1030–1040: rows of mono noise at 10–30 %
 *  over the whole frame, plus a band of oversized bright glyphs sweeping the lower half) */
export const MatrixField: React.FC<{k: number; f: number; seed?: number}> = ({k, f, seed = 3}) => {
  const {pal, mono} = useT06();
  if (k <= 0.01) return null;
  const rows = 36;
  const cols = 84;
  const pitch = 1080 / rows;
  const big = 7;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      {Array.from({length: rows}, (_, r) => {
        const y = (r + 0.8) * pitch;
        const edge = Math.abs(r / rows - 0.45) * 2;
        const o = k * (0.46 - 0.2 * edge) * (0.7 + 0.6 * rnd(r * 3.3 + Math.floor(f / 3)));
        return (
          <text key={r} x={2} y={y} fontFamily={`'${mono}'`} fontSize={24} fontWeight={500} fill={r % 3 === 0 ? pal.accent : pal.inkSoft} opacity={o} style={{whiteSpace: 'pre'}} xmlSpace="preserve">
            {noiseRow(cols, seed * 100 + r, f + r, 2, 0.6)}
          </text>
        );
      })}
      {Array.from({length: big}, (_, r) => {
        const y = 640 + r * 64 + ((f * 3) % 64);
        const o = k * (0.35 + 0.35 * rnd(r * 7.7 + Math.floor(f / 2))) * (1 - r / big);
        return (
          <text key={`b${r}`} x={-10 + ((r * 37) % 60)} y={y} fontFamily={`'${mono}'`} fontSize={54} fontWeight={600} fill={pal.accent} opacity={o} style={{whiteSpace: 'pre'}} xmlSpace="preserve">
            {noiseRow(37, seed * 300 + r, f, 2, 0.45)}
          </text>
        );
      })}
    </svg>
  );
};
