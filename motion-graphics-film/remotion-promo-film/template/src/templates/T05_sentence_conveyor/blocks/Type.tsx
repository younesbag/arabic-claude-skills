/* Type blocks (generic + question/retype): Opener · PullBack · LeanHold · GradientQuestion · Retype · Lockup.
   Camera-driven size: the row is laid out at FS = 260 px (world) and the CAMERA scales it (R05 SPEC §3). Every row is
   centred from MEASURED token widths; Arabic moves as whole words / lines, never letters (the Retype deletes by whole
   words in RTL — or by grapheme cluster with the tail-mask option in LTR-only films). Frame-pure. */
import React from 'react';
import {alpha, clamp, E, lerp, mix} from '../../../engine/ease';
import {measure} from '../../../engine/core';
import {leanIn, ambientPush} from '../../../engine/grammar/ambient';
import {EG} from '../../../engine/grammar/easings';
import {springP, springTo} from '../../../engine/grammar/springs';
import {deleteClock} from '../../../engine/grammar/typing';
import {useT05} from '../ctx';
import type {BlockSpec} from '../params';
import {PILL_GROW, QSNAP, gradEase, popScale, retypeTimes} from '../plan';
import {CamBox, FS, GAP, H, MARK_PLACEHOLDER, TokenView, W, centredStart, dry, itemX, layoutRow, q, sweepMask} from '../ui';

type BS<K extends BlockSpec['kind']> = Extract<BlockSpec, {kind: K}>;

/** OPENER (60 f): word A enters +8 %W → 0 (quartOut 50 f), colour accent → ink 38 f; word B is revealed by an alpha-gradient
 *  sweep (16 f, from f8) while the block re-centres as it grows (quartOut 25 f). Camera at the close-up (text ≈ 18 %H). */
export const Opener: React.FC<{lf: number; spec: BS<'opener'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const wA = measure(spec.a, FS, 400, sans);
  const wB = measure(spec.b, FS, 400, sans);
  const gap = GAP * FS;
  const revB = EG.quartOut(q(lf, 4, 25));
  const total = wA + revB * (gap + wB);
  const start = centredStart(total, rtl);
  const dx = sg * 0.08 * W * (1 - EG.quartOut(q(lf, 0, 50)));
  const cA = rtl ? start - wA / 2 : start + wA / 2;
  const cB = rtl ? start - wA - gap - wB / 2 : start + wA + gap + wB / 2;
  const tx = (c: number, w: number, text: string, color: string, extra: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', left: c, top: H / 2, transform: 'translate(-50%, -50%)', width: w + 8, textAlign: 'center', fontFamily: sans, fontWeight: 400, fontSize: FS, lineHeight: 1.2, whiteSpace: 'nowrap', color, direction: rtl ? 'rtl' : 'ltr', ...extra}}>{text}</div>
  );
  return (
    <CamBox s={1}>
      {tx(cA + dx, wA, spec.a, dry(lf, 0, pal.accent, pal.ink, 38))}
      {lf >= 8 ? tx(cB + dx * 0.4, wB, spec.b, dry(lf, 8, pal.accent, pal.ink, 38), sweepMask(q(lf, 8, 16), rtl)) : null}
    </CamBox>
  );
};

/** PULL-BACK (56 f): camera 1 → 0.34 on camInOut (bezier .83 0 .17 1); the first pill pops at f12 (attack 12 f to 1.22×,
 *  release 24 f to 1.0) while the row re-centres (quartOut 25 f). */
export const PullBack: React.FC<{lf: number; spec: BS<'pullBack'>}> = ({lf, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const {items} = layoutRow([{kind: 'word', text: spec.a}, {kind: 'word', text: spec.b}, {kind: 'pill', text: spec.pill}], sans);
  const base = items[1].c + items[1].w / 2; // A + gap + B
  const gapPill = items[2].w + GAP * FS;
  const total = base + EG.quartOut(q(lf, 12, 25)) * gapPill;
  const start = centredStart(total, rtl);
  const s = lerp(1, 0.34, EG.camInOut(q(lf, 0, 56)));
  return (
    <CamBox s={s}>
      {items.slice(0, 2).map((it, i) => (
        <TokenView key={i} it={it} x={itemX(it, start, rtl)} y={H / 2} color={pal.ink} />
      ))}
      {lf >= 12 ? <TokenView it={items[2]} x={itemX(items[2], start, rtl)} y={H / 2} color={pal.ink} scale={popScale(lf, 12)} opacity={clamp((lf - 12) / 3)} /> : null}
    </CamBox>
  );
};

/** LEAN-HOLD (68 f): the hold accelerates into the next block — camera ×1.176 on inCubic over the whole block
 *  (R05 B12: +17.6 % in 34 f @30). Never a frozen frame. */
export const LeanHold: React.FC<{lf: number; dur: number; spec: BS<'leanHold'>}> = ({lf, dur, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const {items, total} = layoutRow(spec.tokens, sans);
  const start = centredStart(total, rtl);
  return (
    <CamBox s={0.42 * leanIn(lf, 0, Math.max(1, dur), 0.176)}>
      {items.map((it, i) => (
        <TokenView key={i} it={it} x={itemX(it, start, rtl)} y={H / 2} color={pal.ink} />
      ))}
    </CamBox>
  );
};

/** GRADIENT QUESTION (138 f): a soft radial-gradient disc (accent core → tint → ground, 1 px rim) grows from 3 % to 49 % H
 *  (104 f, expo-out-like with ≈ +18 % overshoot) behind a huge accent word; camera 1.04 → 0.30 LINEAR over 116 f, then a
 *  28 f snap {170, 18, 0.5} to 0.43 when the pill arrives (f98). */
export const GradientQuestion: React.FC<{lf: number; spec: BS<'gradientQuestion'>}> = ({lf, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const pillAt = 98;
  const big = FS * 1.12;
  const wA = measure(spec.a, big, 400, sans);
  const wB = measure(spec.b, FS, 400, sans);
  const {items: pl} = layoutRow([{kind: 'pill', text: spec.pill}], sans);
  const gap = GAP * FS;
  const revB = EG.quartOut(q(lf, 26, 25));
  const revP = EG.quartOut(q(lf, pillAt, 25));
  const total = wA + revB * (gap + wB) + revP * (gap + pl[0].w);
  const start = centredStart(total, rtl);
  const cA = rtl ? start - wA / 2 : start + wA / 2;
  const cB = rtl ? start - wA - gap - wB / 2 : start + wA + gap + wB / 2;
  const cP = rtl ? start - wA - gap - wB - gap - pl[0].w / 2 : start + wA + gap + wB + gap + pl[0].w / 2;
  const s98 = lerp(1.04, 0.3, q(pillAt, 0, 116));
  const s = lf < pillAt ? lerp(1.04, 0.3, q(lf, 0, 116)) : lerp(s98, 0.43, springP(lf, pillAt, QSNAP));
  // the disc is measured on SCREEN (3 → 49 %H radius): divide by the camera scale to get world px
  const r = ((lerp(3, 49, gradEase(q(lf, 0, 104))) / 100) * H) / s;
  const wordStyle = (c: number, size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: c, top: H / 2, transform: 'translate(-50%, -50%)', fontFamily: sans, fontWeight: 400, fontSize: size, lineHeight: 1.2, whiteSpace: 'nowrap', color, direction: rtl ? 'rtl' : 'ltr', ...extra});
  return (
    <CamBox s={s}>
      <div style={{position: 'absolute', left: W / 2 - r, top: H / 2 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: `radial-gradient(circle closest-side, ${pal.accent} 0%, ${mix(pal.accent, pal.tint, 0.6)} 22%, ${pal.tint} 55%, ${pal.bg} 100%)`, border: `${(2 / s).toFixed(2)}px solid ${alpha(pal.accent, 0.9)}`, boxSizing: 'border-box'}} />
      <div style={wordStyle(cA, big, pal.accent)}>{spec.a}</div>
      {lf >= 26 ? <div style={wordStyle(cB, FS, pal.ink, {...sweepMask(q(lf, 26, 16), rtl)})}>{spec.b}</div> : null}
      {lf >= pillAt ? <TokenView it={pl[0]} x={cP} y={H / 2} color={pal.ink} scale={popScale(lf, pillAt)} opacity={clamp((lf - pillAt) / 3)} /> : null}
    </CamBox>
  );
};

/** RETYPE (≈ 126–180 f): the pill collapses (8 f), the line is DELETED one unit per 4.6 f (whole words in RTL, grapheme
 *  clusters in LTR) to a solid caret; the caret holds 20 f; the new words then appear WHOLE, 24 f apart, each drying accent →
 *  ink; the pill grows back on {150, 22, 2} (22 f) and the arrow button pops. The start edge is fixed (centred on the FINAL
 *  row) so nothing re-centres while it types. */
export const Retype: React.FC<{lf: number; spec: BS<'retype'>}> = ({lf, spec}) => {
  const {P, sans, rtl} = useT05();
  const pal = P.palette;
  const T = retypeTimes(spec, rtl);
  const finalText = spec.typed.join(' ');
  const gap = GAP * FS;
  const {items: pl} = layoutRow([{kind: 'pill', text: spec.pill}], sans);
  const arrowD = FS * 1.15;
  const finalW = measure(finalText, FS, 400, sans) + gap + pl[0].w + gap + arrowD;
  const start = centredStart(finalW, rtl);
  // what is on screen
  const nTyped = lf < T.typeAt ? 0 : Math.min(spec.typed.length, Math.floor((lf - T.typeAt) / T.word) + 1);
  const deleting = lf < T.typeAt;
  const text = deleting ? (lf < T.del0 ? spec.old : deleteClock(spec.old, lf, T.del0, T.per, T.mode)) : spec.typed.slice(0, nTyped).join(' ');
  const wT = text ? measure(text, FS, 400, sans) : 0;
  const textC = rtl ? start - wT / 2 : start + wT / 2;
  const caretX = rtl ? start - wT - FS * 0.05 : start + wT + FS * 0.05;
  const lastWordAt = T.typeAt + Math.max(0, nTyped - 1) * T.word;
  const color = deleting ? pal.ink : dry(lf, lastWordAt, pal.accent, pal.ink, 30);
  // pill: alive before the collapse, gone through the delete, grows back at pillAt
  const pillOld = 1 - EG.quartOut(q(lf, T.collapse, 8));
  const pillNew = lf >= T.pillAt ? springTo(lf, T.pillAt, 0, 1, PILL_GROW) : 0;
  const pillK = lf < T.collapse + 8 ? pillOld : pillNew;
  const pillX = rtl ? start - wT - gap - pl[0].w / 2 : start + wT + gap + pl[0].w / 2;
  const arrowK = lf >= T.arrowAt ? popScale(lf, T.arrowAt) : 0;
  const arrowX = rtl ? start - finalW + arrowD / 2 : start + finalW - arrowD / 2;
  const caretOn = lf >= T.del0 - 2;
  return (
    <CamBox s={0.5}>
      {text ? (
        <div style={{position: 'absolute', left: textC, top: H / 2, transform: 'translate(-50%, -50%)', fontFamily: sans, fontWeight: 400, fontSize: FS, lineHeight: 1.2, whiteSpace: 'nowrap', color, direction: rtl ? 'rtl' : 'ltr'}}>{text}</div>
      ) : null}
      {caretOn ? <div style={{position: 'absolute', left: caretX - FS * 0.03, top: H / 2 - FS * 0.55, width: FS * 0.06, height: FS * 1.1, borderRadius: FS * 0.03, background: pal.accent}} /> : null}
      {pillK > 0.01 ? <TokenView it={pl[0]} x={pillX} y={H / 2} color={pal.ink} scale={pillK} opacity={Math.min(1, pillK * 3)} /> : null}
      {arrowK > 0 ? (
        <div style={{position: 'absolute', left: arrowX, top: H / 2, width: arrowD, height: arrowD, borderRadius: '50%', background: pal.accent, transform: `translate(-50%, -50%) scale(${arrowK.toFixed(4)})`}}>
          <svg width="100%" height="100%" viewBox="0 0 100 100" style={{display: 'block'}}>
            <path d={rtl ? 'M68 50 H30 M46 32 L28 50 L46 68' : 'M32 50 H70 M54 32 L72 50 L54 68'} stroke={pal.onAccent} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </div>
      ) : null}
    </CamBox>
  );
};

/** LOCKUP (128 f): the mark shrinks ×0.33 (sine.inOut 42 f) and slides to 30 %W (RTL 70 %W) on bezier(.65,0,.35,1) (46 f);
 *  the wordmark is revealed by ONE alpha sweep (never letter by letter — Arabic-safe) from f52; the end hold keeps pushing
 *  +0.5 %/s (R05 froze for 1.3 s — this never freezes). */
export const Lockup: React.FC<{lf: number; spec: BS<'lockup'>}> = ({lf, spec}) => {
  const {P, sans, rtl, sg} = useT05();
  const pal = P.palette;
  const d = P.mark === 'placeholder' ? MARK_PLACEHOLDER : P.mark;
  const size0 = 0.69 * H;
  const size = lerp(size0, size0 * 0.33, E.sineInOut(q(lf, 0, 42)));
  const xFinal = rtl ? 0.7 * W : 0.3 * W;
  const x = lerp(W / 2, xFinal, E.inOut(q(lf, 0, 46)));
  const sizeEnd = size0 * 0.33;
  const wm = 150;
  const edge = xFinal + sg * (sizeEnd / 2 + 44); // where the wordmark starts (reading direction)
  const push = ambientPush(lf, 60, 0.5);
  return (
    <CamBox s={push}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', left: x - size / 2, top: H / 2 - size / 2, overflow: 'visible'}}>
        <path d={d} fill={pal.ink} fillRule="evenodd" />
      </svg>
      {lf >= 52 ? (
        <div style={{position: 'absolute', top: H / 2, transform: 'translateY(-50%)', ...(rtl ? {right: W - edge} : {left: edge}), fontFamily: sans, fontWeight: 700, fontSize: wm, lineHeight: 1.25, whiteSpace: 'nowrap', color: pal.ink, direction: rtl ? 'rtl' : 'ltr', ...sweepMask(q(lf, 52, 24), rtl)}}>{spec.wordmark}</div>
      ) : null}
      {P.footer && lf >= 80 ? <div style={{position: 'absolute', left: 0, top: H / 2 + 200, width: W, textAlign: 'center', fontFamily: sans, fontSize: 40, color: pal.mute, opacity: q(lf, 80, 12), direction: rtl ? 'rtl' : 'ltr'}}>{P.footer}</div> : null}
    </CamBox>
  );
};

