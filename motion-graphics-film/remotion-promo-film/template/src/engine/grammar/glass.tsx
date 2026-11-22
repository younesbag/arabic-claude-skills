/* a13 · Glass & metaballs (R02: one persistent glass object that splits/merges; house-spring arrivals; lens
   refraction over content). Rules measured/decided:
   - Glass = backdrop-filter blur(14px) saturate(1.4) brightness(1.08), rim `inset 0 1.5px #fff .95`, inner glow
     `inset 0 −8px 18px #fff .35`, contact shadow `0 18px 40px −12px` (R02 SM3).
   - Goo (metaball) is used ONLY for the SHAPE (a mask/fill of the glass); content on top stays crisp.
   - backdrop-filter can be slow in headless Chromium: `mode="fallback"` draws a pre-blurred copy of the given static
     background (`bg`) clipped by the same shape — measure frame time first (budget ≤ 400 ms/frame). */
import React, {CSSProperties, useId} from 'react';
import {H, W} from '../../brand';
import {alpha, lerp} from '../ease';
import {useStyle} from '../style-context';

const sid = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '');

export const Glass: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  tint?: string;
  blur?: number;
  /** 'backdrop' (live backdrop-filter) or 'fallback' (pre-blurred copy of `bg`, for heavy scenes) */
  mode?: 'backdrop' | 'fallback';
  /** the static background under the glass, rendered at full-frame size (needed by 'fallback') */
  bg?: React.ReactNode;
  shadow?: boolean;
  children?: React.ReactNode;
  style?: CSSProperties;
}> = ({x, y, w, h, r = 36, tint = 'rgba(255,255,255,0.14)', blur = 14, mode = 'backdrop', bg, shadow = true, children, style}) => {
  const box: CSSProperties = {
    position: 'absolute',
    left: x,
    top: y,
    width: w,
    height: h,
    borderRadius: r,
    overflow: 'hidden',
    background: tint,
    boxShadow: [`inset 0 1.5px 0 rgba(255,255,255,0.95)`, `inset 0 -8px 18px rgba(255,255,255,0.35)`, shadow ? `0 18px 40px -12px rgba(0,0,0,0.45)` : ''].filter(Boolean).join(', '),
    ...(mode === 'backdrop' ? {backdropFilter: `blur(${blur}px) saturate(1.4) brightness(1.08)`, WebkitBackdropFilter: `blur(${blur}px) saturate(1.4) brightness(1.08)`} : {}),
    ...style,
  };
  return (
    <div style={box}>
      {mode === 'fallback' && bg ? (
        <div style={{position: 'absolute', left: -x, top: -y, width: W, height: H, filter: `blur(${blur}px) saturate(1.4) brightness(1.08)`, zIndex: -1}}>{bg}</div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: tint}} />
      {children}
    </div>
  );
};

export type GooBlob = {x: number; y: number; r: number};

/** metaball layer: SVG circles merged by blur + alpha threshold (feColorMatrix "… 0 0 0 28 −12"). `fill` colours the
 *  merged shape; `rim` adds a light inner edge so it reads as a glass body. Children are extra SVG nodes. */
export const GooLayer: React.FC<{blobs: GooBlob[]; std?: number; matrix?: string; fill?: string; rim?: string; opacity?: number; children?: React.ReactNode; style?: CSSProperties}> = ({
  blobs,
  std = 18,
  matrix = '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -12',
  fill,
  rim = 'rgba(255,255,255,0.85)',
  opacity = 1,
  children,
  style,
}) => {
  const S = useStyle();
  const id = `goo${sid(useId())}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity, ...style}}>
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={std} result="b" />
          <feColorMatrix in="b" type="matrix" values={matrix} result="goo" />
          <feMorphology in="goo" operator="erode" radius={3} result="inner" />
          <feComposite in="goo" in2="inner" operator="out" result="edge" />
          <feFlood floodColor={rim} result="rimC" />
          <feComposite in="rimC" in2="edge" operator="in" result="rimE" />
          <feMerge>
            <feMergeNode in="goo" />
            <feMergeNode in="rimE" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        {blobs.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={Math.max(0, b.r)} fill={fill ?? alpha(S.palette.surface, 0.85)} />
        ))}
        {children}
      </g>
    </svg>
  );
};

/** morph between two blob sets (split / merge): counts may differ — extra blobs are born from / die into the nearest
 *  blob of the other set. p 0 → a, 1 → b (drive p with a spring for the R02 wobble: SPRING.GOO / HOUSE). */
export const gooMorph = (a: GooBlob[], b: GooBlob[], p: number): GooBlob[] => {
  const n = Math.max(a.length, b.length);
  const near = (set: GooBlob[], q: GooBlob) => set.reduce((best, c) => (Math.hypot(c.x - q.x, c.y - q.y) < Math.hypot(best.x - q.x, best.y - q.y) ? c : best), set[0]);
  const out: GooBlob[] = [];
  for (let i = 0; i < n; i++) {
    const A = a[i] ?? {...near(a, b[i]), r: 0};
    const B = b[i] ?? {...near(b, a[i]), r: 0};
    out.push({x: lerp(A.x, B.x, p), y: lerp(A.y, B.y, p), r: Math.max(0, lerp(A.r, B.r, p))});
  }
  return out;
};

/** a magnifying lens over content (R02 SM3 refraction): renders `children` (the same content as under it) scaled
 *  by `mag` around (x, y) inside a circle of radius r, with a 1 px chromatic fringe and a glass rim. Children must
 *  be the full-frame content (it is re-rendered, shaping intact — never letters). `displace` (px) adds an
 *  feDisplacementMap edge stretch from a linear R/G ramp — subtle, NOT a true barrel distortion (off by default;
 *  the plan's 24 px is the R02 estimate). */
export const Lens: React.FC<{x: number; y: number; r: number; mag?: number; displace?: number; fringe?: boolean; children: React.ReactNode}> = ({x, y, r, mag = 1.18, displace = 0, fringe = true, children}) => {
  const id = `lens${sid(useId())}`;
  const map = `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><defs><radialGradient id='g'><stop offset='0' stop-color='rgb(128,128,0)'/><stop offset='1' stop-color='rgb(128,128,0)'/></radialGradient><linearGradient id='x' x1='0' x2='1'><stop offset='0' stop-color='rgb(0,0,0)'/><stop offset='1' stop-color='rgb(255,0,0)'/></linearGradient><linearGradient id='y' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='rgb(0,0,0)'/><stop offset='1' stop-color='rgb(0,255,0)'/></linearGradient></defs><rect width='256' height='256' fill='url(#x)'/><rect width='256' height='256' fill='url(#y)' style='mix-blend-mode:screen'/></svg>`,
  )}`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none'}}>
      {displace > 0 ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x={0} y={0} width="100%" height="100%" filterUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
            <feImage href={map} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="m" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={displace} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', overflow: 'hidden', filter: displace > 0 ? `url(#${id})` : undefined}}>
        <div style={{position: 'absolute', left: -(x - r), top: -(y - r), width: W, height: H, transform: `scale(${mag})`, transformOrigin: `${x}px ${y}px`}}>{children}</div>
      </div>
      {fringe ? (
        <>
          <div style={{position: 'absolute', left: x - r - 1, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: 'inset 2px 0 0 rgba(255,60,80,0.55)'}} />
          <div style={{position: 'absolute', left: x - r + 1, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: 'inset -2px 0 0 rgba(60,200,255,0.55)'}} />
        </>
      ) : null}
      <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.9), inset 0 -10px 24px rgba(255,255,255,0.25), 0 16px 36px -12px rgba(0,0,0,0.4)'}} />
    </div>
  );
};
