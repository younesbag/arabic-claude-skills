/* T07 building blocks: cards rebuilt as live UI (post, proof item, mini wall card), rich text with a highlight
   phrase and per-word styling (dim→white reveal, scatter), blur-bloom words, rings, flares, the placeholder mark.
   All frame-pure: callers pass the frame; nothing animates on its own. */
import React, {CSSProperties} from 'react';
import {Img, staticFile} from 'remotion';
import {alpha, clamp, lerp, mix, rnd} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {useT07} from './ctx';
import type {ItemCard, Person, Word} from './params';

export const W = 1920;
export const H = 1080;
export const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));
export const blurCss = (px: number) => (px > 0.12 ? `blur(${px.toFixed(2)}px)` : undefined);
const hsl = (h: number, s: number, l: number) => `hsl(${h.toFixed(0)} ${s}% ${l}%)`;

/* ───────── avatar + verified tick ───────── */
export const Avatar: React.FC<{p: Person; size: number}> = ({p, size}) => {
  if (p.avatar) return <Img src={staticFile(p.avatar)} style={{width: size, height: size, borderRadius: '50%', objectFit: 'cover', flex: 'none'}} />;
  const h = p.hue ?? 210;
  return (
    <div style={{width: size, height: size, borderRadius: '50%', flex: 'none', position: 'relative', overflow: 'hidden', background: `radial-gradient(120% 120% at 30% 25%, ${hsl(h, 55, 62)}, ${hsl(h, 45, 32)})`}}>
      <div style={{position: 'absolute', left: '32%', top: '20%', width: '36%', height: '36%', borderRadius: '50%', background: hsl(h, 35, 86), opacity: 0.85}} />
      <div style={{position: 'absolute', left: '14%', top: '62%', width: '72%', height: '60%', borderRadius: '50%', background: hsl(h, 35, 86), opacity: 0.85}} />
    </div>
  );
};

export const Tick: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flex: 'none'}}>
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7 12.4l3.2 3.1L17.2 8.6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ───────── rich text: words with a highlight phrase, manual \n breaks, per-word style ───────── */
export type WordTok = {w: string; hl: boolean; br: boolean; i: number};
export const tokens = (text: string, highlight?: string): WordTok[] => {
  const hi = highlight ? text.indexOf(highlight) : -1;
  const out: WordTok[] = [];
  const re = /(\n)|([^\s]+)/g;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m[1]) {
      if (out.length) out[out.length - 1].br = true;
      continue;
    }
    const a = m.index;
    const bEnd = a + m[2].length;
    const hl = hi >= 0 && a < hi + (highlight?.length ?? 0) && bEnd > hi;
    out.push({w: m[2], hl, br: false, i: i++});
  }
  return out;
};

/** renders tokens in reading order (DOM order = reading order, so RTL staggers right→left by construction) */
export const RichText: React.FC<{text: string; highlight?: string; size: number; weight?: number; lh?: number; color: string; hlColor: string; font: string; wordStyle?: (t: WordTok, n: number) => CSSProperties | undefined; style?: CSSProperties}> = ({
  text,
  highlight,
  size,
  weight = 500,
  lh = 1.3,
  color,
  hlColor,
  font,
  wordStyle,
  style,
}) => {
  const {rtl} = useT07();
  const toks = tokens(text, highlight);
  return (
    <div style={{fontFamily: font, fontSize: size, fontWeight: weight, lineHeight: lh, color, direction: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left', letterSpacing: rtl ? 0 : '-0.01em', ...style}}>
      {toks.map((t) => (
        <React.Fragment key={t.i}>
          <span style={{display: 'inline-block', whiteSpace: 'pre', color: t.hl ? hlColor : color, ...(wordStyle?.(t, toks.length) ?? {})}}>{t.w}</span>
          {t.br ? <br /> : ' '}
        </React.Fragment>
      ))}
    </div>
  );
};

/* ───────── proof item card (R07 reply card: dark fill, accent outline + glow, avatar, name, tick, handle) ───────── */
export const ItemCardView: React.FC<{
  it: ItemCard;
  /** outline colour (default accent) and glow strength 0…1 */
  outline?: string;
  glow?: number;
  width?: number;
  minHeight?: number;
  size?: number;
  textColor?: string;
  hlColor?: string;
  wordStyle?: (t: WordTok, n: number) => CSSProperties | undefined;
  children?: React.ReactNode;
  style?: CSSProperties;
}> = ({it, outline, glow = 1, width, minHeight, size = 72, textColor, hlColor, wordStyle, children, style}) => {
  const {P, sans, rtl} = useT07();
  const pal = P.palette;
  const oc = outline ?? pal.accent;
  // every dimension derives from the body size (R07 proportions: name .72, handle .55, avatar 1.7, padding .7/.9)
  const u = size / 64;
  const halo = `0 0 ${22 * glow}px ${2 * glow}px ${alpha(oc, 0.7 * Math.min(1, glow))}, 0 0 ${70 * glow}px ${alpha(oc, 0.28 * Math.min(1, glow))}`;
  if (it.image)
    return (
      <div style={{position: 'relative', borderRadius: 34 * u, overflow: 'hidden', border: `3px solid ${oc}`, boxShadow: `${halo}, 0 30px 80px rgba(0,0,0,0.55)`, width, ...style}}>
        <Img src={staticFile(it.image)} style={{display: 'block', width: '100%'}} />
        {children}
      </div>
    );
  return (
    <div
      style={{
        position: 'relative',
        boxSizing: 'border-box',
        width: width ?? 'max-content',
        maxWidth: 1660,
        minHeight,
        padding: `${44 * u}px ${58 * u}px ${54 * u}px`,
        borderRadius: 34 * u,
        background: `linear-gradient(180deg, ${mix(pal.surface, '#ffffff', 0.04)}, ${pal.surface})`,
        border: `3px solid ${oc}`,
        boxShadow: `${halo}, inset 0 0 ${30 * glow}px ${alpha(oc, 0.1 * Math.min(1, glow))}, 0 40px 90px rgba(0,0,0,0.6)`,
        direction: rtl ? 'rtl' : 'ltr',
        ...style,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 22 * u}}>
        <Avatar p={it} size={108 * u} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 2 * u}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10 * u, fontFamily: sans, fontWeight: 700, fontSize: 46 * u, color: pal.ink, lineHeight: 1.15}}>
            {it.name}
            <Tick size={38 * u} color={pal.accent} />
          </div>
          <div style={{fontFamily: sans, fontWeight: 400, fontSize: 35 * u, color: pal.inkMute, lineHeight: 1.2, direction: 'ltr', textAlign: rtl ? 'right' : 'left'}}>{it.handle}</div>
        </div>
      </div>
      <RichText text={it.text} highlight={it.highlight} size={size} weight={500} lh={1.28} color={textColor ?? pal.ink} hlColor={hlColor ?? pal.accent} font={sans} wordStyle={wordStyle} style={{marginTop: 26 * u}} />
      {children}
    </div>
  );
};

/* ───────── mini card for the walls ───────── */
export const MiniCard: React.FC<{it: ItemCard; w: number; h: number; outline?: string; glow?: number; scale?: number}> = ({it, w, h, outline, glow = 0, scale = 1}) => {
  const {P, sans, rtl} = useT07();
  const pal = P.palette;
  const s = scale;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: w,
        height: h,
        boxSizing: 'border-box',
        padding: `${16 * s}px ${18 * s}px`,
        borderRadius: 14 * s,
        background: pal.surface,
        border: `${Math.max(1, 1.6 * s)}px solid ${outline ?? alpha(pal.ink, 0.07)}`,
        boxShadow: outline ? `0 0 ${16 * glow}px ${alpha(outline, 0.55 * glow)}` : '0 12px 30px rgba(0,0,0,0.45)',
        direction: rtl ? 'rtl' : 'ltr',
        overflow: 'hidden',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 8 * s}}>
        <Avatar p={it} size={26 * s} />
        <div style={{fontFamily: sans, fontWeight: 700, fontSize: 14 * s, color: pal.ink, whiteSpace: 'nowrap'}}>{it.name}</div>
        <Tick size={12 * s} color={pal.accent} />
        <div style={{fontFamily: sans, fontSize: 12 * s, color: pal.inkMute, whiteSpace: 'nowrap', direction: 'ltr'}}>{it.handle}</div>
      </div>
      <div style={{marginTop: 10 * s, fontFamily: sans, fontSize: 15 * s, fontWeight: 500, lineHeight: 1.35, color: alpha(pal.ink, 0.86), textAlign: rtl ? 'right' : 'left'}}>{it.text}</div>
    </div>
  );
};

/* ───────── blur-bloom words (R07 S2/S3): opacity 2–8 f, blur 18→0 in 12 f cubicOut, brightness 2.2→1 in 6 f,
   rise 0.6 % H, a tracking-like horizontal contraction (scaleX 1.12→1 — whole words, Arabic-safe) + a bloom ghost ── */
export const bloomStyle = (f: number, at: number, o: {blur?: number; op?: number; rise?: number} = {}): CSSProperties | null => {
  const t = f - at;
  if (t < 0) return null;
  const qb = EG.cubicOut(clamp(t / 12));
  const br = 1 + 1.2 * (1 - clamp(t / 6));
  return {
    opacity: EG.cubicOut(clamp((t + 1) / (o.op ?? 2))),
    filter: [blurCss((o.blur ?? 18) * (1 - qb)), br > 1.001 ? `brightness(${br.toFixed(3)})` : ''].filter(Boolean).join(' ') || undefined,
    transform: `translateY(${((o.rise ?? 6.5) * (1 - qb)).toFixed(2)}px) scaleX(${(1 + 0.12 * (1 - EG.cubicOut(clamp(t / 10)))).toFixed(4)})`,
  };
};

export const BloomLine: React.FC<{words: Word[]; ats: number[]; size: number; weight?: number; color: string; accentColor: string; f: number; gap?: number; style?: CSSProperties; blur?: number; op?: number}> = ({words, ats, size, weight = 700, color, accentColor, f, gap = 0.27, style, blur, op}) => {
  const {sans, serif, rtl} = useT07();
  return (
    <div style={{display: 'flex', flexDirection: rtl ? 'row-reverse' : 'row', justifyContent: 'center', alignItems: 'baseline', gap: size * gap, whiteSpace: 'nowrap', ...style}}>
      {words.map((wd, i) => {
        const st = bloomStyle(f, ats[i] ?? ats[ats.length - 1], {blur, op});
        const acc = wd.accent;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: acc ? serif : sans,
              fontStyle: acc && !rtl ? 'italic' : 'normal',
              fontWeight: acc ? 400 : weight,
              fontSize: acc ? size * (rtl ? 1.02 : 1.08) : size,
              letterSpacing: rtl || acc ? 0 : '-0.02em',
              color: acc ? accentColor : color,
              lineHeight: 1.25,
              direction: rtl ? 'rtl' : 'ltr',
              opacity: st ? st.opacity : 0,
              filter: st?.filter,
              transform: st?.transform,
            }}
          >
            {wd.text}
          </span>
        );
      })}
    </div>
  );
};

/* ───────── rings, flares ───────── */
/** shock ring with glow: radius r0 → r1 (outExpo) over dur, opacity o → 0; `ellipse` squashes y */
export const Ring: React.FC<{f: number; at: number; x: number; y: number; r0?: number; r1: number; dur?: number; stroke?: number; color: string; o?: number; ellipse?: number; glow?: number; e?: (t: number) => number}> = ({
  f,
  at,
  x,
  y,
  r0 = 30,
  r1,
  dur = 14,
  stroke = 3,
  color,
  o = 0.9,
  ellipse = 1,
  glow = 18,
  e = EG.outExpo,
}) => {
  const t = (f - at) / dur;
  if (t < 0 || t >= 1) return null;
  const r = lerp(r0, r1, e(t));
  const op = o * (1 - t) * (1 - t * 0.2);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r * ellipse,
        width: 2 * r,
        height: 2 * r * ellipse,
        borderRadius: '50%',
        border: `${stroke}px solid ${alpha(color, op)}`,
        boxShadow: `0 0 ${glow}px ${alpha(color, op * 0.8)}, inset 0 0 ${glow}px ${alpha(color, op * 0.6)}`,
        pointerEvents: 'none',
      }}
    />
  );
};

/** 4-point star flare + anamorphic line (R07 flash star, climax glints) */
export const Star: React.FC<{f: number; at: number; x: number; y: number; size?: number; dur?: number; color: string; line?: number}> = ({f, at, x, y, size = 120, dur = 18, color, line = 0}) => {
  const t = (f - at) / dur;
  if (t < 0 || t >= 1) return null;
  const k = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
  const s = size * (0.5 + 0.5 * k);
  const ray = (rot: number, len: number, th: number) => (
    <div key={rot} style={{position: 'absolute', left: x - len / 2, top: y - th / 2, width: len, height: th, borderRadius: th, transform: `rotate(${rot}deg)`, background: `linear-gradient(90deg, ${alpha(color, 0)}, ${alpha(color, k)}, ${alpha(color, 0)})`}} />
  );
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {ray(0, s * 2.2, 5)}
      {ray(90, s * 1.6, 4)}
      {ray(45, s * 0.8, 3)}
      {ray(-45, s * 0.8, 3)}
      {line > 0 ? ray(0, line * (0.4 + 0.6 * k), 2) : null}
      <div style={{position: 'absolute', left: x - s * 0.45, top: y - s * 0.45, width: s * 0.9, height: s * 0.9, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(color, 0.95 * k)}, ${alpha(color, 0)} 70%)`}} />
    </div>
  );
};

/** seeded spark streaks from (x, y) — life ~ 8–20 f, drag, gravity */
export const SparkBurst: React.FC<{f: number; at: number; x: number; y: number; n?: number; seed?: number; color: string; speed?: [number, number]; life?: [number, number]; len?: number; spread?: [number, number]; width?: number}> = ({
  f,
  at,
  x,
  y,
  n = 12,
  seed = 1,
  color,
  speed = [14, 30],
  life = [10, 20],
  len = 1.8,
  spread = [0, 360],
  width = 3,
}) => {
  const t = f - at;
  if (t < 0 || t > life[1]) return null;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const L = lerp(life[0], life[1], rnd(seed * 91 + i * 7.1));
    if (t > L) continue;
    const a = ((lerp(spread[0], spread[1], rnd(seed * 17 + i * 3.3)) - 90) * Math.PI) / 180;
    const sp = lerp(speed[0], speed[1], rnd(seed * 5 + i * 11.9));
    const drag = 0.86;
    const dist = (sp * (1 - Math.pow(drag, t))) / (1 - drag);
    const v = sp * Math.pow(drag, t);
    const px = x + Math.cos(a) * dist;
    const py = y + Math.sin(a) * dist + 0.12 * t * t;
    const l = Math.max(4, v * len * 2);
    lines.push(<line key={i} x1={px} y1={py} x2={px - Math.cos(a) * l} y2={py - Math.sin(a) * l} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={1 - t / L} />);
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', mixBlendMode: 'screen', overflow: 'visible'}}>
      {lines}
    </svg>
  );
};

/* ───────── the generic circle-square mark (placeholder logo) or the brand's own file ───────── */
export const Mark: React.FC<{size: number}> = ({size}) => {
  const {P} = useT07();
  const pal = P.palette;
  if (P.logo.mark !== 'placeholder') return <Img src={staticFile(P.logo.mark)} style={{height: size, width: 'auto', display: 'block'}} />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id="t07mk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mix(pal.accent, '#ffffff', 0.35)} />
          <stop offset="1" stopColor={pal.accentDeep} />
        </linearGradient>
      </defs>
      <rect x="6" y="30" width="58" height="58" rx="14" fill="url(#t07mk)" />
      <circle cx="64" cy="36" r="28" fill={mix(pal.serif, '#ffffff', 0.15)} opacity="0.92" />
    </svg>
  );
};

/* ───────── small helpers ───────── */
export const Layer: React.FC<{children?: React.ReactNode; style?: CSSProperties}> = ({children, style}) => <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}}>{children}</div>;

/** centred box (x, y = its centre) with a transform suffix. The POSITION lives in the transform, not in left/top:
 *  a moving left/top snaps the paint offset to whole pixels and pops the whole element on single frames during slow
 *  pans/pushes (measured: 1-frame d30 spikes 2-3x the hold's level); inside the transform it moves sub-pixel. */
export const At: React.FC<{x: number; y: number; t?: string; origin?: string; children: React.ReactNode; style?: CSSProperties}> = ({x, y, t = '', origin = '50% 50%', children, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) translate(-50%, -50%) ${t}`, transformOrigin: origin, ...style}}>{children}</div>
);
