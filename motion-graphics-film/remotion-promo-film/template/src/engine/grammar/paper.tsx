/* a15 · Paper / sticker / collage kit (R09): die-cut stickers with a white border, tape, whole-word handwriting,
   boiling doodles, stamps, textured paper grounds. Collage moves on twos/threes (useStepped) while particles run on
   ones. Arabic handwriting is revealed by WHOLE WORDS (never letters). */
import React, {CSSProperties, useId} from 'react';
import {H, W} from '../../brand';
import {alpha, clamp, hasArabic, rnd} from '../ease';
import {familyOf, useStepped, useStyle} from '../style-context';
import {measure} from '../core';
import {EG} from './easings';
import {springP} from './springs';

const sid = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '');

/** die-cut sticker: a white border grown from the content's alpha (feMorphology dilate + white flood) + a hard-ish
 *  paper shadow (8 px, 20 %). Wrap any content (image, text, shape). */
export const Sticker: React.FC<{border?: number; shadow?: number; rot?: number; color?: string; children: React.ReactNode; style?: CSSProperties}> = ({border = 8, shadow = 8, rot = 0, color = '#FFFFFF', children, style}) => {
  const id = `stk${sid(useId())}`;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg)`, filter: `url(#${id})`, ...style}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius={border} result="grow" />
          <feFlood floodColor={color} result="white" />
          <feComposite in="white" in2="grow" operator="in" result="rim" />
          <feOffset in="grow" dx={shadow * 0.6} dy={shadow} result="sh0" />
          <feFlood floodColor="rgba(0,0,0,0.2)" result="shc" />
          <feComposite in="shc" in2="sh0" operator="in" result="sh" />
          <feMerge>
            <feMergeNode in="sh" />
            <feMergeNode in="rim" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      {children}
    </div>
  );
};

/** a strip of tape with torn ends (seeded) */
export const Tape: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; color?: string; seed?: number}> = ({x, y, w = 180, h = 46, rot = -6, color = 'rgba(245,238,214,0.82)', seed = 1}) => {
  const teeth = 6;
  const pts: string[] = [];
  for (let i = 0; i <= teeth; i++) pts.push(`${(4 * rnd(seed + i)).toFixed(1)}px ${((i / teeth) * 100).toFixed(1)}%`);
  for (let i = teeth; i >= 0; i--) pts.push(`calc(100% - ${(4 * rnd(seed * 3 + i)).toFixed(1)}px) ${((i / teeth) * 100).toFixed(1)}%`);
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, background: color, clipPath: `polygon(${pts.join(', ')})`, boxShadow: '0 2px 6px rgba(0,0,0,0.12)'}} />;
};

/** handwriting by WHOLE WORDS (Arabic-safe): each word lands every `every` frames with a small seeded tilt and a
 *  2-frame ink bloom; anchored at x = the reading-start edge */
export const Handwrite: React.FC<{text: string; at: number; x: number; y: number; size?: number; every?: number; color?: string; font?: string; weight?: number; seed?: number}> = ({text, at, x, y, size = 64, every = 7, color, font, weight = 700, seed = 1}) => {
  const S = useStyle();
  const f = useStepped();
  const fam = font ?? familyOf(S);
  const rtl = hasArabic(text);
  const words = text.split(/\s+/).filter(Boolean);
  const gap = size * 0.28;
  let cursor = x;
  return (
    <>
      {words.map((wd, i) => {
        const w = measure(wd, size, weight, fam);
        const left = rtl ? cursor - w : cursor;
        cursor = rtl ? cursor - w - gap : cursor + w + gap;
        const t = f - (at + i * every);
        if (t < 0) return null;
        const k = clamp(t / 3);
        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left,
              top: y - size * 0.7,
              fontFamily: fam,
              fontSize: size,
              fontWeight: weight,
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
              direction: rtl ? 'rtl' : 'ltr',
              color: color ?? S.palette.ink,
              opacity: k,
              transform: `rotate(${((rnd(seed + i) - 0.5) * 4).toFixed(2)}deg) scale(${(1.06 - 0.06 * k).toFixed(3)})`,
              filter: t < 2 ? 'blur(1px)' : undefined,
            }}
          >
            {wd}
          </span>
        );
      })}
    </>
  );
};

/** an open smooth path through points (Catmull-Rom → cubic Bézier) */
export const smoothOpen = (pts: [number, number][]) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

/** a hand-drawn doodle: points jittered ±`jitter` px, re-seeded every `boil` frames (line boil), drawn on by `p` */
export const Doodle: React.FC<{pts: [number, number][]; p: number; jitter?: number; boil?: number; seed?: number; stroke?: string; width?: number}> = ({pts, p, jitter = 3, boil = 3, seed = 1, stroke, width = 6}) => {
  const S = useStyle();
  const f = useStepped();
  const b = Math.floor(f / Math.max(1, boil));
  const jp = pts.map(([x, y], i) => [x + (rnd(seed * 7 + i * 13 + b * 3.1) - 0.5) * 2 * jitter, y + (rnd(seed * 11 + i * 17 + b * 5.3) - 0.5) * 2 * jitter] as [number, number]);
  const d = smoothOpen(jp);
  if (p <= 0) return null;
  // dash-draw by length estimate (polyline length × 1.05)
  let len = 0;
  for (let i = 1; i < jp.length; i++) len += Math.hypot(jp[i][0] - jp[i - 1][0], jp[i][1] - jp[i - 1][1]);
  len *= 1.05;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
      <path d={d} fill="none" stroke={stroke ?? S.palette.ink} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} ${len}`} strokeDashoffset={len * (1 - clamp(p))} />
    </svg>
  );
};

/** a rubber stamp: 2× → 1 in 4 f (STAMP spring) + impact rebound, tilted, ringed */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; rot?: number; size?: number; color?: string; font?: string}> = ({text, at, x, y, rot = -4, size = 56, color, font}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < at) return null;
  const k = springP(f, at, 'STAMP');
  const sc = 2 - k;
  const c = color ?? S.palette.accent;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc.toFixed(4)})`,
        padding: `${size * 0.18}px ${size * 0.45}px`,
        border: `${Math.max(3, size * 0.07)}px solid ${c}`,
        borderRadius: size * 0.16,
        color: c,
        fontFamily: font ?? familyOf(S),
        fontSize: size,
        fontWeight: 800,
        whiteSpace: 'nowrap',
        opacity: clamp(k * 4) * 0.92,
        mixBlendMode: 'multiply',
        direction: hasArabic(text) ? 'rtl' : 'ltr',
      }}
    >
      {text}
    </div>
  );
};

/** textured paper ground — static fibres (paper does not move), seeded mottling; 'watercolour' adds soft blotches */
export const PaperBG: React.FC<{kind?: 'white' | 'kraft' | 'watercolour'; seed?: number; tint?: string; style?: CSSProperties}> = ({kind = 'white', seed = 7, tint, style}) => {
  const id = `pap${sid(useId())}`;
  const base = kind === 'kraft' ? '#CBB08A' : '#F5F1E8';
  return (
    <div style={{position: 'absolute', inset: 0, background: base, overflow: 'hidden', ...style}}>
      {kind === 'watercolour'
        ? [0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${(10 + 70 * rnd(seed + i)).toFixed(1)}%`,
                top: `${(10 + 60 * rnd(seed * 3 + i)).toFixed(1)}%`,
                width: 520 + 300 * rnd(seed * 5 + i),
                height: 380 + 260 * rnd(seed * 7 + i),
                borderRadius: '46% 54% 48% 52%',
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(circle at 45% 40%, ${alpha(tint ?? '#9DB7D5', 0.35)}, ${alpha(tint ?? '#9DB7D5', 0.05)} 70%, rgba(0,0,0,0) 72%)`,
                filter: 'blur(6px)',
              }}
            />
          ))
        : null}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.6}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves={3} seed={seed} result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 0.62" result="mottle" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves={2} seed={seed + 3} result="fb" />
          <feColorMatrix in="fb" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 0.84" result="fibre" />
          <feMerge>
            <feMergeNode in="mottle" />
            <feMergeNode in="fibre" />
          </feMerge>
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} opacity={0.28} />
      </svg>
    </div>
  );
};

/** paper timing helpers: a cut-out slap on twos (R09 torn-edge rise 4 f @30), expoOut */
export const slap = (f: number, at: number, dur = 8) => EG.outExpo(clamp((f - at) / Math.max(1, dur)));
