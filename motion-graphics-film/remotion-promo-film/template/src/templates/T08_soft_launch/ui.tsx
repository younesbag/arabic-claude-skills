/* T08 UI pieces shared by the shots: the hue-cycling halo (R08 S7), the generic mark, the thumbnail/result card. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {alpha} from '../../engine/ease';
import {HueGlow} from '../../engine/grammar/fx';
import {useT08} from './ctx';

/** R08 S7: every container carries a 20–40 px blurred multi-stop gradient whose hue rotates continuously — the frame
 *  is never static, even in holds. Stops come from palette.glow; the ring closes on its first stop. */
export const Halo: React.FC<{x: number; y: number; w: number; h: number; r?: number; blur?: number; thickness?: number; period?: number; o?: number}> = ({x, y, w, h, r = 40, blur = 26, thickness = 9, period = 120, o = 0.85}) => {
  const {P} = useT08();
  const g = P.palette.glow;
  return <HueGlow x={x} y={y} w={w} h={h} r={r} blur={blur} thickness={thickness} period={period} colors={[...g, g[0]]} o={o} />;
};

/** the generic circle-square mark (placeholder) or a real logo file (svg/png under public/) */
export const Mark: React.FC<{size: number; mark: string}> = ({size, mark}) => {
  const {P} = useT08();
  if (mark !== 'placeholder') return <Img src={staticFile(mark)} style={{width: size, height: size, objectFit: 'contain'}} />;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="15" cy="15" r="11" fill={P.palette.caret} />
      <rect x="17" y="17" width="20" height="20" rx="5" fill={P.palette.ink} opacity="0.9" />
    </svg>
  );
};

/** design size of the thumbnail card; scale it with a transform, never by re-laying out */
export const CARD_W = 483;
export const CARD_H = 320;

/** a video-thumbnail card: a real capture (`image`) or a soft gradient plate, with the black footer (R08 cards) */
export const ThumbCard: React.FC<{title: string; meta?: string; image?: string; idx?: number}> = ({title, meta, image, idx = 0}) => {
  const {P, sans, rtl} = useT08();
  const g = P.palette.glow;
  const plate = `linear-gradient(135deg, ${alpha(g[idx % 4], 0.85)}, ${alpha(g[(idx + 1) % 4], 0.85)})`;
  return (
    <div style={{position: 'relative', width: CARD_W, height: CARD_H, borderRadius: 28, overflow: 'hidden', background: P.palette.ink, boxShadow: '0 18px 40px rgba(20,22,30,0.16), 0 2px 6px rgba(20,22,30,0.08)'}}>
      {image ? (
        <Img src={staticFile(image)} style={{position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H - 64, objectFit: 'cover'}} />
      ) : (
        <div style={{position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H - 64, background: plate}} />
      )}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', direction: rtl ? 'rtl' : 'ltr', fontFamily: sans}}>
        <span style={{color: '#FFFFFF', fontSize: 24, fontWeight: 500, whiteSpace: 'nowrap'}}>{title}</span>
        {meta ? <span style={{color: 'rgba(255,255,255,0.6)', fontSize: 20, fontWeight: 400, direction: 'ltr'}}>{meta}</span> : null}
      </div>
    </div>
  );
};
