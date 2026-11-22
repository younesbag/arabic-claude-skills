/* a14 · Counters with a PHYSICAL landing. R01 SM5: the number drops in while counting (outQuad 30 f), lands with a
   7 % squash and speed blur 16 → 2.5 px; R03 SM6: per-digit slot reels land on a spring (k140 c16), accelerating
   (26/20/16 f); R02/R01: the value keeps ticking after it lands (+1…+3 every 3 f); R07/R09: step counters with a
   pulse. Eastern Arabic numerals when the film reads RTL (toAr), tabular figures. */
import React, {CSSProperties} from 'react';
import {DIR} from '../../brand';
import {clamp, lerp, rnd, toAr} from '../ease';
import {familyOf, useStepped, useStyle} from '../style-context';
import {EG} from './easings';
import {SPRING, SpringCfg, springP} from './springs';

const fmtDefault = (ar: boolean) => (n: number) => {
  const s = Math.round(n).toLocaleString('en-US');
  return ar ? toAr(s).replace(/,/g, '٬') : s;
};

type NumProps = {x: number; y: number; size: number; color?: string; weight?: number; font?: string; ar?: boolean; fmt?: (n: number) => string; style?: CSSProperties};

const numStyle = (S: ReturnType<typeof useStyle>, p: NumProps): CSSProperties => ({
  position: 'absolute',
  left: p.x,
  top: p.y,
  fontFamily: p.font ?? familyOf(S),
  fontSize: p.size,
  fontWeight: p.weight ?? S.type.key,
  color: p.color ?? S.palette.ink,
  lineHeight: 1,
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
  direction: 'ltr',
  ...p.style,
});

/** R01 SM5: counts from→to over `dur` (outQuad) while dropping `drop` px onto its line with a spring, squashes on
 *  landing, speed blur blur[0] → blur[1] → 0 */
export const DropCounter: React.FC<NumProps & {from: number; to: number; at: number; dur?: number; drop?: number; land?: SpringCfg; blur?: [number, number]; squash?: number}> = (p) => {
  const S = useStyle();
  const f = useStepped();
  const {from, to, at, dur = 30, drop = -250, land = SPRING.SNAP, blur = [16, 2.5], squash = 0.07} = p;
  if (f < at) return null;
  const q = clamp((f - at) / Math.max(1, dur));
  const v = lerp(from, to, EG.outQuad(q));
  const k = springP(f, at, land);
  const dy = drop * (1 - k);
  // landing = first time the spring crosses 1; squash decays over 8 f after it
  let landF = at;
  while (landF < at + 60 && springP(landF, at, land) < 1) landF++;
  const t = f - landF;
  const sq = t >= 0 && t < 10 ? squash * Math.sin((Math.PI * t) / 10) * (1 - t / 10) * 2 : 0;
  const b = q < 1 ? lerp(blur[0], blur[1], EG.outQuad(q)) : Math.max(0, blur[1] * (1 - (f - at - dur) / 6));
  const ar = p.ar ?? DIR === 'rtl';
  return (
    <div style={{...numStyle(S, p), transform: `translate(-50%, -50%) translateY(${dy.toFixed(2)}px) scale(${(1 + sq * 0.6).toFixed(4)}, ${(1 - sq).toFixed(4)})`, transformOrigin: '50% 100%', filter: b > 0.2 ? `blur(${b.toFixed(2)}px)` : undefined, opacity: clamp((f - at) / 3)}}>
      {(p.fmt ?? fmtDefault(ar))(v)}
    </div>
  );
};

/** R03 SM6: per-digit slot reels. Each column spins through `spinsPerCol` full turns and lands on a spring; columns
 *  land from the reading-start side, `stagger` f apart; vertical speed blur on the reels. */
export const SlotCounter: React.FC<NumProps & {value: number | string; at: number; spinsPerCol?: number; land?: SpringCfg; stagger?: number; digitH?: number}> = (p) => {
  const S = useStyle();
  const f = useStepped();
  const {value, at, spinsPerCol = 3, land = {stiffness: 140, damping: 16, mass: 1}, stagger = 5} = p;
  const ar = p.ar ?? DIR === 'rtl';
  const str = typeof value === 'number' ? Math.round(value).toLocaleString('en-US') : value;
  const chars = Array.from(str);
  const h = p.digitH ?? p.size * 1.05;
  const glyph = (d: number) => (ar ? toAr(String(d)) : String(d));
  if (f < at) return null;
  return (
    <div style={{...numStyle(S, p), transform: 'translate(-50%, -50%)', display: 'flex', height: h, overflow: 'hidden', opacity: clamp((f - at) / 4)}}>
      {chars.map((ch, i) => {
        if (!/[0-9]/.test(ch)) return <span key={i} style={{display: 'inline-block', lineHeight: `${h}px`}}>{ar ? ch.replace(',', '٬') : ch}</span>;
        const d = Number(ch);
        const start = at + (ar ? chars.length - 1 - i : i) * stagger;
        const total = spinsPerCol * 10 + d; // rows travelled
        const k = springP(f, start, land);
        const pos = total * k; // row index (fractional)
        const kPrev = springP(f - 1, start, land);
        const speed = Math.abs(total * (k - kPrev)) * h; // px per frame
        const bl = Math.min(18, speed * 0.12);
        const row = Math.floor(pos);
        const frac = pos - row;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', width: '0.62em', height: h, filter: bl > 0.3 ? `blur(${(bl * 0.5).toFixed(2)}px)` : undefined}}>
            {[-1, 0, 1].map((o) => (
              <span key={o} style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: (o - frac) * h, lineHeight: `${h}px`}}>
                {glyph((((row + o) % 10) + 10) % 10)}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
};

/** the value after it lands keeps ticking: +step[0]…step[1] (seeded) every `every` frames (R02 +1…3 / 3 f) */
export const liveTail = (f: number, at: number, base: number, every = 3, step: [number, number] = [1, 3], seed = 1) => {
  if (f < at) return base;
  const n = Math.floor((f - at) / Math.max(1, every));
  let v = base;
  for (let i = 1; i <= n; i++) v += step[0] + Math.floor(rnd(seed * 13.7 + i) * (step[1] - step[0] + 1));
  return v;
};

export const LiveTail: React.FC<NumProps & {base: number; at: number; every?: number; step?: [number, number]; seed?: number}> = (p) => {
  const S = useStyle();
  const f = useStepped();
  const v = liveTail(f, p.at, p.base, p.every, p.step, p.seed);
  const ar = p.ar ?? DIR === 'rtl';
  const tick = f >= p.at && (f - p.at) % Math.max(1, p.every ?? 3) === 0 ? 1.03 : 1;
  return <div style={{...numStyle(S, p), transform: `translate(-50%, -50%) scale(${tick})`}}>{(p.fmt ?? fmtDefault(ar))(v)}</div>;
};

/** R07 countdown / R09 badge: shows values[k], stepping every `every` frames with a POP pulse */
export const StepCounter: React.FC<NumProps & {values: number[]; at: number; every?: number; pulse?: boolean}> = (p) => {
  const S = useStyle();
  const f = useStepped();
  const {values, at, every = 6, pulse = true} = p;
  if (f < at) return null;
  const k = Math.min(values.length - 1, Math.floor((f - at) / Math.max(1, every)));
  const stepAt = at + k * every;
  const sc = pulse ? 1 + 0.12 * (1 - springP(f, stepAt, 'POP')) : 1;
  const ar = p.ar ?? DIR === 'rtl';
  return <div style={{...numStyle(S, p), transform: `translate(-50%, -50%) scale(${sc.toFixed(4)})`}}>{(p.fmt ?? fmtDefault(ar))(values[k])}</div>;
};
