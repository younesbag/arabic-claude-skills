/* S7 — slot-machine stats (R03 f676–787). The whiteout (beat 24) fades off a warm/cool tint; three rows roll their
   digits on per-column reels (vertical motion blur, later columns spin more) and land ACCELERATING: 26 / 20 / 16 f
   on beats 25, 26 and 26 + 18 f; a flare orb + ring pulses as each row launches, a small ring on each landing.
   12 f before beat 28 the whole stack whips out in 3D (rotateZ −15°, rotateY 40°, collapsing to a point, smeared)
   into the final flash. Numbers: Eastern Arabic digits in RTL (digits never join — per-digit reels are safe). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, clamp, hasArabic, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {LensFlare, ShockRing} from '../../../engine/grammar/fx';
import {FAMILY, measureT03} from '../fonts';
import {outP, reelPos} from '../motion';
import {BlurLayer, Flat, W, useT03} from '../ui';

const NUM = 205;
const LABEL = 84;
const ROW_Y = [330, 615, 900]; // baselines
const X0 = 365;
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

const Reel: React.FC<{d: number; k: number; col: number; ncols: number; f: number; w: number; rtl: boolean}> = ({d, k, col, ncols, f, w, rtl}) => {
  const {P, T} = useT03();
  const rows = d + 10 * (3 + col); // later columns spin more (R03 SM6)
  const pos = reelPos(T, k, col, ncols, rows, f);
  const speed = Math.abs(pos - reelPos(T, k, col, ncols, rows, f - 1)) * NUM; // px per frame
  const sy = Math.min(46, speed * 0.3);
  const row = Math.floor(pos);
  const frac = pos - row;
  const lh = NUM * 1.0;
  // the strip moves DOWN while counting up: slot k sits at (k + frac)·lh and shows digit(row − k), so the slot
  // above (k = −1) carries the next digit into place and at p = 1 the centre slot shows the target d
  const glyph = (k: number) => {
    const g = (((d - rows + row - k) % 10) + 10) % 10;
    return rtl ? AR_DIGITS[g] : String(g);
  };
  return (
    <span style={{position: 'relative', display: 'inline-block', width: w, height: lh, overflow: 'hidden', verticalAlign: 'bottom'}}>
      <BlurLayer sx={0} sy={sy}>
        {[-1, 0, 1].map((k) => (
          <span key={k} style={{position: 'absolute', left: 0, width: w, textAlign: 'center', top: (k + frac) * lh - lh * 0.03, lineHeight: `${lh}px`, color: P.ink}}>
            {glyph(k)}
          </span>
        ))}
      </BlurLayer>
    </span>
  );
};

const StatRow: React.FC<{k: number; f: number}> = ({k, f}) => {
  const {p, T, P, rtl} = useT03();
  const st = p.stats[k];
  const at = T.E.stats[k];
  if (f < at) return null;
  const str = Math.round(st.value).toLocaleString('en-US');
  const chars = Array.from(str);
  const dw = measureT03('0', NUM, 800) * 1.0;
  const cw = measureT03(',', NUM, 800);
  const appear = EG.cubicOut(clamp((f - at) / 8));
  const lab = EG.cubicOut(clamp((f - at - 5) / 10));
  let digitIdx = 0;
  const nDigits = chars.filter((c) => /[0-9]/.test(c)).length;
  const y = ROW_Y[k];
  return (
    <div
      style={{
        position: 'absolute',
        [rtl ? 'right' : 'left']: X0,
        top: y - NUM * 0.86,
        display: 'flex',
        alignItems: 'baseline',
        gap: 44,
        direction: rtl ? 'rtl' : 'ltr',
        opacity: appear,
        transform: `translateY(${((1 - appear) * 40).toFixed(2)}px)`,
        fontFamily: FAMILY.display,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{display: 'inline-flex', alignItems: 'flex-end', direction: 'ltr', flexDirection: rtl ? 'row-reverse' : 'row', fontSize: NUM, fontWeight: 800, lineHeight: 1, letterSpacing: -NUM * 0.02}}>
        <span style={{display: 'inline-flex', alignItems: 'flex-end', direction: 'ltr'}}>
        {chars.map((c, i) => {
          if (/[0-9]/.test(c)) {
            const col = digitIdx++;
            return <Reel key={i} d={Number(c)} k={k} col={col} ncols={nDigits} f={f} w={dw} rtl={rtl} />;
          }
          return (
            <span key={i} style={{display: 'inline-block', width: cw, color: P.ink, lineHeight: 1}}>
              {rtl ? '٬' : c}
            </span>
          );
        })}
        </span>
        <span style={{color: P.accent, margin: rtl ? '0 10px 0 0' : '0 0 0 6px', direction: rtl ? 'rtl' : 'ltr', fontSize: hasArabic(st.suffix) ? NUM * 0.62 : NUM, filter: `drop-shadow(0 0 20px ${alpha(P.accent, 0.5)})`}}>{st.suffix}</span>
      </span>
      <span style={{fontSize: LABEL, fontWeight: 600, color: P.ink, opacity: lab, filter: lab < 0.98 ? `blur(${((1 - lab) * 8).toFixed(2)}px)` : undefined}}>{st.label}</span>
    </div>
  );
};

export const S7Stats: React.FC = () => {
  const f = useCurrentFrame();
  const {T, P, rtl} = useT03();
  const E = T.E;
  if (f < E.white || f >= E.flash) return null;
  const t = f - E.white;
  // the whiteout: full for 2 f, then a fading tint (R03 f676 → f690)
  const white = t === 0 ? 1 : t === 1 ? 0.8 : 0.56 * Math.exp(-(t - 2) / 4.5);
  const q = outP(T, f);
  const qPrev = outP(T, f - 1);
  const v = q - qPrev;
  const sgn = rtl ? -1 : 1;
  const rz = -sgn * (30 * EG.inQuad(clamp(q / 0.75)) + 25 * clamp((q - 0.75) / 0.25));
  const ry = sgn * 40 * clamp(q / 0.75);
  const s = q < 0.75 ? 1 + 0.06 * q : lerp(1.045, 0.02, EG.outQuad(clamp((q - 0.75) / 0.17)));
  const smear = Math.min(30, v * 50 + (q > 0.7 ? 30 * clamp((q - 0.7) / 0.22) : 0));
  const cx = W / 2;
  const cy = 600;
  return (
    <AbsoluteFill>
      {/* launch flares: an orb + ring as each row starts rolling; a small ring as it lands */}
      {E.stats.map((at, k) => (
        <React.Fragment key={k}>
          <Orb f={f} at={at + 3} x={rtl ? W - X0 - 330 : X0 + 330} y={ROW_Y[k] - NUM * 0.35} />
          <ShockRing at={at + 3} x={rtl ? W - X0 - 330 : X0 + 330} y={ROW_Y[k] - NUM * 0.35} r={260} to={2.4} dur={22} stroke={3} color={P.climax} />
        </React.Fragment>
      ))}
      <AbsoluteFill style={{perspective: 1600}}>
        <BlurLayer sx={smear} sy={smear * 0.55}>
          <AbsoluteFill style={{transform: `rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${s.toFixed(4)})`, transformOrigin: `${cx}px ${cy}px`, filter: q > 0.6 ? `brightness(${(1 + 3 * (q - 0.6)).toFixed(3)})` : undefined}}>
            {[0, 1, 2].map((k) => (
              <StatRow key={k} k={k} f={f} />
            ))}
          </AbsoluteFill>
        </BlurLayer>
      </AbsoluteFill>
      <LensFlare at={E.flash - 3} x={cx} y={cy} len={1200} decay={3} color={P.flash} />
      {q > 0.85 ? <div style={{position: 'absolute', left: cx - 60, top: cy - 60, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(P.flash, 0.95)}, ${alpha(P.fill, 0.4)} 40%, ${alpha(P.fill, 0)} 70%)`, opacity: (q - 0.85) / 0.15}} /> : null}
      <Flat color={P.flash} o={white} />
    </AbsoluteFill>
  );
};

/** a warm/cool flare orb that blooms and fades over ≈ 26 f */
const Orb: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  const {P} = useT03();
  const t = f - at;
  if (t < -2 || t > 30) return null;
  const a = t < 0 ? 0 : t < 2 ? t / 2 : Math.exp(-(t - 2) / 10);
  const r = 380 + 80 * clamp(t / 20);
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#FFFFFF', 0.9 * a)} 0%, ${alpha(P.flash, 0.85 * a)} 6%, ${alpha(P.fill, 0.55 * a)} 18%, ${alpha(P.accent, 0.32 * a)} 40%, ${alpha(P.accent, 0)} 70%)`, mixBlendMode: 'screen'}} />;
};
