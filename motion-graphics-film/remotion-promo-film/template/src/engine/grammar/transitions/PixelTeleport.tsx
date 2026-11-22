/* Pixel teleport (R06 S5): the element floods to one colour in 4 f, breaks into N×M squares that travel to the
   destination rect with a per-column delay 0–12 f (reading order), sine in-out over 30–42 f, then the new element
   is revealed in 11 f. One SVG layer (≤ 600 rects is cheap); seeded.
   Layers: `ground` (the scene without the element — stays), `element` (the source, gone after the flood), `to`
   (the destination element, revealed at the end). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DIR, H, W} from '../../../brand';
import {clamp, lerp, rnd} from '../../ease';
import {useStepped, useStyle} from '../../style-context';
import type {Rect} from '../../transitions';
import {EG} from '../easings';

export const PIXEL_DUR = 4 + 12 + 42 + 11;

export const PixelTeleport: React.FC<{
  at: number;
  a: Rect;
  b: Rect;
  cols?: number;
  rows?: number;
  color?: string;
  ground?: React.ReactNode;
  element?: React.ReactNode;
  to?: React.ReactNode;
  seed?: number;
  flood?: number;
  maxDelay?: number;
  travel?: [number, number];
  reveal?: number;
}> = ({at, a, b, cols = 16, rows = 10, color, ground, element, to, seed = 1, flood = 4, maxDelay = 12, travel = [30, 42], reveal = 11}) => {
  const S = useStyle();
  const f = useStepped();
  const t = f - at;
  const c = color ?? S.palette.accent;
  const end = flood + maxDelay + travel[1];
  const clipA = `inset(${a.y}px ${W - a.x - a.w}px ${H - a.y - a.h}px ${a.x}px round ${a.r}px)`;
  const rtl = DIR === 'rtl';
  const rects: React.ReactNode[] = [];
  if (t >= flood) {
    const cwA = a.w / cols;
    const chA = a.h / rows;
    const cwB = b.w / cols;
    const chB = b.h / rows;
    const op = t > end - 4 ? 1 - clamp((t - (end - 4)) / reveal) : 1;
    for (let i = 0; i < cols && op > 0; i++) {
      const col = rtl ? cols - 1 - i : i;
      const d = (maxDelay * i) / Math.max(1, cols - 1);
      for (let j = 0; j < rows; j++) {
        const T = lerp(travel[0], travel[1], rnd(seed * 97 + col * 13 + j * 7));
        const q = EG.sineInOut(clamp((t - flood - d) / T));
        const cw = lerp(cwA, cwB, q);
        const ch = lerp(chA, chB, q);
        const x = lerp(a.x + col * cwA, b.x + col * cwB, q);
        const y = lerp(a.y + j * chA, b.y + j * chB, q) - Math.sin(Math.PI * q) * 40 * rnd(seed + col * 3 + j);
        const s = 1 - 0.35 * Math.sin(Math.PI * q);
        rects.push(<rect key={`${col}-${j}`} x={x + (cw * (1 - s)) / 2} y={y + (ch * (1 - s)) / 2} width={cw * s + 0.6} height={ch * s + 0.6} fill={c} opacity={op} />);
      }
    }
  }
  const fo = clamp(t / flood);
  const rv = clamp((t - (end - 4)) / reveal);
  return (
    <AbsoluteFill>
      {ground}
      {element && t < flood ? (
        <AbsoluteFill>
          {element}
          {t >= 0 ? <AbsoluteFill style={{clipPath: clipA, background: c, opacity: fo}} /> : null}
        </AbsoluteFill>
      ) : null}
      {to && rv > 0 ? <AbsoluteFill style={{opacity: rv}}>{to}</AbsoluteFill> : null}
      {rects.length ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          {rects}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
