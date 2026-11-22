/* Optional devices (from a film that reached "reference level" in independent review) — devices, not a style.
   All frame-pure; colours and font come from the style (override per call). Every one has a paid lesson baked in. */
import React from 'react';
import {DIR, E, alpha, clamp, familyOf, mixA, pr, rnd, useStepped, useStyle} from './core';

/** weight ladder for a word that "evolves" on screen (400 → 500 → 700 → 800 every `step` frames) */
export const evolveW = (f: number, at: number, step = 5) => (f < at ? 400 : [400, 500, 700, 800][Math.min(3, Math.floor((f - at) / step))]);

/** a giant word filled with moving material (see engine/tex.ts) + glow. `tex` = textTexture(lines, …).
 *  Keep the texture subtle (multiply, 0.85) so the silhouette reads at phone size. */
export const TexWord: React.FC<{
  t: string;
  at: number;
  x: number;
  y: number;
  size: number;
  tex: string;
  base?: string;
  glow?: string;
  enter?: number;
  from?: number;
  exitAt?: number;
  exitDur?: number;
}> = ({t, at, x, y, size, tex, base, glow, enter = 22, from = 4.5, exitAt, exitDur = 12}) => {
  const S = useStyle();
  const P = S.palette;
  const f = useStepped();
  if (f < at) return null;
  const p = pr(f, at, at + enter, E.expo);
  const ex = exitAt === undefined ? 0 : pr(f, exitAt, exitAt + exitDur, E.in);
  if (ex >= 1) return null;
  const sc = (from + (1 - from) * p) * (1 + ex * 0.5);
  const blur = (1 - p) * 26 + ex * 18;
  const style: React.CSSProperties = {
    position: 'absolute',
    left: x,
    top: y,
    transform: `translate(-50%, -58%) scale(${sc})`,
    fontFamily: familyOf(S),
    fontWeight: S.type.key,
    fontSize: size,
    lineHeight: 1.3,
    whiteSpace: 'nowrap',
    direction: DIR,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    opacity: clamp(p * 1.5) * (1 - ex),
    filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
  };
  return (
    <div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 ${size * 0.12}px ${glow ?? alpha(P.accent, 0.55)})`}}>
      <div style={{...style, backgroundImage: base ?? `linear-gradient(180deg, ${P.onDark} 0%, ${mixA(P.onDark, P.accent, 0.25)} 100%)`}}>{t}</div>
      <div style={{...style, backgroundImage: tex, backgroundSize: '1100px 700px', backgroundPosition: `${f * 0.8}px ${-f * 2.6}px`, mixBlendMode: 'multiply', opacity: (style.opacity as number) * 0.85}}>{t}</div>
    </div>
  );
};

/** outlined words at two depths drifting toward camera (the "noise" of a topic). `g` = global frame so the field is
 *  continuous across cuts; `kick` = extra travel in frames injected on beats (the field SURGES with each punch).
 *  PAID LESSON: camera moves over a smooth ground barely register as motion — a field that surges on the beat does. */
export const OutlineField: React.FC<{words: string[]; g: number; kick?: number; o?: number; alpha?: [number, number]; color?: string}> = ({words, g, kick = 0, o = 1, alpha: al = [0.13, 0.1], color}) => {
  const S = useStyle();
  const col = color ?? S.palette.onDark;
  const gg = g + kick;
  const layer = (depth: number, n: number, size: number, speed: number, seed: number, a: number) =>
    Array.from({length: n}).map((_, i) => {
      const bx = (rnd(i * 3.7 + seed) * 2600 - 340 - gg * speed * (0.6 + rnd(i + seed) * 0.8)) % 2600;
      const x = bx < -340 ? bx + 2600 : bx;
      const y = 120 + rnd(i * 9.1 + seed) * 860;
      const sc = 1 + depth * 0.0022 * gg;
      return (
        <div
          key={`${seed}-${i}`}
          style={{
            position: 'absolute',
            left: 960 + (x - 960) * sc,
            top: 540 + (y - 540) * sc,
            transform: `translate(-50%, -50%) scale(${sc})`,
            fontFamily: familyOf(S),
            fontWeight: S.type.key,
            fontSize: size,
            whiteSpace: 'nowrap',
            color: alpha(col, a * 0.25),
            WebkitTextStroke: `2.5px ${alpha(col, a)}`,
            filter: depth > 1 ? `blur(${1.5 + depth}px)` : undefined,
            direction: DIR,
          }}
        >
          {words[(i + seed) % words.length]}
        </div>
      );
    });
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {layer(0.6, 9, 150, 1.6, 1, al[0])}
      {layer(3.6, 5, 420, 6.2, 7, al[1])}
    </div>
  );
};

/** a static outline-word field in screen positions (e.g. under a callback line). Render the SAME component on the
 *  last frames of the previous shot (f negative) to carry a colour fill into this shot without a flat frame. */
export const CarryField: React.FC<{words: string[]; f: number; color?: string; fill?: string}> = ({words, f, color, fill}) => {
  const S = useStyle();
  return (
    <>
      {words.map((t, i) => (
        <div
          key={t + i}
          style={{
            position: 'absolute',
            left: 260 + i * 360 - f * (0.8 + i * 0.25),
            top: 220 + ((i * 197) % 640),
            transform: 'translate(-50%,-50%)',
            fontFamily: familyOf(S),
            fontWeight: S.type.key,
            fontSize: 200 + (i % 2) * 120,
            color: fill ?? alpha(S.palette.onDark, 0.03),
            WebkitTextStroke: `2.5px ${color ?? alpha(S.palette.accent, 0.16)}`,
            whiteSpace: 'nowrap',
            direction: DIR,
          }}
        >
          {t}
        </div>
      ))}
    </>
  );
};

/** roll position for SpokenPills. The SPOKEN steps snap in 8 frames (expo) so the new pill is sharp ON its word;
 *  later "flood" steps overlap with 12-frame eases. */
export const pillIdx = (fr: number, steps: number[], spoken = 2) => {
  let idx = 0;
  for (let i = 1; i < steps.length; i++) idx += i <= spoken ? pr(fr, steps[i], steps[i] + 8, E.expo) : pr(fr, steps[i], steps[i] + 12, E.inOutS);
  return idx;
};

/** vertical pill roll synced to spoken items (item i becomes active at steps[i]; steps[0] = appear). Made for a dark
 *  ground (onDark tints); the active pill fills with activeBg (default style accent) and onAccent text.
 *  PAID LESSONS: blur comes from the roll's real speed; pills that rolled UP fade out by d ≈ −1.6 so they never slide
 *  under a headline above them; the active pill pops with a small overshoot on its word. */
export const SpokenPills: React.FC<{items: string[]; steps: number[]; x: number; y: number; size: number; spoken?: number; activeBg?: string}> = ({items, steps, x, y, size, spoken = 2, activeBg}) => {
  const S = useStyle();
  const P = S.palette;
  const f = useStepped();
  const st = size * 1.62;
  const idx = pillIdx(f, steps, spoken);
  const appear = steps[0];
  const ap = pr(f, appear, appear + 16, E.expo);
  if (ap <= 0) return null;
  const vel = Math.min(1.4, Math.abs(idx - pillIdx(f - 1, steps, spoken)) * 3.2);
  const rtl = DIR === 'rtl';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
      {items.map((t, i) => {
        const d = i - idx;
        if (Math.abs(d) > 3.2 || d < -1.65) return null;
        const a = Math.abs(d);
        const act = clamp(1 - a * 1.6);
        const onset = i === 0 ? appear : steps[i];
        const pop = onset !== undefined && f >= onset ? 1 + 0.14 * Math.sin(Math.PI * clamp((f - onset) / 12)) * (1 - clamp((f - onset - 6) / 10)) : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              [rtl ? 'right' : 'left']: 0,
              top: d * st,
              transform: `translate(0, -50%) scale(${(1 - a * 0.06) * (act > 0.5 ? pop : 1)})`,
              transformOrigin: rtl ? '100% 50%' : '0% 50%',
              whiteSpace: 'nowrap',
              fontFamily: familyOf(S),
              fontSize: size,
              fontWeight: act > 0.5 ? 800 : 600,
              lineHeight: 1.2,
              padding: `${size * 0.14}px ${size * 0.5}px ${size * 0.22}px`,
              borderRadius: 999,
              color: act > 0.5 ? P.onAccent : alpha(P.onDark, 0.62 + 0.38 * act),
              background: act > 0.5 ? activeBg ?? P.accent : alpha(P.onDark, 0.1 + 0.06 * act),
              border: `${Math.max(2, size * 0.05)}px solid ${alpha(P.onDark, 0.3 + 0.7 * act)}`,
              boxShadow: act > 0.5 ? `0 12px 40px ${alpha(P.dark, 0.35)}, 0 0 ${30 * act}px ${alpha(P.onDark, 0.25 * act)}` : undefined,
              opacity: clamp(1 - a * (d < 0 ? 0.6 : 0.3)) * ap,
              filter: `blur(${(a * 1.3 + vel * 3).toFixed(2)}px)`,
              direction: DIR,
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};
