/* RGB glitch (R06 S6, R03 SM1): three channel copies split apart — offset 0 → 20 px in 11 f (inExpo), release over
   30 f — with seeded horizontal slice displacement and an optional faint matrix field (10–20 %). The whole LAYER is
   duplicated (Arabic shaping intact — never letters). `ground` 'dark' → R/G/B + screen; 'light' → C/M/Y + multiply,
   so an unsplit frame equals the original on either ground. RGBSplit = the static version (R03 8 px). */
import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {clamp, rnd} from '../../ease';
import {useStepped} from '../../style-context';
import {EG} from '../easings';

export const GLITCH_DUR = 41;

const MATS = {
  dark: ['1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
  // keep one channel, lift the others to 1 (white) so multiply only subtracts that channel's complement
  light: ['1 0 0 0 0  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0', '0 0 0 0 1  0 1 0 0 0  0 0 0 0 1  0 0 0 1 0', '0 0 0 0 1  0 0 0 0 1  0 0 1 0 0  0 0 0 1 0'],
};

export const RGBSplit: React.FC<{px: number; ground?: 'dark' | 'light'; angle?: number; children: React.ReactNode}> = ({px, ground = 'dark', angle = 0, children}) => {
  const id = `rgb${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (Math.abs(px) < 0.3) return <AbsoluteFill>{children}</AbsoluteFill>;
  const dx = Math.cos((angle * Math.PI) / 180) * px;
  const dy = Math.sin((angle * Math.PI) / 180) * px;
  const blend = ground === 'dark' ? 'screen' : 'multiply';
  return (
    // isolated, transparent group: the three channel copies recombine to the original where they overlap and
    // fringe where they don't, without painting an opaque ground over the scene
    <AbsoluteFill style={{isolation: 'isolate'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        {MATS[ground].map((m, i) => (
          <filter key={i} id={`${id}c${i}`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={m} />
          </filter>
        ))}
      </svg>
      {[-1, 0, 1].map((k, i) => (
        <AbsoluteFill key={i} style={{filter: `url(#${id}c${i})`, transform: `translate(${(k * dx).toFixed(2)}px, ${(k * dy).toFixed(2)}px)`, mixBlendMode: blend}}>
          {children}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

export const GlitchRGB: React.FC<{at: number; attack?: number; release?: number; max?: number; slices?: number; seed?: number; matrix?: number; ground?: 'dark' | 'light'; children: React.ReactNode}> = ({
  at,
  attack = 11,
  release = 30,
  max = 20,
  slices = 6,
  seed = 1,
  matrix = 0.15,
  ground = 'dark',
  children,
}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0 || t > attack + release) return <AbsoluteFill>{children}</AbsoluteFill>;
  const o = t < attack ? max * EG.inExpo(clamp(t / attack)) : max * (1 - EG.cubicOut(clamp((t - attack) / release)));
  const k = o / max;
  const bands: React.ReactNode[] = [];
  const step = Math.floor(f / 2); // slices jump on twos
  if (k > 0.25) {
    for (let i = 0; i < slices; i++) {
      const y0 = rnd(seed * 31 + i * 7 + step) * H;
      const h = 12 + 70 * rnd(seed * 17 + i * 3 + step);
      const dx = (rnd(seed * 11 + i * 5 + step) - 0.5) * 2 * o * 3;
      bands.push(
        <AbsoluteFill key={i} style={{clipPath: `inset(${y0.toFixed(0)}px 0 ${Math.max(0, H - y0 - h).toFixed(0)}px 0)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
          {children}
        </AbsoluteFill>,
      );
    }
  }
  const field: React.ReactNode[] = [];
  if (matrix > 0 && k > 0.05) {
    for (let i = 0; i < 90; i++) {
      const x = rnd(seed * 3 + i * 1.7) * W;
      const y = rnd(seed * 5 + i * 2.3 + step * 0.37) * H;
      field.push(<rect key={i} x={x} y={y} width={6 + 30 * rnd(i + step)} height={3} fill="#FFFFFF" opacity={matrix * k} />);
    }
  }
  return (
    <AbsoluteFill>
      <RGBSplit px={o} ground={ground}>
        {children}
      </RGBSplit>
      {bands}
      {field.length ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: ground === 'dark' ? 'screen' : 'difference'}}>
          {field}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
