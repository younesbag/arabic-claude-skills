/* T02 building blocks: the persistent glass Box (one geometry, lerped between states), the drifting loop-safe mesh,
   the metronome HUD, neutral glyphs, the tap burst. Frame-pure: callers pass the frame; nothing animates by itself. */
import React, {CSSProperties, useId} from 'react';
import {alpha, clamp, hasArabic, lerp, toAr} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {useT02} from './ctx';

export const W = 1920;
export const H = 1080;
/** the hero column: everything lives on the vertical axis through CX, about the middle of the frame */
export const CX = W / 2;
export const CY = H / 2;
export const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const blurCss = (px: number) => (px > 0.12 ? `blur(${px.toFixed(2)}px)` : undefined);
export const fx = (sg: number, x: number) => CX + sg * x; // mirror an offset from the column axis

/* ───────── the persistent glass object ───────── */
/** one geometry: centre (x, y), size, corner radius, dark 0 (glass) .. 1 (opaque dark glass) */
export type Box = {x: number; y: number; w: number; h: number; r: number; dark: number};
export const box = (x: number, y: number, w: number, h: number, r: number, dark = 0): Box => ({x, y, w, h, r, dark});
export const lerpBox = (a: Box, b: Box, p: number): Box => ({x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: Math.max(0, lerp(a.w, b.w, p)), h: Math.max(0, lerp(a.h, b.h, p)), r: Math.max(0, lerp(a.r, b.r, p)), dark: clamp(lerp(a.dark, b.dark, p))});

/** the R02 material: translucent gradient + 1.5 px rim + inner glow + contact shadow (SM3); `glass: 'backdrop'` adds
 *  backdrop-filter blur(14px) saturate(1.4). Children are positioned in FRAME coordinates (clipped by the shape). */
export const BoxView: React.FC<{b: Box; op?: number; blur?: number; sat?: number; children?: React.ReactNode; style?: CSSProperties}> = ({b, op = 1, blur = 0, sat = 1, children, style}) => {
  const {P, pal} = useT02();
  const w = Math.max(0, b.w);
  const h = Math.max(0, b.h);
  if (w < 1 || h < 1 || op <= 0.002) return null;
  const rad = Math.min(b.r, w / 2, h / 2);
  const flt = [blur > 0.12 ? `blur(${blur.toFixed(2)}px)` : '', sat < 0.999 ? `saturate(${sat.toFixed(3)})` : ''].filter(Boolean).join(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: b.x - w / 2,
        top: b.y - h / 2,
        width: w,
        height: h,
        borderRadius: rad,
        opacity: op,
        overflow: 'hidden',
        filter: flt || undefined,
        backdropFilter: P.glass === 'backdrop' && b.dark < 0.5 ? 'blur(14px) saturate(1.4) brightness(1.08)' : undefined,
        boxShadow: [`inset 0 1.5px 0 rgba(255,255,255,${(0.95 - 0.65 * b.dark).toFixed(3)})`, `inset 0 -8px 18px rgba(255,255,255,${(0.35 - 0.28 * b.dark).toFixed(3)})`, `0 18px 40px -12px rgba(40,30,80,${(0.35 + 0.15 * b.dark).toFixed(3)})`].join(', '),
        ...style,
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.34), rgba(255,255,255,0.14))', opacity: 1 - b.dark}} />
      <div style={{position: 'absolute', inset: 0, background: pal.dark, opacity: 0.97 * b.dark}} />
      <div style={{position: 'absolute', left: -(b.x - w / 2), top: -(b.y - h / 2), width: W, height: H}}>{children}</div>
    </div>
  );
};

/* ───────── background: 5-stop mesh, drifting on a LOOP-SAFE sine (whole-frame change stays tiny; f(end) == f0) ───────── */
export const Mesh: React.FC<{f: number}> = ({f}) => {
  const {pal, plan} = useT02();
  const ph = (2 * Math.PI * f) / plan.total;
  const d = (k: number, a: number) => Math.sin(k * ph + a) * 4;
  const m = pal.mesh;
  const stop = (c: string, x: number, y: number, s = 62) => `radial-gradient(${s}% ${s}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${c}, ${alpha(c, 0)} 72%)`;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: [stop(m[0], 8 + d(1, 0), 6 + d(1, 1.3)), stop(m[1], 92 + d(1, 2.1), 8 + d(1, 0.4)), stop(m[2], 6 + d(1, 3.3), 94 + d(1, 2.7)), stop(m[3], 94 + d(1, 4.1), 92 + d(1, 5.2)), `linear-gradient(115deg, ${alpha(m[4], 0)} 30%, ${alpha(m[4], 0.75)} 50%, ${alpha(m[4], 0)} 70%)`, m[4]].join(', '),
      }}
    />
  );
};

/* ───────── SM5 metronome HUD ───────── */
export const Hud: React.FC<{f: number}> = ({f}) => {
  const {P, plan, pal, body, mono, rtl} = useT02();
  const ch = plan.chapter(f);
  const start = plan.bar(ch);
  const k = EG.cubicOut(q(f, start, 8));
  const prev = ch === 0 ? (P.loop ? 7 : -1) : ch - 1;
  const beat = Math.floor((f - plan.offsetF) / plan.G.beatLen) % 4;
  const pulse = plan.G.pulse(f, 6);
  const cap: CSSProperties = {position: 'absolute', fontFamily: mono, fontWeight: 500, fontSize: 20, lineHeight: 1.3, color: alpha(pal.ink, 0.6), whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr'};
  const ls = (t: string) => (hasArabic(t) ? undefined : '0.3em'); // never letter-space Arabic
  const label = (i: number, op: number) => (
    <div key={i} style={{...cap, bottom: 56, [rtl ? 'right' : 'left']: 64, opacity: op, letterSpacing: ls(P.hud.labels[i] ?? ''), fontFamily: hasArabic(P.hud.labels[i] ?? '') ? body : mono}}>
      {P.hud.labels[i]}
    </div>
  );
  const num = (i: number) => (rtl ? `${toAr('0' + (i + 1))} / ${toAr('08')}` : `0${i + 1} / 08`);
  return (
    <>
      {label(ch, k)}
      {prev >= 0 && k < 1 ? label(prev, 1 - k) : null}
      <div style={{...cap, top: 56, [rtl ? 'left' : 'right']: 64, letterSpacing: rtl ? undefined : '0.3em'}}>
        {num(ch)}
      </div>
      <div style={{...cap, bottom: 52, [rtl ? 'left' : 'right']: 64, display: 'flex', alignItems: 'center', gap: 14, direction: 'ltr'}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{width: 11, height: 11, borderRadius: '50%', background: pal.ink, opacity: i === beat ? 0.85 : 0.28, transform: `scale(${i === beat ? 1.25 + 0.15 * pulse : 1})`}} />
        ))}
        <span style={{letterSpacing: '0.3em', marginInlineStart: 6}}>{P.hud.bpmLabel}</span>
      </div>
    </>
  );
};

/* ───────── neutral glyphs ───────── */
export type GlyphName = 'play' | 'pause' | 'heart' | 'share' | 'prev' | 'next' | 'search' | 'dot';
export const Glyph: React.FC<{name: GlyphName; size: number; color: string; fill?: boolean; style?: CSSProperties}> = ({name, size, color, fill = true, style}) => {
  const paths: Record<GlyphName, React.ReactNode> = {
    play: <path d="M8 5.5v13l11-6.5z" fill={color} />,
    pause: (
      <>
        <rect x={6.5} y={5} width={4} height={14} rx={1.4} fill={color} />
        <rect x={13.5} y={5} width={4} height={14} rx={1.4} fill={color} />
      </>
    ),
    heart: <path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8 4.3 4.3 0 0 1 19.5 10.5c0 5.4-7.5 10-7.5 10z" fill={fill ? color : 'none'} stroke={color} strokeWidth={2} strokeLinejoin="round" />,
    share: <path d="M12 15V4m0 0L8 8m4-4l4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />,
    prev: <path d="M7 6v12M18 6.5v11L9.5 12z" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />,
    next: <path d="M17 6v12M6 6.5v11L14.5 12z" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />,
    search: <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm5 11.5L20 20" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />,
    dot: <circle cx={12} cy={12} r={5} fill={color} />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none', ...style}}>
      {paths[name]}
    </svg>
  );
};

/** 8 particles thrown in a ring: r 0 -> 70 px on outCubic in 14 f, fading (R02 f60 heart tap) */
export const Burst: React.FC<{f: number; at: number; x: number; y: number; color: string; r?: number}> = ({f, at, x, y, color, r = 70}) => {
  const t = q(f, at, 14);
  if (f < at || t >= 1) return null;
  const e = EG.cubicOut(t);
  return (
    <>
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const s = 11 * (1 - t) + 3;
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * r * e - s / 2, top: y + Math.sin(a) * r * e - s / 2, width: s, height: s, borderRadius: '50%', background: color, opacity: 1 - t * t}} />;
      })}
    </>
  );
};

/** measured layout row for text in a glass card: start-aligned in the reading direction */
export const rowStyle = (rtl: boolean): CSSProperties => ({display: 'flex', alignItems: 'center', direction: rtl ? 'rtl' : 'ltr'});

/** vertical smear (R02 SM9): a long one-axis gaussian on the wrapped content — a whip-pan inside one shot */
export const VSmear: React.FC<{s: number; children: React.ReactNode}> = ({s, children}) => {
  const id = `vs${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (s < 0.3) return <>{children}</>;
  return (
    <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-5%" y="-40%" width="110%" height="180%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`0 ${s.toFixed(2)}`} />
        </filter>
      </svg>
      {children}
    </div>
  );
};

/** Eastern Arabic digits + thousands separators when the film reads RTL */
export const fmtNum = (n: number, rtl: boolean) => {
  const s = Math.round(n).toLocaleString('en-US');
  return rtl ? toAr(s).replace(/,/g, '٬') : s;
};
