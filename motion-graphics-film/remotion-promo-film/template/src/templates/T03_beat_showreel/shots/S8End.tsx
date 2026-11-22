/* S8 — the end card (R03 f788–899). ON the final beat: a 1 f flash, then the lockup slams from 1.59× on LAND
   {178, 12.8} (18 % overshoot in log space, settle ≈ 27 f) with a shockwave ring and a bloom that decays; the
   tagline rises word by word, its accent word decoding (Latin letters / Arabic whole words) in the climax colour; the
   CTA pill POPs on beat 30 − 8 f and gets pressed (1 → 0.94 → 1) on the 8th after beat 30; the card keeps pushing
   0.75 %/s with embers to the last frame (final hold < 1 s). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, clamp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {ShockRing, Sparks} from '../../../engine/grammar/fx';
import {FAMILY} from '../fonts';
import {ctaP, endPush, endScale, pressK} from '../motion';
import {BlurLayer, Caption, Embers, Flat, Mark, W, useT03} from '../ui';
import {lockup} from './S2Ignite';

const LOCK_Y = 312;
const MARK = 196;
const WM = 196;

export const S8End: React.FC = () => {
  const f = useCurrentFrame();
  const {p, T, P, rtl} = useT03();
  const E = T.E;
  if (f < E.flash) return null;
  const t = f - E.flash;
  if (t === 0) return <Flat color={P.flash} />;
  const s = endScale(T, f);
  const sPrev = endScale(T, f - 1);
  const zb = Math.min(10, Math.abs(Math.log(s) - Math.log(sPrev)) * 90);
  const push = endPush(T, f);
  const {markX, wmLeft, wmW} = lockup(p.brand.name, rtl, 1, WM, MARK, 64);
  const bloom = Math.exp(-(t - 1) / 7);
  const c = ctaP(T, f);
  const press = pressK(T, f);
  const urlIn = EG.cubicOut(clamp((f - E.cta - 8) / 12));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(38% 42% at 50% 30%, ${alpha(P.nebula, 0.55)}, ${alpha(P.nebula, 0)} 70%)`}} />
      <Embers f={f} n={46} color={P.climax} seed={21} />
      <AbsoluteFill style={{transform: `scale(${push.toFixed(5)})`, transformOrigin: '960px 480px'}}>
        {/* lockup: slam from 1.59× */}
        <BlurLayer sx={zb} sy={zb}>
          <AbsoluteFill style={{transform: `scale(${s.toFixed(4)})`, transformOrigin: `960px ${LOCK_Y}px`}}>
            <div style={{position: 'absolute', left: markX - 330, top: LOCK_Y - 330, width: 660, height: 660, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(P.fill, 0.28 + 0.4 * bloom)}, ${alpha(P.accent, 0.12)} 40%, ${alpha(P.accent, 0)} 70%)`}} />
            <Embers f={f} n={18} color={P.climax} seed={31} area={[markX - 160, LOCK_Y - 380, 320, 300]} />
            <div style={{position: 'absolute', left: markX - MARK / 2, top: LOCK_Y - MARK / 2, width: MARK, height: MARK}}>
              <Mark size={MARK} glow={0.7 + bloom} />
            </div>
            <div style={{position: 'absolute', left: wmLeft, top: LOCK_Y - WM * 0.62, width: wmW + 20, fontFamily: FAMILY.display, fontWeight: 700, fontSize: WM, lineHeight: 1.2, color: P.ink, whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr', letterSpacing: rtl ? 0 : -WM * 0.01, textShadow: `0 0 ${(30 * bloom).toFixed(1)}px ${alpha(P.flash, 0.8 * bloom)}`}}>
              {p.brand.name}
            </div>
          </AbsoluteFill>
        </BlurLayer>
        <Caption f={f} at={E.tag} text={p.tagline.text} accent={p.tagline.accent} y={566} size={88} accentColor={P.climax} />
        {/* CTA */}
        {f >= E.cta ? (
          <div
            style={{
              position: 'absolute',
              left: W / 2 - 300,
              top: 676,
              width: 600,
              height: 140,
              borderRadius: 999,
              background: `linear-gradient(180deg, ${P.accentSoft} -80%, ${P.accent} 60%)`,
              boxShadow: `0 0 ${(50 + 40 * (1 - press) * 10).toFixed(1)}px ${alpha(P.accent, 0.6)}, inset 0 2px 0 ${alpha('#FFFFFF', 0.3)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FAMILY.display,
              fontWeight: 700,
              fontSize: 58,
              color: '#FFFFFF',
              transform: `scale(${(Math.max(0, 0.45 + 0.55 * c) * press).toFixed(4)})`,
              opacity: clamp(c * 3),
              direction: rtl ? 'rtl' : 'ltr',
            }}
          >
            {p.cta.label}
          </div>
        ) : null}
        <div style={{position: 'absolute', left: 0, width: W, top: 860, textAlign: 'center', fontFamily: FAMILY.display, fontSize: 40, fontWeight: 600, color: alpha(P.ink, 0.5), opacity: urlIn, transform: `translateY(${((1 - urlIn) * 14).toFixed(2)}px)`, direction: 'ltr'}}>{p.cta.url}</div>
      </AbsoluteFill>
      <ShockRing at={E.land} x={W / 2} y={LOCK_Y} r={520} to={2.6} dur={26} stroke={5} color={P.flash} />
      <ShockRing at={E.land + 2} x={W / 2} y={LOCK_Y} r={420} to={2.4} dur={22} stroke={3} color={P.fill} chroma />
      <Sparks at={E.land} x={markX} y={LOCK_Y} n={24} seed={8} v={[300, 700]} g={500} life={[22, 40]} color={P.climax} width={2.5} />
    </AbsoluteFill>
  );
};
