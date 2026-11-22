/* S5 + S6 — the calendar becomes the floor, its cells become bars (R03 f452–676).
   S5: blur-swap in (14 f) on beat 16; slot chips cascade on beat 17 (2.6 f stagger, {300, 20}); caption 3; 7 f
   before beat 20 the calendar tilts back rotateX 0 → 58° (19 f in-out) — the UI becomes the ground plane.
   S6: on beat 21 − 5 f the cells of one row extrude into CSS-3D bars (front/top/side faces, 3.75 f stagger,
   {180, 20}), rising in reading order; the trend line draws over their tops with a glowing head on beat 22; avatars
   pop around with ring pulses (6 f stagger); the camera orbits −6° → +4°; 8 f before beat 24 it pushes in
   (×1.35, accelerating, zoom blur) into the whiteout. */
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {alpha, clamp, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {ShockRing} from '../../../engine/grammar/fx';
import {FAMILY} from '../fonts';
import {avatarAt, avatarP, barP, calIn, calOut, orbitY, slotAt, slotP, tiltP, trendP, whitePush} from '../motion';
import {Avatar, BlurLayer, Caption, DemoTag, H, Icon, W, avatarColor, cardStyle, digits, srcOf, useT03} from '../ui';

const PW = 1400;
const PH = 600;
const PX = 260;
const PY = 150;
const COL0 = 37;
const CPITCH = 194;
const CW = 176;
const ROW0 = 172;
const RPITCH = 102;
const CHH = 86;
const BAR_ROW = 1;
const MAXH = 500;

const cellX = (rtl: boolean, c: number, n = 7) => {
  const k = rtl ? n - 1 - c : c;
  return COL0 + k * CPITCH;
};

/** a CSS-3D bar standing on the panel plane (panel coords; +z = up out of the floor) */
const Bar: React.FC<{x: number; y: number; w: number; d: number; h: number}> = ({x, y, w, d, h}) => {
  const {P} = useT03();
  const hh = Math.max(0.5, h);
  const front = `linear-gradient(180deg, ${mix(P.accent, P.bg, 0.45)} 0%, ${P.accent} 70%, ${mix(P.accent, P.accentSoft, 0.35)} 100%)`;
  const side = `linear-gradient(180deg, ${mix(P.accent, P.bg, 0.7)} 0%, ${mix(P.accent, P.bg, 0.4)} 100%)`;
  const top = `linear-gradient(135deg, ${mix(P.accentSoft, '#FFFFFF', 0.35)} 0%, ${P.accentSoft} 45%, ${mix(P.accentSoft, P.fill, 0.5)} 100%)`;
  const face: React.CSSProperties = {position: 'absolute', backfaceVisibility: 'visible'};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: d, transformStyle: 'preserve-3d'}}>
      {/* front (toward the viewer): from the floor up */}
      <div style={{...face, left: 0, top: d, width: w, height: hh, transformOrigin: '50% 0', transform: 'rotateX(90deg)', background: front}} />
      {/* back */}
      <div style={{...face, left: 0, top: 0, width: w, height: hh, transformOrigin: '50% 0', transform: 'rotateX(90deg)', background: side}} />
      {/* left / right */}
      <div style={{...face, left: 0, top: 0, width: hh, height: d, transformOrigin: '0 50%', transform: 'rotateY(-90deg)', background: side}} />
      <div style={{...face, left: w, top: 0, width: hh, height: d, transformOrigin: '0 50%', transform: 'rotateY(-90deg)', background: side}} />
      {/* top */}
      <div style={{...face, left: 0, top: 0, width: w, height: d, transform: `translateZ(${hh.toFixed(2)}px)`, background: top, boxShadow: `0 0 18px ${alpha(P.accentSoft, 0.6)}`}} />
    </div>
  );
};

const Clock: React.FC<{f: number; size: number}> = ({f, size}) => {
  const {P} = useT03();
  const c = size / 2;
  const hand = (deg: number, len: number, w: number, col: string) => (
    <line x1={c} y1={c} x2={c + Math.sin((deg * Math.PI) / 180) * len} y2={c - Math.cos((deg * Math.PI) / 180) * len} stroke={col} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <svg width={size} height={size} style={{position: 'absolute', filter: `drop-shadow(0 10px 30px ${alpha('#000000', 0.6)})`}}>
      <circle cx={c} cy={c} r={c - 4} fill={mix(P.surface, P.bg, 0.3)} stroke={alpha(P.ink, 0.22)} strokeWidth={5} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const r0 = c - 18;
        const r1 = i % 3 === 0 ? c - 36 : c - 28;
        return <line key={i} x1={c + Math.sin(a) * r0} y1={c - Math.cos(a) * r0} x2={c + Math.sin(a) * r1} y2={c - Math.cos(a) * r1} stroke={alpha(P.ink, i % 3 === 0 ? 0.85 : 0.5)} strokeWidth={i % 3 === 0 ? 5 : 3} strokeLinecap="round" />;
      })}
      {hand(150 + f * 0.4, c * 0.42, 7, P.ink)}
      {hand(f * 4.8, c * 0.66, 6, P.accent)}
      <circle cx={c} cy={c} r={9} fill={P.fill} />
    </svg>
  );
};

/** the calendar panel content (header, day labels, cells, chips); `chips` 0…1 fades the chips (tilt) */
const Panel: React.FC<{f: number; chips: number; header: number}> = ({f, chips, header}) => {
  const {p, T, P, rtl} = useT03();
  const cal = p.calendar;
  const n = cal.days.length;
  return (
    <>
      <div style={{position: 'absolute', left: 36, right: 36, top: 36, display: 'flex', alignItems: 'baseline', gap: 34, fontFamily: FAMILY.display, direction: rtl ? 'rtl' : 'ltr', opacity: header}}>
        <div style={{fontSize: 46, fontWeight: 700, color: P.ink}}>{cal.title}</div>
        <div style={{fontSize: 32, fontWeight: 500, color: P.inkSoft}}>{cal.subtitle}</div>
      </div>
      {cal.days.map((d, c) => (
        <div key={c} style={{position: 'absolute', left: cellX(rtl, c, n), top: 108, width: CW, textAlign: 'center', fontFamily: FAMILY.display, fontSize: 30, fontWeight: 600, color: P.inkSoft, opacity: lerp(0.35, 1, header)}}>
          {d}
        </div>
      ))}
      {Array.from({length: n * 4}, (_, i) => {
        const c = i % n;
        const r = Math.floor(i / n);
        return <div key={i} style={{position: 'absolute', left: cellX(rtl, c, n), top: ROW0 + r * RPITCH, width: CW, height: CHH, borderRadius: 16, background: alpha(P.ink, 0.035), border: `2px solid ${alpha(P.ink, 0.05)}`}} />;
      })}
      {cal.slots.map((s, i) => {
        const k = slotP(T, i, f);
        if (f < slotAt(T, i)) return null;
        const hot = i === 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cellX(rtl, s.col, n) + 4,
              top: ROW0 + s.row * RPITCH + 4,
              width: CW - 8,
              height: CHH - 8,
              borderRadius: 14,
              background: hot ? `linear-gradient(180deg, ${alpha(P.accent, 0.4)}, ${alpha(P.accent, 0.18)})` : mix(P.surface, P.ink, 0.07),
              border: hot ? `3px solid ${P.accent}` : `2px solid ${alpha(P.ink, 0.1)}`,
              borderInlineStart: `5px solid ${P.accent}`,
              boxShadow: hot ? `0 0 26px ${alpha(P.accent, 0.7)}` : `0 6px 16px ${alpha('#000000', 0.4)}`,
              transform: `scale(${(0.55 + 0.45 * k).toFixed(4)})`,
              opacity: clamp(k * 2) * chips,
              direction: rtl ? 'rtl' : 'ltr',
              fontFamily: FAMILY.display,
            }}
          >
            <div style={{position: 'absolute', top: 12, insetInlineStart: 18, display: 'flex', alignItems: 'center', gap: 10, fontSize: 26, fontWeight: 600, color: P.ink}}>
              <span style={{width: 20, height: 20, borderRadius: '50%', background: hot ? P.ink : alpha(P.ink, 0.45)}} />
              <span style={{direction: 'ltr'}}>{digits(rtl, s.label)}</span>
            </div>
            <div style={{position: 'absolute', bottom: 14, insetInlineStart: 18, width: '62%', height: 7, borderRadius: 4, background: alpha(P.ink, hot ? 0.6 : 0.25)}} />
          </div>
        );
      })}
    </>
  );
};

const AVATAR_POS: [number, number][] = [
  [285, 258],
  [862, 108],
  [1500, 196],
  [1742, 372],
  [1778, 548],
  [470, 770],
];

export const S5Calendar: React.FC = () => {
  const f = useCurrentFrame();
  const {p, T, P, rtl} = useT03();
  const E = T.E;
  if (f < E.cal - 6 || f >= E.white + 2) return null;
  const n = p.calendar.days.length;
  const ci = calIn(T, f);
  const tp = tiltP(T, f);
  const tpPrev = tiltP(T, f - 1);
  // the calendar hold drifts (never parks): a slow push and a small tilt settling before the big tilt
  const hold = clamp((f - E.cal) / Math.max(1, E.tilt - E.cal));
  const rx = 58 * tp - 5 * (1 - hold) * (1 - tp);
  const floorPush = clamp((f - E.tilt) / Math.max(1, E.white - E.tilt));
  const ty = lerp(0, 205, tp) - 60 * floorPush;
  const sc = lerp(1, 1.1, tp) * (1 + 0.1 * floorPush);
  const orbit = (rtl ? -1 : 1) * orbitY(T, f) * clamp((f - E.tilt) / 10);
  const chips = 1 - clamp((tp - 0.5) / 0.5) * 0.75 - 0.25 * clamp((f - E.bars) / 8);
  const header = 1 - clamp(tp * 2.2);
  // tilt motion blur (vertical, from the angular speed); push into the whiteout (zoom blur)
  const tiltBlur = Math.abs(tp - tpPrev) * 58 * 1.1;
  const wp = whitePush(T, f);
  const wpPrev = whitePush(T, f - 1);
  const zb = Math.min(40, Math.abs(Math.log(wp) - Math.log(wpPrev)) * 700);
  const bright = 1 + 1.4 * EG.inCubic(clamp((f - E.push) / (E.white - E.push)));
  const inBlur = (1 - ci) * 22;
  const bars = p.bars;
  const cal = p.calendar;
  const tr = trendP(T, f);
  // bar geometry (panel coords): on row BAR_ROW, one per column in reading order
  const barGeo = bars.map((hgt, i) => {
    const c = Math.min(n - 1, Math.round((i * (n - 1)) / Math.max(1, bars.length - 1)));
    const x = cellX(rtl, c, n) + 10;
    const k = barP(T, i, f);
    return {x, w: CW - 20, y: ROW0 + BAR_ROW * RPITCH + 6, d: CHH - 12, h: hgt * MAXH * Math.max(0, k), hFinal: hgt * MAXH, k};
  });
  const pts = barGeo.map((g) => [g.x + g.w / 2, g.hFinal + 26] as [number, number]);
  const segLen = pts.slice(1).map((pt, i) => Math.hypot(pt[0] - pts[i][0], pt[1] - pts[i][1]));
  const total = segLen.reduce((a, b) => a + b, 0);
  let acc = 0;
  let head = pts[0];
  for (let i = 0; i < segLen.length; i++) {
    const want = tr * total;
    if (want <= acc + segLen[i]) {
      const u = (want - acc) / segLen[i];
      head = [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
      break;
    }
    acc += segLen[i];
    head = pts[i + 1];
  }
  const ordered = rtl ? [...pts].reverse() : pts;
  const d = ordered.map((pt, i) => `${i ? 'L' : 'M'}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join(' ');
  const glow = `drop-shadow(0 0 28px ${alpha(P.accent, 0.5)})`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${wp.toFixed(4)})`, transformOrigin: '960px 470px', filter: `brightness(${bright.toFixed(3)})`}}>
        <BlurLayer sx={inBlur + zb} sy={inBlur + tiltBlur + zb} style={{opacity: clamp(ci * 1.3)}}>
          <AbsoluteFill style={{filter: f >= E.bars ? glow : undefined}}>
            <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 30%'}}>
              <div
                style={{
                  position: 'absolute',
                  left: PX,
                  top: PY,
                  width: PW,
                  height: PH,
                  transformStyle: 'preserve-3d',
                  transformOrigin: '50% 60%',
                  transform: `translateY(${ty.toFixed(2)}px) rotateY(${orbit.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateZ(${((rtl ? 1 : -1) * 13 * tp).toFixed(3)}deg) scale(${(sc * (1.04 - 0.04 * ci) * (1 + 0.08 * hold * (1 - tp))).toFixed(4)})`,
                }}
              >
                <div style={{...cardStyle(P), inset: 0, borderRadius: 40, overflow: 'visible', boxShadow: `0 40px 90px ${alpha('#000000', 0.6)}`}}>
                  {cal.image ? <Img src={srcOf(cal.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', borderRadius: 40, opacity: chips}} /> : <Panel f={f} chips={chips} header={header} />}
                </div>
                {f >= E.bars ? barGeo.map((g, i) => (g.k > 0.001 ? <Bar key={i} x={g.x} y={g.y} w={g.w} d={g.d} h={g.h} /> : null)) : null}
                {tr > 0 ? (
                  <div style={{position: 'absolute', left: 0, top: ROW0 + BAR_ROW * RPITCH + CHH / 2, width: PW, height: MAXH + 80, transformOrigin: '50% 0', transform: 'rotateX(90deg)'}}>
                    <svg width={PW} height={MAXH + 80} style={{position: 'absolute', overflow: 'visible'}}>
                      <path d={d} fill="none" stroke={alpha(P.fill, 0.35)} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={total} strokeDashoffset={total * (1 - tr)} style={{filter: 'blur(6px)'}} />
                      <path d={d} fill="none" stroke={mix(P.fill, '#FFFFFF', 0.45)} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={total} strokeDashoffset={total * (1 - tr)} />
                      <circle cx={head[0]} cy={head[1]} r={13} fill="#FFFFFF" style={{filter: `drop-shadow(0 0 14px ${P.fill})`}} />
                    </svg>
                  </div>
                ) : null}
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
          {/* the clock hangs off the panel's top corner until the tilt */}
          {header > 0.01 ? (
            <div style={{position: 'absolute', left: rtl ? PX - 60 : PX + PW - 110, top: PY - 50, width: 170, height: 170, opacity: header, transform: `translateY(${(tp * 120).toFixed(1)}px)`}}>
              <Clock f={f} size={170} />
            </div>
          ) : null}
          {/* avatars orbiting the bars */}
          {p.avatars.slice(0, AVATAR_POS.length).map((a, i) => {
            const at = avatarAt(T, i);
            if (f < at) return null;
            const k = avatarP(T, i, f);
            const [ax0, ay] = AVATAR_POS[i];
            const ax = rtl ? W - ax0 : ax0;
            const fl = Math.sin((f - at) / 22 + i) * 7;
            const ghosts = f - at < 7 ? [3, 2, 1] : [];
            const col = avatarColor(P, i);
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: ax - 165, top: ay - 165 + fl, width: 330, height: 330, borderRadius: '50%', border: `2px solid ${alpha(P.climax, 0.28 * clamp(k))}`, transform: `scale(${(0.6 + 0.4 * k).toFixed(4)})`}} />
                <ShockRing at={at + 2} x={ax} y={ay + fl} r={70} to={2.4} dur={18} stroke={3} color={P.climax} />
                {ghosts.map((g) => (
                  <div key={g} style={{position: 'absolute', left: ax - 42 - g * 14 * (rtl ? -1 : 1), top: ay - 42 + fl + g * 10, opacity: 0.18 * (4 - g) * (1 - (f - at) / 7)}}>
                    <Avatar label={a} size={84} color={col} />
                  </div>
                ))}
                <div style={{position: 'absolute', left: ax - 42, top: ay - 42 + fl, transform: `scale(${Math.max(0, k).toFixed(4)})`}}>
                  <Avatar label={a} size={84} color={col} style={{boxShadow: `0 0 24px ${alpha(col, 0.55)}`}} />
                  <div style={{position: 'absolute', right: -8, bottom: -6, width: 34, height: 34, borderRadius: '50%', background: P.climax, border: `3px solid ${P.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Icon kind="check" size={20} color={P.bg} />
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </BlurLayer>
        <Caption f={f} at={E.cap3} text={p.captions[2].text} accent={p.captions[2].accent} y={905} exitAt={E.tilt + 3} />
        <Caption f={f} at={E.cap4} text={p.captions[3].text} accent={p.captions[3].accent} y={905} exitAt={E.push + 2} />
      </AbsoluteFill>
      <DemoTagFloor show={f < E.tilt} />
    </AbsoluteFill>
  );
};

const DemoTagFloor: React.FC<{show: boolean}> = ({show}) => (show ? <DemoTag style={{bottom: 200, right: 280}} /> : null);
export const S5_H = H;
