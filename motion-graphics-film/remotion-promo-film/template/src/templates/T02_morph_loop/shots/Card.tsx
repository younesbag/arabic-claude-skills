/* Chapter 2 · EXPAND (f120-239). The capsule grows into a media card on the size spring {420,34} (no overshoot lobe to
   speak of — the card is calm); its content blooms in on a 3 f stagger (blur 10 -> 0), the transport flips play ->
   pause, the scrubber and waveform run, the track changes on a beat (24 px slide + 10 f crossfade), then the card
   blurs (0 -> 12 px), loses its colour (saturation -> 0) and COLLAPSES into a light glass circle — the lens chapter 3
   starts from. The media is a neutral placeholder card (no real song/app). */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha, mix, toAr} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {Box, BoxView, CX, CY, Glyph, blurCss, box, lerpBox, q} from '../ui';
import {CAPSULE, CapsuleContent, D0} from './Actions';

export const CARD: Box = box(CX, CY, 700, 460, 56, 1);
export const CIRCLE: Box = box(CX, CY, D0, D0, D0 / 2, 0);

export const Card: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, disp, rtl, sg} = useT02();
  const t = plan.t;
  if (f < t.expand || f >= t.collapse + 14) return null;
  const S = P.states.card;
  const grow = springP(f, t.expand, SP.size);
  const col = EG.inOutCubic(q(f, t.collapse, 14));
  const b = col > 0 ? lerpBox(CARD, CIRCLE, col) : lerpBox(CAPSULE, CARD, grow);
  const appear = (i: number) => {
    const k = EG.cubicOut(q(f, t.expand + 4 + i * 3, 10)) * (1 - q(f, t.collapse, 8));
    return {opacity: k, filter: blurCss((1 - k) * 10), transform: `translateY(${((1 - k) * 10).toFixed(2)}px)`} as React.CSSProperties;
  };
  const swapK = EG.cubicOut(q(f, t.track, 10));
  const playK = EG.cubicOut(q(f, t.playPause, 5));
  const prog = 0.18 + 0.5 * q(f, t.expand, 100);
  const two = (n: number) => (rtl ? toAr(String(n).padStart(2, '0')) : String(n).padStart(2, '0'));
  const secs = Math.floor(prog * 214);
  const meta = (title: string, artist: string, vis: number, dy: number) => (
    <div style={{position: 'absolute', inset: 0, opacity: vis, transform: `translateY(${dy.toFixed(2)}px)`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8}}>
      <div style={{fontFamily: disp, fontWeight: 800, fontSize: 40, color: pal.onDark, lineHeight: 1.4}}>{title}</div>
      <div style={{fontFamily: body, fontWeight: 500, fontSize: 26, color: alpha(pal.onDark, 0.65), lineHeight: 1.4}}>{artist}</div>
    </div>
  );
  return (
    <BoxView b={b} blur={12 * col} sat={1 - col}>
      <CapsuleContent f={f} op={1 - q(f, t.expand, 6)} />
      <div style={{position: 'absolute', left: CX - 310, top: CY - 190, width: 620, height: 380, direction: rtl ? 'rtl' : 'ltr', display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{...appear(0), display: 'flex', gap: 28, height: 160}}>
          <div style={{position: 'relative', width: 160, height: 160, flex: 'none'}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: `linear-gradient(135deg, ${mix(pal.accents[1], '#FFFFFF', 0.2)}, ${pal.accents[0]})`, opacity: 1 - swapK, transform: `translateY(${(-24 * swapK).toFixed(2)}px)`}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: `linear-gradient(135deg, ${pal.accents[3]}, ${mix(pal.accents[2], '#FFFFFF', 0.2)})`, opacity: swapK, transform: `translateY(${(24 * (1 - swapK)).toFixed(2)}px)`}} />
          </div>
          <div style={{position: 'relative', flex: 1}}>
            {meta(S.title, S.artist, 1 - swapK, -24 * swapK)}
            {meta(S.next.title, S.next.artist, swapK, 24 * (1 - swapK))}
          </div>
        </div>
        <div style={{...appear(1), display: 'flex', alignItems: 'center', gap: 4, height: 46, direction: 'ltr'}}>
          {Array.from({length: 30}, (_, i) => {
            const h = 8 + 34 * Math.abs(Math.sin(f * 0.11 + i * 0.7) * Math.cos(i * 0.31));
            const on = (rtl ? 29 - i : i) / 30 < prog;
            return <div key={i} style={{width: 10, height: h, borderRadius: 5, background: on ? pal.onDark : alpha(pal.onDark, 0.28)}} />;
          })}
        </div>
        <div style={{...appear(2), display: 'flex', alignItems: 'center', gap: 16, height: 24, direction: rtl ? 'rtl' : 'ltr'}}>
          <div style={{fontFamily: body, fontSize: 20, color: alpha(pal.onDark, 0.6), direction: 'ltr'}}>{`${rtl ? toAr(Math.floor(secs / 60)) : Math.floor(secs / 60)}:${two(secs % 60)}`}</div>
          <div style={{flex: 1, height: 6, borderRadius: 3, background: alpha(pal.onDark, 0.25), position: 'relative'}}>
            <div style={{position: 'absolute', top: 0, [rtl ? 'right' : 'left']: 0, width: `${prog * 100}%`, height: 6, borderRadius: 3, background: pal.onDark}} />
          </div>
        </div>
        <div style={{...appear(3), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 54, height: 56, direction: 'ltr'}}>
          <Glyph name={sg > 0 ? 'prev' : 'next'} size={44} color={pal.onDark} />
          <div style={{position: 'relative', width: 56, height: 56}}>
            <Glyph name="play" size={56} color={pal.onDark} style={{position: 'absolute', opacity: 1 - playK}} />
            <Glyph name="pause" size={56} color={pal.onDark} style={{position: 'absolute', opacity: playK}} />
          </div>
          <Glyph name={sg > 0 ? 'next' : 'prev'} size={44} color={pal.onDark} />
        </div>
      </div>
      {P.demoLabel ? <div style={{position: 'absolute', left: CX - 330, top: CY + 190, width: 660, textAlign: 'center', fontFamily: body, fontWeight: 600, fontSize: 18, color: alpha(pal.onDark, 0.5), opacity: 1 - col}}>{P.demoLabel}</div> : null}
    </BoxView>
  );
};
