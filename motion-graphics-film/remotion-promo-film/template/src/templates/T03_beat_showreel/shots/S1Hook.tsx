/* S1 — the hook (R03 f0–112): one word per beat. Each swap starts 4 f before its beat: 1.42× heavily blurred
   → an ECHO frame at 0.84× (the previous poses ghost behind it) → RGB split while a stiff spring carries it to
   1.03× → settle, slow creep. Under it a dark social/UI card drifts, its counter ticking on the 8ths with an icon
   pop. The act ends in a CRT collapse (grammar a11) that finishes ON the drop beat.
   Arabic: every word layer (the three RGB copies, the echoes) duplicates the WHOLE word — shaping stays intact. */
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {alpha, clamp, hasArabic, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {RGBSplit} from '../../../engine/grammar/transitions/Glitch';
import {FAMILY} from '../fonts';
import {cardIn, countPop, headBlur, headScale, headSplit} from '../motion';
import {Avatar, BlurLayer, DemoTag, H, Icon, W, cardStyle, digits, mleft, srcOf, useT03} from '../ui';

const SIZE = 380; // Cairo cap 0.70 em → 255 px cap (R03 measured ≈ 24 % H at rest)
const BASE_Y = 468; // baseline
const X0 = 128; // reading-start margin (6.7 % W)

/** one word pose, drawn as three channel copies + the white word */
const WordLayer: React.FC<{word: string; s: number; blur: number; split: number; op: number; rot: number; dx?: number; dy?: number}> = ({word, s, blur, split, op, rot, dx = 0, dy = 0}) => {
  const {P, rtl} = useT03();
  const ar = hasArabic(word);
  const ox = rtl ? W - X0 - 40 : X0 + 40;
  const oy = BASE_Y - SIZE * 0.35;
  const txt = (color: string, tx: number, extra: React.CSSProperties = {}) => (
    <div
      style={{
        position: 'absolute',
        [rtl ? 'right' : 'left']: X0,
        top: BASE_Y - SIZE * 0.98,
        fontFamily: FAMILY.display,
        fontWeight: ar ? 900 : 900,
        fontSize: SIZE,
        lineHeight: 1.2,
        letterSpacing: ar ? 0 : -SIZE * 0.035,
        whiteSpace: 'nowrap',
        direction: rtl ? 'rtl' : 'ltr',
        color,
        transform: tx ? `translateX(${tx.toFixed(2)}px)` : undefined,
        ...extra,
      }}
    >
      {word}
    </div>
  );
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${s.toFixed(4)})`,
        transformOrigin: `${ox}px ${oy}px`,
        filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
        opacity: op,
      }}
    >
      {split > 0.3 ? txt('#FF2A55', -split, {mixBlendMode: 'screen', opacity: 0.95}) : null}
      {split > 0.3 ? txt('#1EE7FF', split, {mixBlendMode: 'screen', opacity: 0.95}) : null}
      {txt(P.ink, 0, {textShadow: `0 10px 50px ${alpha('#000000', 0.45)}`})}
    </AbsoluteFill>
  );
};

/** the word tilts a little differently each beat (R03: −2.5° then +1.5° …) and the tilt settles with the scale */
const tiltOf = (i: number, t: number) => {
  const base = (rnd(i * 13.7 + 2) * 2 - 1) * 2.2;
  return base * (t < 3 ? 1.6 : 1 + 0.6 * Math.exp(-(t - 3) / 5));
};

const HookWords: React.FC<{f: number}> = ({f}) => {
  const {p, T, rtl} = useT03();
  const sw = T.E.swaps;
  // current word = the last swap whose ghost frame (t = −1) has begun
  let cur = 0;
  for (let i = 0; i < 4; i++) if (f - sw[i] >= (i === 1 ? -1 : 0)) cur = i;
  const t = f - sw[cur];
  const out: React.ReactNode[] = [];
  const sg = rtl ? -1 : 1;
  // t = −1: the previous word is still up (sharp) and the new one ghosts in behind it, big and soft
  if (t === -1 && cur === 1) {
    const tp = f - sw[cur - 1];
    out.push(<WordLayer key="ghost" word={p.words[cur]} s={1.42} blur={headBlur(-1)} split={0} op={0.42} rot={tiltOf(cur, 0)} />);
    out.push(<WordLayer key="prev" word={p.words[cur - 1]} s={headScale(tp)} blur={1.5} split={0} op={1} rot={tiltOf(cur - 1, tp)} />);
    return <>{out}</>;
  }
  const word = p.words[cur];
  // ECHO frame (t = 3): the three previous (1.42×) poses ghost behind the 0.84× word
  if (t === 3) {
    [0.5, 0.35, 0.2].forEach((o, k) => {
      const tk = t - 1 - k;
      out.push(<WordLayer key={`e${k}`} word={word} s={headScale(tk) * (1 - 0.06 * k)} blur={headBlur(tk) * 0.45} split={0} op={o} rot={tiltOf(cur, tk)} />);
    });
  }
  // a second, smaller stutter echo while it overshoots (t 8–9): copies trailing along the reading direction
  if (t >= 8 && t <= 9) {
    [0.3, 0.14].forEach((o, k) => {
      out.push(<WordLayer key={`s${k}`} word={word} s={headScale(t) * (1 + 0.012 * (k + 1))} blur={1.5} split={0} op={o} rot={tiltOf(cur, t)} dx={sg * 16 * (k + 1)} dy={5 * (k + 1)} />);
    });
  }
  out.push(<WordLayer key="w" word={word} s={headScale(t)} blur={headBlur(t)} split={headSplit(t)} op={t < 0 ? 0.42 : 1} rot={tiltOf(cur, t)} />);
  return <>{out}</>;
};

/** the social card: rises in, drifts, counter ticks on the 8ths (slot roll + icon pop) */
const SocialCard: React.FC<{f: number}> = ({f}) => {
  const {p, T, P, rtl} = useT03();
  const k = cardIn(f, T.E.cardIn);
  if (k <= 0.001) return null;
  const w = 880;
  const h = 408;
  const left = mleft(rtl, 985, w);
  const rot = (rtl ? 1 : -1) * lerp(4, 3, clamp(f / T.E.crt));
  const drift = (rtl ? 1 : -1) * 0.35 * f;
  const n = T.E.counts.filter((c) => f >= c).length;
  const lastAt = n > 0 ? T.E.counts[n - 1] : -100;
  const roll = clamp((f - lastAt) / 6); // the digit rolls up in 6 f
  const pop = countPop(f, lastAt);
  const val = p.socialCard.counterFrom + n;
  const hot = n > 0;
  const card = p.socialCard;
  const numSize = 64;
  const blur = (1 - k) * 14;
  return (
    <AbsoluteFill style={{transform: `translate(${drift.toFixed(2)}px, ${((1 - k) * 90).toFixed(2)}px)`, opacity: clamp(k * 1.4), filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
      <div style={{...cardStyle(P), left, top: 568, width: w, height: h, transform: `rotate(${rot.toFixed(3)}deg) scale(${(0.94 + 0.06 * k).toFixed(4)})`, direction: rtl ? 'rtl' : 'ltr'}}>
        {card.image ? (
          <Img src={srcOf(card.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <div style={{position: 'absolute', inset: '42px 52px 36px', fontFamily: FAMILY.display, color: P.ink}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
              <Avatar label={Array.from(card.name)[0]} size={88} color="#6B7180" />
              <div>
                <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.1}}>{card.name}</div>
                <div style={{fontSize: 32, fontWeight: 500, color: P.inkSoft, lineHeight: 1.2, direction: 'ltr', textAlign: rtl ? 'right' : 'left'}}>{digits(rtl, card.handle)}</div>
              </div>
            </div>
            <div style={{fontSize: 40, fontWeight: 500, lineHeight: 1.32, marginTop: 22, color: alpha(P.ink, 0.94)}}>{card.text}</div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: P.inkSoft, fontSize: 34}}>
              <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <Icon kind="reply" size={36} color={P.inkSoft} />
                {digits(rtl, '0')}
              </span>
              <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <Icon kind="repost" size={36} color={P.inkSoft} />
                {digits(rtl, '0')}
              </span>
              <span style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <span style={{display: 'inline-block', transform: `scale(${pop.toFixed(4)})`}}>
                  <Icon kind={hot ? 'saveFill' : 'save'} size={58} color={hot ? P.accent : P.inkSoft} style={{filter: hot ? `drop-shadow(0 0 12px ${alpha(P.accent, 0.7)})` : undefined}} />
                </span>
                <span style={{position: 'relative', display: 'inline-block', width: numSize * 0.62, height: numSize * 1.05, overflow: 'hidden', fontSize: numSize, fontWeight: 800, color: hot ? P.accent : P.ink, lineHeight: 1.05}}>
                  {/* slot roll: the old digit leaves upward, the new one arrives from below, blurred */}
                  <span style={{position: 'absolute', left: 0, top: -roll * numSize * 1.05, filter: roll < 1 ? `blur(${(Math.sin(Math.PI * roll) * 4).toFixed(2)}px)` : undefined}}>{digits(rtl, String(val - 1))}</span>
                  <span style={{position: 'absolute', left: 0, top: (1 - roll) * numSize * 1.05, filter: roll < 1 ? `blur(${(Math.sin(Math.PI * roll) * 4).toFixed(2)}px)` : undefined}}>{digits(rtl, String(val))}</span>
                </span>
              </span>
              <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <Icon kind="views" size={36} color={P.inkSoft} />
                {digits(rtl, '31')}
              </span>
            </div>
          </div>
        )}
        <DemoTag />
      </div>
    </AbsoluteFill>
  );
};

/** CRT collapse (grammar a11 CRTCollapse timing, R03 f103–112 measured frame by frame): the picture squashes to a
 *  glowing line in 3 f (RGB-split, smeared), the line shrinks over 6 f (inCubic), a bright dot on the frame before
 *  the drop. Drawn here (not the grammar component) so the atmosphere plane stays visible behind it. */
const Collapse: React.FC<{f: number; at: number; children: React.ReactNode}> = ({f, at, children}) => {
  const {P} = useT03();
  const t = f - at;
  const line = (w: number, h: number, o = 1) => (
    <div style={{position: 'absolute', left: W / 2 - w / 2, top: H / 2 - h / 2, width: w, height: h, borderRadius: h, background: '#FFFFFF', opacity: o, boxShadow: `0 0 10px ${P.accentSoft}, 0 0 30px ${alpha(P.accent, 0.6)}`}} />
  );
  if (t < 3) {
    const q = EG.inCubic((t + 1) / 3);
    const sy = lerp(1, 0.006, q);
    const split = 10 * q;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scaleY(${sy.toFixed(4)})`, filter: `brightness(${(1 + 1.6 * q).toFixed(3)})`}}>
          <RGBSplit px={split}>{children}</RGBSplit>
        </AbsoluteFill>
        {line(W, 4, q)}
      </AbsoluteFill>
    );
  }
  if (t < 9) {
    const q = EG.inCubic((t - 3) / 6);
    return <AbsoluteFill>{line(lerp(W, 14, q), lerp(4, 8, q))}</AbsoluteFill>;
  }
  return <AbsoluteFill>{line(12, 12)}</AbsoluteFill>;
};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {T, P} = useT03();
  const at = T.E.crt - 1;
  if (f >= T.E.drop) return null;
  // the collapse squashes with a vertical smear (R03 f104–105)
  const smear = f >= at ? 12 * clamp((f - at + 1) / 3) : 0;
  const body = (
    <BlurLayer sx={smear * 0.5} sy={smear}>
      <SocialCard f={f} />
      <HookWords f={f} />
    </BlurLayer>
  );
  // on the beat frame (t = 4, the RGB-split frame) the whole frame lifts one notch (R03 f29/f57/f85)
  const tb = T.E.swaps.slice(1).map((s) => f - s).filter((x) => x >= 0).pop() ?? -1;
  // swaps 2–3 are CUTS (R03 f53/f81): the cut frame itself lifts a notch too
  const lift = tb === 0 ? 0.05 : tb === 4 ? 0.16 : tb === 5 ? 0.06 : 0;
  if (f < at)
    return (
      <AbsoluteFill>
        {body}
        {lift > 0 ? <AbsoluteFill style={{background: P.ink, opacity: lift, mixBlendMode: 'screen'}} /> : null}
      </AbsoluteFill>
    );
  return (
    <Collapse f={f} at={at}>
      {body}
    </Collapse>
  );
};
export const S1_H = H;
