/* Scatter-assemble (R07 S10): words fly in from ±12 % W / ±8 % H, rotated ±25°, at 0.4 opacity, and land in their
   slots on a spring (k200 d16), 1 f apart. WHOLE words only (Arabic shaping intact), laid out in reading order
   with measure() (render inside FontGate). */
import React from 'react';
import {DIR, H, W} from '../../../brand';
import {measure} from '../../core';
import {clamp, hasArabic, lerp, rnd} from '../../ease';
import {familyOf, useStepped, useStyle} from '../../style-context';
import {springP} from '../springs';

export const SCATTER_DUR = 30;
const CFG = {stiffness: 200, damping: 16, mass: 1};

export const ScatterAssemble: React.FC<{at: number; words: string[]; x?: number; y?: number; size?: number; weight?: number; font?: string; color?: string; seed?: number; stagger?: number; gap?: number}> = ({
  at,
  words,
  x = W / 2,
  y = H / 2,
  size = 110,
  weight,
  font,
  color,
  seed = 1,
  stagger = 1,
  gap = 0.28,
}) => {
  const S = useStyle();
  const f = useStepped();
  const fam = font ?? familyOf(S);
  const wt = weight ?? S.type.key;
  const rtl = hasArabic(words.join(' ')) || DIR === 'rtl';
  const widths = words.map((w) => measure(w, size, wt, fam));
  const total = widths.reduce((a, b) => a + b, 0) + gap * size * (words.length - 1);
  let cursor = rtl ? x + total / 2 : x - total / 2;
  return (
    <>
      {words.map((w, i) => {
        const left = rtl ? cursor - widths[i] : cursor;
        cursor = rtl ? cursor - widths[i] - gap * size : cursor + widths[i] + gap * size;
        const t0 = at + i * stagger;
        if (f < t0) return null;
        const k = springP(f, t0, CFG);
        const ox = (rnd(seed * 7 + i) - 0.5) * 2 * 0.12 * W;
        const oy = (rnd(seed * 13 + i) - 0.5) * 2 * 0.08 * H;
        const rot = (rnd(seed * 19 + i) - 0.5) * 2 * 25;
        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left,
              top: y - size * 0.7,
              fontFamily: fam,
              fontSize: size,
              fontWeight: wt,
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
              direction: hasArabic(w) ? 'rtl' : 'ltr',
              color: color ?? S.palette.ink,
              transform: `translate(${(ox * (1 - k)).toFixed(1)}px, ${(oy * (1 - k)).toFixed(1)}px) rotate(${(rot * (1 - k)).toFixed(2)}deg)`,
              opacity: lerp(0.4, 1, clamp(k)),
              filter: k < 0.7 ? `blur(${((0.7 - k) * 10).toFixed(2)}px)` : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </>
  );
};
