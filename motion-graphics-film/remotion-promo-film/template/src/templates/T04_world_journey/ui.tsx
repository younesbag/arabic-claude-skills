/* T04 building blocks: frame maths, positioning, the world (plate + camera + overlays), homography grids, dotted
   curves, badges. All frame-pure: callers pass the frame; nothing animates on its own. */
import React, {CSSProperties, useId} from 'react';
import {Img, staticFile} from 'remotion';
import {alpha, clamp, lerp, mix, toAr} from '../../engine/ease';
import {CamState, worldTransform} from '../../engine/grammar/rig';
import {quadToMatrix3d} from '../../engine/grammar/misc';
import type {Palette, Plate, Pt, Quad} from './params';

export const W = 1920;
export const H = 1080;
export const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const blurCss = (px: number) => (px > 0.12 ? `blur(${px.toFixed(2)}px)` : undefined);
export const sid = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '');

export const Layer: React.FC<{children?: React.ReactNode; style?: CSSProperties}> = ({children, style}) => <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}>{children}</div>;

/** transform-only positioning: (x, y) is the CENTRE of the child */
export const At: React.FC<{x: number; y: number; t?: string; origin?: string; children: React.ReactNode; style?: CSSProperties}> = ({x, y, t = '', origin = '50% 50%', children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) ${t}`.trim(), transformOrigin: origin, ...style}}>{children}</div>
);

/** colour ramp lookup, v 0…1 across the stops */
export const rampAt = (stops: readonly string[], v: number) => {
  const n = stops.length - 1;
  const x = clamp(v) * n;
  const i = Math.min(n - 1, Math.floor(x));
  return mix(stops[i], stops[i + 1], x - i);
};

/** number → text, Eastern Arabic digits in RTL */
export const num = (n: number, ar: boolean, dec = 0) => {
  const s = n.toFixed(dec);
  return ar ? toAr(s).replace('.', '٫') : s;
};

/** 'HH:MM' → minutes */
export const parseClock = (s: string) => {
  const [h, m] = s.split(':').map((x) => Number(x) || 0);
  return h * 60 + m;
};
export const clockText = (mins: number, ar: boolean) => {
  const m = Math.round(mins);
  const s = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  return ar ? toAr(s) : s;
};

export const centroid = (qd: Quad): Pt => [(qd[0][0] + qd[1][0] + qd[2][0] + qd[3][0]) / 4, (qd[0][1] + qd[1][1] + qd[2][1] + qd[3][1]) / 4];
/** bilinear point inside a quad (u along top/bottom edges, v along left/right edges) */
export const quadPt = (qd: Quad, u: number, v: number): Pt => {
  const top: Pt = [lerp(qd[0][0], qd[1][0], u), lerp(qd[0][1], qd[1][1], u)];
  const bot: Pt = [lerp(qd[3][0], qd[2][0], u), lerp(qd[3][1], qd[2][1], u)];
  return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)];
};
/** a quad shrunk toward its centre by `k` (0 = same, 0.5 = point) */
export const insetQuad = (qd: Quad, k: number): Quad => [quadPt(qd, k, k), quadPt(qd, 1 - k, k), quadPt(qd, 1 - k, 1 - k), quadPt(qd, k, 1 - k)];
export const polyPath = (pts: Pt[], close = true) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')}${close ? ' Z' : ''}`;
export const lerpQuad = (a: Quad, b: Quad, k: number): Quad => [0, 1, 2, 3].map((i) => [lerp(a[i][0], b[i][0], k), lerp(a[i][1], b[i][1], k)] as Pt) as unknown as Quad;

/** world point → screen point under a camera state (same maths as worldTransform, rx/ry ignored) */
export const toScreen = (p: Pt, c: CamState): Pt => {
  const dx = (p[0] - c.x) * c.s;
  const dy = (p[1] - c.y) * c.s;
  const a = (c.rz * Math.PI) / 180;
  return [960 + dx * Math.cos(a) - dy * Math.sin(a), 540 + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** a quadratic curve sampled into n points (start, control, end) */
export const quadCurve = (a: Pt, c: Pt, b: Pt, n = 48): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const u = i / n;
    return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]] as Pt;
  });

/** dotted curve: dots i < hide are removed (a dotted trajectory that retracts) */
export const DottedCurve: React.FC<{pts: Pt[]; hide?: number; color: string; r?: number; every?: number; o?: number}> = ({pts, hide = 0, color, r = 5, every = 2, o = 1}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
    {pts.map((p, i) => (i % every === 0 && i >= hide ? <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} /> : null))}
  </svg>
);

/* ───────── the world: a plate + a camera + overlays in the plate's coordinates ───────── */

/** neutral procedural plate: tonal blocks + a lighter target quad (never a look — swap for the real image) */
const PlaceholderPlate: React.FC<{name: string; plate: Plate; pal: Palette}> = ({name, plate, pal}) => {
  const cells: React.ReactNode[] = [];
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 16; i++) {
      const v = 0.05 + 0.07 * (0.5 + 0.5 * Math.sin(i * 1.7 + j * 2.3 + name.length));
      cells.push(<rect key={`${i}-${j}`} x={i * 120 + 6} y={j * 120 + 6} width={108} height={108} rx={10} fill={mix(pal.bg, pal.ink, v)} />);
    }
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <rect width={W} height={H} fill={mix(pal.bg, pal.inkSoft, 0.18)} />
      {cells}
      <path d={polyPath(plate.quad)} fill={mix(pal.bg, pal.card, 0.5)} stroke={alpha(pal.ink, 0.25)} strokeWidth={3} />
      <text x={36} y={H - 40} fontSize={26} fill={alpha(pal.ink, 0.5)} style={{fontFamily: 'monospace'}}>{`PLACEHOLDER PLATE · ${name}`}</text>
    </svg>
  );
};

export const PlateImage: React.FC<{plate: Plate; name: string; pal: Palette}> = ({plate, name, pal}) =>
  plate.src ? <Img src={staticFile(plate.src)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, objectFit: 'cover'}} /> : <PlaceholderPlate name={name} plate={plate} pal={pal} />;

/** the world layer: the plate and everything in `children` share ONE camera transform, so overlays stick.
 *  `dim` darkens the plate; `blur` blurs the world (arrival / macro defocus); `dof` keeps a sharp disc and blurs the
 *  rest (a blurred copy of the plate masked with a radial gradient, in SCREEN space). */
export const World: React.FC<{plate: Plate; name: string; pal: Palette; cam: CamState; blur?: number; dim?: number; opacity?: number; dof?: {x: number; y: number; r: number; blur?: number} | null; children?: React.ReactNode}> = ({plate, name, pal, cam, blur = 0, dim = 0, opacity = 1, dof = null, children}) => {
  const tf = worldTransform(cam);
  const wrap: CSSProperties = {position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: tf};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden', opacity, filter: blurCss(blur)}}>
      <div style={wrap}>
        <PlateImage plate={plate} name={name} pal={pal} />
        {dim > 0 ? <Layer style={{background: alpha(pal.dark, dim)}} /> : null}
        {children}
      </div>
      {dof ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: W,
            height: H,
            filter: `blur(${dof.blur ?? 14}px)`,
            WebkitMaskImage: `radial-gradient(circle at ${dof.x}px ${dof.y}px, transparent ${dof.r * 0.55}px, black ${dof.r}px)`,
            maskImage: `radial-gradient(circle at ${dof.x}px ${dof.y}px, transparent ${dof.r * 0.55}px, black ${dof.r}px)`,
          }}
        >
          <div style={wrap}>
            <PlateImage plate={plate} name={name} pal={pal} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** cells laid on a plane and mapped onto `quad` by a homography (CSS matrix3d): `render(i, j)` returns the cell's
 *  fill/opacity; the grid is cols×rows unit cells of `cell` px, `gap` px apart, inside the world div */
export const QuadGrid: React.FC<{quad: Quad; cols: number; rows: number; cell?: number; gap?: number; radius?: number; render: (i: number, j: number) => {fill: string; op?: number; scale?: number; dy?: number; stroke?: string; dash?: boolean} | null; style?: CSSProperties}> = ({quad, cols, rows, cell = 48, gap = 4, radius = 8, render, style}) => {
  const gw = cols * cell;
  const gh = rows * cell;
  const items: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const c = render(i, j);
      if (!c) continue;
      items.push(
        <div
          key={`${i}-${j}`}
          style={{
            position: 'absolute',
            left: i * cell + gap / 2,
            top: j * cell + gap / 2,
            width: cell - gap,
            height: cell - gap,
            borderRadius: radius,
            background: c.fill,
            opacity: c.op ?? 1,
            transform: c.scale !== undefined || c.dy !== undefined ? `translateY(${(c.dy ?? 0).toFixed(2)}px) scale(${(c.scale ?? 1).toFixed(4)})` : undefined,
            border: c.stroke ? `3px ${c.dash ? 'dashed' : 'solid'} ${c.stroke}` : undefined,
            boxSizing: 'border-box',
          }}
        />,
      );
    }
  }
  return <div style={{position: 'absolute', left: 0, top: 0, width: gw, height: gh, transformOrigin: '0 0', transform: quadToMatrix3d(gw, gh, quad), ...style}}>{items}</div>;
};

/** a dashed polygon that DRAWS itself (mask evolves along the path; the path itself stays dashed) */
export const DashDraw: React.FC<{d: string; p: number; color: string; width?: number; dash?: string; glow?: number; o?: number}> = ({d, p, color, width = 5, dash = '16 12', glow = 0, o = 1}) => {
  const id = `dd${sid(useId())}`;
  if (p <= 0) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${alpha(color, 0.9)})` : undefined}}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <path d={d} pathLength={100} fill="none" stroke="#fff" strokeWidth={width * 3} strokeDasharray="100" strokeDashoffset={100 * (1 - clamp(p))} />
        </mask>
      </defs>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" mask={`url(#${id})`} opacity={o} />
    </svg>
  );
};

/** a solid polygon outline that draws itself (pathLength trick, no mask) */
export const OutlineDraw: React.FC<{d: string; p: number; color: string; width?: number; glow?: number; o?: number}> = ({d, p, color, width = 6, glow = 0, o = 1}) =>
  p <= 0 ? null : (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${alpha(color, 0.9)})` : undefined}}>
      <path d={d} pathLength={100} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" strokeDashoffset={100 * (1 - clamp(p))} opacity={o} />
    </svg>
  );

/** one diagonal light band clipped to a quad (a glint / light sweep on a mapped surface): p 0 → 1 */
export const QuadSweep: React.FC<{quad: Quad; p: number; color?: string; strength?: number}> = ({quad, p, color = '#ffffff', strength = 0.7}) => {
  if (p <= 0 || p >= 1) return null;
  const x = lerp(-30, 130, p);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 400, height: 240, transformOrigin: '0 0', transform: quadToMatrix3d(400, 240, quad), overflow: 'hidden', mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, ${alpha(color, 0)} ${x - 14}%, ${alpha(color, strength)} ${x}%, ${alpha(color, 0)} ${x + 14}%)`}} />
    </div>
  );
};

/** a mono pill: hairline border, 999 radius, translucent fill (clock, legend, callouts) */
export const Pill: React.FC<{text: string; font: string; size?: number; pal: Palette; dir: 'rtl' | 'ltr'; fill?: string; color?: string; border?: string; weight?: number; style?: CSSProperties}> = ({text, font, size = 26, pal, dir, fill, color, border, weight = 500, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.4, padding: `${size * 0.22}px ${size * 0.7}px`, borderRadius: 999, background: fill ?? alpha(pal.card, 0.88), border: `1.5px solid ${border ?? pal.line}`, fontFamily: font, fontSize: size, fontWeight: weight, color: color ?? pal.ink, whiteSpace: 'nowrap', direction: dir, lineHeight: 1.3, ...style}}>{text}</div>
);

/** the check badge (form confirm → coin → mark) */
export const CheckBadge: React.FC<{size: number; fill: string; check?: string}> = ({size, fill, check = '#ffffff'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <circle cx="50" cy="50" r="48" fill={fill} />
    <path d="M28 52 L44 67 L73 36" fill="none" stroke={check} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** generic placeholder mark: a disc over three stacked bars (any brand mark replaces it via props.logo.mark) */
export const MARK_PLACEHOLDER = 'M50 8 a20 20 0 1 0 0.01 0 Z M14 56 h72 v10 h-72 Z M22 72 h56 v10 h-56 Z M30 88 h40 v8 h-40 Z';

/* ───────── the device (S13) and its chart, shared by House (phone UI) and Shared (the chart curve on the top layer) ───────── */
/** landscape phone at rest: centre, scale of its 944×444 screen, and the chart rectangle in SCREEN px */
export const DEV = {cx: 960, cy: 560, s: 1.265, w: 944, h: 444, chart: {x0: 420, x1: 1500, y0: 580, y1: 780}} as const;

/** the production curve sampled in screen px (starts at the reading-start edge). n+1 points */
export const chartPts = (rtl: boolean, n = 48): Pt[] => {
  const {x0, x1, y0, y1} = DEV.chart;
  return Array.from({length: n + 1}, (_, i) => {
    const u = i / n;
    const v = 0.14 + 0.62 * Math.pow(u, 1.25) + 0.09 * Math.sin(u * 9);
    return [rtl ? x1 - u * (x1 - x0) : x0 + u * (x1 - x0), y1 - v * (y1 - y0)] as Pt;
  });
};
