/* Vertical smear (R02 SM9): the outgoing content leaves upward with a long vertical blur (8 f, inQuad) and the next
   arrives from below still smeared, decelerating — one continuous vertical motion across the swap. Directional
   blur via an SVG Gaussian with σ on one axis (no multi-sample ghosting). */
import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {H} from '../../../brand';
import {clamp} from '../../ease';
import {useStepped} from '../../style-context';
import {EG} from '../easings';

export const SMEAR_DUR = 20;

const VBlur: React.FC<{s: number; children: React.ReactNode; style?: React.CSSProperties}> = ({s, children, style}) => {
  const id = `vs${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (s < 0.3) return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{...style, filter: `url(#${id})`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-5%" y="-40%" width="110%" height="180%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`0 ${s.toFixed(2)}`} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

export const VerticalSmear: React.FC<{at: number; from: React.ReactNode; to: React.ReactNode; dur?: number; enter?: number; dist?: number; dir?: 'up' | 'down'}> = ({at, from, to, dur = 8, enter = 12, dist = 0.55 * H, dir = 'up'}) => {
  const f = useStepped();
  const t = f - at;
  const sg = dir === 'up' ? -1 : 1;
  if (t < 0) return <AbsoluteFill>{from}</AbsoluteFill>;
  const qo = EG.inQuad(clamp(t / dur));
  const ti = t - (dur - 2); // the incoming starts 2 f before the outgoing is gone
  const qi = EG.outExpo(clamp(ti / enter));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {qo < 1 ? (
        <VBlur s={Math.min(40, 45 * qo)} style={{transform: `translateY(${(sg * dist * qo).toFixed(1)}px)`, opacity: 1 - clamp((qo - 0.7) / 0.3)}}>
          {from}
        </VBlur>
      ) : null}
      {ti >= 0 ? (
        <VBlur s={Math.min(40, 38 * (1 - qi))} style={{transform: `translateY(${(-sg * dist * 0.6 * (1 - qi)).toFixed(1)}px)`, opacity: clamp(ti / 2)}}>
          {to}
        </VBlur>
      ) : null}
    </AbsoluteFill>
  );
};
