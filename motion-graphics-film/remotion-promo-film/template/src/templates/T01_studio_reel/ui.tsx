/* T01 building blocks: accent-then-settle words, labelled cursors with the measured entry curve + hand noise, the
   rebuilt placeholder UI, depth planes, the placeholder mark. All frame-pure: callers pass the frame. */
import React, {CSSProperties} from 'react';
import {Img, staticFile} from 'remotion';
import {alpha, clamp, lerp, mix, rnd} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {useShot, useT01} from './ctx';
import type {Palette} from './params';

export const W = 1920;
export const H = 1080;
export const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const blurCss = (px: number) => (px > 0.12 ? `blur(${px.toFixed(2)}px)` : undefined);

/** transform-only positioning at a centre point */
export const At: React.FC<{x: number; y: number; children: React.ReactNode; style?: CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', ...style}}>{children}</div>
);

/* ───────── SM3 accent-then-settle words ─────────
   Each word rises 0.3 em from an 8 px blur in the ACCENT colour and turns ink 2 f after the next word lands
   (stagger 4 f measured, 2 f on fast lines, 8 f on emphatic ones). The accent word keeps its colour (+ glow).
   Whole words only — Arabic is never split into letters; the flex row runs in reading order (right to left in RTL). */
export const Words: React.FC<{
  text: string;
  f: number;
  at: number;
  size: number;
  y: number;
  weight?: number;
  accentIdx?: number;
  step?: number;
  maxW?: number;
  glow?: boolean;
  op?: number;
  dy?: number;
  family?: string;
  color?: string;
}> = ({text, f, at, size, y, weight = 800, accentIdx = -1, step = 4, maxW = 1500, glow = false, op = 1, dy = 0, family, color}) => {
  const {disp, rtl} = useT01();
  const {pal} = useShot();
  const words = text.split(/\s+/).filter(Boolean);
  const ink = color ?? pal.ink;
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 - maxW / 2,
        top: y,
        width: maxW,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        direction: rtl ? 'rtl' : 'ltr',
        columnGap: size * 0.28,
        rowGap: size * 0.06,
        fontFamily: family ?? disp,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.3,
        opacity: op,
        transform: dy ? `translateY(${dy.toFixed(2)}px)` : undefined,
      }}
    >
      {words.map((w, i) => {
        const s = at + i * step;
        const p = EG.cubicOut(q(f, s, 8));
        const settleAt = s + step + 2;
        const col = i === accentIdx || f < settleAt ? pal.accent : mix(pal.accent, ink, EG.sineInOut(q(f, settleAt, 6)));
        return (
          <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(0.3 * size * (1 - p)).toFixed(2)}px)`, filter: blurCss(8 * (1 - p)), color: i === accentIdx ? pal.accent : col, textShadow: glow && i === accentIdx ? `0 0 ${size * 0.4}px ${alpha(pal.accent, 0.6)}` : undefined}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ───────── SM9 labelled cursors ───────── */
/** entry on snapDrift2 (23 % of the travel in frame 1) + a 2-4 % overshoot + hand noise (2-4 px at 0.5 Hz once arrived) */
export const cursorPos = (f: number, at: number, from: [number, number], to: [number, number], dur = 48, seed = 1, over = 0.03) => {
  const p = q(f, at, dur);
  const e = EG.snapDrift2(p) + over * Math.sin(Math.PI * clamp((p - 0.55) / 0.45));
  const t = f / 60;
  const k = clamp((p - 0.5) / 0.5);
  const nx = k * (3 * Math.sin(2 * Math.PI * 0.5 * t + seed * 2.1) + 1.2 * Math.sin(2 * Math.PI * 1.3 * t + seed));
  const ny = k * (3 * Math.cos(2 * Math.PI * 0.5 * t + seed * 1.7) + 1.2 * Math.cos(2 * Math.PI * 1.1 * t + seed * 0.6));
  return {x: lerp(from[0], to[0], e) + nx, y: lerp(from[1], to[1], e) + ny, p};
};

export const CursorMark: React.FC<{x: number; y: number; name?: string; color: string; scale?: number; blur?: number; press?: number}> = ({x, y, name, color, scale = 1, blur = 0, press = 1}) => {
  const {body} = useT01();
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${(scale * press).toFixed(4)})`, transformOrigin: '3px 2px', filter: blurCss(blur), pointerEvents: 'none'}}>
      <svg width={38} height={46} viewBox="0 0 38 46" style={{filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.28))', display: 'block'}}>
        <path d="M3 2 L3 34 L11 27 L17 41 L24 38 L18 25 L29 25 Z" fill={color} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
      {name ? (
        <div style={{position: 'absolute', left: 26, top: 36, padding: '4px 12px', borderRadius: 14, background: color, color: '#fff', fontFamily: body, fontWeight: 700, fontSize: 22, lineHeight: 1.3, whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(0,0,0,0.18)'}}>{name}</div>
      ) : null}
    </div>
  );
};

/* ───────── drawn path (dash), for the corner brackets ───────── */
export const Draw: React.FC<{d: string; p: number; stroke: string; width?: number}> = ({d, p, stroke, width = 6}) =>
  p <= 0 ? null : (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

/* ───────── the placeholder mark (generic circle + square) or a real logo file ───────── */
export const Mark: React.FC<{size: number; a: string; b: string; src: string}> = ({size, a, b, src}) =>
  src === 'placeholder' ? (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
      <circle cx={34} cy={50} r={26} fill={a} />
      <rect x={44} y={26} width={48} height={48} rx={10} fill={b} opacity={0.92} />
    </svg>
  ) : (
    <Img src={staticFile(src)} style={{width: size, height: size, objectFit: 'contain', display: 'block'}} />
  );

/* ───────── rebuilt placeholder UI (grey blocks); `image` swaps in a real capture ───────── */
export const MOCK = {w: 1240, h: 700, head: 84, pad: 40, chartH: 300, rowH: 46};
const BARS = [0.42, 0.66, 0.5, 0.82, 0.56, 0.7];
/** centre x of bar i inside the card (mirrored for RTL) and its rest height share */
export const barX = (i: number, rtl: boolean) => {
  const k = rtl ? BARS.length - 1 - i : i;
  return MOCK.pad + ((k + 0.5) * (MOCK.w - 2 * MOCK.pad)) / BARS.length;
};
export const barShare = (i: number, drag: {idx: number; p: number}) => (i === drag.idx ? lerp(BARS[i], 0.98, drag.p) : BARS[i]);
export const CHART_BOTTOM = MOCK.head + 30 + MOCK.chartH;

export const UiMock: React.FC<{title: string; rows: string[]; f: number; drag: {idx: number; p: number}; hot: number; image?: string; demo?: string; pal: Palette}> = ({title, rows, f, drag, hot, image, demo, pal}) => {
  const {body, disp, rtl} = useT01();
  const {w, h, head, pad, chartH, rowH} = MOCK;
  const shell: CSSProperties = {width: w, height: h, borderRadius: 36, background: pal.surface, boxShadow: `0 40px 90px -30px ${alpha(pal.dark, 0.45)}, 0 0 0 1.5px ${alpha(pal.ink, 0.08)}`, overflow: 'hidden', position: 'relative', direction: rtl ? 'rtl' : 'ltr'};
  if (image) return <div style={shell}><Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>;
  return (
    <div style={shell}>
      <div style={{height: head, display: 'flex', alignItems: 'center', gap: 16, padding: `0 ${pad}px`, borderBottom: `1.5px solid ${alpha(pal.ink, 0.08)}`}}>
        {[pal.accent, pal.accent2, alpha(pal.ink, 0.25)].map((c, i) => <div key={i} style={{width: 16, height: 16, borderRadius: '50%', background: c}} />)}
        <div style={{fontFamily: disp, fontWeight: 800, fontSize: 32, color: pal.ink, marginInlineStart: 12}}>{title}</div>
        <div style={{flex: 1}} />
        {demo ? <div style={{fontFamily: body, fontWeight: 700, fontSize: 20, padding: '4px 14px', borderRadius: 12, background: alpha(pal.accent2, 0.2), color: pal.inkSoft}}>{demo}</div> : null}
      </div>
      <div style={{position: 'absolute', left: pad, right: pad, top: head + 30, height: chartH}}>
        {[0.25, 0.5, 0.75].map((g) => <div key={g} style={{position: 'absolute', left: 0, right: 0, top: chartH * g, height: 1.5, background: alpha(pal.ink, 0.07)}} />)}
        {BARS.map((_, i) => {
          const share = barShare(i, drag);
          const grow = EG.cubicOut(q(f, 4 + i * 3, 16));
          return <div key={i} style={{position: 'absolute', width: 96, left: barX(i, rtl) - pad - 48, bottom: 0, height: chartH * share * grow, borderRadius: 16, background: i === drag.idx ? pal.accent : alpha(pal.accent, 0.28)}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: pad, right: pad, top: CHART_BOTTOM + 28}}>
        {rows.slice(0, 4).map((r, i) => (
          <div key={i} style={{height: rowH, marginBottom: 8, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', background: hot === i ? alpha(pal.accent, 0.14) : alpha(pal.ink, 0.04), outline: hot === i ? `2px solid ${pal.accent}` : 'none'}}>
            <div style={{width: 22, height: 22, borderRadius: 7, background: hot === i ? pal.accent : alpha(pal.ink, 0.18)}} />
            <div style={{fontFamily: body, fontWeight: 500, fontSize: 26, color: pal.ink}}>{r}</div>
            <div style={{flex: 1}} />
            <div style={{width: 110, height: 14, borderRadius: 7, background: alpha(pal.ink, 0.1)}} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ───────── depth planes: back = drifting bokeh, front = defocused blobs that cross fast (parallax 1.6) ───────── */
export const Depth: React.FC<{f: number; seed: number; pal: Palette}> = ({f, seed, pal}) => {
  const back = Array.from({length: 7}, (_, i) => {
    const sz = 200 + 240 * rnd(seed * 3 + i);
    const x = ((rnd(seed * 5 + i) * W + f * (0.12 + 0.1 * rnd(seed + i))) % (W + 400)) - 200;
    const y = rnd(seed * 7 + i) * H;
    return <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', background: alpha(i % 2 ? pal.accent : pal.accent2, 0.1), filter: 'blur(44px)'}} />;
  });
  const front = Array.from({length: 2}, (_, i) => {
    const sz = 420 + 120 * i;
    const x = ((rnd(seed * 11 + i) * (W + 900) + f * 1.6) % (W + 900)) - 450;
    const y = H * (0.2 + 0.55 * rnd(seed * 13 + i));
    return <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', background: alpha(pal.accent, 0.1), filter: 'blur(30px)'}} />;
  });
  return (
    <>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>{back}</div>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>{front}</div>
    </>
  );
};
