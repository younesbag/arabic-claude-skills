/* Shot 15 (R01 S15, f1916-2096): the LOGO SETTLE. The lock-up lands on logoSettle = bezier(0.03, 1.01, 0.71, 0.98):
   1.86 -> 1.0 in 142 f (19 % of the move in the FIRST frame), then keeps shrinking 0.02 %/f — the end card is never
   parked. Tagline builds by whole words (accent-then-settle), the CTA url sits in the mono face. Mark = the user's
   logo file, or the generic circle-square placeholder. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha} from '../../../engine/ease';
import {EG, logScale} from '../../../engine/grammar/easings';
import {scaleBlur} from '../../../engine/grammar/optics';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {H, Mark, W, Words, blurCss, q} from '../ui';

export const LogoShot: React.FC<{s: Extract<Scene, {kind: 'logo'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, disp, mono} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.logo;
  const at = (x: number) => logScale(x, 0, T.settle, 1.86, 1, EG.logoSettle) * (1 - T.drift * Math.max(0, x - T.settle));
  const sc = at(l);
  const zb = scaleBlur(at(l - 1), sc, 900);
  const urlOp = q(l, T.taglineAt + 30, 10);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${sc.toFixed(4)})`, filter: blurCss(zb)}}>
        <div style={{position: 'absolute', left: W / 2 - 130, top: H * 0.16, width: 260, height: 260}}>
          <Mark size={260} a={pal.accent} b={pal.accent2} src={P.logo.mark} />
        </div>
        <div style={{position: 'absolute', left: 0, width: W, top: H * 0.16 + 250, textAlign: 'center', fontFamily: disp, fontWeight: 800, fontSize: 132, color: pal.ink, lineHeight: 1.3}}>{P.logo.wordmark}</div>
        <Words text={s.tagline} f={f} at={a + T.taglineAt} size={56} y={H * 0.66} weight={500} maxW={1200} step={4} color={pal.inkSoft} />
        <div style={{position: 'absolute', left: 0, width: W, top: H * 0.83, textAlign: 'center', fontFamily: mono, fontWeight: 500, fontSize: 38, color: alpha(pal.ink, 0.75), direction: 'ltr', opacity: urlOp}}>{P.cta.url}</div>
      </div>
    </AbsoluteFill>
  );
};
