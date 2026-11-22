/* S2 — the drop (R03 f113–225). ON the drop beat: a full-frame radial flash (10 f), three chromatic shockwaves
   (14/18/22 f), an anamorphic flare and 40 sparks; 3 f later the mark ignites on a {220, 14} spring with a flickering
   core glow; on beat 5 the wordmark wipes out from behind the mark (mask + blur 12 → 0) while the mark slides to the
   reading-start side; a glint runs along the name on beat 6; the hold pushes 2 %/s with embers; 14 f before beat 8
   the camera whips ×9 (inQuart, zoom blur, the name smearing out sideways) INTO the mark's flat colour. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, clamp, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {LensFlare, ShockRing, Sparks} from '../../../engine/grammar/fx';
import {FAMILY, measureT03} from '../fonts';
import {WHIP_DUR, logoScale, s2Drift, s2Push, whipPan, whipZoom, wordmarkP} from '../motion';
import {BlurLayer, Embers, H, Mark, W, markFocus, useT03} from '../ui';

export const MARK = 250;
export const WM_SIZE = 210;
const GAP = 84;

/** the S2 lockup geometry (also the end card's): mark centre x, wordmark left edge, for a reveal progress r */
export const lockup = (name: string, rtl: boolean, r: number, size = WM_SIZE, mark = MARK, gap = GAP) => {
  const wmW = measureT03(name, size, 700);
  const total = mark + gap + wmW;
  const markFinal = rtl ? W / 2 + total / 2 - mark / 2 : W / 2 - total / 2 + mark / 2;
  const markX = lerp(W / 2, markFinal, r);
  const wmLeft = rtl ? markX - mark / 2 - gap - wmW : markX + mark / 2 + gap;
  return {wmW, markX, wmLeft};
};

export const S2Ignite: React.FC = () => {
  const f = useCurrentFrame();
  const {p, T, P, rtl} = useT03();
  if (f < T.E.drop || f >= T.E.iris) return null;
  const E = T.E;
  const t = f - E.drop;
  const cy = 540;
  const r = wordmarkP(T, f);
  const {markX, wmLeft, wmW} = lockup(p.brand.name, rtl, r);
  const ls = logoScale(T, f);
  // ignition flicker: the core glow breathes irregularly (seeded) and decays after the pop
  const flick = 0.75 + 0.25 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1.3) + 0.15 * (rnd(Math.floor(f / 2) * 1.7) - 0.5);
  // the mark's glow breathes ON the beat through the hold (beats 5–7): a decaying pulse per beat
  const beatPulse = 0;
  const burst = Math.exp(-Math.max(0, f - E.logo) / 14) + 0.55 * beatPulse;
  // whip-zoom about the mark's flat colour
  const [fx, fy] = markFocus(p);
  const focusX = markX - MARK / 2 + MARK * fx;
  const focusY = cy - MARK / 2 + MARK * fy;
  const z = whipZoom(T, f);
  const zPrev = whipZoom(T, f - 1);
  const push = s2Push(T, f);
  const zb = Math.min(22, Math.abs(Math.log(z) - Math.log(zPrev)) * 26); // zoom blur from d(ln s)/df
  const wt = f - E.whip;
  const fillIn = wt >= WHIP_DUR - 3 ? clamp((wt - (WHIP_DUR - 3)) / 3) : 0;
  // wordmark: masked wipe from behind the mark, blur 12 → 0, sliding out
  const wmClip = rtl ? `inset(-20% 0 -20% ${((1 - r) * 100).toFixed(2)}%)` : `inset(-20% ${((1 - r) * 100).toFixed(2)}% -20% 0)`;
  const wmBlur = (1 - r) * 12;
  const wmSlide = (rtl ? 1 : -1) * (1 - r) * 60;
  // during the whip the name smears sideways, away from the focus (horizontal streak)
  const smear = wt > 0 ? Math.min(60, Math.abs(Math.log(z) - Math.log(zPrev)) * 90) : 0;
  const glintX = clamp((f - E.glint) / 16);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${((W / 2 - focusX) * whipPan(T, f)).toFixed(2)}px, ${((H / 2 - focusY) * whipPan(T, f)).toFixed(2)}px) scale(${(z * push).toFixed(4)}) translateX(${((rtl ? -1 : 1) * s2Drift(T, Math.min(f, E.whip))).toFixed(2)}px)`, transformOrigin: `${focusX}px ${focusY}px`}}>
        <BlurLayer sx={zb} sy={zb}>
          {/* ignition glow behind the mark */}
          <div
            style={{
              position: 'absolute',
              left: markX - 420,
              top: cy - 420,
              width: 840,
              height: 840,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${alpha(P.fill, 0.55 * ls * (0.55 + 0.45 * flick) * (0.4 + 0.9 * burst))}, ${alpha(P.accent, 0.18 * ls)} 38%, ${alpha(P.accent, 0)} 68%)`,
            }}
          />
          <Embers f={f} n={60} color={P.climax} seed={9} area={[markX - 420, cy - 560, 1100, 760]} />
          {/* the mark */}
          <div style={{position: 'absolute', left: markX - MARK / 2, top: cy - MARK / 2, width: MARK, height: MARK, transform: `scale(${(Math.max(0, ls) * (1 + 0.035 * beatPulse)).toFixed(4)})`, transformOrigin: '50% 50%'}}>
            <Mark size={MARK} glow={0.6 + 0.8 * burst} />
          </div>
          {/* the wordmark */}
          {r > 0.001 ? (
            <BlurLayer sx={wmBlur + smear} sy={wmBlur}>
              <div
                style={{
                  position: 'absolute',
                  left: wmLeft,
                  top: cy - WM_SIZE * 0.62,
                  width: wmW + 20,
                  fontFamily: FAMILY.display,
                  fontWeight: 700,
                  fontSize: WM_SIZE,
                  lineHeight: 1.2,
                  color: P.ink,
                  whiteSpace: 'nowrap',
                  direction: rtl ? 'rtl' : 'ltr',
                  clipPath: wmClip,
                  transform: `translateX(${(wmSlide + (wt > 0 ? (rtl ? -1 : 1) * smear * 3 : 0)).toFixed(2)}px)`,
                  letterSpacing: rtl ? 0 : -WM_SIZE * 0.01,
                  overflow: 'visible',
                }}
              >
                {p.brand.name}
                {/* one glint across the name (beat 6) */}
                {glintX > 0 && glintX < 1 ? (
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      color: 'transparent',
                      backgroundImage: `linear-gradient(105deg, rgba(0,0,0,0) ${(glintX * 130 - 30).toFixed(1)}%, ${alpha(P.fill, 0.95)} ${(glintX * 130 - 12).toFixed(1)}%, rgba(0,0,0,0) ${(glintX * 130 + 6).toFixed(1)}%)`,
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                    }}
                  >
                    {p.brand.name}
                  </span>
                ) : null}
              </div>
            </BlurLayer>
          ) : null}
          {/* the glint's travelling flare along the name's baseline */}
          {glintX > 0 && glintX < 1 ? (
            <LensFlare at={E.glint + 4} x={rtl ? wmLeft + wmW * (1 - glintX) : wmLeft + wmW * glintX} y={cy + WM_SIZE * 0.12} len={900} decay={16} color={P.fill} star={false} />
          ) : null}
        </BlurLayer>
      </AbsoluteFill>
      {/* the drop: radial flash, chromatic shockwaves, flare, sparks — screen-space, on the beat */}
      {t < 12 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, ${alpha('#FFFFFF', 1)} 0%, ${alpha(P.flash, 0.97)} ${(t === 0 ? 30 : 6 + 4 * t).toFixed(0)}%, ${alpha(P.fill, 0.85)} ${(t === 0 ? 42 : 16 + 10 * t).toFixed(0)}%, ${alpha(P.accent, 0.55)} ${(t === 0 ? 52 : 30 + 14 * t).toFixed(0)}%, ${alpha(P.accent, 0.2)} ${(t === 0 ? 64 : 46 + 16 * t).toFixed(0)}%, ${alpha(P.flash, t === 0 ? 0.35 : 0)} ${(62 + 16 * t).toFixed(0)}%)`,
            opacity: 1 - EG.cubicOut(clamp(t / 12)),
          }}
        />
      ) : null}
      {/* three thick, soft, chromatic shockwaves (R03 f113–125) */}
      <AbsoluteFill style={{filter: 'blur(5px)'}}>
        <ShockRing at={E.drop} x={W / 2} y={cy} r={640} to={1.9} dur={14} stroke={34} color={P.flash} chroma />
        <ShockRing at={E.drop + 1} x={W / 2} y={cy} r={560} to={1.85} dur={18} stroke={22} color={P.fill} chroma />
        <ShockRing at={E.drop + 2} x={W / 2} y={cy} r={480} to={1.9} dur={22} stroke={14} color={P.accent} chroma />
      </AbsoluteFill>
      <LensFlare at={E.drop} x={W / 2} y={cy} len={1900} decay={22} color={P.flash} />
      <Sparks at={E.drop + 1} x={W / 2} y={cy} n={40} seed={4} v={[420, 980]} g={700} life={[26, 48]} color={P.climax} width={3} />
      {/* the ignition keeps throwing sparks for ≈ 20 f (R03 f116–136) */}
      {[0, 5, 10, 15].map((d, k) => (
        <Sparks key={k} at={E.logo + d} x={markX} y={cy} n={12} seed={11 + k} v={[260, 620]} g={500} life={[16, 30]} color={k % 2 ? P.fill : P.climax} width={2.5} />
      ))}
      {/* into the flat colour: the fill takes the frame in the last 3 whip frames */}
      {fillIn > 0 ? <AbsoluteFill style={{background: P.fill, opacity: fillIn}} /> : null}
      {wt >= WHIP_DUR ? <AbsoluteFill style={{background: `radial-gradient(90% 90% at 50% 50%, ${P.fill} 55%, ${alpha(P.accent, 0.35)} 130%)`}} /> : null}
      {/* one frame before the iris: a dot of the rim colour at the iris centre */}
      {f === E.iris - 1 ? <div style={{position: 'absolute', left: W / 2 - 7, top: H / 2 - 7, width: 14, height: 14, borderRadius: '50%', background: P.accent, boxShadow: `0 0 12px ${P.accent}`}} /> : null}
    </AbsoluteFill>
  );
};
