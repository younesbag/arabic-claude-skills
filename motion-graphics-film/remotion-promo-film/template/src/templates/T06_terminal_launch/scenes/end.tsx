/* S13–S14 END (R06 B13–B14, f1470–1640 @30): after the outro collapse and the pre-reveal silence the lockup
   GLITCH-DECODES out of the line (letters lock left→right in ≈ 12 f, cells flicker, RGB split from the plan's 'logo'
   glitch), the URL types on the caption cadence under it, a glint sweeps the lockup, the subline decodes, a push, then the
   film fades to black in 60 f cubic-in (R06: 30 f @30). */
import React from 'react';
import {measure} from '../../../engine/core';
import {alpha, clamp, hasArabic, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {Plane, useT06} from '../ctx';
import {isPixelable, MarkTile, PixelWord, scrambleText} from '../glyphs';
import {BOOT, END} from '../layout';
import {shownAt, typeSchedule} from '../timing';
import {lockup} from './boot';

export const EndScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {p, plan, pal, mono, sans} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  if (f < ev.logo) return null;
  const name = p.productName;
  const pixel = p.wordmark === 'pixel' || (p.wordmark === 'auto' && isPixelable(name));
  const ar = hasArabic(name);
  const L = lockup(name, pixel, sans);
  const cy = END.lockY;
  const t = f - ev.logo;
  const nL = Math.max(1, Array.from(name).length);
  const lockAt = (i: number) => 2 + i * (12 / nL);
  const vis = (c: {ch: number; col: number; row: number}) => {
    if (t >= lockAt(c.ch)) return 1;
    return rnd(c.col * 5.3 + c.row * 2.9 + Math.floor(f / 2) * 1.7) < 0.35 + 0.4 * (t / 14) ? 0.9 : 0;
  };
  const grow = EG.cubicOut(clamp(t / 10));
  const jitter = (c: {ch: number; row: number; y: number}) =>
    (L.h / 2 - L.c / 2 - c.y) * (1 - grow) + (t < lockAt(c.ch) ? (rnd(c.row * 3.1 + c.ch * 9.7 + f) - 0.5) * 18 : 0);
  const iconS = Math.min(1, Math.floor(clamp(t / 7) * 4 + 0.999) / 4);
  const size = BOOT.iconSize;
  const url = p.urlPrefix + p.url;
  const us = typeSchedule(url, {word: hasArabic(url)});
  const n = shownAt(us, f - ev.url);
  const shown = us.units.slice(0, n).join('');
  const typingUrl = f >= ev.url && n < us.units.length;
  const beatPh = ((f - plan.offsetF) / plan.beatLen) % 1;
  const caretOn = f >= ev.url - 20 && (typingUrl || beatPh < 0.5);
  const us2 = 36;
  const urlW = measure(url, us2, 500, mono);
  const shownW = measure(shown, us2, 500, mono);
  const ux = 960 - urlW / 2;
  const subO = clamp((f - ev.sub) / 8);
  const subTxt = scrambleText(p.subline, f, (i) => ev.sub + 4 + i * 0.6, 21);
  // glint: a bright band sweeping the lockup left → right in 26 f (masked white copy of the letters + tile)
  const gq = clamp((f - ev.sheen) / 26);
  const gx = lerp(-25, 125, EG.inOutCubic(gq));
  const glint = f >= ev.sheen && gq < 1;
  const gmask = `linear-gradient(105deg, transparent ${gx - 12}%, #000 ${gx}%, transparent ${gx + 12}%)`;
  const prefixLen = p.urlPrefix.length;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0}}>
        <MarkTile x={L.iconX} y={cy - size / 2} size={size} logo={p.logo} scale={iconS} />
        {pixel ? (
          <PixelWord text={name} x={L.wordXLock} y={cy - L.h / 2} cell={L.c} brightFrom={p.wordmarkBrightFrom ?? Math.ceil(nL / 2)} vis={vis} dy={jitter} />
        ) : (
          <div style={{position: 'absolute', left: L.wordXLock, top: cy - 105, fontFamily: `'${sans}'`, fontSize: 150, fontWeight: 700, color: pal.ink, direction: ar ? 'rtl' : 'ltr', whiteSpace: 'pre', opacity: clamp(t / 8)}}>{name}</div>
        )}
        {glint ? (
          <div style={{position: 'absolute', left: L.iconX - 20, top: cy - L.h / 2 - 20, width: L.total + 40, height: Math.max(L.h, size) + 40, WebkitMaskImage: gmask, maskImage: gmask, background: 'rgba(255,255,255,0.05)', filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.75))'}}>
            <div style={{position: 'absolute', left: 20, top: 20 + (L.h - size) / 2, width: size, height: size, borderRadius: size * 0.16, background: '#FFFFFF', opacity: 0.6}} />
            {pixel ? <PixelWord text={name} x={20 + L.wordXLock - L.iconX} y={20} cell={L.c} color="#FFFFFF" dim="#FFFFFF" /> : null}
          </div>
        ) : null}
      </div>
      <Plane p={1.1}>
      {f >= ev.url - 20 ? (
        <div style={{position: 'absolute', left: ux, top: END.urlY - us2 * 0.72, fontFamily: `'${mono}', '${sans}'`, fontSize: us2, fontWeight: 500, color: pal.ink, whiteSpace: 'pre'}}>
          <span style={{color: pal.accent}}>{shown.slice(0, Math.min(shown.length, prefixLen > 1 ? 1 : 0))}</span>
          {shown.slice(Math.min(shown.length, prefixLen > 1 ? 1 : 0))}
        </div>
      ) : null}
      {caretOn ? <div style={{position: 'absolute', left: ux + shownW + 3, top: END.urlY - us2 * 0.6, width: us2 * 0.56, height: us2 * 1.02, background: pal.accent, boxShadow: `0 0 10px ${alpha(pal.accent, 0.5)}`}} /> : null}
      {subO > 0 ? (
        <div style={{position: 'absolute', left: 0, width: 1920, top: END.subY - 12, textAlign: 'center', fontFamily: `'${mono}'`, fontSize: 20, color: pal.inkSoft, opacity: subO, whiteSpace: 'pre'}}>{subTxt}</div>
      ) : null}
      </Plane>
    </>
  );
};
