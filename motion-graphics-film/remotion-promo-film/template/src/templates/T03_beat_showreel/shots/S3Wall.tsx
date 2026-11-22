/* S3 + S4 — the wall and the composer (R03 f226–455).
   S3: the iris (glowing rim) opens ON beat 8 onto a tilted 3D wall of cards while the camera settles; 6 f before
   beat 9 the hero card pops out of the wall toward the camera (wall angle → flat, {260, 26} starting in motion) and
   lands on the beat; the wall darkens and defocuses behind it; a continuous +6 % push; the caption rises word by word
   (2/2/3/4 f) with the accent word in the contrast face.
   S4: a horizontal whip-morph (12 f, heavy sideways smear) turns the hero into the composer; the draft types itself
   (Latin ≈ 1.25 char/f, Arabic whole words every 5 f) with a solid caret; caption 2. */
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {alpha, clamp, hasArabic, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {FAMILY} from '../fonts';
import {calOut, heroPush, irisR, morphIn, morphOut, popP, wallSettle} from '../motion';
import {Avatar, BlurLayer, Caption, DemoTag, H, Icon, W, avatarColor, cardStyle, digits, mleft, srcOf, useT03} from '../ui';

const COLS = 7;
const ROWS = 5;
const CW = 560;
const CH = 320;
const GAP = 36;
const WG = COLS * CW + (COLS - 1) * GAP;
const HG = ROWS * CH + (ROWS - 1) * GAP;
const HERO_COL = 3;
const HERO_ROW = 2;
export const HERO = {w: 1020, h: 530, x: 450, y: 212};

/** one wall card (rebuilt, neutral): avatar, name, a line of text, an accent-tinted media strip */
const WallCard: React.FC<{i: number; hot?: boolean}> = ({i, hot}) => {
  const {p, P, rtl} = useT03();
  const c = p.wall[i % Math.max(1, p.wall.length)] ?? {name: '', text: ''};
  const seed = i * 7.3;
  return (
    <div style={{...cardStyle(P, hot ? P.accent : undefined), position: 'absolute', inset: 0, borderRadius: 26, direction: rtl ? 'rtl' : 'ltr'}}>
      <div style={{position: 'absolute', inset: '32px 36px', fontFamily: FAMILY.display, color: P.ink}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <Avatar label={Array.from(c.name)[0] ?? ''} size={58} color={avatarColor(P, Math.floor(rnd(seed) * 6))} />
          <div style={{fontSize: 30, fontWeight: 700}}>{c.name}</div>
        </div>
        <div style={{fontSize: 30, fontWeight: 500, lineHeight: 1.3, marginTop: 16, color: alpha(P.ink, 0.8), height: 78, overflow: 'hidden'}}>{c.text}</div>
        <div style={{marginTop: 18, height: 74, borderRadius: 12, background: `linear-gradient(${rtl ? 250 : 110}deg, ${alpha(P.accent, 0.55 + 0.3 * rnd(seed + 2))}, ${alpha(P.nebula, 0.25)})`, opacity: rnd(seed + 5) > 0.35 ? 1 : 0}} />
      </div>
    </div>
  );
};

/** the hero card (rebuilt or a capture) at its final size */
export const HeroCard: React.FC<{f: number; glow?: number}> = ({f, glow = 1}) => {
  const {p, T, P, rtl} = useT03();
  const hc = p.hero;
  const views = hc.views + Math.max(0, Math.floor((f - T.E.pop - 8) / 2)) * 37; // the view count keeps ticking
  const fmtK = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));
  return (
    <div style={{...cardStyle(P, alpha(P.accent, 0.4 + 0.6 * glow)), position: 'absolute', inset: 0, borderRadius: 38, direction: rtl ? 'rtl' : 'ltr'}}>
      {hc.image ? (
        <Img src={srcOf(hc.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <div style={{position: 'absolute', inset: '44px 52px 40px', fontFamily: FAMILY.display, color: P.ink}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
            <Avatar label={Array.from(hc.name).filter((c) => /\S/.test(c)).slice(0, hasArabic(hc.name) ? 1 : 2).join('')} size={92} color={P.accent} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.1}}>{hc.name}</div>
              <div style={{fontSize: 32, fontWeight: 500, color: P.inkSoft, lineHeight: 1.25}}>{digits(rtl, hc.handle)}</div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 22px 10px', borderRadius: 999, border: `2px solid ${alpha(P.accent, 0.8)}`, background: alpha(P.accent, 0.14), fontSize: 30, fontWeight: 700, color: P.accentSoft}}>
              <Icon kind="spark" size={26} color={P.fill} />
              {hc.badge}
            </div>
          </div>
          <div style={{fontSize: 44, fontWeight: 500, lineHeight: 1.38, marginTop: 30, color: alpha(P.ink, 0.96)}}>{hc.text}</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 33, color: P.inkSoft}}>
            {(['reply', 'repost', 'save'] as const).map((k, i) => (
              <span key={k} style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <Icon kind={k} size={36} color={P.inkSoft} />
                {hc.metrics[i]}
              </span>
            ))}
            <span style={{display: 'flex', alignItems: 'center', gap: 12, color: P.ink, fontWeight: 700}}>
              <Icon kind="views" size={36} color={P.ink} />
              <span style={{direction: 'ltr'}}>{digits(rtl, fmtK(views))}</span>
            </span>
          </div>
        </div>
      )}
      <DemoTag />
    </div>
  );
};

/** the tilted wall; `settle` 0 → 1 moves the camera into its resting angle; `popped` hides the hero's slot */
const Wall: React.FC<{f: number; settle: number; popped: boolean; blur: number; dim: number; drift: number}> = ({f, settle, popped, blur, dim, drift}) => {
  const {rtl} = useT03();
  const sg = rtl ? -1 : 1;
  const ry = sg * (lerp(40, 24, settle) - 5 * (drift ?? 0));
  const rx = lerp(12, 6, settle);
  const tz = lerp(-500, -950, settle) + drift * 220;
  const tx = sg * (lerp(-260, 60, settle) - drift * 700);
  return (
    <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 48%', overflow: 'hidden', filter: `blur(${blur.toFixed(2)}px) brightness(${dim.toFixed(3)})`}}>
      <div style={{position: 'absolute', left: W / 2 - WG / 2, top: H / 2 - HG / 2, width: WG, height: HG, transformStyle: 'preserve-3d', transform: `translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`}}>
        {Array.from({length: COLS * ROWS}, (_, i) => {
          const c = i % COLS;
          const r = Math.floor(i / COLS);
          const hero = c === HERO_COL && r === HERO_ROW;
          if (hero && popped) return <div key={i} style={{position: 'absolute', left: c * (CW + GAP), top: r * (CH + GAP), width: CW, height: CH, borderRadius: 26, background: 'rgba(0,0,0,0.35)'}} />;
          const jitter = (rnd(i * 3.1) - 0.5) * 24;
          return (
            <div key={i} style={{position: 'absolute', left: c * (CW + GAP), top: r * (CH + GAP) + jitter + (c % 2 ? 60 : 0), width: CW, height: CH}}>
              <WallCard i={i} hot={hero} />
            </div>
          );
        })}
        {/* a few accent light bars behind the cards (the wall's own glow) */}
        {[1, 4, 6].map((c, k) => (
          <div key={k} style={{position: 'absolute', left: c * (CW + GAP) - GAP / 2 - 3, top: -40, width: 6, height: HG + 80, background: alpha('#FFFFFF', 0.03 + 0.02 * Math.sin(f / 20 + k))}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── the composer ───────── */
const typedText = (text: string, f: number, at: number) => {
  if (f < at) return '';
  if (hasArabic(text)) {
    const words = text.split(' ');
    const n = Math.min(words.length, Math.floor((f - at) / 5) + 1);
    return words.slice(0, n).join(' ');
  }
  const chars = Array.from(text);
  return chars.slice(0, Math.min(chars.length, Math.floor((f - at) * 1.25))).join('');
};

const Composer: React.FC<{f: number}> = ({f}) => {
  const {p, T, P, rtl} = useT03();
  const c = p.composer;
  const shown = typedText(c.text, f, T.E.type);
  const typing = shown.length < c.text.length && f >= T.E.type;
  const caretOn = typing || Math.floor(f / 16) % 2 === 0;
  const spin = (f * 9) % 360;
  return (
    <div style={{...cardStyle(P), position: 'absolute', inset: 0, borderRadius: 38, direction: rtl ? 'rtl' : 'ltr'}}>
      {c.image ? (
        <Img src={srcOf(c.image)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <div style={{position: 'absolute', inset: '40px 48px 32px', fontFamily: FAMILY.display, color: P.ink}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Avatar label={Array.from(c.name)[0]} size={82} color="#6B7180" />
            <div style={{flex: 1}}>
              <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.1}}>{c.name}</div>
              <div style={{fontSize: 30, fontWeight: 500, color: P.inkSoft}}>{rtl ? '' : '@you'}</div>
            </div>
            <div style={{padding: '6px 22px 9px', borderRadius: 999, border: `2px solid ${alpha(P.climax, 0.75)}`, background: alpha(P.climax, 0.1), color: P.climax, fontSize: 30, fontWeight: 700}}>{c.chip}</div>
          </div>
          <div style={{fontSize: 50, fontWeight: 500, lineHeight: 1.36, marginTop: 26, minHeight: 205, color: alpha(P.ink, 0.97)}}>
            {shown}
            <span style={{display: 'inline-block', width: 4, height: 54, marginInlineStart: 3, verticalAlign: '-8px', background: P.accent, opacity: caretOn ? 1 : 0, boxShadow: `0 0 10px ${alpha(P.accent, 0.8)}`}} />
          </div>
          <div style={{height: 2, background: alpha(P.ink, 0.08), marginTop: 12}} />
          <div style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 22}}>
            <Icon kind="image" size={42} color={P.inkSoft} />
            <Icon kind="smile" size={42} color={P.inkSoft} />
            <Icon kind="cal" size={42} color={P.inkSoft} />
            <div style={{flex: 1}} />
            <svg width={46} height={46} viewBox="0 0 46 46" style={{transform: `rotate(${spin}deg)`}}>
              <circle cx={23} cy={23} r={17} fill="none" stroke={alpha(P.ink, 0.12)} strokeWidth={4} />
              <path d="M23 6 A17 17 0 0 1 40 23" fill="none" stroke={P.accent} strokeWidth={4} strokeLinecap="round" />
            </svg>
            <div style={{padding: '14px 44px 18px', borderRadius: 999, background: `linear-gradient(180deg, ${P.accentSoft} -60%, ${P.accent} 55%)`, color: '#FFFFFF', fontSize: 36, fontWeight: 700, boxShadow: `0 10px 30px ${alpha(P.accent, 0.5)}`}}>{c.button}</div>
          </div>
        </div>
      )}
      <DemoTag />
    </div>
  );
};

export const S3Wall: React.FC = () => {
  const f = useCurrentFrame();
  const {p, T, P, rtl} = useT03();
  const E = T.E;
  if (f < E.iris - 1 || f >= E.cal + 14) return null;
  const sg = rtl ? -1 : 1;
  const settle = wallSettle(T, f);
  const pp = popP(T, f);
  const popped = f >= E.pop;
  // after the pop the wall falls back: darker, softer (R03 f256 → f300)
  const back = EG.cubicOut(clamp((f - E.pop) / 14));
  const out = calOut(T, f); // the whole S3/S4 world leaves as the calendar arrives
  const back2 = EG.cubicOut(clamp((f - E.morph) / 16));
  const rack = 9 * (1 - EG.cubicOut(clamp((f - E.iris) / 12)));
  const wallBlur = lerp(2, 7, back) + 2 * back2 + 14 * out + rack;
  const wallDim = lerp(0.82, 0.55, back) * (1 - 0.15 * back2) * (1 - out);
  const drift = clamp((f - E.iris) / (E.cal - E.iris));
  // hero flight: from its slot in the wall (small, turned) to flat front-centre
  const slotX = W / 2 + sg * 40;
  const slotY = 470;
  const hs = lerp(0.36, 1, pp) * heroPush(T, f);
  const hx = lerp(slotX, HERO.x + HERO.w / 2, pp);
  const hy = lerp(slotY, HERO.y + HERO.h / 2, pp);
  const hry = sg * lerp(24, 0, pp);
  const hrx = lerp(6, 0, pp);
  // hero velocity → its own motion blur (px/f on screen)
  const pv = popP(T, f) - popP(T, f - 1);
  const heroBlur = Math.min(14, Math.abs(pv) * 40);
  // S4 whip-morph: hero smears out sideways, composer smears in
  const mo = morphOut(T, f);
  const mi = morphIn(T, f);
  const tm = f - E.morph;
  const composerOn = tm >= 6;
  const moPrev = morphOut(T, f - 1);
  const miPrev = morphIn(T, f - 1);
  const flipBlurOut = Math.min(16, Math.abs(mo - moPrev) * 90 * 0.9);
  const flipBlurIn = Math.min(16, Math.abs(mi - miPrev) * 90 * 0.9);
  // iris (screen space): the wall shows inside a growing circle over the flat colour
  const far = Math.hypot(W / 2, H / 2);
  const ir = irisR(T, f) * far;
  const irisDone = ir >= far * 1.05;
  const composerOut = calOut(T, f);
  const world = (
    <AbsoluteFill>
      <Wall f={f} settle={settle} popped={popped} blur={wallBlur} dim={wallDim} drift={drift} />
      {/* soft accent glow behind the hero */}
      {popped ? <AbsoluteFill style={{background: `radial-gradient(40% 45% at 50% 45%, ${alpha(P.accent, 0.22 * back * (1 - mo))}, ${alpha(P.accent, 0)} 70%)`}} /> : null}
      {popped && mo < 1 ? (
        <AbsoluteFill style={{perspective: 1400, perspectiveOrigin: `${HERO.x + HERO.w / 2}px ${HERO.y + HERO.h / 2}px`}}>
          <BlurLayer sx={heroBlur + flipBlurOut} sy={heroBlur * 0.6} style={{opacity: tm >= 7 ? 0 : 1, filter: `brightness(${(1 + 0.5 * mo).toFixed(3)})`}}>
            <div
              style={{
                position: 'absolute',
                left: hx - HERO.w / 2,
                top: hy - HERO.h / 2,
                width: HERO.w,
                height: HERO.h,
                transform: `translateX(${(sg * mo * 60).toFixed(2)}px) rotateY(${(hry + sg * 90 * mo).toFixed(3)}deg) rotateX(${hrx.toFixed(3)}deg) scale(${hs.toFixed(4)})`,
              }}
            >
              <HeroCard f={f} />
            </div>
          </BlurLayer>
        </AbsoluteFill>
      ) : null}
      {composerOn && composerOut < 1 ? (
        <BlurLayer sx={flipBlurIn + composerOut * 24} sy={composerOut * 24} style={{opacity: (1 - composerOut), perspective: 1400, perspectiveOrigin: `${HERO.x + HERO.w / 2}px ${HERO.y + HERO.h / 2}px`, filter: `brightness(${(1 + 0.5 * clamp(1 - mi)).toFixed(3)})`}}>
          <div
            style={{
              position: 'absolute',
              left: HERO.x + 4,
              top: HERO.y + 6,
              width: 1012,
              height: 520,
              transform: `translateX(${(-sg * (1 - mi) * 60).toFixed(2)}px) rotateY(${(-sg * 90 * (1 - mi)).toFixed(3)}deg) scale(${(1 + 0.06 * clamp((f - E.morph - 12) / 100) - 0.04 * composerOut).toFixed(4)})`,
            }}
          >
            <Composer f={f} />
          </div>
        </BlurLayer>
      ) : null}
      <Caption f={f} at={E.cap1} text={p.captions[0].text} accent={p.captions[0].accent} y={905} exitAt={E.morph} />
      <Caption f={f} at={E.cap2} text={p.captions[1].text} accent={p.captions[1].accent} y={905} exitAt={E.cal - 6} />
    </AbsoluteFill>
  );
  if (irisDone || f >= E.iris + 12) return world;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(90% 90% at 50% 50%, ${P.fill} 55%, ${alpha(P.accent, 0.35)} 130%)`}} />
      {ir > 1 ? (
        <>
          <AbsoluteFill style={{clipPath: `circle(${ir.toFixed(1)}px at 50% 50%)`}}>
            <AbsoluteFill style={{background: P.bg}} />
            {world}
          </AbsoluteFill>
          {/* the glowing rim (≈ 3 % of the radius) */}
          <div style={{position: 'absolute', left: W / 2 - ir, top: H / 2 - ir, width: ir * 2, height: ir * 2, borderRadius: '50%', boxShadow: `0 0 0 ${Math.max(9, ir * 0.05).toFixed(1)}px ${P.accent}, 0 0 ${Math.max(26, ir * 0.13).toFixed(1)}px ${Math.max(10, ir * 0.05).toFixed(1)}px ${alpha(P.accent, 0.9)}, inset 0 0 ${Math.max(22, ir * 0.16).toFixed(1)}px ${Math.max(8, ir * 0.04).toFixed(1)}px ${alpha(P.accent, 0.95)}`, filter: 'blur(3px)'}} />
        </>
      ) : (
        <div style={{position: 'absolute', left: W / 2 - 7, top: H / 2 - 7, width: 14, height: 14, borderRadius: '50%', background: P.accent}} />
      )}
    </AbsoluteFill>
  );
};
export const S3_mleft = mleft;
