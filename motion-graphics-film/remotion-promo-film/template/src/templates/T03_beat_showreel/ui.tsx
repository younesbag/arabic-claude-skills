/* T03 shared pieces: context, the permanent atmosphere plane (R03 SM10), directional/zoom blur layers, the sans +
   contrast-face caption (SM8), the generic circle-square mark, dark cards, avatars. Frame-pure. RTL mirrors every
   layout through mx()/side(); Arabic text is only ever animated as whole words. */
import React, {CSSProperties, createContext, useContext, useId} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {alpha, clamp, hasArabic, lerp, rgbaOf, rnd} from '../../engine/ease';
import {FAMILY} from './fonts';
import {capAt, capWordP} from './motion';
import type {T03Palette, T03Params} from './params';
import type {T03Timeline} from './timeline';

export const W = 1920;
export const H = 1080;

export type T03Ctx = {p: T03Params; T: T03Timeline; P: T03Palette; rtl: boolean};
const Ctx = createContext<T03Ctx | null>(null);
export const T03Provider: React.FC<{value: T03Ctx; children: React.ReactNode}> = ({value, children}) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useT03 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useT03 outside <T03Provider>');
  return c;
};

/** mirror an x for RTL (LTR coordinates are the design coordinates) */
export const mx = (rtl: boolean, x: number) => (rtl ? W - x : x);
/** left edge of a box designed at LTR left `x` with width `w` */
export const mleft = (rtl: boolean, x: number, w: number) => (rtl ? W - x - w : x);
const sid = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '');

/** a src prop may be a public/ path or an absolute URL */
export const srcOf = (s: string) => (/^(https?:|data:)/.test(s) ? s : staticFile(s));

/** directional Gaussian blur on a full-frame layer (σx, σy in px) — no multi-sample ghosting */
export const BlurLayer: React.FC<{sx: number; sy: number; children: React.ReactNode; style?: CSSProperties}> = ({sx, sy, children, style}) => {
  const id = `t03b${sid(useId())}`;
  const a = Math.min(60, Math.max(0, sx));
  const b = Math.min(60, Math.max(0, sy));
  if (a < 0.25 && b < 0.25) return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
  const iso = Math.abs(a - b) < 0.15;
  return (
    <AbsoluteFill style={{...style, filter: iso ? `blur(${a.toFixed(2)}px)${style?.filter ? ` ${style.filter}` : ''}` : `url(#${id})${style?.filter ? ` ${style.filter}` : ''}`}}>
      {!iso ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${a.toFixed(2)} ${b.toFixed(2)}`} edgeMode="none" />
          </filter>
        </svg>
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

/* ───────── the permanent atmosphere plane: ground + turbulent nebula + dot grid + embers + vignette ───────── */
export const Atmos: React.FC<{f: number; glow?: number; cx?: number; cy?: number; embers?: number; emberColor?: string; dots?: number}> = ({f, glow = 1, cx = 0.5, cy = 0.45, embers = 0, emberColor, dots = 1}) => {
  const {P} = useT03();
  const id = `t03n${sid(useId())}`;
  const s = f / 60;
  // the smoke drifts ≤ ~40 px/s; rendered at half resolution (960×540, scaled ×2) — soft by nature and 4× cheaper
  const dx = -60 + 26 * s;
  const dy = -40 + 9 * Math.sin(s * 0.35);
  const ec = emberColor ?? P.climax;
  const [nr, ng, nb] = rgbaOf(P.nebula).map((v) => (v / 255).toFixed(3));
  return (
    <AbsoluteFill style={{background: P.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(70% 70% at ${(cx * 100).toFixed(1)}% ${(cy * 100).toFixed(1)}%, ${alpha(P.nebula, 0.14 * glow)}, ${alpha(P.nebula, 0)} 70%)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 540, transform: 'scale(2)', transformOrigin: '0 0', opacity: clamp(0.62 * glow, 0, 1)}}>
        <svg width={960} height={540} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.0065 0.0085" numOctaves={4} seed={11} />
              <feColorMatrix type="matrix" values={`0 0 0 0 ${nr}  0 0 0 0 ${ng}  0 0 0 0 ${nb}  2.6 0 0 0 -1.25`} />
            </filter>
            <radialGradient id={`${id}m`} cx={cx} cy={cy} r="0.62">
              <stop offset="0" stopColor="#fff" stopOpacity={1} />
              <stop offset="0.55" stopColor="#fff" stopOpacity={0.45} />
              <stop offset="1" stopColor="#fff" stopOpacity={0} />
            </radialGradient>
            <mask id={`${id}k`}>
              <rect width={960} height={540} fill={`url(#${id}m)`} />
            </mask>
          </defs>
          <g mask={`url(#${id}k)`}>
            <g transform={`translate(${(dx / 2).toFixed(2)} ${(dy / 2).toFixed(2)})`}>
              <rect x={-60} y={-60} width={1100} height={680} filter={`url(#${id})`} opacity={0.55} style={{mixBlendMode: 'normal'}} fill={P.nebula} />
            </g>
          </g>
        </svg>
      </div>
      <SmokeTint f={f} glow={glow} cx={cx} cy={cy} />
      {dots > 0 ? (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${alpha(P.ink, 0.13 * dots)} 1.3px, rgba(0,0,0,0) 1.7px)`,
            backgroundSize: '44px 44px',
            backgroundPosition: `${(22 + ((s * 4) % 44)).toFixed(2)}px ${(22 + ((s * 1.5) % 44)).toFixed(2)}px`,
          }}
        />
      ) : null}
      {embers > 0 ? <Embers f={f} n={embers} color={ec} /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(115% 100% at 50% 45%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.72) 100%)'}} />
    </AbsoluteFill>
  );
};

/** the coloured smoke: two soft lobes drifting (the SVG turbulence above supplies the grain of the smoke) */
const SmokeTint: React.FC<{f: number; glow: number; cx: number; cy: number}> = ({f, glow, cx, cy}) => {
  const {P} = useT03();
  const s = f / 60;
  const a = (cx + 0.08 * Math.sin(s * 0.21)) * 100;
  const b = (cy + 0.06 * Math.cos(s * 0.17)) * 100;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(32% 40% at ${a.toFixed(2)}% ${b.toFixed(2)}%, ${alpha(P.nebula, 0.2 * glow)}, ${alpha(P.nebula, 0)} 72%), radial-gradient(26% 30% at ${(a + 14).toFixed(2)}% ${(b + 16).toFixed(2)}%, ${alpha(P.nebula, 0.1 * glow)}, ${alpha(P.nebula, 0)} 70%)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};

/** rising embers (seeded): small glowing dots with a sway */
export const Embers: React.FC<{f: number; n: number; color: string; seed?: number; area?: [number, number, number, number]}> = ({f, n, color, seed = 5, area = [0, 0, W, H]}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const period = 130 + 170 * rnd(seed * 3 + i);
      const ph = (((f + rnd(seed + i * 7) * period) % period) + period) % period / period;
      const x = area[0] + rnd(seed * 11 + i) * area[2] + Math.sin(ph * 6.28 * 1.3 + i) * 26;
      const y = area[1] + area[3] * (1.05 - ph * 1.2);
      const sz = 2 + 3.5 * rnd(seed * 13 + i);
      const o = Math.sin(Math.PI * ph) * (0.35 + 0.65 * rnd(seed * 17 + i));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: color, opacity: o, boxShadow: `0 0 ${(sz * 3).toFixed(1)}px ${alpha(color, 0.8)}`}} />;
    })}
  </>
);

/* ───────── SM8 caption: sans words + ONE contrast-face accent word, words 2/2/3/4 f apart, 6 f blur-rise ───────── */
export const accentFamily = (word: string) => (hasArabic(word) ? FAMILY.accentArabic : FAMILY.accentLatin);

export const Caption: React.FC<{
  f: number;
  at: number;
  text: string;
  accent: string;
  y: number;
  size?: number;
  /** exit: blur-out starting at this frame (6 f) */
  exitAt?: number;
  accentColor?: string;
  /** the accent word decodes from scrambled glyphs (Latin) / cycling whole words (Arabic) */
  decode?: number;
  weight?: number;
  style?: CSSProperties;
}> = ({f, at, text, accent, y, size = 104, exitAt, accentColor, decode = 0, weight = 700, style}) => {
  const {P, rtl} = useT03();
  if (f < at - 1) return null;
  const words = text.split(' ').filter(Boolean);
  const all = [...words.map((w) => ({w, acc: false})), {w: accent, acc: true}];
  const ex = exitAt === undefined ? 0 : clamp((f - exitAt) / 7);
  if (ex >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: W,
        top: y - size * 0.75,
        height: size * 1.5,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'baseline',
        direction: rtl ? 'rtl' : 'ltr',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {all.map(({w, acc}, i) => {
        // exit: words leave in reading order too, 1 f apart, blurring
        const pe = exitAt === undefined ? 0 : clamp((f - exitAt - i) / 6);
        const p = capWordP(f, at, i) * (1 - pe);
        const arabic = hasArabic(w);
        const fam = acc ? accentFamily(w) : FAMILY.display;
        const shown = acc && decode > 0 ? decoded(w, f, capAt(at, i), capAt(at, i) + decode) : w;
        const sz = acc ? size * (arabic ? 1.12 : 1.16) : size;
        const col = acc ? accentColor ?? P.ink : P.ink;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginInlineEnd: i < all.length - 1 ? size * 0.26 : 0,
              fontFamily: fam,
              fontStyle: acc && !arabic ? 'italic' : 'normal',
              fontWeight: acc ? 400 : weight,
              fontSize: sz,
              lineHeight: 1,
              letterSpacing: arabic || acc ? 0 : -size * 0.018,
              color: col,
              opacity: clamp(p * 1.25),
              transform: `translateY(${((1 - p) * size * 0.2 + pe * -size * 0.1).toFixed(2)}px)`,
              filter: 1 - p > 0.02 ? `blur(${((1 - p) * size * 0.1).toFixed(2)}px)` : undefined,
              textShadow: `0 4px 30px ${alpha(P.bg, 0.8)}`,
            }}
          >
            {shown}
          </span>
        );
      })}
    </div>
  );
};

const POOL_LAT = 'abcdefghijklmnopqrstuvwxyz';
const POOL_AR_WORDS = ['نمو', 'فكرة', 'خطوة', 'نتيجة', 'وقت', 'صوت', 'أثر', 'قيمة'];
/** decode reveal: Latin letters cycle and resolve left → right; Arabic cycles WHOLE words (never letters) */
export const decoded = (text: string, f: number, a: number, b: number) => {
  if (f >= b) return text;
  if (hasArabic(text)) {
    if (f < a) return text;
    const k = Math.floor((f - a) / 3);
    return f >= b - 4 ? text : POOL_AR_WORDS[(k * 3 + 1) % POOL_AR_WORDS.length];
  }
  const ch = Array.from(text);
  const n = ch.length;
  return ch
    .map((c, k) => {
      if (/[\s.,!?]/.test(c)) return c;
      const done = f >= a + ((b - a) * (k + 1)) / (n + 1);
      return done ? c : POOL_LAT[Math.floor(rnd(k * 17.3 + Math.floor(f / 2) * 3.1) * POOL_LAT.length)];
    })
    .join('');
};

/* ───────── the mark: generic circle-square (or the brand's logo image) ───────── */
export const Mark: React.FC<{size: number; glow?: number; style?: CSSProperties}> = ({size, glow = 0, style}) => {
  const {p, P} = useT03();
  const id = `t03m${sid(useId())}`;
  if (p.brand.logo) {
    return <Img src={srcOf(p.brand.logo)} style={{position: 'absolute', left: 0, top: 0, width: size, height: size, objectFit: 'contain', filter: glow > 0 ? `drop-shadow(0 0 ${(size * 0.2 * glow).toFixed(1)}px ${alpha(P.fill, 0.7)})` : undefined, ...style}} />;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: glow > 0 ? `drop-shadow(0 0 ${(size * 0.16 * glow).toFixed(1)}px ${alpha(P.fill, 0.75)})` : undefined, ...style}}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={P.accentSoft} />
          <stop offset="0.55" stopColor={P.accent} />
          <stop offset="1" stopColor={P.accent} />
        </linearGradient>
      </defs>
      <rect x={8} y={8} width={150} height={150} rx={40} fill={`url(#${id})`} />
      <circle cx={122} cy={122} r={70} fill={P.fill} />
      <circle cx={122} cy={122} r={70} fill="none" stroke={alpha(P.bg, 0.35)} strokeWidth={3} />
    </svg>
  );
};
/** where the whip dives: the mark's flattest colour region (fraction of the mark box) */
export const markFocus = (p: T03Params): [number, number] => p.brand.markFocus ?? (p.brand.logo ? [0.5, 0.5] : [0.61, 0.61]);

/* ───────── cards, avatars, icons ───────── */
export const cardStyle = (P: T03Palette, glow?: string): CSSProperties => ({
  position: 'absolute',
  borderRadius: 34,
  background: `linear-gradient(180deg, ${alpha('#FFFFFF', 0.035)}, ${alpha('#FFFFFF', 0)} 40%), ${P.surface}`,
  border: `2px solid ${glow ?? alpha(P.ink, 0.07)}`,
  boxShadow: glow ? `0 0 0 1px ${alpha(glow, 0.5)}, 0 0 60px ${alpha(glow, 0.45)}, 0 30px 80px ${alpha('#000000', 0.55)}` : `0 30px 80px ${alpha('#000000', 0.55)}, inset 0 1px 0 ${alpha('#FFFFFF', 0.06)}`,
  overflow: 'hidden',
});

export const Avatar: React.FC<{label: string; size: number; color: string; style?: CSSProperties}> = ({label, size, color, style}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle at 35% 30%, ${alpha('#FFFFFF', 0.28)}, ${alpha('#FFFFFF', 0)} 60%), ${color}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#FFFFFF',
      fontFamily: FAMILY.display,
      fontWeight: 700,
      fontSize: size * (hasArabic(label) ? 0.46 : 0.36),
      flexShrink: 0,
      ...style,
    }}
  >
    {label}
  </div>
);

/** avatar colours derived from the palette (no invented brand colours) */
export const avatarColor = (P: T03Palette, i: number) => [P.accent, P.climax, '#6E7890', P.fill, P.accentSoft, '#4A5570'][i % 6];

/** tiny line icons (reply, repost, bookmark, views, image, smile, calendar, check) drawn in SVG */
export const Icon: React.FC<{kind: 'reply' | 'repost' | 'save' | 'saveFill' | 'views' | 'image' | 'smile' | 'cal' | 'check' | 'spark'; size: number; color: string; style?: CSSProperties}> = ({kind, size, color, style}) => {
  const sw = 2.2;
  const common = {fill: 'none', stroke: color, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const body = {
    reply: <path d="M4 12a8 7 0 1 1 4 6l-4 2 1.2-3.6A7 7 0 0 1 4 12z" {...common} />,
    repost: (
      <g {...common}>
        <path d="M7 7h9l-2.5-2.5M17 17H8l2.5 2.5" />
        <path d="M16 7v4M8 17v-4" />
      </g>
    ),
    save: <path d="M7 4h10v16l-5-3.6L7 20z" {...common} />,
    saveFill: <path d="M7 4h10v16l-5-3.6L7 20z" fill={color} stroke={color} strokeWidth={sw} strokeLinejoin="round" />,
    views: (
      <g {...common}>
        <path d="M5 19V13M10 19V8M15 19v-6M20 19V5" />
      </g>
    ),
    image: (
      <g {...common}>
        <rect x={4} y={4} width={16} height={16} rx={3} />
        <circle cx={9} cy={9.5} r={1.6} />
        <path d="M5 18l5-5 4 4 2-2 3 3" />
      </g>
    ),
    smile: (
      <g {...common}>
        <circle cx={12} cy={12} r={8} />
        <path d="M8.5 13.5c1.8 2.2 5.2 2.2 7 0M9.5 9.5v.2M14.5 9.5v.2" />
      </g>
    ),
    cal: (
      <g {...common}>
        <rect x={4} y={5.5} width={16} height={14.5} rx={2.5} />
        <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      </g>
    ),
    check: <path d="M6 12.5l4 4 8-9" {...common} strokeWidth={3} />,
    spark: <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill={color} stroke="none" />,
  }[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0, ...style}}>
      {body}
    </svg>
  );
};

/** the rebuilt-UI truth label (e.g. «عرض توضيحي»), inside a card corner */
export const DemoTag: React.FC<{style?: CSSProperties}> = ({style}) => {
  const {p, P, rtl} = useT03();
  if (!p.demoLabel) return null;
  return (
    <div style={{position: 'absolute', bottom: 14, [rtl ? 'left' : 'right']: 20, fontFamily: FAMILY.display, fontSize: 20, fontWeight: 600, color: alpha(P.inkSoft, 0.9), padding: '2px 10px', borderRadius: 999, border: `1px solid ${alpha(P.inkSoft, 0.35)}`, ...style}}>
      {p.demoLabel}
    </div>
  );
};

/** flat full-frame colour (flash / whiteout / fill) */
export const Flat: React.FC<{color: string; o?: number}> = ({color, o = 1}) => (o <= 0.002 ? null : <AbsoluteFill style={{background: color, opacity: clamp(o)}} />);

/** helper: numbers in the film's digits */
export const digits = (rtl: boolean, s: string) => (rtl ? s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace(/,/g, '٬') : s);

export const lerpC = lerp;
