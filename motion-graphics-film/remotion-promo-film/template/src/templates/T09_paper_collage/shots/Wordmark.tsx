/* The wordmark sticker content: a chunky rounded display word with a stacked cream extrusion (R09's technique — solid fill
   + stepped offsets), preceded by the generic circle-square mark (or a real logo file). Placeholder look, palette only. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {useT09} from '../ctx';

export const Wordmark: React.FC<{size: number}> = ({size}) => {
  const {P, display, rtl} = useT09();
  const {logoGrad, sticker} = P.palette;
  const ext = Array.from({length: 9}, (_, i) => `${i + 1}px ${i + 1}px 0 ${logoGrad[1]}`).join(', ');
  const mark =
    P.brand.mark === 'placeholder' ? (
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40">
        <circle cx="15" cy="15" r="11" fill={logoGrad[0]} />
        <rect x="17" y="17" width="20" height="20" rx="5" fill={logoGrad[1]} />
      </svg>
    ) : (
      <Img src={staticFile(P.brand.mark)} style={{width: size * 0.62, height: size * 0.62, objectFit: 'contain'}} />
    );
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.14, direction: rtl ? 'rtl' : 'ltr'}}>
      {mark}
      <span style={{fontFamily: display, fontSize: size, fontWeight: 800, lineHeight: 1.25, color: logoGrad[0], textShadow: ext, WebkitTextStroke: `3px ${sticker}`, whiteSpace: 'nowrap', paintOrder: 'stroke fill'}}>{P.brand.wordmark}</span>
    </div>
  );
};
