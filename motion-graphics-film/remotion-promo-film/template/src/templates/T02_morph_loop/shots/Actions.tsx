/* Chapter 1 · MORPH (f0-119). A glass drop is BORN from a point (spring k257 c17.3, 18.6 % overshoot), splits into
   three round buttons through a gooey neck (k658 c51 — it dips to 0.92 and returns), the icons pop in on a 4 f stagger,
   the heart TAP throws 8 particles and fills, play -> pause swaps, the buttons re-merge into a pill, and the pill
   turns opaque dark and shrinks into a capsule (album thumb + mini waveform) — the geometry chapter 2 grows from.
   The goo is used ONLY as the glass body; icons and content stay crisp on top (SPEC SM1). Buttons mirror in RTL. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {GooLayer} from '../../../engine/grammar/glass';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {Box, BoxView, Burst, CX, CY, Glyph, blurCss, box, lerpBox, q} from '../ui';

export const D0 = 174;
/** the capsule chapter 1 ends on and chapter 2 grows from */
export const CAPSULE: Box = box(CX, CY, 420, 100, 50, 1);
const PILL: Box = box(CX, CY, 414, D0, D0 / 2, 0);
const OFF = [-214, 0, 214];

/** the capsule's content (album thumb + mini waveform), fading out as chapter 2's card content blooms in */
export const CapsuleContent: React.FC<{f: number; op: number}> = ({f, op}) => {
  const {pal, sg} = useT02();
  if (op <= 0.01) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: op}}>
      <div style={{position: 'absolute', left: CX + sg * 150 - 31, top: CY - 31, width: 62, height: 62, borderRadius: 18, background: `linear-gradient(135deg, ${pal.accents[3]}, ${pal.accents[1]})`}} />
      {Array.from({length: 6}, (_, i) => {
        const h = 14 + 22 * Math.abs(Math.sin(f * 0.16 + i * 1.1));
        return <div key={i} style={{position: 'absolute', left: CX - sg * 110 - 3 + sg * i * 16, top: CY - h / 2, width: 6, height: h, borderRadius: 3, background: alpha(pal.onDark, 0.85)}} />;
      })}
    </div>
  );
};

export const Actions: React.FC = () => {
  const f = useCurrentFrame();
  const {plan, pal, sg} = useT02();
  const t = plan.t;
  if (f < t.birth || f >= t.expand) return null;
  const icons: ('play' | 'heart' | 'share')[] = ['play', 'heart', 'share'];
  // phase 1: the drop
  if (f < t.split) {
    const p = springP(f, t.birth, SP.birth);
    const d = D0 * p;
    return <BoxView b={box(CX, CY, d, d, d / 2, 0)} blur={(1 - Math.min(1, p)) * 6} />;
  }
  const ps = springP(f, t.split, SP.split);
  const pm = springP(f, t.merge, SP.tiles);
  const spread = lerp(1, 120 / 214, pm);
  const centres = OFF.map((o) => ({x: CX + sg * o * ps * spread, y: CY}));
  const swapK = EG.cubicOut(q(f, t.swap, 8));
  const tapK = f >= t.tap ? 1 : 0;
  const pulse = f >= t.tap ? 1 + 0.18 * Math.sin(Math.PI * q(f, t.tap, 10)) : 1;
  const iconOp = 1 - q(f, t.capsule, 8);
  const capsule = lerpBox(PILL, CAPSULE, springP(f, t.capsule, SP.tiles));
  return (
    <>
      {f < t.capsule ? (
        <GooLayer blobs={centres.map((c) => ({x: c.x, y: c.y, r: D0 / 2}))} std={14} fill="#FFFFFF" opacity={0.5} rim="rgba(255,255,255,0.95)" style={{filter: 'drop-shadow(0 18px 24px rgba(40,30,80,0.28))'}} />
      ) : (
        <BoxView b={capsule}>
          <CapsuleContent f={f} op={q(f, t.capsule + 8, 10)} />
        </BoxView>
      )}
      {iconOp > 0.01
        ? icons.map((name, i) => {
            const at = t.icons + i * 4;
            const k = springP(f, at, SP.house);
            const c = centres[i];
            const s = (0.4 + 0.6 * k) * (i === 1 ? pulse : 1);
            return (
              <div key={name} style={{position: 'absolute', left: c.x - 32, top: c.y - 32, width: 64, height: 64, opacity: Math.min(1, k * 2.5) * iconOp, transform: `scale(${s.toFixed(4)})`, filter: blurCss((1 - Math.min(1, k)) * 6)}}>
                {i === 0 ? (
                  <>
                    <Glyph name="play" size={64} color={pal.ink} style={{position: 'absolute', opacity: 1 - swapK, transform: `scale(${1 - 0.2 * swapK})`}} />
                    <Glyph name="pause" size={64} color={pal.ink} style={{position: 'absolute', opacity: swapK, transform: `scale(${0.8 + 0.2 * swapK})`}} />
                  </>
                ) : i === 1 ? (
                  <Glyph name="heart" size={64} color={tapK ? pal.accents[3] : pal.ink} fill={!!tapK} />
                ) : (
                  <Glyph name="share" size={64} color={pal.ink} />
                )}
              </div>
            );
          })
        : null}
      <Burst f={f} at={t.tap} x={centres[1].x} y={centres[1].y} color={pal.accents[3]} />
    </>
  );
};
