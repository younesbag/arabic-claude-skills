/* T06 UI rebuild kit — dark dev-tool panels in the one-accent token system (R06 SPEC §3: panels #111312 with 1 px
   borders, grotesk semibold titles ≈ 3 % H, mono metadata ≈ 2 % H, tracked all-caps mono labels, accent only for
   state/keywords). Everything is live text; positions are WORLD px (the stage camera re-frames them). */
import React, {CSSProperties} from 'react';
import {alpha} from '../../engine/ease';
import {useT06} from './ctx';
import type {Rect} from './layout';

export const Box: React.FC<{r: Rect; fill?: string; border?: string; style?: CSSProperties; children?: React.ReactNode; dots?: boolean}> = ({r, fill, border, style, children, dots}) => {
  const {pal} = useT06();
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: r.r,
        background: fill ?? pal.surface,
        border: `1.5px solid ${border ?? pal.line}`,
        boxShadow: `0 30px 80px ${alpha('#000000', 0.45)}`,
        overflow: 'hidden',
        ...style,
      }}
    >
      {dots ? <DotGrid /> : null}
      {children}
    </div>
  );
};

/** faint dot-grid texture (R06 panels) */
export const DotGrid: React.FC<{step?: number; o?: number}> = ({step = 22, o = 0.06}) => {
  const {pal} = useT06();
  return <div style={{position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${alpha(pal.ink, o)} 1px, transparent 1.4px)`, backgroundSize: `${step}px ${step}px`}} />;
};

/** absolutely positioned text; x = the reading-start edge in world px (left in LTR) */
export const Tx: React.FC<{
  x: number;
  y: number;
  size: number;
  children: React.ReactNode;
  mono?: boolean;
  w?: number;
  color?: string;
  o?: number;
  caps?: boolean;
  track?: number;
  align?: 'left' | 'center' | 'right';
  style?: CSSProperties;
}> = ({x, y, size, children, mono, w = 600, color, o = 1, caps, track = 0, align = 'left', style}) => {
  const {pal, mono: fm, sans} = useT06();
  const pos: CSSProperties = align === 'center' ? {left: x, transform: 'translateX(-50%)'} : align === 'right' ? {right: 1920 - x} : {left: x};
  return (
    <div
      style={{
        position: 'absolute',
        top: y - size * 0.62,
        ...pos,
        fontFamily: mono ? `'${fm}', '${sans}'` : `'${sans}'`,
        fontSize: size,
        fontWeight: w,
        lineHeight: 1.24,
        color: color ?? pal.ink,
        opacity: o,
        whiteSpace: 'pre',
        letterSpacing: track ? `${track}em` : undefined,
        textTransform: caps ? 'uppercase' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** small bordered chip ("workbench ▾"); `on` = accent state */
export const Chip: React.FC<{x: number; y: number; label: React.ReactNode; on?: boolean; size?: number; icon?: React.ReactNode; w?: number; o?: number; style?: CSSProperties}> = ({x, y, label, on, size = 20, icon, w, o = 1, style}) => {
  const {pal, sans} = useT06();
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y - size * 0.95,
        height: size * 1.9,
        minWidth: w,
        padding: `0 ${size * 0.55}px`,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.4,
        borderRadius: size * 0.3,
        border: `1.5px solid ${on ? alpha(pal.accent, 0.8) : pal.line}`,
        background: on ? alpha(pal.accent, 0.14) : pal.surface2,
        color: on ? pal.accent : pal.inkSoft,
        fontFamily: `'${sans}'`,
        fontWeight: 500,
        fontSize: size,
        whiteSpace: 'pre',
        opacity: o,
        ...style,
      }}
    >
      {icon}
      {label}
    </div>
  );
};

/** the accent send button with an arrow */
export const SendBtn: React.FC<{x: number; y: number; size?: number; press?: number}> = ({x, y, size = 38, press = 0}) => {
  const {pal} = useT06();
  const s = 1 - 0.14 * press;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 6, background: pal.accent, transform: `scale(${s})`, boxShadow: `0 0 ${10 + 18 * press}px ${alpha(pal.accent, 0.35 + 0.4 * press)}`}}>
      <svg width={size} height={size} viewBox="0 0 24 24" style={{position: 'absolute', inset: 0}}>
        <path d="M7 12h10M13 7l5 5-5 5" stroke={pal.onAccent} strokeWidth={2.6} fill="none" strokeLinecap="square" />
      </svg>
    </div>
  );
};

/** an 8-spoke spinner asterisk (a generic "working" glyph), rotating on the frame */
export const Spinner: React.FC<{x: number; y: number; size: number; rot?: number; color?: string}> = ({x, y, size, rot = 0, color}) => {
  const {pal} = useT06();
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `rotate(${rot}deg)`}}>
      {Array.from({length: 8}, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={Math.cos(a) * 3} y1={Math.sin(a) * 3} x2={Math.cos(a) * 11} y2={Math.sin(a) * 11} stroke={color ?? pal.ink} strokeWidth={2.4} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** a solid accent square (status LED) */
export const Led: React.FC<{x: number; y: number; size?: number; o?: number; color?: string}> = ({x, y, size = 14, o = 1, color}) => {
  const {pal} = useT06();
  return <div style={{position: 'absolute', left: x, top: y - size / 2, width: size, height: size, background: color ?? pal.accent, opacity: o, boxShadow: `0 0 10px ${alpha(color ?? pal.accent, 0.6)}`}} />;
};

/** a diff line (− red / + accent) in mono on a tinted strip */
export const DiffLine: React.FC<{x: number; y: number; w: number; sign: string; text: string; size?: number; o?: number}> = ({x, y, w, sign, text, size = 18, o = 1}) => {
  const {pal, mono} = useT06();
  const c = sign === '-' ? pal.danger : pal.accent;
  return (
    <div style={{position: 'absolute', left: x, top: y - size, width: w, height: size * 1.9, background: alpha(c, 0.14), borderLeft: `3px solid ${alpha(c, 0.8)}`, opacity: o}}>
      <div style={{position: 'absolute', left: 12, top: size * 0.3, fontFamily: `'${mono}'`, fontSize: size, color: sign === '-' ? '#F2A9A6' : pal.ink, whiteSpace: 'pre'}}>
        <span style={{color: c}}>{sign}</span> {text}
      </div>
    </div>
  );
};

/** status pill ("● Running") */
export const StatusPill: React.FC<{x: number; y: number; label: string; size?: number; o?: number}> = ({x, y, label, size = 17, o = 1}) => {
  const {pal, sans} = useT06();
  return (
    <div style={{position: 'absolute', left: x, top: y - size, height: size * 1.8, padding: `0 ${size * 0.6}px`, display: 'flex', alignItems: 'center', gap: size * 0.4, borderRadius: size * 0.3, background: alpha(pal.accent, 0.13), border: `1px solid ${alpha(pal.accent, 0.5)}`, color: pal.accent, fontFamily: `'${sans}'`, fontWeight: 600, fontSize: size, opacity: o, whiteSpace: 'pre'}}>
      <span style={{width: size * 0.45, height: size * 0.45, background: pal.accent, display: 'inline-block'}} />
      {label}
    </div>
  );
};

/** a mouse pointer (arrow) at world (x, y) with a press scale */
export const Pointer: React.FC<{x: number; y: number; press?: number; o?: number; size?: number}> = ({x, y, press = 0, o = 1, size = 34}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 20 26" style={{position: 'absolute', left: x - 2, top: y - 2, opacity: o, transform: `scale(${1 - 0.15 * press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.6))'}}>
    <path d="M1 1 L1 20 L6 15.5 L9.6 24 L13 22.6 L9.5 14.4 L16 14.4 Z" fill="#FFFFFF" stroke="#000000" strokeWidth={1.3} strokeLinejoin="round" />
  </svg>
);

/** a caret-down glyph for dropdown chips */
export const Down: React.FC<{size?: number; color?: string}> = ({size = 12, color}) => (
  <svg width={size} height={size} viewBox="0 0 12 12" style={{display: 'inline-block', flex: 'none'}}>
    <path d="M2.5 4.5 L6 8 L9.5 4.5" stroke={color ?? 'currentColor'} strokeWidth={1.8} fill="none" />
  </svg>
);

/** inline 8-spoke star (for chips/labels: flows with text) */
export const Star: React.FC<{size?: number; color?: string}> = ({size = 16, color}) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" style={{display: 'inline-block', flex: 'none', verticalAlign: 'middle'}}>
    {Array.from({length: 8}, (_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={Math.cos(a) * 3} y1={Math.sin(a) * 3} x2={Math.cos(a) * 11} y2={Math.sin(a) * 11} stroke={color ?? 'currentColor'} strokeWidth={2.6} strokeLinecap="round" />;
    })}
  </svg>
);
