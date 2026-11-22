/* Shapes & paths — the instruments of flat-vector, line-art, organic, data and collage styles. All frame-pure:
   geometry derives from the (stepped) frame; noise is seeded (@remotion/noise), never Math.random.
   Coordinates are in the 1920×1080 world (each component draws a full-frame SVG), so they sit inside <Cam> like any
   other layer. Colours default to the style palette. */
import React from 'react';
import {evolvePath, interpolatePath} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {makeCircle, makePolygon, makeRect, makeStar, makeTriangle} from '@remotion/shapes';
import {H, W} from '../brand';
import {clamp, rnd} from './ease';
import {useStepped, useStyle} from './style-context';

export {makeCircle, makePolygon, makeRect, makeStar, makeTriangle};
export type ShapeInfo = ReturnType<typeof makeCircle>;

const FULL: React.CSSProperties = {position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'};

/** a stroke that draws itself: p 0→1 along the path's length (evolvePath). Use for line-art, arrows, underlines,
 *  chart lines, signatures. `d` in world coordinates. */
export const DrawPath: React.FC<{d: string; p: number; stroke?: string; width?: number; cap?: 'round' | 'butt' | 'square'; fill?: string; opacity?: number; style?: React.CSSProperties}> = ({
  d,
  p,
  stroke,
  width,
  cap = 'round',
  fill = 'none',
  opacity = 1,
  style,
}) => {
  const s = useStyle();
  if (p <= 0) return null;
  const ev = evolvePath(clamp(p), d);
  return (
    <svg width={W} height={H} style={{...FULL, ...style}}>
      <path d={d} fill={fill} stroke={stroke ?? s.palette.ink} strokeWidth={width ?? s.shape.stroke} strokeLinecap={cap} strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} opacity={opacity} />
    </svg>
  );
};

/** one filled shape morphing into another (interpolatePath handles different point counts). p 0 → a, 1 → b. */
export const MorphPath: React.FC<{a: string; b: string; p: number; fill?: string; stroke?: string; width?: number; style?: React.CSSProperties}> = ({a, b, p, fill, stroke, width, style}) => {
  const s = useStyle();
  const d = p <= 0 ? a : p >= 1 ? b : interpolatePath(p, a, b);
  return (
    <svg width={W} height={H} style={{...FULL, ...style}}>
      <path d={d} fill={fill ?? s.palette.accent} stroke={stroke} strokeWidth={stroke ? width ?? s.shape.stroke : undefined} strokeLinejoin="round" />
    </svg>
  );
};

/** closed smooth path through points (Catmull-Rom → cubic Bézier) */
export const smoothClosed = (pts: [number, number][]) => {
  const n = pts.length;
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d} Z`;
};

/** blob outline at a frame — exported so a shot can MorphPath between blobs or clip with it */
export const blobPath = (x: number, y: number, r: number, seed: number, f: number, wobble = 0.18, speed = 1, points = 9) => {
  const t = f * 0.012 * speed;
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + wobble * noise2D(seed, Math.cos(a) * 0.9 + t, Math.sin(a) * 0.9 + t * 0.7);
    pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]);
  }
  return smoothClosed(pts);
};

/** an organic, slowly breathing blob (noise2D). `fill` may be a colour or `url(#gradient)` you define yourself. */
export const Blob: React.FC<{x: number; y: number; r: number; seed: number; wobble?: number; speed?: number; fill?: string; points?: number; opacity?: number; style?: React.CSSProperties}> = ({
  x,
  y,
  r,
  seed,
  wobble = 0.18,
  speed = 1,
  fill,
  points = 9,
  opacity = 1,
  style,
}) => {
  const f = useStepped();
  const s = useStyle();
  return (
    <svg width={W} height={H} style={{...FULL, ...style}}>
      <path d={blobPath(x, y, r, seed, f, wobble, speed, points)} fill={fill ?? s.palette.accent} opacity={opacity} />
    </svg>
  );
};

/** seeded particles drifting inside a box (dust, confetti, data points, sparks). Wraps around; twinkles. */
export const Particles: React.FC<{
  n: number;
  seed: number;
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  color?: string;
  drift?: number;
  /** direction of travel in degrees (0 = right, 90 = down); default −90 (rising) */
  angle?: number;
  shape?: 'dot' | 'square' | 'ring';
  opacity?: number;
  style?: React.CSSProperties;
}> = ({n, seed, x, y, w, h, size, color, drift = 1, angle = -90, shape = 'dot', opacity = 1, style}) => {
  const f = useStepped();
  const s = useStyle();
  const col = color ?? s.palette.inkSoft;
  const ca = Math.cos((angle * Math.PI) / 180);
  const sa = Math.sin((angle * Math.PI) / 180);
  return (
    <svg width={W} height={H} style={{...FULL, ...style}}>
      {Array.from({length: n}).map((_, i) => {
        const sp = (0.4 + rnd(i * 2.3 + seed) * 1.2) * drift;
        const sz = size * (0.45 + rnd(i * 5.1 + seed) * 0.9);
        const wob = Math.sin(f / (30 + rnd(i + seed) * 40) + i) * size * 1.5;
        const px = x + ((((rnd(i * 7.7 + seed) * w + f * sp * ca + wob * -sa) % w) + w) % w);
        const py = y + ((((rnd(i * 3.9 + seed) * h + f * sp * sa + wob * ca) % h) + h) % h);
        const tw = 0.55 + 0.45 * Math.sin(f / (14 + rnd(i * 1.3 + seed) * 20) + i * 1.7);
        // fade near the box edges so wrapping never pops
        const edge = clamp(Math.min(px - x, x + w - px, py - y, y + h - py) / (size * 6));
        const o = opacity * tw * edge;
        if (shape === 'square') return <rect key={i} x={px - sz / 2} y={py - sz / 2} width={sz} height={sz} fill={col} opacity={o} transform={`rotate(${(f * sp * 2 + i * 40) % 360} ${px} ${py})`} />;
        if (shape === 'ring') return <circle key={i} cx={px} cy={py} r={sz / 2} fill="none" stroke={col} strokeWidth={Math.max(1.5, sz * 0.18)} opacity={o} />;
        return <circle key={i} cx={px} cy={py} r={sz / 2} fill={col} opacity={o} />;
      })}
    </svg>
  );
};

/** film / paper grain: SVG turbulence whose seed changes with the stepped frame (live, never a frozen plate).
 *  amount 0…1 (default style.texture.grain; 0.03 = barely there, 0.12 = print, 0.25 = heavy); size = grain scale. */
export const Grain: React.FC<{amount?: number; size?: number; blend?: React.CSSProperties['mixBlendMode']; every?: number}> = ({amount, size = 1, blend = 'overlay', every}) => {
  const s = useStyle();
  const f = useStepped(every ?? Math.max(2, s.motion.stepped));
  const a = amount ?? s.texture.grain;
  if (a <= 0) return null;
  const id = `grain${Math.round(size * 100)}_${f}`;
  return (
    <svg width={W} height={H} style={{...FULL, opacity: clamp(a * 4), mixBlendMode: blend}}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={(0.8 / size).toFixed(3)} numOctaves={2} seed={(f * 7) % 997} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};

/** squash & stretch for a moving body: stretch along the motion by speed (px/frame), squash on impact (0…1).
 *  Volume is preserved (sx · sy = 1). Returns [sx, sy] for a vertical move — swap for horizontal. */
export const squash = (vy: number, impact = 0, k = 0.012, max = 0.4): [number, number] => {
  const st = Math.min(max, Math.abs(vy) * k) - clamp(impact) * 0.35;
  const sy = 1 + st;
  return [1 / sy, sy];
};

/** draw a @remotion/shapes shape (makeStar(...), makePolygon(...)) centred at (x, y) */
export const ShapePath: React.FC<{shape: ShapeInfo; x: number; y: number; fill?: string; stroke?: string; width?: number; rotate?: number; scale?: number; opacity?: number; style?: React.CSSProperties}> = ({
  shape,
  x,
  y,
  fill,
  stroke,
  width,
  rotate = 0,
  scale = 1,
  opacity = 1,
  style,
}) => {
  const s = useStyle();
  return (
    <svg
      width={shape.width}
      height={shape.height}
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      style={{position: 'absolute', left: x - shape.width / 2, top: y - shape.height / 2, overflow: 'visible', transform: `rotate(${rotate}deg) scale(${scale})`, transformOrigin: '50% 50%', opacity, ...style}}
    >
      <path d={shape.path} fill={fill ?? s.palette.accent} stroke={stroke} strokeWidth={stroke ? width ?? s.shape.stroke : undefined} strokeLinejoin="round" />
    </svg>
  );
};
