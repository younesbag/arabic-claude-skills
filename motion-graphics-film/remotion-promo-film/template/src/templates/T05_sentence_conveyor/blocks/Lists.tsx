/* List / plane blocks: FOCUS-RAIL (a list stepping past a fixed rail), PLANE → TILE (the ONE declared hard cut to a full-bleed
   plane that becomes a tile in a carousel that whips away), WREATH (a ring of icons around a word). Frame-pure. */
import React from 'react';
import {alpha, clamp, hasArabic, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {measure} from '../../../engine/core';
import {useT05} from '../ctx';
import type {BlockSpec} from '../params';
import {RAIL, railStarts} from '../plan';
import {CamBox, FS, Glyph, H, Layer, W, blurCss, dry, q, sweepMask} from '../ui';

type BS<K extends BlockSpec['kind']> = Extract<BlockSpec, {kind: K}>;

/** FOCUS-RAIL (8 steps = 400 f by default): a right-aligned column of rows steps upward one row at a time past a FIXED
 *  rail (two dotted hairlines) — each step 36 f on `listStep` bezier(.7,0,.3,1) (peak velocity at 0.4–0.5), dwell 10–20 f
 *  (not beat-locked; the rail START is the hinge); row pitch 10.9 %H; opacity by distance [1, .5, .25, .08] interpolated
 *  continuously; the active row is the accent; the chip (icon disc + pill) swaps at each step midpoint (+18 f) with an 8 f
 *  cross-fade. RTL: the column is right-aligned at its start edge and the chip sits on the LEFT. */
export const FocusRail: React.FC<{lf: number; spec: BS<'focusRail'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const steps = spec.steps ?? 8;
  const starts = railStarts(steps);
  let idx = 0;
  for (let i = 0; i < steps; i++) idx += EG.listStep(q(lf, starts[i], RAIL.step));
  const pitch = 0.109 * H;
  const cy = 0.48 * H;
  const size = 68;
  const edge = rtl ? 0.7 * W : 0.548 * W; // the column's right edge (px from the left of the frame)
  const ops = [1, 0.5, 0.25, 0.08];
  // chip: swap at each step midpoint with an 8 f cross-fade
  const swaps = starts.map((s) => s + RAIL.midSwap);
  let k = 0;
  while (k < swaps.length && lf >= swaps[k] - RAIL.swapFade / 2) k++;
  const fade = k === 0 ? 1 : q(lf, swaps[k - 1] - RAIL.swapFade / 2, RAIL.swapFade);
  const chipAt = (i: number) => spec.chips[Math.min(i, spec.chips.length - 1)] ?? '';
  const chipX = rtl ? 0.22 * W : 0.78 * W;
  const chip = (i: number, o: number) => (
    <div style={{position: 'absolute', left: chipX, top: cy, transform: `translate(-50%, -50%) translateX(${(sg * 60 * (1 - EG.cubicOut(q(lf, 0, 16)))).toFixed(1)}px)`, opacity: o * q(lf, 0, 10), display: 'flex', alignItems: 'center', gap: 22, direction: rtl ? 'rtl' : 'ltr'}}>
      <Glyph i={i} size={112} color={pal.onAccent} bg={pal.ink} />
      <div style={{padding: '18px 44px', borderRadius: 34, background: pal.accent, color: pal.onAccent, fontFamily: sans, fontWeight: 700, fontSize: 54, whiteSpace: 'nowrap'}}>{chipAt(i)}</div>
    </div>
  );
  return (
    <CamBox s={1}>
      {/* the rail: two dotted hairlines around the focus row */}
      {[-1, 1].map((sgn) => (
        <div key={sgn} style={{position: 'absolute', left: edge - 760, width: rtl ? 1120 : 1200, top: cy + (sgn * pitch) / 2 - 1.5, height: 0, borderTop: `3px dotted ${alpha(pal.accent, 0.85)}`, opacity: q(lf, 0, 10)}} />
      ))}
      {spec.rows.map((text, i) => {
        const d = i - idx;
        const a = Math.abs(d);
        if (a > ops.length) return null;
        const lo = Math.floor(a);
        const op = lerp(ops[Math.min(lo, ops.length - 1)], ops[Math.min(lo + 1, ops.length - 1)] ?? 0, a - lo) * q(lf, 0, 10);
        const act = 1 - clamp(a);
        return (
          <div key={i} style={{position: 'absolute', right: W - edge, top: cy + d * pitch, transform: 'translateY(-50%)', fontFamily: sans, fontWeight: act > 0.5 ? 500 : 400, fontSize: size, lineHeight: 1.3, whiteSpace: 'nowrap', textAlign: 'right', color: mix(pal.ink, pal.accent, act), opacity: op, direction: hasArabic(text) || rtl ? 'rtl' : 'ltr'}}>
            {text}
          </div>
        );
      })}
      {k >= 1 && fade < 1 ? chip(k - 1, 1 - fade) : null}
      {chip(Math.max(0, k === 0 ? 0 : k), k === 0 ? 1 : fade)}
    </CamBox>
  );
};

/** PLANE → TILE (106 f): a HARD CUT to a full-bleed accent plane carrying one word (the second word appended by an alpha
 *  sweep at f8); at f26 the plane becomes a rounded tile (w 98 → 22.5 %W, h 99 → 62 %H, radius 0 → 4 %W over 58 f) inside a
 *  row of neighbour tiles; at f64 the carousel WHIPS away (+137 %W on inCubic 42 f, blur ∝ speed). This is the film's one
 *  declared cut (plan.ts `cut`). */
export const PlaneToTile: React.FC<{lf: number; spec: BS<'planeToTile'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const n = spec.tiles ?? 5;
  const e = q(lf, 26, 58);
  const w = lerp(0.98 * W, 0.225 * W, e);
  const h = lerp(0.99 * H, 0.62 * H, EG.sineInOut(q(lf, 26, 32)));
  const rad = lerp(0, 0.04 * W, e);
  const whipT = q(lf, 64, 42);
  const whip = -sg * 1.37 * W * EG.inCubic(whipT);
  const blur = 12 * EG.inCubic(whipT);
  const spacing = 0.225 * W + 0.04 * W;
  const scaleTxt = w / (0.98 * W);
  const w1 = measure(spec.word, FS, 400, sans);
  const w2 = measure(spec.word2, FS, 400, sans);
  const gap = 0.3 * FS;
  const vis = w1 + EG.quartOut(q(lf, 8, 25)) * (gap + w2);
  const s0 = rtl ? vis / 2 : -vis / 2; // start edge relative to the tile centre
  return (
    <Layer style={{filter: blurCss(blur)}}>
      <Layer style={{transform: `translateX(${whip.toFixed(1)}px)`}}>
        {Array.from({length: n}, (_, i) => {
          if (i === 1) return null;
          const o = q(lf, 34, 14);
          return (
            <div key={i} style={{position: 'absolute', left: W / 2 + (i - 1) * spacing * (rtl ? -1 : 1) - 0.1125 * W, top: H / 2 - 0.31 * H, width: 0.225 * W, height: 0.62 * H, borderRadius: 0.04 * W, background: mix(pal.bg, '#ffffff', 0.7), boxShadow: '0 24px 60px rgba(0,0,0,0.10)', opacity: o, transform: `scale(${lerp(0.9, 1, o).toFixed(3)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Glyph i={i + 2} size={0.12 * W} color={pal.accent} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: W / 2 - w / 2, top: H / 2 - h / 2, width: w, height: h, borderRadius: rad, background: pal.accent, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, transform: `scale(${scaleTxt.toFixed(4)})`}}>
            <div style={{position: 'absolute', left: s0 + (rtl ? -w1 / 2 : w1 / 2), top: 0, transform: 'translate(-50%, -50%)', fontFamily: sans, fontSize: FS, fontWeight: 400, color: pal.onAccent, whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr'}}>{spec.word}</div>
            {lf >= 8 ? <div style={{position: 'absolute', left: s0 + (rtl ? -(w1 + gap + w2 / 2) : w1 + gap + w2 / 2), top: 0, transform: 'translate(-50%, -50%)', fontFamily: sans, fontSize: FS, fontWeight: 400, color: pal.onAccent, whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr', ...sweepMask(q(lf, 8, 16), rtl)}}>{spec.word2}</div> : null}
          </div>
        </div>
      </Layer>
    </Layer>
  );
};

/** WREATH (64 f): a ring of n small icon tiles reflows around one word (accent → ink), the ring rotates 25° on quad.out
 *  (44 f) and fades over the last 12 f. */
export const Wreath: React.FC<{lf: number; spec: BS<'wreath'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const n = spec.n ?? 28;
  const rot = 25 * sg * EG.outQuad(q(lf, 0, 44));
  const fade = 1 - q(lf, 52, 12);
  const R = 0.36 * H;
  return (
    <Layer style={{opacity: fade}}>
      <CamBox s={1} rz={rot} cx={W / 2} cy={H / 2}>
        {Array.from({length: n}, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          const e = EG.outExpo(q(lf, (i % 7) * 1.5, 24));
          const r = R * lerp(1.7, 1, e);
          return (
            <div key={i} style={{position: 'absolute', left: W / 2 + Math.cos(a) * r - 56, top: H / 2 + Math.sin(a) * r - 56, width: 112, height: 112, borderRadius: 26, background: mix(pal.bg, '#ffffff', 0.7), boxShadow: '0 10px 30px rgba(0,0,0,0.10)', opacity: clamp(e * 3), transform: `rotate(${(-rot).toFixed(2)}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Glyph i={i} size={62} color={pal.accent} />
            </div>
          );
        })}
      </CamBox>
      <div style={{position: 'absolute', left: 0, top: H / 2, width: W, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: sans, fontWeight: 400, fontSize: FS * 0.8, lineHeight: 1.2, color: dry(lf, 0, pal.accent, pal.ink, 30), direction: rtl ? 'rtl' : 'ltr'}}>{spec.word}</div>
    </Layer>
  );
};
