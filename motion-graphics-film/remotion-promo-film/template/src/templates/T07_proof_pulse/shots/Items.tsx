/* Act 2 — the pulse (R07 B9–B13, f440–776): one proof item every 2 beats, EACH WITH A DIFFERENT TRANSITION.
   1 rise-from-wall (CARD 0.32 → 1.04 → 1, blur 12 → 0 in 8 f, tilt −4°, ring) + STAMP slam (2.3× → 0.91 → 1.05 → 1,
     card darkens 1 f before, impact: glow flash, 12 sparks, 4-f shake, hand-drawn ellipse 0.7 → 1.35 in 14 f)
   2 zoom-defocus (out 1 → 1.35 blur 20 in 6 f; in 0.9 → 1 blur 16 → 0 over 8 f; ring) + words dim → white in
     reading order over 18 f, highlight → accent
   3 echo-smear exit (4 copies at 4/8/12/16 % W, .5/.35/.2/.1) + light-bar wipe (x 30 → 91 % W quartOut 13 f,
     anamorphic streak, clip follows the bar) + two contrast-colour rings
   4 3D swing in (rotateY 80° → 0 + 30 % W → 0 on k220 d18, blur 10 → 0, persp 1400; old card defocuses away; ring)
   5 swing out (0 → 75° in 4 f with trails) → new card turns in edge-on → words scatter-assemble (±12 % W, ±8 % H,
     ±25°, op .4, k200 d16, 1 f apart — whole words)
   Every hold PUSHES (+3.8 %/s with a 12 px pan; item 1 pulls back −3 %/s). Horizontal moves mirror in RTL. */
import React, {CSSProperties} from 'react';
import {alpha, clamp, lerp, mix, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT07} from '../ctx';
import {SCATTER_SPRING, SWING_SPRING} from '../plan';
import {At, H, ItemCardView, Layer, Ring, SparkBurst, W, WordTok, blurCss, q} from '../ui';

const CX = W / 2;
const CY = 540;
const CY1 = 560;
/** R07's proof cards share one wide frame (≈ 78 % W) whatever the text length */
const WIDE = 1500;

/** one card placed at (x, y) with a 3D-capable transform */
const Place: React.FC<{x: number; y: number; s?: number; rz?: number; ry?: number; tx?: number; blur?: number; op?: number; bright?: number; children: React.ReactNode; style?: CSSProperties}> = ({x, y, s = 1, rz = 0, ry = 0, tx = 0, blur = 0, op = 1, bright = 1, children, style}) => {
  if (op <= 0.002) return null;
  const filt = [blurCss(blur), bright !== 1 ? `brightness(${bright.toFixed(3)})` : ''].filter(Boolean).join(' ');
  // 3D only while it turns: a composited (3D) layer is re-rastered in scale buckets, which pops the whole card on
  // single frames during a slow push (measured: 1-frame d30 spikes); a 2D transform repaints exactly every frame
  const turning = Math.abs(ry) > 0.01;
  return (
    <Layer style={{perspective: turning ? 1400 : undefined, perspectiveOrigin: `${x}px ${y}px`, ...style}}>
      <At x={x + tx} y={y} t={`${turning ? `rotateY(${ry.toFixed(3)}deg) ` : ''}rotate(${rz.toFixed(3)}deg) scale(${s.toFixed(4)})`} style={{opacity: op, filter: filt || undefined}}>
        {children}
      </At>
    </Layer>
  );
};

export const Items: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sg, sans} = useT07();
  const {t, m} = plan;
  if (f < t.item1 || f > t.best + 10) return null;
  const pal = P.palette;
  const [i1, i2, i3, i4, i5] = P.items;
  const pan = (from: number) => sg * 20 * Math.max(0, f - from) / 60;
  const panY = (from: number) => 18 * Math.max(0, f - from) / 60;

  /* ── 1 · rise from the wall + stamp ── */
  const out1 = EG.inQuad(q(f, t.item2 - 5, 6));
  const s1 = m.riseScale(f) * m.push(f, t.item1 + 26, -3) * (1 + 0.35 * out1);
  const b1 = 12 * (1 - EG.inOutQuad(q(f, t.item1, 13))) + 20 * EG.cubicOut(q(f, t.item2 - 5, 5)) + (f >= t.land - 2 && f < t.land + 2 ? [3, 4.5, 2.5, 1][f - t.land + 2] : 0);
  const op1 = EG.cubicOut(q(f, t.item1, 4)) * (1 - EG.inQuad(q(f, t.item2 - 4, 7)));
  const dark = f >= t.stamp - 1 && f < t.stamp + 3 ? 0.78 : 1;
  const ss = m.stampScale(f);
  const sBlur = 11 * (1 - EG.inQuad(q(f, t.stamp, 5)));
  const sOp = f < t.stamp ? 0 : lerp(0.85, 1, q(f, t.stamp, 3));
  const rz1 = -4;
  // stamp centre in frame space (card-local offset rotated with the card)
  const sdx = 300 * sg;
  const sdy = 170;
  const rr = (rz1 * Math.PI) / 180;
  const sx = CX + (sdx * Math.cos(rr) - sdy * Math.sin(rr)) * s1;
  const sy = CY1 + (sdx * Math.sin(rr) + sdy * Math.cos(rr)) * s1;

  /* ── 2 · zoom-defocus in, dim → white words, echo-smear out ── */
  const in2 = EG.cubicOut(q(f, t.item2 - 1, 10));
  const smear = q(f, t.item3 - 6, 5);
  const smearE = EG.inCubic(smear);
  const s2 = lerp(0.9, 1, in2) * m.push(f, t.item2 + 6, 3.8);
  const b2 = 16 * (1 - in2);
  const op2 = clamp((f - (t.item2 - 1)) / 3) * (1 - q(f, t.item3 - 3, 3));
  const x2 = pan(t.item2 + 6) - sg * lerp(0, 900, smearE);
  const words2 = (tk: WordTok, n: number): CSSProperties => {
    const k = EG.cubicOut(q(f, t.item2 + 5 + (tk.i * 18) / Math.max(1, n), 6));
    return {color: mix(pal.inkMute, tk.hl ? pal.accent : pal.ink, k)};
  };

  /* ── 3 · light-bar reveal ── */
  const lb = t.item3 - 1;
  const barP = EG.quartOut(q(f, lb, 13));
  const barX = sg > 0 ? lerp(0.3, 0.91, barP) * W : W - lerp(0.3, 0.91, barP) * W;
  const reveal3 = f < lb + 13;
  const out3 = EG.cubicOut(q(f, t.item4 - 6, 8));
  const fade3 = EG.inQuad(q(f, t.item4 - 5, 10));
  const s3 = m.push(f, lb + 13, 3.8) * lerp(1, 0.94, out3);
  const op3 = f < lb ? 0 : 1 - fade3;
  const x3 = pan(lb + 13) - sg * 60 * out3;

  /* ── 4 · swing in, swing out ── */
  const k4 = springP(f, t.item4 - 6, SWING_SPRING);
  const o4 = EG.inCubic(q(f, t.item5 - 4, 4));
  const ry4 = sg * 80 * (1 - k4) - sg * 62 * o4;
  const tx4 = sg * 0.14 * W * (1 - k4) + sg * 0.05 * W * o4 + pan(t.item4 + 6) * (1 - o4);
  const b4 = 12 * Math.max(0, 1 - k4) + 12 * o4;
  const op4 = f < t.item4 - 6 ? 0 : clamp((f - (t.item4 - 7)) / 2) * (1 - clamp((o4 - 0.55) / 0.45));
  const s4 = lerp(0.45, 1, k4) * m.push(f, t.item4 + 6, 3.8) * (1 - 0.42 * o4);
  const v4 = sg * 0.05 * W * (EG.inCubic(q(f, t.item5 - 4, 4)) - EG.inCubic(q(f - 1, t.item5 - 4, 4))) + sg * 22 * (o4 > 0 ? 1 : 0);

  /* ── 5 · turn in edge-on + scatter-assemble ── */
  const k5 = EG.cubicOut(q(f, t.item5, 7));
  const ry5 = sg * 88 * (1 - k5);
  const b5 = 10 * (1 - EG.cubicOut(q(f, t.item5, 9)));
  const out5 = q(f, t.best - 4, 8);
  const op5 = f < t.item5 ? 0 : clamp((f - t.item5 + 1) / 2) * (1 - out5);
  const s5 = m.push(f, t.item5 + 15, 3.8);
  const words5 = (tk: WordTok): CSSProperties => {
    const t0 = t.item5 + tk.i;
    if (f < t0) return {opacity: 0};
    const k = springP(f, t0, SCATTER_SPRING);
    const ox = (rnd(tk.i * 7 + 3) - 0.5) * 2 * 0.12 * W;
    const oy = (rnd(tk.i * 13 + 5) - 0.5) * 2 * 0.08 * H;
    const rot = (rnd(tk.i * 19 + 1) - 0.5) * 2 * 25;
    return {
      transform: `translate(${(ox * (1 - k)).toFixed(1)}px, ${(oy * (1 - k)).toFixed(1)}px) rotate(${(rot * (1 - k)).toFixed(2)}deg)`,
      opacity: lerp(0.55, 1, clamp(k * 1.4)),
      filter: k < 0.45 ? blurCss((0.45 - k) * 7) : undefined,
    };
  };

  return (
    <Layer style={{fontFamily: sans}}>
      {/* 1 */}
      {f < t.item2 + 1 ? (
        <>
          <Place x={CX - pan(t.item1 + 26) * 0.6} y={CY1 - panY(t.item1 + 26) * 0.5} s={s1} rz={rz1} blur={b1} op={op1} bright={dark}>
            <ItemCardView it={i1} size={68} width={1380} minHeight={680}>
              <Stamp f={f} scale={ss} blur={sBlur} op={sOp} />
            </ItemCardView>
          </Place>
          <Ring f={f} at={t.item1 + 4} x={CX} y={CY1} r0={80} r1={820} dur={14} stroke={6} color={pal.serif} glow={30} />
          <Impact f={f} at={t.land} x={sx} y={sy} />
        </>
      ) : null}
      {/* 2 */}
      {f >= t.item2 - 2 && f < t.item3 ? (
        <>
          {smear > 0
            ? [0.04, 0.08, 0.12, 0.16].map((d, k) => (
                <Place key={k} x={CX + x2 + sg * d * W * (0.6 + 2.2 * smearE)} y={CY + panY(t.item2 + 6)} s={s2} rz={-1.5} op={[0.5, 0.35, 0.2, 0.1][k] * (1 - q(f, t.item3 - 2, 3))} blur={3 + 2 * k}>
                  <ItemCardView it={i2} glow={0.4} wordStyle={words2} style={{minWidth: WIDE}} />
                </Place>
              ))
            : null}
          <Place x={CX + x2} y={CY + panY(t.item2 + 6)} s={s2} rz={-1.5} blur={b2 + 3 * (smear > 0 ? 1 : 0) + 8 * smearE} op={op2}>
            <ItemCardView it={i2} wordStyle={words2} style={{minWidth: WIDE}} />
          </Place>
          <Burst f={f} at={t.item2} color={pal.accent} />
          <Ring f={f} at={t.item2} x={CX} y={CY} r0={160} r1={760} dur={14} stroke={8} color={pal.accent} glow={34} />
        </>
      ) : null}
      {/* 3 */}
      {f >= lb && f < t.item4 + 4 ? (
        <>
          <Layer style={{clipPath: reveal3 ? (sg > 0 ? `inset(0 ${(W - barX).toFixed(1)}px 0 0)` : `inset(0 0 0 ${barX.toFixed(1)}px)`) : undefined}}>
            <Place x={CX + x3} y={CY + panY(lb + 13)} s={s3} blur={14 * out3} op={op3}>
              <ItemCardView it={i3} style={{minWidth: WIDE}} />
            </Place>
          </Layer>
          <LightBar f={f} at={lb} x={barX} />
          <Burst f={f} at={lb + 1} color={pal.serif} x={barX} r={420} />
          <Ring f={f} at={lb + 1} x={CX} y={CY} r0={500} r1={620} dur={10} stroke={8} color={pal.serif} glow={22} o={0.85} e={EG.cubicOut} />
          <Ring f={f} at={lb + 2} x={CX} y={CY} r0={580} r1={690} dur={10} stroke={3} color={pal.serif} glow={12} o={0.6} e={EG.cubicOut} />
        </>
      ) : null}
      {/* 4 */}
      {f >= t.item4 - 6 && f < t.item5 + 1 ? (
        <>
          {o4 > 0
            ? [1, 2, 3].map((k) => (
                <Place key={k} x={CX + tx4 - v4 * k * 1.2} y={CY} s={s4} ry={ry4 + sg * 9 * k} blur={b4 + 4 * k} op={op4 * [0.4, 0.25, 0.12][k - 1]}>
                  <ItemCardView it={i4} glow={0.5} style={{minWidth: WIDE}} />
                </Place>
              ))
            : null}
          <Place x={CX + tx4} y={CY + panY(t.item4 + 6) * (1 - o4)} s={s4} ry={ry4} rz={-1} blur={b4} op={op4}>
            <ItemCardView it={i4} style={{minWidth: WIDE}} />
          </Place>
          <Burst f={f} at={t.item4} color={pal.accent} />
          <Ring f={f} at={t.item4} x={CX} y={CY} r0={160} r1={760} dur={14} stroke={8} color={pal.accent} glow={34} />
        </>
      ) : null}
      {/* 5 */}
      {f >= t.item5 && f < t.best + 5 ? (
        <>
          <Place x={CX + pan(t.item5 + 15)} y={CY + panY(t.item5 + 15)} s={s5} ry={ry5} blur={b5 + 10 * out5} op={op5}>
            <ItemCardView it={i5} wordStyle={(tk) => words5(tk)} style={{minWidth: WIDE}} />
          </Place>
          <Burst f={f} at={t.item5} color={pal.serif} />
          <Ring f={f} at={t.item5} x={CX} y={CY} r0={220} r1={660} dur={12} stroke={9} color={pal.serif} glow={26} o={0.9} />
          <Ring f={f} at={t.item5 + 1} x={CX} y={CY} r0={240} r1={690} dur={12} stroke={3} color={pal.serif} glow={12} o={0.6} />
        </>
      ) : null}
    </Layer>
  );
};

/* ───────── the stamp (item 1): double-rule box, contrast-free heavy type, −6° on the card (−10° on screen) ───────── */
const Stamp: React.FC<{f: number; scale: number; blur: number; op: number}> = ({scale, blur, op}) => {
  const {P, sans, rtl} = useT07();
  const pal = P.palette;
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) translate(${rtl ? -300 : 300}px, 170px) rotate(-6deg) scale(${scale.toFixed(4)})`, opacity: op, filter: blurCss(blur)}}>
      <div style={{padding: 6, border: `5px solid ${pal.accent}`, borderRadius: 16, boxShadow: `0 0 24px ${alpha(pal.accent, 0.35)}`}}>
        <div style={{padding: '4px 30px 10px', border: `2px solid ${alpha(pal.accent, 0.85)}`, borderRadius: 9, fontFamily: sans, fontWeight: 700, fontSize: 84, lineHeight: 1.15, color: pal.accent, whiteSpace: 'nowrap', letterSpacing: rtl ? 0 : '-0.02em', textShadow: `0 0 18px ${alpha(pal.accent, 0.35)}`}}>{P.stamp}</div>
      </div>
    </div>
  );
};

/* ───────── impact kit on the stamp landing (R07 S6) ───────── */
const Impact: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  const {P} = useT07();
  const pal = P.palette;
  const dt = f - at;
  if (dt < -1 || dt > 30) return null;
  // the glow rises over the landing frame (-1: 45 %) and decays in 8 f -- a flash, not a cut
  const g = dt < 0 ? 0.4 : 0.85 * (1 - clamp(dt / 8));
  const e = EG.outExpo(clamp(dt / 14));
  const eOp = 1 - clamp(dt / 22);
  const hot = mix(pal.accent, '#ffffff', 0.35);
  return (
    <>
      {g > 0 ? (
        <>
          <Layer style={{background: `radial-gradient(900px 620px at ${x}px ${y}px, ${alpha(hot, g)}, ${alpha(pal.accent, g * 0.45)} 40%, ${alpha(pal.accent, 0)} 75%)`, mixBlendMode: 'screen'}} />
          <Layer style={{background: alpha(pal.accent, 0.22 * g), mixBlendMode: 'screen'}} />
        </>
      ) : null}
      {eOp > 0 && dt >= 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
          <g transform={`translate(${x} ${y}) rotate(-8) scale(${lerp(0.7, 1.35, e).toFixed(4)})`} opacity={eOp}>
            <path d="M -300 6 C -296 -92, -120 -128, 12 -124 C 170 -120, 302 -76, 298 4 C 294 86, 140 124, -8 122 C -150 120, -292 92, -300 10 C -302 -20, -280 -46, -250 -62" fill="none" stroke={pal.accent} strokeWidth={4.5} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${alpha(pal.accent, 0.9)})`}} />
          </g>
        </svg>
      ) : null}
      <SparkBurst f={f} at={at} x={x} y={y} n={12} seed={7} color={hot} speed={[16, 34]} life={[8, 16]} width={3.5} />
    </>
  );
};

/* ───────── light bar (R07 S8): 6 px bar + anamorphic streak + long flare, screen blended ───────── */
const LightBar: React.FC<{f: number; at: number; x: number}> = ({f, at, x}) => {
  const {P} = useT07();
  const pal = P.palette;
  const dt = f - at;
  if (dt < 0 || dt > 17) return null;
  const op = dt <= 13 ? 1 : 1 - (dt - 13) / 4;
  const core = mix(pal.accent, '#ffffff', 0.72);
  const top = CY - 330;
  return (
    <Layer style={{mixBlendMode: 'screen', pointerEvents: 'none', opacity: op}}>
      <div style={{position: 'absolute', left: x - 3, top, width: 6, height: 660, borderRadius: 3, background: `linear-gradient(180deg, ${alpha(core, 0)}, ${core} 25%, ${core} 75%, ${alpha(core, 0)})`, boxShadow: `0 0 16px ${alpha(pal.accent, 0.95)}, 0 0 60px ${alpha(pal.accent, 0.6)}`}} />
      <div style={{position: 'absolute', left: x - 18, top: top + 60, width: 36, height: 540, background: `linear-gradient(90deg, ${alpha(pal.accent, 0)}, ${alpha(pal.accent, 0.6)}, ${alpha(pal.accent, 0)})`, filter: 'blur(6px)'}} />
      {[-13, 11].map((d) => (
        <div key={d} style={{position: 'absolute', left: x + d - 1.5, top: top + 90, width: 3, height: 480, borderRadius: 2, background: `linear-gradient(180deg, ${alpha(core, 0)}, ${alpha(core, 0.75)} 35%, ${alpha(core, 0.75)} 65%, ${alpha(core, 0)})`}} />
      ))}
      <div style={{position: 'absolute', left: x - 260, top: CY - 260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(pal.accent, 0.55)}, ${alpha(pal.accent, 0)} 68%)`}} />
      <div style={{position: 'absolute', left: x - 110, top: CY - 110, width: 220, height: 220, borderRadius: '50%', transform: 'scaleY(0.08)', background: `radial-gradient(closest-side, ${core}, ${alpha(pal.accent, 0)})`}} />
      <div style={{position: 'absolute', left: x - 520, top: CY - 1.5, width: 1040, height: 3, background: `linear-gradient(90deg, ${alpha(pal.accent, 0)}, ${alpha(core, 0.7)}, ${alpha(pal.accent, 0)})`}} />
      <div style={{position: 'absolute', left: x - 40, top: CY - 40, width: 80, height: 80, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(core, 0.95)}, ${alpha(pal.accent, 0)} 70%)`}} />
    </Layer>
  );
};

/* ───────── a radial glow burst under a ring (R07 f540/f600/f660/f720: the ring moments light the ground) ───────── */
const Burst: React.FC<{f: number; at: number; color: string; x?: number; y?: number; r?: number}> = ({f, at, color, x = CX, y = CY, r = 760}) => {
  const dt = f - at;
  if (dt < 0 || dt > 16) return null;
  const k = dt < 3 ? (dt + 1) / 4 : Math.max(0, 1 - (dt - 3) / 13);
  return <Layer style={{mixBlendMode: 'screen', pointerEvents: 'none', background: `radial-gradient(${r}px ${r * 0.72}px at ${x}px ${y}px, ${alpha(color, 0.3 * k)}, ${alpha(color, 0.1 * k)} 45%, ${alpha(color, 0)} 75%)`}} />;
};
