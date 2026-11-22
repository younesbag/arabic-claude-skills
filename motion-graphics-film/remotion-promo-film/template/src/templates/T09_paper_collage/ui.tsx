/* T09 UI pieces: the die-cut wrapper (`Cut`), the generic paper-doll character and small props (placeholders — the film
   supplies real sticker art through the props), and the particles that run on ones (`Ones`, `Burst`, `Sparkle`).
   All artwork is generic geometry drawn from the palette: no reference character, prop or brand is reproduced. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {StyleProvider, useStepped, useStyle} from '../../engine/style-context';
import {clamp, lerp} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {Sticker} from '../../engine/grammar/paper';
import {useT09} from './ctx';
import type {Pose} from './params';

/** children animate on ones (particles, burst lines, confetti — R09 keeps them crisp while the cut-outs step) */
export const Ones: React.FC<{children: React.ReactNode}> = ({children}) => {
  const S = useStyle();
  return <StyleProvider style={{...S, motion: {...S.motion, stepped: 1}}}>{children}</StyleProvider>;
};

/** a die-cut sticker positioned by its CENTRE: white border + paper shadow (the engine Sticker, sized to the object so
 *  the filter never runs over the full frame). rot/s/dx/dy are the animated transform (apply them on the stepped clock). */
export const Cut: React.FC<{cx: number; cy: number; w: number; h: number; rot?: number; s?: number; dx?: number; dy?: number; border?: number; shadow?: number; opacity?: number; children: React.ReactNode}> = ({cx, cy, w, h, rot = 0, s = 1, dx = 0, dy = 0, border = 8, shadow = 8, opacity = 1, children}) => {
  const {P} = useT09();
  if (s <= 0.001 || opacity <= 0) return null;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transformOrigin: '50% 50%', transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${s.toFixed(4)})`, opacity}}>
      <Sticker border={border} shadow={shadow} color={P.palette.sticker} style={{inset: 'auto', left: 0, top: 0, width: w, height: h}}>
        {children}
      </Sticker>
    </div>
  );
};

/** the character (380 × 700): a generic paper doll, one drawing per pose (replacement-pose acting, never limb tweening).
 *  Real art: props.hero.poses[pose] (a transparent PNG/SVG under public/). */
export const Char: React.FC<{pose: Pose}> = ({pose}) => {
  const {P} = useT09();
  const art = P.hero.poses?.[pose];
  if (art) return <Img src={staticFile(art)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain'}} />;
  const {c1, c2, ink} = P.palette;
  const arm = (d: string) => <path d={d} stroke={c2} strokeWidth={46} strokeLinecap="round" fill="none" />;
  const hand = (x: number, y: number) => <circle cx={x} cy={y} r={30} fill={c1} />;
  return (
    <svg width="100%" height="100%" viewBox="0 0 380 700" style={{position: 'absolute', inset: 0}}>
      {pose === 'calm' ? (
        <>
          {arm('M100 330 Q56 450 88 560')}
          {arm('M280 330 Q324 450 292 560')}
          {hand(88, 570)}
          {hand(292, 570)}
        </>
      ) : null}
      {pose === 'panic' ? (
        <>
          {arm('M100 330 Q34 300 108 208')}
          {arm('M280 330 Q346 300 272 208')}
          {hand(108, 200)}
          {hand(272, 200)}
        </>
      ) : null}
      {pose === 'wave' ? (
        <>
          {arm('M100 330 Q56 450 88 560')}
          {hand(88, 570)}
          {arm('M280 330 Q356 250 322 140')}
          {hand(322, 130)}
        </>
      ) : null}
      {pose === 'jump' ? (
        <>
          {arm('M100 330 Q34 240 68 128')}
          {arm('M280 330 Q346 240 312 128')}
          {hand(68, 118)}
          {hand(312, 118)}
        </>
      ) : null}
      <path d="M104 296 Q190 250 276 296 L304 688 L76 688 Z" fill={c2} />
      <circle cx={190} cy={188} r={96} fill={c1} />
      <path d="M96 176 Q104 84 190 84 Q276 84 284 176 Q236 130 190 132 Q144 130 96 176 Z" fill={ink} />
      <circle cx={152} cy={196} r={pose === 'panic' ? 13 : 9} fill={ink} />
      <circle cx={228} cy={196} r={pose === 'panic' ? 13 : 9} fill={ink} />
      {pose === 'panic' ? <ellipse cx={190} cy={250} rx={17} ry={24} fill={ink} /> : <path d="M148 240 Q190 276 232 240" stroke={ink} strokeWidth={9} strokeLinecap="round" fill="none" />}
    </svg>
  );
};

export const Bulb: React.FC = () => {
  const {P} = useT09();
  if (P.art.idea) return <Img src={staticFile(P.art.idea)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain'}} />;
  return (
    <svg width="100%" height="100%" viewBox="0 0 150 170" style={{position: 'absolute', inset: 0}}>
      <circle cx={75} cy={68} r={52} fill={P.palette.loud} />
      <rect x={52} y={114} width={46} height={34} rx={10} fill={P.palette.inkSoft} />
      <rect x={58} y={150} width={34} height={14} rx={7} fill={P.palette.ink} />
    </svg>
  );
};

export const Dice: React.FC = () => {
  const {P} = useT09();
  if (P.art.dice) return <Img src={staticFile(P.art.dice)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain'}} />;
  const dot = (x: number, y: number) => <circle cx={x} cy={y} r={8} fill={P.palette.ink} />;
  return (
    <svg width="100%" height="100%" viewBox="0 0 220 140" style={{position: 'absolute', inset: 0}}>
      <rect x={6} y={30} width={96} height={96} rx={20} fill="#FFFFFF" transform="rotate(-10 54 78)" />
      <g transform="rotate(-10 54 78)">{[[34, 58], [78, 98], [56, 78]].map(([x, y], i) => <React.Fragment key={i}>{dot(x, y)}</React.Fragment>)}</g>
      <rect x={112} y={14} width={96} height={96} rx={20} fill={P.palette.c3} transform="rotate(9 160 62)" />
      <g transform="rotate(9 160 62)">{[[138, 40], [182, 40], [138, 84], [182, 84]].map(([x, y], i) => <React.Fragment key={i}>{dot(x, y)}</React.Fragment>)}</g>
    </svg>
  );
};

/** the rebuilt phone sticker: navy body, light screen, a title bar; `image` = a real UI capture instead */
export const Device: React.FC<{w: number; h: number; children?: React.ReactNode}> = ({w, h, children}) => {
  const {P, ui, rtl} = useT09();
  if (P.device.image) return <Img src={staticFile(P.device.image)} style={{position: 'absolute', inset: 0, width: w, height: h, objectFit: 'cover', borderRadius: 40}} />;
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 44, background: P.palette.navy}}>
      <div style={{position: 'absolute', left: 14, top: 14, right: 14, bottom: 14, borderRadius: 32, background: '#F6F4EF', overflow: 'hidden', direction: rtl ? 'rtl' : 'ltr'}}>
        <div style={{height: 70, background: P.palette.c2, color: '#FFFFFF', fontFamily: ui, fontSize: 26, fontWeight: 700, display: 'flex', alignItems: 'center', padding: '0 24px'}}>{P.device.title}</div>
        {children}
      </div>
    </div>
  );
};

export const Bubble: React.FC<{text: string; w?: number; alt?: boolean}> = ({text, w = 240, alt = false}) => {
  const {P, ui, rtl} = useT09();
  return (
    <div style={{width: w, height: 58, borderRadius: 26, background: alt ? P.palette.sticker : P.palette.success, border: alt ? `2px solid ${P.palette.paper2}` : 'none', color: alt ? P.palette.ink : '#FFFFFF', fontFamily: ui, fontSize: 24, fontWeight: 500, display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box', direction: rtl ? 'rtl' : 'ltr', whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

/** a paper slip with one line of text (the overflow of the chat) */
export const Slip: React.FC<{text: string}> = ({text}) => {
  const {P, ui, rtl} = useT09();
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFEFA', borderRadius: 6, direction: rtl ? 'rtl' : 'ltr', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ui, fontSize: 34, fontWeight: 700, color: P.palette.ink, backgroundImage: `repeating-linear-gradient(180deg, transparent 0 34px, ${P.palette.paper2} 34px 36px)`}}>
      {text}
    </div>
  );
};

/** scissors: two blades opening/closing on the step; drawn pointing along +x */
export const Scissors: React.FC<{open: number}> = ({open}) => {
  const {P} = useT09();
  const a = 4 + 12 * open;
  const blade = (rot: number) => (
    <g transform={`rotate(${rot} 30 45)`}>
      <path d="M30 45 L190 41 L190 49 Z" fill="#CDD1DA" stroke={P.palette.ink} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={22} cy={45 + (rot > 0 ? 12 : -12)} r={15} fill="none" stroke={P.palette.alarm} strokeWidth={9} />
    </g>
  );
  return (
    <svg width={210} height={90} viewBox="0 0 210 90" style={{overflow: 'visible'}}>
      {blade(-a)}
      {blade(a)}
    </svg>
  );
};

/** the traffic-light sticker: three lamps, `on` = 0 red · 1 yellow · 2 green · −1 none */
export const Light: React.FC<{on: number}> = ({on}) => {
  const {P} = useT09();
  const lamps = [P.palette.alarm, P.palette.c1, P.palette.success];
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 46, background: P.palette.navy, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly'}}>
      {lamps.map((c, i) => (
        <div key={i} style={{width: 96, height: 96, borderRadius: '50%', background: on === i ? c : 'rgba(255,255,255,0.14)', boxShadow: on === i ? `0 0 34px 8px ${c}` : 'none'}} />
      ))}
    </div>
  );
};

export const Avatar: React.FC<{name: string; hue: number; d?: number}> = ({name, hue, d = 118}) => {
  const {P, ui} = useT09();
  const c = [P.palette.c1, P.palette.c2, P.palette.c3][hue % 3];
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: c, color: '#FFFFFF', fontFamily: ui, fontSize: d * 0.24, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap'}}>{name}</div>
  );
};

/** a pill sticker with text (step pills, CTA, tags) */
export const Pill: React.FC<{text: string; bg: string; color?: string; size?: number; display?: boolean}> = ({text, bg, color = '#FFFFFF', size = 40, display = false}) => {
  const {ui, display: dsp, rtl} = useT09();
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 999, background: bg, color, fontFamily: display ? dsp : ui, fontSize: size, fontWeight: display ? 800 : 700, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr'}}>{text}</div>
  );
};

/** a hand pointer (fist + finger), tip at the top-left of its box */
export const Hand: React.FC = () => {
  const {P} = useT09();
  return (
    <svg width={96} height={116} viewBox="0 0 96 116" style={{overflow: 'visible'}}>
      <path d="M30 14 Q30 2 42 2 Q54 2 54 14 L54 48 L72 50 Q86 52 86 66 L86 92 Q86 112 64 112 L38 112 Q16 112 12 90 L4 62 Q2 52 12 52 L30 62 Z" fill={P.palette.sticker} stroke={P.palette.ink} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

/** radial burst lines (R09 slam: 16 lines, scale 0.5 → 1.3 over 12 f, fading) — runs on ones */
export const Burst: React.FC<{at: number; cx: number; cy: number; r0?: number; r1?: number; n?: number; color?: string}> = ({at, cx, cy, r0 = 190, r1 = 300, n = 16, color}) => {
  const {P} = useT09();
  const f = useStepped();
  const t = f - at;
  if (t < 0 || t > 16) return null;
  const k = lerp(0.5, 1.3, EG.outExpo(clamp(t / 12)));
  const op = 1 - clamp((t - 8) / 8);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        return <line key={i} x1={cx + c * r0 * k} y1={cy + s * r0 * k} x2={cx + c * r1 * k} y2={cy + s * r1 * k} stroke={color ?? P.palette.c3} strokeWidth={9} strokeLinecap="round" opacity={op} />;
      })}
    </svg>
  );
};

/** a four-point sparkle cross that pops with a short spring (ones) */
export const Sparkle: React.FC<{at: number; cx: number; cy: number; size?: number; color?: string}> = ({at, cx, cy, size = 70, color = '#FFFFFF'}) => {
  const f = useStepped();
  const t = f - at;
  if (t < 0) return null;
  const k = EG.outExpo(clamp(t / 8));
  const s = size * k * (1 - 0.15 * clamp((t - 8) / 20));
  return (
    <svg width={size * 2} height={size * 2} viewBox="-50 -50 100 100" style={{position: 'absolute', left: cx - size, top: cy - size, transform: `scale(${(s / size).toFixed(3)}) rotate(${(t * 2).toFixed(1)}deg)`, overflow: 'visible'}}>
      <path d="M0 -46 Q4 -4 46 0 Q4 4 0 46 Q-4 4 -46 0 Q-4 -4 0 -46 Z" fill={color} />
    </svg>
  );
};
