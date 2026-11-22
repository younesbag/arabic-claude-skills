/* Act 0 — hook, pull-back reveal, the question (R07 B1–B3, f0–147) + the soft wall that stays behind the UI act.
   S1 pull-back: the source card (full frame at f0, already on screen) springs 1 → 0.5 on SOFT and rises 14 % H
   while a wall of cards fades in behind it, 1.25 → 1 (slower parallax layer), racking 12 → 3 px (never sharp).
   S2/S3 blur-bloom question: line 1 blooms on the beat, line 2 words 2.5 f apart, accent word in the contrast face.
   The count on the source card turns accent 8 f before the first beat; a shock ring + star mark the reveal. */
import React from 'react';
import {alpha, lerp, mix, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {scaleBlur} from '../../../engine/grammar/optics';
import {springTo, SPRING} from '../../../engine/grammar/springs';
import {useT07} from '../ctx';
import {At, Avatar, BloomLine, H, Layer, Mark, MiniCard, Ring, SparkBurst, Star, Tick, W, blurCss, q} from '../ui';

/* ───────── the soft card wall (f29 → panel dissolve) ───────── */
const COLS = 8;
const ROWS = 5;
const CW = 330;
const CH = 200;
const GAP = 24;

export const SoftWall: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT07();
  const {t} = plan;
  if (f < t.reveal || f > t.filter + 12) return null;
  const pal = P.palette;
  const s = springTo(f, t.reveal, 1.25, 1, SPRING.SOFT) * plan.m.push(f, t.reveal + 30, 1.6);
  // R07 f36-44: the ground is empty while the card shrinks; the wall arrives out of focus at +13 f and racks in
  const rack = lerp(14, 2.2, EG.cubicOut(q(f, t.reveal + 13, 14)));
  const defocus = 7 * EG.cubicOut(q(f, t.panel, 6));
  const op = EG.cubicOut(q(f, t.reveal + 9, 12)) * (1 - q(f, t.filter, 10));
  const dim = lerp(1, 0.72, q(f, t.panel, 12)) * (1 - 0.3 * EG.sineInOut(q(f, t.head1 - 7, 22)));
  const drift = (f - t.reveal) * -0.45;
  const gw = COLS * (CW + GAP) - GAP;
  const gh = ROWS * (CH + GAP) - GAP;
  const cards = P.wall.length ? P.wall : P.items;
  return (
    <Layer style={{opacity: op, filter: `${blurCss(rack + defocus) ?? ''} brightness(${dim})`}}>
      <div style={{position: 'absolute', left: W / 2 - gw / 2, top: H / 2 - gh / 2 + drift, width: gw, height: gh, transform: `scale(${s.toFixed(4)})`, transformOrigin: `${gw / 2}px ${gh / 2 - drift}px`}}>
        {Array.from({length: COLS * ROWS}, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const it = cards[(i * 5 + r) % cards.length];
          return (
            <div key={i} style={{position: 'absolute', left: c * (CW + GAP) + (r % 2) * 40 - 20, top: r * (CH + GAP) + (rnd(i * 13) - 0.5) * 16, width: CW, height: CH}}>
              <MiniCard it={{...it, hue: (it.hue ?? 0) + i * 23}} w={CW} h={CH} scale={1.25} />
            </div>
          );
        })}
      </div>
      <Layer style={{background: `radial-gradient(60% 55% at 50% 45%, ${alpha(pal.bg, 0)}, ${alpha(pal.bg, 0.55)})`}} />
    </Layer>
  );
};

/* ───────── the source post card (rebuilt live) ───────── */
const Metric: React.FC<{i: number; label: string; color: string; size: number}> = ({i, label, color, size}) => {
  const icons = [
    <path key="c" d="M4 5h16v10H9l-5 4z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />,
    <path key="r" d="M7 7h10l-3-3M17 17H7l3 3M17 7v6M7 17v-6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />,
    <path key="h" d="M12 20s-7-4.4-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.6 12 20 12 20z" fill="none" stroke={color} strokeWidth="2" />,
    <path key="v" d="M5 19V11M10 19V6M15 19v-9M20 19V4" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />,
  ];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 10, color, fontSize: size, fontWeight: 500}}>
      <svg width={size * 1.1} height={size * 1.1} viewBox="0 0 24 24">
        {icons[i % 4]}
      </svg>
      <span style={{direction: 'ltr'}}>{label}</span>
    </div>
  );
};

export const PostCard: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, serif, rtl} = useT07();
  const pal = P.palette;
  const src = P.source;
  const acc = EG.cubicOut(q(f, plan.t.metric, 4));
  return (
    <div
      style={{
        width: 1290,
        height: 960,
        boxSizing: 'border-box',
        padding: '44px 54px',
        borderRadius: 30,
        background: `linear-gradient(180deg, ${mix(pal.surface, '#ffffff', 0.03)}, ${pal.surface})`,
        border: `1.5px solid ${alpha(pal.ink, 0.08)}`,
        boxShadow: '0 50px 120px rgba(0,0,0,0.65)',
        fontFamily: sans,
        direction: rtl ? 'rtl' : 'ltr',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Avatar p={src.person} size={78} />
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 37, fontWeight: 700, color: pal.ink}}>
            {src.person.name}
            <Tick size={31} color={pal.accent} />
          </div>
          <div style={{fontSize: 29, color: pal.inkMute}}>
            <span style={{direction: 'ltr', unicodeBidi: 'isolate'}}>{src.person.handle}</span> · {src.meta}
          </div>
        </div>
      </div>
      <div style={{marginTop: 22, fontSize: 33, lineHeight: 1.36, color: alpha(pal.ink, 0.92), fontWeight: 400, textAlign: rtl ? 'right' : 'left'}}>
        {src.body.map((l, i) => (
          <div key={i} style={{minHeight: l ? undefined : 16}}>
            {l}
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 30,
          flex: 1,
          borderRadius: 22,
          border: `1.5px solid ${alpha(pal.ink, 0.07)}`,
          background: `radial-gradient(70% 90% at 50% 40%, ${alpha(pal.glow, 0.9)}, ${pal.surface2} 75%)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 26, direction: rtl ? 'rtl' : 'ltr'}}>
          <Mark size={104} />
          <div style={{fontSize: 92, fontWeight: 700, color: pal.ink, letterSpacing: rtl ? 0 : '-0.02em'}}>{src.media.wordmark}</div>
        </div>
        <div style={{display: 'flex', gap: 12, fontSize: 44, color: alpha(pal.ink, 0.9), fontWeight: 600, direction: rtl ? 'rtl' : 'ltr'}}>
          {src.media.line.map((wd, i) => (
            <span key={i} style={{fontFamily: wd.accent ? serif : sans, fontStyle: wd.accent && !rtl ? 'italic' : 'normal', color: wd.accent ? pal.serif : undefined, fontSize: wd.accent ? 50 : 44, fontWeight: wd.accent ? 400 : 600}}>
              {wd.text}
            </span>
          ))}
        </div>
        <div style={{position: 'absolute', left: 26, bottom: 18, fontSize: 18, color: pal.inkSoft, direction: 'ltr'}}>0:15</div>
      </div>
      <div style={{marginTop: 26, display: 'flex', justifyContent: 'space-between', padding: '0 12px'}}>
        {src.metrics.map((m, i) => (
          <Metric key={i} i={i} label={m} size={30} color={i === src.accentMetric ? mix(pal.inkMute, pal.accent, acc) : pal.inkMute} />
        ))}
      </div>
    </div>
  );
};

/* ───────── the hook act ───────── */
export const Hook: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT07();
  const {t, m} = plan;
  if (f > t.panel + 16) return null;
  const pal = P.palette;
  const s = m.pullScale(f);
  const y = m.pullY(f);
  const vBlur = scaleBlur(m.pullScale(f - 1), s, 700);
  const defocus = 16 * EG.cubicOut(q(f, t.panel, 6));
  const out = q(f, t.panel, 12);
  const dimK = EG.sineInOut(q(f, t.head1 - 7, 22));
  // mid-move open: +3.5 % settling in 14 f, then the whole hook pulls back -2.8 %/s with a slow rise (R07 ECC
  // f0-27 -2.8 %/s, f95-145 -3 %/s and 30 px)
  const hold = (1 + 0.035 * (1 - EG.cubicOut(q(f, 0, 14)))) * m.push(f, 0, -2.8);
  const rise = -0.6 * Math.max(0, f - t.head1);
  // line 2 stagger 2.5 f (R07 f88/90/93)
  const l2 = P.headline.line2.map((_, i) => t.head2 + Math.round(i * 2.5));
  return (
    <Layer style={{opacity: 1 - out, filter: blurCss(defocus)}}>
      <Layer style={{transform: `translateY(${rise.toFixed(2)}px) scale(${hold.toFixed(4)})`, transformOrigin: '50% 40%'}}>
        <At x={W / 2} y={H / 2 + y} t={`scale(${s.toFixed(4)})`}>
          <div style={{filter: blurCss(vBlur + 3 * Math.sin(Math.PI * q(f, t.ring0, 14)))}}>
            <PostCard f={f} />
          </div>
        </At>
        {/* dim under the headline (R07 wall luma 26 → 12 over 22 f) */}
        <Layer style={{background: `rgba(0,0,0,${(0.3 * dimK).toFixed(3)})`}} />
      </Layer>
      <Ring f={f} at={t.ring0} x={W / 2} y={H / 2} r0={60} r1={1000} dur={16} stroke={12} color={mix(P.palette.accent, P.palette.serif, 0.35)} glow={40} />
      <Ring f={f} at={t.ring0 + 2} x={W / 2} y={H / 2} r0={30} r1={720} dur={16} stroke={2} color={P.palette.serif} glow={14} o={0.6} />
      <Star f={f} at={t.ring0 + 2} x={W / 2} y={H / 2 - 30} size={130} dur={14} color={mix(pal.accent, '#ffffff', 0.4)} />
      <SparkBurst f={f} at={t.ring0 + 2} x={W / 2} y={H / 2 - 30} n={10} seed={4} color={mix(pal.accent, '#ffffff', 0.3)} speed={[10, 22]} life={[8, 14]} />
      <At x={W / 2} y={752}>
        <BloomLine words={P.headline.line1} ats={P.headline.line1.map((_, i) => t.head1 + Math.round(i * 2.5))} size={112} color={pal.ink} accentColor={pal.serif} f={f} />
      </At>
      <At x={W / 2} y={902}>
        <BloomLine words={P.headline.line2} ats={l2} size={112} color={pal.ink} accentColor={pal.serif} f={f} blur={14} op={7} />
      </At>
    </Layer>
  );
};

