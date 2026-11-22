/* Product-UI kit — NEUTRAL SCAFFOLDS ONLY. Rebuild the REAL product screens as live layers with the product's REAL
   tokens (colours, radius, font, shadows read from its CSS — never screenshots stretched, never invented features);
   these components only show the pattern (typing, focus, press, toast) and take their colours, radius and font from
   the style so a scaffold never imposes a look. Every string you pass must exist in the product (record its source
   in docs/SOURCES.md). Demo data is labelled on screen with <DemoTag/>. Sizes are for a 1920×1080 world seen at
   camera scale ≈ 1 — proof text that the viewer must read needs ≥ 34 px at the camera scale it is shown. */
import React from 'react';
import {Caret, DIR, E, alpha, ease, familyOf, pr, shadowOf, typed, useStepped, useStyle} from './core';

const useR = (): React.CSSProperties => {
  const s = useStyle();
  return {position: 'absolute', fontFamily: familyOf(s, false), direction: DIR};
};

/** card with the style's surface, radius and depth model; (x, y) = centre */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; depth?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, r, depth = 1, children, style}) => {
  const s = useStyle();
  const R = useR();
  return (
    <div
      style={{
        ...R,
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: r ?? s.shape.radius,
        background: s.palette.surface,
        border: s.texture.shadow === 'hard' || s.texture.shadow === 'none' ? `${Math.max(1, s.shape.stroke * 0.6)}px solid ${s.palette.line}` : undefined,
        boxShadow: shadowOf(s, depth),
        overflow: 'hidden',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** primary button; press ∈ [0,1] from a Cursor click (1 − |f − click| / 6) */
export const Btn: React.FC<{x: number; y: number; w: number; h?: number; label: string; press?: number; size?: number; bg?: string; color?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h = 96, label, press = 0, size = 38, bg, color, style, children}) => {
  const s = useStyle();
  const R = useR();
  return (
    <div
      style={{
        ...R,
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: Math.min(s.shape.radius, h / 2),
        background: bg ?? s.palette.accent,
        color: color ?? s.palette.onAccent,
        fontSize: size,
        fontWeight: s.type.key,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${1 - 0.06 * press})`,
        boxShadow: s.texture.shadow === 'none' ? undefined : `0 18px 40px ${alpha(s.palette.dark, 0.18 + 0.14 * press)}`,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        ...style,
      }}
    >
      {label}
      {children}
    </div>
  );
};

/** labelled input whose value is TYPED between frames a and b (real Arabic shaping as letters arrive) */
export const Field: React.FC<{x: number; y: number; w: number; label: string; value: string; a: number; b: number; focus?: boolean; size?: number}> = ({x, y, w, label, value, a, b, focus = false, size = 36}) => {
  const s = useStyle();
  const R = useR();
  const f = useStepped();
  const v = typed(value, f, a, b);
  const P = s.palette;
  return (
    <div style={{...R, left: x - w / 2, top: y, width: w}}>
      <div style={{fontSize: size * 0.72, fontWeight: 700, color: P.inkSoft, marginBottom: 12}}>{label}</div>
      <div
        style={{
          height: size * 2.1,
          borderRadius: Math.min(s.shape.radius * 0.75, size),
          border: `3px solid ${focus ? P.accent : P.line}`,
          boxShadow: focus ? `0 0 0 6px ${alpha(P.accent, 0.18)}` : undefined,
          background: P.surface,
          display: 'flex',
          alignItems: 'center',
          padding: `0 ${size * 0.6}px`,
          fontSize: size,
          fontWeight: 500,
          color: P.ink,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        {v}
        {focus ? <Caret h={size * 1.1} /> : null}
      </div>
    </div>
  );
};

/** small rounded tag; on > 0.5 = selected */
export const Chip: React.FC<{label: string; x: number; y: number; on?: number; size?: number}> = ({label, x, y, on = 0, size = 28}) => {
  const s = useStyle();
  const R = useR();
  const P = s.palette;
  return (
    <div
      style={{
        ...R,
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        padding: `${size * 0.3}px ${size * 0.8}px ${size * 0.42}px`,
        borderRadius: 999,
        fontSize: size,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        color: on > 0.5 ? P.onAccent : P.ink,
        background: on > 0.5 ? P.accent : alpha(P.surface, 0.92),
        border: `2px solid ${on > 0.5 ? P.accent : P.line}`,
        boxShadow: s.texture.shadow === 'none' ? undefined : `0 10px 26px ${alpha(P.dark, 0.1)}`,
      }}
    >
      {label}
    </div>
  );
};

/** toast/notification that slides in at `at` */
export const Notice: React.FC<{x: number; y: number; w: number; title: string; body?: string; at: number}> = ({x, y, w, title, body, at}) => {
  const s = useStyle();
  const R = useR();
  const f = useStepped();
  const p = pr(f, at, at + 16, s.motion.overshoot > 0 ? E.back : ease(s.motion.enter));
  if (p <= 0) return null;
  return (
    <div
      style={{
        ...R,
        left: x - w / 2,
        top: y,
        width: w,
        padding: '26px 32px',
        borderRadius: s.shape.radius,
        background: s.palette.surface,
        boxShadow: shadowOf(s, 0.9),
        opacity: Math.min(1, p * 1.3),
        transform: `translateY(${(1 - p) * -40}px) scale(${0.94 + 0.06 * p})`,
      }}
    >
      <div style={{fontSize: 34, fontWeight: 800, color: s.palette.ink}}>{title}</div>
      {body ? <div style={{fontSize: 26, fontWeight: 500, color: s.palette.inkSoft, marginTop: 8}}>{body}</div> : null}
    </div>
  );
};

/** honesty label for demo accounts / placeholder data. Keep it on screen while demo data is visible. */
export const DemoTag: React.FC<{x?: number; y?: number; o?: number; label?: string}> = ({x = 64, y = 1000, o = 1, label = DIR === 'rtl' ? 'حساب تجريبي · بيانات افتراضية' : 'Demo account · sample data'}) => {
  const s = useStyle();
  const R = useR();
  return (
    <div style={{...R, left: x, top: y, padding: '8px 20px 12px', borderRadius: 999, background: alpha(s.palette.dark, 0.72), color: s.palette.onDark, fontSize: 24, fontWeight: 700, whiteSpace: 'nowrap', opacity: o}}>{label}</div>
  );
};
