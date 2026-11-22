/* Act 3 — compatibility (R07 B15–B16, f868–1020). A headline blooms word by word at the top ("Any X." then the
   contrast-face "Any Y.", the line re-centres as it grows); three code panels slide up staggered 14 f, each a fast
   ≤ 10 f travel with vertical motion blur and a spring settle (k400 d30, ≈ 12 px); an accent outline sweeps across
   the panels (2 f apart) and stays. Then S12 implode: every element tilts in 3D on its own axis (rotateX/Y ±35°,
   translateZ +300) while a crescent glint rolls across it, and everything collapses into one glowing point
   (scale 1 → 0.05, inCubic 7 f) just before the logo flash. Code stays LTR in RTL films. */
import React, {CSSProperties} from 'react';
import {alpha, clamp, lerp, mix} from '../../../engine/ease';
import {measure} from '../../../engine/core';
import {EG} from '../../../engine/grammar/easings';
import {springTo} from '../../../engine/grammar/springs';
import {useT07} from '../ctx';
import {bloomStyle, H, Layer, W, blurCss, q} from '../ui';
import {codeLine} from './Agent';

const PANEL_W = 614;
const PANEL_GAP = 16;
const PANEL_TOP = 262;
const PANEL_H = 760;
const HEAD_Y = 156;
const HEAD_SIZE = 96;

/** implode transform for an element whose centre is (cx, cy); i alternates the tilt axes */
const implode = (f: number, at: number, cx: number, cy: number, i: number) => {
  // tilt builds over 6 f (R07 f1013 ~10 deg, f1015 ~30 deg), the tumble/orbit peaks just before the pull (f1017)
  const qt = EG.inOutQuad(q(f, at, 6));
  const qp = EG.inCubic(q(f, at + 1, 7));
  const sx = i % 2 ? 1 : -1;
  const sy = i % 3 ? 1 : -1;
  // R07 S12: the pieces tumble (each on its own axes, spinning) and swing OUT around the centre before the pull
  const orbit = EG.inQuad(clamp((f - at - 2) / 5)) * (1 - qp);
  const ox = (cx - W / 2) * 0.35 * orbit;
  const oy = (cy - H / 2) * 0.5 * orbit + sy * 60 * orbit;
  return {
    t: `translate(${((W / 2 - cx) * qp + ox).toFixed(1)}px, ${((H / 2 - cy) * qp + oy).toFixed(1)}px) translateZ(${(220 * qt).toFixed(1)}px) rotateX(${(sy * 38 * qt).toFixed(2)}deg) rotateY(${(sx * 40 * qt).toFixed(2)}deg) rotate(${(sx * 16 * qt + sy * 70 * orbit + sy * 90 * qp).toFixed(2)}deg) scale(${lerp(1, 0.05, qp).toFixed(4)})`,
    blur: 10 * qp + 5 * qt,
    bright: 1 + 0.8 * qp,
    op: 1 - clamp((qp - 0.88) / 0.12),
    qt,
    qp,
  };
};

export const Compat: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, serif, rtl} = useT07();
  const {t, m} = plan;
  if (f < t.compat || f > t.logo + 1) return null;
  const pal = P.palette;
  const words = P.compat.line;
  const split = Math.max(1, words.findIndex((w) => w.accent));
  const a1 = t.compat + 4;
  const a2 = t.compat + 32;
  const ats = words.map((_, i) => (i < split ? a1 + i * 3 : a2 + (i - split) * 3));
  // re-centre as the second phrase arrives
  const gap = HEAD_SIZE * 0.27;
  const ww = words.map((w) => measure(w.text, w.accent ? HEAD_SIZE * 1.08 : HEAD_SIZE, w.accent ? 400 : 700, w.accent ? serif : sans));
  const wA = ww.slice(0, split).reduce((a, b) => a + b, 0) + gap * (split - 1);
  const wAll = ww.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const shift = ((wAll - wA) / 2) * (1 - EG.cubicOut(q(f, a2 - 2, 10)));
  const push = m.push(f, t.compat + 40, 1.4);
  const imp = t.implode;
  const pOp = (i: number) => clamp((f - (t.compat + 2 + i * 14)) / 3);
  let cur = W / 2 - wAll / 2 + shift;
  const lefts = ww.map((w) => {
    const x = cur;
    cur += w + gap;
    return x;
  });
  const headEls = words.map((wd, i) => {
    const w = ww[i];
    const left = rtl ? W - lefts[i] - w : lefts[i];
    const cx = left + w / 2;
    const st = bloomStyle(f, ats[i], {blur: 16});
    const im = implode(f, imp, cx, HEAD_Y, i + 3);
    const acc = wd.accent;
    const style: CSSProperties = {
      position: 'absolute',
      left,
      top: HEAD_Y - HEAD_SIZE * 0.65,
      width: w + 4,
      fontFamily: acc ? serif : sans,
      fontStyle: acc && !rtl ? 'italic' : 'normal',
      fontWeight: acc ? 400 : 700,
      fontSize: acc ? HEAD_SIZE * 1.08 : HEAD_SIZE,
      letterSpacing: acc || rtl ? 0 : '-0.02em',
      color: pal.ink,
      whiteSpace: 'nowrap',
      direction: rtl ? 'rtl' : 'ltr',
      lineHeight: 1.25,
      opacity: (st ? Number(st.opacity) : 0) * im.op,
      filter: [st?.filter ?? '', blurCss(im.blur) ?? '', im.bright > 1 ? `brightness(${im.bright.toFixed(2)})` : ''].filter(Boolean).join(' ') || undefined,
      transform: `${im.t} ${st?.transform ?? ''}`,
      transformOrigin: '50% 50%',
    };
    return (
      <div key={`w${i}`} style={style}>
        {wd.text}
      </div>
    );
  });
  const left0 = W / 2 - (3 * PANEL_W + 2 * PANEL_GAP) / 2;
  const panels = P.compat.panels.map((pn, i) => {
    const vi = rtl ? 2 - i : i; // reading order right→left in RTL
    const x = left0 + vi * (PANEL_W + PANEL_GAP);
    const at = t.compat + 2 + i * 14;
    const y = springTo(f, at, 440, 0, {stiffness: 400, damping: 30, mass: 1});
    const vy = Math.abs(y - springTo(f - 1, at, 440, 0, {stiffness: 400, damping: 30, mass: 1}));
    const sweep = EG.cubicOut(q(f, t.sweep + i * 2, 5));
    const im = implode(f, imp, x + PANEL_W / 2, PANEL_TOP + PANEL_H / 2, i);
    const glint = q(f, imp, 7);
    return (
      <div
        key={`p${i}`}
        style={{
          position: 'absolute',
          left: x,
          top: PANEL_TOP,
          width: PANEL_W,
          height: PANEL_H,
          boxSizing: 'border-box',
          borderRadius: 20,
          background: `linear-gradient(180deg, ${mix(pal.surface, '#ffffff', 0.03)}, ${pal.surface})`,
          border: `2px solid ${mix(alpha(pal.ink, 0.1), pal.accent, sweep)}`,
          boxShadow: `0 0 ${24 * sweep * (1 - 0.6 * q(f, t.sweep + i * 2 + 5, 20))}px ${alpha(pal.accent, 0.8 * sweep)}, 0 40px 100px rgba(0,0,0,0.6)`,
          opacity: pOp(i) * im.op,
          transform: `translateY(${y.toFixed(2)}px) ${im.t}`,
          filter: [blurCss(Math.min(20, vy * 0.35) + im.blur), im.bright > 1 ? `brightness(${im.bright.toFixed(2)})` : ''].filter(Boolean).join(' ') || undefined,
          overflow: 'hidden',
          padding: '22px 26px',
          direction: 'ltr',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{fontFamily: sans, fontWeight: 700, fontSize: 54, color: pal.ink, letterSpacing: '-0.01em'}}>{pn.title}</div>
          <div style={{fontFamily: P.fonts.mono.family, fontSize: 21, color: pal.inkMute, padding: '6px 16px', borderRadius: 999, background: pal.surface2, border: `1px solid ${alpha(pal.ink, 0.07)}`}}>{pn.tag}</div>
        </div>
        <div style={{marginTop: 26, fontFamily: P.fonts.mono.family, fontSize: 23, lineHeight: '34px', whiteSpace: 'pre'}}>
          {pn.code.map((l, k) => (
            <div key={k}>{/^(POST|GET|\$)/.test(l) ? <span style={{color: pal.accent}}>{l}</span> : /^[a-z_]+$/.test(l) ? <span style={{color: pal.ink, fontWeight: 500}}>{l}</span> : codeLine(l, pal.code, pal.inkSoft, pal.inkMute)}</div>
          ))}
        </div>
        {/* crescent glint rolling across during the implode */}
        {glint > 0 && glint < 1 ? (
          <div style={{position: 'absolute', left: lerp(-160, PANEL_W - 60, glint), top: 200 + 140 * (i % 2), width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle at 70% 50%, ${alpha(mix(pal.flash, '#ffffff', 0.3), 1)} 0 40%, ${alpha(pal.flash, 0)} 58%)`, WebkitMaskImage: 'radial-gradient(circle at 38% 50%, transparent 0 44%, #000 46%)', maskImage: 'radial-gradient(circle at 38% 50%, transparent 0 44%, #000 46%)', opacity: Math.sin(Math.PI * glint)}} />
        ) : null}
      </div>
    );
  });
  const pt = q(f, imp + 3, 6);
  return (
    <Layer style={{opacity: EG.cubicOut(q(f, t.compat, 6))}}>
      <Layer style={{perspective: 1400, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 40%'}}>
        {panels}
        {headEls}
      </Layer>
      {/* the point everything collapses into */}
      {pt > 0 ? (
        <Layer style={{mixBlendMode: 'screen'}}>
          <div style={{position: 'absolute', left: W / 2 - 160 * pt, top: H / 2 - 160 * pt, width: 320 * pt, height: 320 * pt, borderRadius: '50%', background: `radial-gradient(circle, ${mix(pal.accent, '#ffffff', 0.7)} 0 8%, ${alpha(pal.accent, 0.85)} 22%, ${alpha(pal.accent, 0)} 70%)`}} />
        </Layer>
      ) : null}
    </Layer>
  );
};
