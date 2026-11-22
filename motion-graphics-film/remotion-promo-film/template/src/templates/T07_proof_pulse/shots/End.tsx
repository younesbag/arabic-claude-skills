/* Act 4 — the end card (R07 B17 / S13–S14, f1020–1200). On the logo hinge: a 2-f warm flash with a 4-point star
   and an anamorphic line, three concentric rings thrown off-frame in 5 f, the mark + wordmark SLAM from 1.65 on
   d20 k300 (0.93 at +13 f, settled +27 f) with zoom blur on the way in, sparks off the mark at +9 f; the tagline
   blooms word by word (3 f apart) from +13 f, the subline fades in 8 f, the CTA pill POPs 0.47 → 1.09 → 0.97 → 1
   peaking ON the beat, a shine band sweeps it 15 f later, the URL settles; the whole card keeps pushing +0.75 %/s. */
import React from 'react';
import {alpha, clamp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {scaleBlur} from '../../../engine/grammar/optics';
import {useT07} from '../ctx';
import {At, BloomLine, H, Layer, Mark, Ring, SparkBurst, Star, W, blurCss, q} from '../ui';

const LOGO_Y = 288;

export const End: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, rtl, sg} = useT07();
  const {t, m} = plan;
  if (f < t.logo) return null;
  const pal = P.palette;
  const ls = m.logoScale(f);
  const lBlur = scaleBlur(m.logoScale(f - 1), ls, 700);
  const push = m.push(f, t.logo + 30, 0.75);
  const cs = m.ctaScale(f);
  // one shine on the pop, one secondary shine late in the hold (the end card keeps one living event)
  const shine = f < t.shine + 30 ? q(f, t.shine, 10) : q(f, t.shine + 44, 12);
  const flash = f - t.logo;
  const tagAts = P.tagline.map((_, i) => t.tagline + i * 3);
  return (
    <Layer>
      <Layer style={{transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 45%'}}>
        {/* logo */}
        {f >= t.logo + 1 ? (
          <At x={W / 2} y={LOGO_Y} t={`scale(${ls.toFixed(4)})`}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30, direction: rtl ? 'rtl' : 'ltr', filter: blurCss(lBlur)}}>
              <div style={{filter: `drop-shadow(0 0 30px ${alpha(pal.accent, 0.55)})`}}>
                <Mark size={158} />
              </div>
              <div style={{fontFamily: sans, fontWeight: 700, fontSize: 148, color: pal.ink, letterSpacing: rtl ? 0 : '-0.025em', lineHeight: 1.1, whiteSpace: 'nowrap'}}>{P.logo.wordmark}</div>
            </div>
          </At>
        ) : null}
        <SparkBurst f={f} at={t.logo + 9} x={W / 2 - sg * 335} y={LOGO_Y - 30} n={16} seed={21} color={mix(pal.accent, '#ffffff', 0.35)} speed={[10, 22]} life={[10, 18]} spread={[-120, 120]} width={3.5} />
        {/* tagline + subline */}
        <At x={W / 2} y={538}>
          <BloomLine words={P.tagline} ats={tagAts} size={76} weight={600} color={pal.ink} accentColor={pal.ink} f={f} blur={14} />
        </At>
        <At x={W / 2} y={652}>
          <div style={{fontFamily: sans, fontSize: 36, fontWeight: 500, color: pal.inkSoft, opacity: EG.cubicOut(q(f, t.sub, 8)), whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr'}}>{P.subline}</div>
        </At>
        {/* CTA */}
        {f >= t.cta ? (
          <At x={W / 2} y={790} t={`scale(${cs.toFixed(4)})`}>
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                padding: '30px 84px 34px',
                borderRadius: 999,
                background: `linear-gradient(180deg, ${mix(pal.accent, '#ffffff', 0.12)}, ${pal.accentDeep})`,
                boxShadow: `0 10px 40px ${alpha(pal.accent, 0.45)}, inset 0 1px 0 ${alpha('#ffffff', 0.25)}`,
                fontFamily: sans,
                fontWeight: 700,
                fontSize: 46,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
                opacity: clamp((f - t.cta + 1) / 3),
                direction: rtl ? 'rtl' : 'ltr',
              }}
            >
              {P.cta.label}
              {shine > 0 && shine < 1 ? (
                <div style={{position: 'absolute', top: -30, bottom: -30, width: 120, left: `${(sg > 0 ? -30 + 150 * EG.inOutQuad(shine) : 110 - 150 * EG.inOutQuad(shine)).toFixed(2)}%`, transform: 'skewX(-30deg)', background: `linear-gradient(90deg, ${alpha('#ffffff', 0)}, ${alpha('#ffffff', 0.6)}, ${alpha('#ffffff', 0)})`}} />
              ) : null}
            </div>
          </At>
        ) : null}
        <At x={W / 2} y={916}>
          <div style={{fontFamily: sans, fontSize: 34, fontWeight: 500, color: pal.inkSoft, opacity: EG.cubicOut(q(f, t.url, 8)), transform: `translateY(${(6 * (1 - EG.cubicOut(q(f, t.url, 8)))).toFixed(2)}px)`, direction: 'ltr'}}>{P.cta.url}</div>
        </At>
      </Layer>
      {/* rings thrown off-frame (5 f) */}
      {[0, 1, 2].map((i) => (
        <Ring key={i} f={f} at={t.logo + i} x={W / 2} y={LOGO_Y} r0={520 + 110 * i} r1={2500 + 280 * i} dur={5} stroke={26 - 6 * i} color={pal.flash} o={0.7} glow={18} e={EG.cubicOut} />
      ))}
      {/* warm flash (2 f) + star */}
      {flash >= 0 && flash < 5 ? <Layer style={{background: pal.flash, opacity: [0.55, 0.85, 0.34, 0.12, 0.04][flash]}} /> : null}
      <Star f={f} at={t.logo} x={W / 2} y={H / 2} size={320} dur={12} color={mix(pal.flash, '#ffffff', 0.4)} line={1700} />
    </Layer>
  );
};
