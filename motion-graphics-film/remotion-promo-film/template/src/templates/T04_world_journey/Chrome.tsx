/* T04 · the rigid chapter chrome (R04 S9, SPEC §3): kicker "● 0N · WORD", a 2-line headline (line 1 ink, line 2 accent)
   and the brand chip, pinned to IDENTICAL pixel rows in every chapter — only the words change. Headline in 5 f
   (cubicOut, 8 px, blur 6 → 0), out 7 f (inCubic). Anchored top-RIGHT in RTL / top-left in LTR at 5.4 % W; the chip
   sits on the opposite corner.
   Every word is its own absolutely-positioned element at a MEASURED x (never estimated; Arabic is animated by whole
   words only, no letter-spacing). The words are DIRECT children of one perspective layer, so the opening question's
   fly-through (each word on its own 3D plane, translateZ 0 → +900 inCubic 16 f, blur ∝ z) needs no other wrapper. */
import React from 'react';
import {alpha, clamp, hasArabic, toAr} from '../../engine/ease';
import {measure} from '../../engine/core';
import {EG} from '../../engine/grammar/easings';
import {useT04} from './ctx';
import type {ChromeEntry} from './plan';
import {H, Layer, W, blurCss, q} from './ui';

export const CHROME = {top: 122, size: 88, pitch: 118, margin: 0.054 * W, kicker: 30} as const;

type Placed = {w: string; x: number; width: number};
/** words of a line placed from the reading-start edge (right in RTL) at MEASURED widths */
const layoutLine = (text: string, size: number, weight: number, fam: string, rtl: boolean): {words: Placed[]; width: number} => {
  const words = text.split(' ').filter(Boolean);
  const sp = measure(' ', size, weight, fam) || size * 0.28;
  const widths = words.map((w) => measure(w, size, weight, fam));
  const total = widths.reduce((a, b) => a + b, 0) + sp * Math.max(0, words.length - 1);
  let cur = 0; // distance travelled from the start edge
  const placed = words.map((w, i) => {
    const x = rtl ? W - CHROME.margin - cur - widths[i] : CHROME.margin + cur;
    cur += widths[i] + sp;
    return {w, x, width: widths[i]};
  });
  return {words: placed, width: total};
};

const Entry: React.FC<{e: ChromeEntry; f: number}> = ({e, f}) => {
  const {P, sans, mono, rtl, sg} = useT04();
  const pal = P.palette;
  const isOpen = e.id === 'open';
  const src = e.id === 'open' ? {word: '', line1: P.opening.line1, line2: P.opening.line2} : P.chapters[e.id];
  const size = CHROME.size;
  const wt = 700;
  const inQ = EG.cubicOut(q(f, e.in, 5));
  const outQ = isOpen ? 0 : EG.inCubic(q(f, e.out, 7));
  const l1 = layoutLine(src.line1, size, wt, sans, rtl);
  const l2 = layoutLine(src.line2, size, wt, sans, rtl);
  const nWords = l1.words.length + l2.words.length;
  const flyEnd = e.fly ? e.fly.at + 16 + nWords + 2 : 0;
  if (f < e.in || (isOpen ? f > flyEnd : f > e.out + 8) || outQ >= 1) return null;

  const halo = `0 0 16px ${alpha(pal.bg, 0.95)}, 0 0 6px ${alpha(pal.bg, 0.8)}`;
  const baseOp = inQ * (1 - outQ);
  const ty = 8 * (1 - inQ) - 8 * outQ;
  const bl = 6 * (1 - inQ) + 6 * outQ;
  const rw = e.rewrite;
  const oldFade = rw ? 1 - EG.cubicOut(q(f, rw.at + 12, 6)) : 1;
  const strikeP = rw ? EG.cubicOut(q(f, rw.at, 8)) : 0;
  const hlP = rw ? EG.cubicOut(q(f, rw.at + 8, 9)) : 0;
  const newL2 = rw ? layoutLine(P.rewrite.line2, size, wt, sans, rtl) : null;

  const wordEl = (p: Placed, row: number, gi: number, color: string, key: string, tOff = 0, oOff = 1) => {
    let tr = `translateY(${ty.toFixed(2)}px)`;
    let op = baseOp * oOff;
    let blur = bl;
    if (e.fly && f >= e.fly.at) {
      const pz = EG.inCubic(q(f, e.fly.at + gi, 16));
      const z = 900 * pz;
      tr = `translate3d(${(-sg * (gi - (nWords - 1) / 2) * z * 0.16).toFixed(1)}px, ${(-z * 0.1).toFixed(1)}px, ${z.toFixed(1)}px)`;
      blur = Math.max(blur, 16 * pz);
      op *= 1 - clamp((pz - 0.55) / 0.45);
    }
    if (tOff) {
      // word-by-word entry (chapter 06 line 2, 6 f apart): each word blooms in 5 f
      const wi = EG.cubicOut(q(f, tOff, 5));
      tr = `translateY(${(8 * (1 - wi)).toFixed(2)}px)`;
      op *= wi;
      blur = 6 * (1 - wi);
    }
    return (
      <div key={key} style={{position: 'absolute', left: p.x, top: CHROME.top + row * CHROME.pitch, fontFamily: sans, fontSize: size, fontWeight: wt, lineHeight: 1.3, whiteSpace: 'nowrap', color, direction: rtl ? 'rtl' : 'ltr', textShadow: halo, transform: tr, filter: blurCss(blur), opacity: op}}>
        {p.w}
      </div>
    );
  };

  const pad = 36;
  const boxW = Math.max(l1.width, l2.width, newL2?.width ?? 0) + 2 * pad;
  const kick = !isOpen ? `${rtl ? toAr(String(e.n).padStart(2, '0')) : String(e.n).padStart(2, '0')} · ${src.word}` : '';
  const kAr = hasArabic(kick);
  const sideKick = rtl ? {right: CHROME.margin} : {left: CHROME.margin};

  return (
    <>
      {e.card ? (
        <div style={{position: 'absolute', ...(rtl ? {right: CHROME.margin - pad} : {left: CHROME.margin - pad}), top: CHROME.top - 26, width: boxW, height: CHROME.pitch * 2 + 26, borderRadius: 30, background: alpha(pal.card, 0.9), backdropFilter: 'blur(14px)', border: `1.5px solid ${pal.line}`, boxShadow: '0 18px 50px rgba(0,0,0,0.12)', opacity: baseOp, transform: `translateY(${ty.toFixed(2)}px)`}} />
      ) : null}
      {!isOpen ? (
        <div style={{position: 'absolute', ...sideKick, top: CHROME.top - 64, display: 'flex', alignItems: 'center', gap: 14, fontFamily: kAr ? sans : mono, fontSize: CHROME.kicker, fontWeight: 500, color: pal.inkSoft, letterSpacing: kAr ? 0 : '0.1em', textTransform: kAr ? undefined : 'uppercase', direction: rtl ? 'rtl' : 'ltr', opacity: baseOp, transform: `translateY(${ty.toFixed(2)}px)`, whiteSpace: 'nowrap'}}>
          <span style={{width: 14, height: 14, borderRadius: '50%', background: pal.amber, flex: 'none'}} />
          {kick}
        </div>
      ) : null}
      {l1.words.map((p, i) => wordEl(p, 0, i, pal.ink, `a${i}`))}
      {/* line 2 — word by word in chapter 06, otherwise with line 1 */}
      {(!rw || oldFade > 0) && l2.words.map((p, i) => wordEl(p, 1, l1.words.length + i, pal.accent, `b${i}`, e.id === 'fly' ? e.in + 4 + i * 6 : 0, oldFade))}
      {rw && strikeP > 0 && oldFade > 0 ? (
        <div style={{position: 'absolute', ...(rtl ? {right: CHROME.margin} : {left: CHROME.margin}), top: CHROME.top + CHROME.pitch + size * 0.66, width: l2.width * strikeP, height: 7, borderRadius: 4, background: pal.accent, opacity: baseOp}} />
      ) : null}
      {rw && newL2 && hlP > 0 ? (
        <>
          <div style={{position: 'absolute', ...(rtl ? {right: CHROME.margin - 16, transformOrigin: '100% 50%'} : {left: CHROME.margin - 16, transformOrigin: '0% 50%'}), top: CHROME.top + CHROME.pitch + 8, width: newL2.width + 32, height: size * 1.05, borderRadius: 12, background: pal.highlight, transform: `scaleX(${hlP.toFixed(4)})`, opacity: baseOp}} />
          {newL2.words.map((p, i) => wordEl(p, 1, 100 + i, pal.ink, `n${i}`, rw.at + 12 + Math.round(i * 2.5), 1))}
        </>
      ) : null}
    </>
  );
};

/** brand chip (opposite corner) + the small demo/legend label — fixed for the whole plate story */
const Furniture: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl} = useT04();
  const pal = P.palette;
  const {t} = plan;
  const o = EG.cubicOut(q(f, t.dataIn, 8)) * (1 - EG.cubicOut(q(f, t.iris - 10, 8)));
  if (o <= 0) return null;
  const chipSide = rtl ? {left: 44} : {right: 44};
  const labSide = rtl ? {right: CHROME.margin} : {left: CHROME.margin};
  return (
    <>
      <div style={{position: 'absolute', ...chipSide, top: 40, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px', borderRadius: 999, background: alpha(pal.card, 0.9), border: `1.5px solid ${pal.line}`, direction: rtl ? 'rtl' : 'ltr', opacity: o}}>
        <span style={{width: 16, height: 16, borderRadius: '50%', background: pal.amber}} />
        <span style={{fontFamily: sans, fontWeight: 800, fontSize: 28, color: pal.ink, letterSpacing: hasArabic(P.brand.name) ? 0 : '0.06em'}}>{P.brand.name}</span>
        <span style={{fontFamily: mono, fontWeight: 500, fontSize: 22, color: pal.inkSoft, letterSpacing: hasArabic(P.brand.descriptor) ? 0 : '0.06em'}}>{P.brand.descriptor}</span>
      </div>
      {P.demoLabel ? <div style={{position: 'absolute', ...labSide, top: H - 74, fontFamily: hasArabic(P.demoLabel) ? sans : mono, fontSize: 22, fontWeight: 500, color: pal.inkSoft, direction: rtl ? 'rtl' : 'ltr', opacity: o * 0.9, textShadow: `0 0 10px ${alpha(pal.bg, 0.9)}`}}>{P.demoLabel}</div> : null}
    </>
  );
};

export const Chrome: React.FC<{f: number}> = ({f}) => {
  const {plan} = useT04();
  return (
    <Layer style={{perspective: 1200, perspectiveOrigin: '50% 50%', pointerEvents: 'none'}}>
      {plan.chrome.map((e) => (
        <Entry key={e.id} e={e} f={f} />
      ))}
      <Furniture f={f} />
    </Layer>
  );
};
