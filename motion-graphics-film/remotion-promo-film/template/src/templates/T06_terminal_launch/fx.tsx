/* T06 screen-space FX: the ground (near-black + a soft accent-family glow at top centre + faint dot grid), the RGB
   edge-halo glitch wrapper (R06 S9: the fringes are LOCAL edge halos ≈ 20–100 px wide — two blurred, tinted,
   offset copies of the layer in screen blend — plus a panel tint, slice displacement and a small channel split;
   the global R–B shift stays ≈ 1–3 px) and the glowing CRT line. */
import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {alpha, clamp, rnd} from '../../engine/ease';
import {useT06} from './ctx';

export const Ground: React.FC<{f: number; cam?: {x: number; y: number; s: number}}> = ({f, cam}) => {
  const {pal} = useT06();
  const breathe = 0.92 + 0.08 * Math.sin(f / 90);
  // the dot grid is a far plane (parallax 0.6) of the active camera: pushes and pans move it
  const p = 0.6;
  const s = cam ? Math.pow(cam.s, p) : 1;
  const size = 24 * s;
  const ox = cam ? -(cam.x - 960) * p * s : 0;
  const oy = cam ? -(cam.y - 540) * p * s : 0;
  const mod = (v: number) => ((v % size) + size) % size;
  return (
    <AbsoluteFill style={{background: pal.bg}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 46% 42% at 50% 6%, ${pal.glow} 0%, ${alpha(pal.glow, 0.55)} 38%, ${alpha(pal.bg, 0)} 100%)`, opacity: breathe}} />
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${alpha(pal.ink, 0.045)} 1px, transparent 1.3px)`, backgroundSize: `${size.toFixed(2)}px ${size.toFixed(2)}px`, backgroundPosition: `${mod(960 + ox).toFixed(2)}px ${mod(540 + oy).toFixed(2)}px`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 75% at 50% 45%, transparent 55%, ${alpha('#000000', 0.55)} 100%)`}} />
    </AbsoluteFill>
  );
};

/** colour matrix that keeps channels `keep` and pulls the pixel toward `color`×luminance by t (content-only tint:
 *  R06 f1036 the panels go magenta during the big glitch; transparent pixels stay transparent) */
const tintMatrix = (color: string, t: number, keep: [number, number, number]) => {
  const n = parseInt(color.slice(1), 16);
  const c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const lum = [0.3, 0.55, 0.15];
  const rows = [0, 1, 2].map((i) => {
    const id = [0, 1, 2].map((j) => (i === j ? 1 - t : 0) + t * 1.6 * c[i] * lum[j]);
    return [...id.map((v) => v * keep[i]), 0, 0].join(' ');
  });
  return `${rows.join('  ')}  0 0 0 1 0`;
};

/** the layer's silhouette (alpha) in one colour, blurred — R06's edge halos: panels and text glow in the fringe colour where the offset copy sticks out */
const TintFilter: React.FC<{id: string; color: string; blur: number}> = ({id, color, blur}) => {
  const n = parseInt(color.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  return (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 0.85 0`} />
      {blur > 0 ? <feGaussianBlur stdDeviation={blur} /> : null}
    </filter>
  );
};

/**
 * Glitch wrapper. `k` 0…1 (the plan's envelope), `halo` px offset of the edge halos at k = 1, `split` px of the
 * chromatic fringe, `slices` displaced bands. Built WITHOUT blending the content itself (a screen-blended content
 * layer strobed the luma on some frames — judge r1): blurred silhouettes in the fringe pair sit UNDER the sharp layer
 * and show only where they stick out (edge halos, R06 S9), sharp silhouettes offset ±split px give the chromatic
 * fringe, the content gets a colour tint through a filter. Children are drawn up to 5× — only on glitch frames.
 */
export const GlitchWrap: React.FC<{k: number; f: number; halo?: number; split?: number; slices?: number; tint?: number; seed?: number; children: React.ReactNode}> = ({
  k,
  f,
  halo = 26,
  split = 3,
  slices = 4,
  tint = 0.28,
  seed = 1,
  children,
}) => {
  const {pal} = useT06();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (k < 0.02) return <AbsoluteFill>{children}</AbsoluteFill>;
  const o = halo * k;
  const sp = split * k;
  const step = Math.floor(f / 2);
  const bands: React.ReactNode[] = [];
  if (k > 0.45) {
    for (let i = 0; i < slices; i++) {
      const y0 = rnd(seed * 31 + i * 7 + step) * 1080;
      const h = 10 + 60 * rnd(seed * 17 + i * 3 + step);
      const dx = (rnd(seed * 11 + i * 5 + step) - 0.5) * 2 * (18 + 40 * k);
      bands.push(
        <AbsoluteFill key={`b${i}`} style={{clipPath: `inset(${y0.toFixed(0)}px 0 ${Math.max(0, 1080 - y0 - h).toFixed(0)}px 0)`, transform: `translateX(${dx.toFixed(1)}px)`}}>
          {children}
        </AbsoluteFill>,
      );
    }
  }
  const haloO = Math.min(0.75, k * 0.9);
  const splitO = Math.min(0.9, k * 1.4);
  return (
    <AbsoluteFill style={{isolation: 'isolate'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <TintFilter id={`${uid}a`} color={pal.fringeA} blur={6 + 12 * k} />
        <TintFilter id={`${uid}b`} color={pal.fringeB} blur={6 + 12 * k} />
        <TintFilter id={`${uid}sa`} color={pal.fringeA} blur={0} />
        <TintFilter id={`${uid}sb`} color={pal.fringeB} blur={0} />
        <filter id={`${uid}t`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={tintMatrix(pal.fringeA, tint * k, [1, 1, 1])} />
        </filter>
      </svg>
      {/* edge halos: blurred silhouettes, fringe A left / fringe B right, under the content */}
      <AbsoluteFill style={{filter: `url(#${uid}a)`, transform: `translateX(${(-o).toFixed(1)}px)`, opacity: haloO}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{filter: `url(#${uid}b)`, transform: `translateX(${o.toFixed(1)}px)`, opacity: haloO}}>{children}</AbsoluteFill>
      {/* chromatic fringe: sharp silhouettes offset ±split */}
      {sp > 0.4 ? <AbsoluteFill style={{filter: `url(#${uid}sa)`, transform: `translateX(${(-sp).toFixed(1)}px)`, opacity: splitO}}>{children}</AbsoluteFill> : null}
      {sp > 0.4 ? <AbsoluteFill style={{filter: `url(#${uid}sb)`, transform: `translateX(${sp.toFixed(1)}px)`, opacity: splitO}}>{children}</AbsoluteFill> : null}
      {/* the content, tinted (R06 f1036: the panels go magenta) */}
      <AbsoluteFill style={{filter: `url(#${uid}t)`}}>{children}</AbsoluteFill>
      {bands}
    </AbsoluteFill>
  );
};

/** the glowing CRT line (screen px): centre (x, y), width w, thickness h */
export const CrtLine: React.FC<{x?: number; y: number; w: number; h?: number; o?: number}> = ({x = 960, y, w, h = 3, o = 1}) => {
  const {pal} = useT06();
  if (o <= 0 || w <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: h,
        background: `linear-gradient(90deg, ${alpha(pal.accent, 0.2)}, ${pal.accent} 12%, ${pal.accent} 88%, ${alpha(pal.accent, 0.2)})`,
        opacity: o,
        boxShadow: `0 0 8px ${pal.accent}, 0 0 24px ${alpha(pal.accent, 0.5)}`,
      }}
    />
  );
};

/** fine film grain (seeded per frame) — keeps flat dark holds alive */
export const Grain: React.FC<{f: number; amount?: number}> = ({f, amount = 0.05}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const seed = f % 211;
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: amount, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
        <filter id={`${uid}n`}>
          <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1920} height={1080} filter={`url(#${uid}n)`} />
      </svg>
      {/* a faint luminous grain on the blacks (overlay does nothing on near-black) */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 0.028, pointerEvents: 'none'}}>
        <filter id={`${uid}m`}>
          <feTurbulence type="fractalNoise" baseFrequency={1.3} numOctaves={1} seed={(seed * 7) % 211} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1920} height={1080} filter={`url(#${uid}m)`} />
      </svg>
    </>
  );
};

export const FadeBlack: React.FC<{f: number; from: number; to: number}> = ({f, from, to}) => {
  if (f < from) return null;
  const q = clamp((f - from) / Math.max(1, to - from));
  // R06 end: luma 20.8 → 1.2 in 30 f @30, cubic.in
  return <AbsoluteFill style={{background: '#000000', opacity: q * q * q}} />;
};
