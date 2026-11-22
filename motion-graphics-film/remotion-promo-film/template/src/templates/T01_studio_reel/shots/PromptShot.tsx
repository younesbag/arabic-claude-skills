/* Shot 9 (R01 S09, f1056-1208): PROMPT TYPING -> ZOOM INTO SEND -> PRESS. The prompt types at 60 cps (a whole word
   every 6 f in Arabic — never letters), a block caret blinks on 32 f. At l = 88 the camera accelerates x5 into the send
   button (inCubic, 10 f, zoom blur from d ln s) — the exit vector of this scene is that same zoom, so the cut carries it.
   The press squashes to 0.74 in 3 f and recovers in 12 f with a glow. Send button sits at the reading-END corner. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha, hasArabic} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {pressSquash} from '../../../engine/grammar/misc';
import {scaleBlur} from '../../../engine/grammar/optics';
import {typeClock} from '../../../engine/grammar/typing';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {H, W, blurCss, q} from '../ui';

export const PromptShot: React.FC<{s: Extract<Scene, {kind: 'prompt'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, body, disp, sg, rtl} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.prompt;
  const bw = 1300;
  const bh = 320;
  const bx = W / 2 - bw / 2;
  const by = H * 0.46 - bh / 2;
  const sendX = W / 2 + sg * (bw / 2 - 100);
  const sendY = by + bh - 100;
  const zoomAt = (x: number) => 1 + (T.zoomTo - 1) * EG.inCubic(q(x, T.zoomAt, T.zoomDur));
  const zs = zoomAt(l);
  const zb = scaleBlur(zoomAt(l - 1), zs, 900);
  const t = typeClock(s.text, f, a + T.typeAt, {mode: hasArabic(s.text) ? 'word' : 'grapheme', cps: 60, every: 6});
  const caretOn = !t.done || Math.floor(l / 16) % 2 === 0;
  const press = pressSquash(f, a + T.pressAt);
  const glow = q(l, T.pressAt, 16);
  const pre = q(l, 0, 14);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zs.toFixed(4)})`, transformOrigin: `${sendX}px ${sendY}px`, filter: blurCss(zb)}}>
        <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: 40, background: pal.surface, boxShadow: `0 40px 90px -30px ${alpha(pal.dark, 0.5)}, 0 0 0 ${l >= T.typeAt ? 2.5 : 1.5}px ${alpha(pal.accent, l >= T.typeAt ? 0.9 : 0.15)}`, opacity: pre, transform: `translateY(${(1 - pre) * 30}px)`, direction: rtl ? 'rtl' : 'ltr'}}>
          <div style={{padding: '46px 60px', paddingInlineEnd: 190, fontFamily: body, fontWeight: 500, fontSize: 50, lineHeight: 1.5, color: pal.ink, minHeight: 200}}>
            {t.shown}
            <span style={{display: 'inline-block', width: 6, height: 52, marginInlineStart: 6, verticalAlign: 'middle', background: pal.accent, opacity: caretOn ? 1 : 0}} />
          </div>
        </div>
        <div style={{position: 'absolute', left: sendX - 48, top: sendY - 48, width: 96, height: 96, borderRadius: '50%', background: pal.accent, transform: `scale(${press.toFixed(4)})`, boxShadow: `0 0 ${60 * glow}px ${20 * glow}px ${alpha(pal.accent, 0.55 * (1 - 0.5 * glow))}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pre}}>
          <svg width={44} height={44} viewBox="0 0 24 24" style={{transform: `scaleX(${sg})`}}>
            <path d="M4 12 H19 M13 6 L19 12 L13 18" fill="none" stroke={pal.surface} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{position: 'absolute', left: bx, width: bw, top: by + bh + 26, direction: rtl ? 'rtl' : 'ltr', textAlign: 'start', fontFamily: disp, fontWeight: 700, fontSize: 24, color: pal.inkSoft}}>{s.send}{P.demoLabel ? ` · ${P.demoLabel}` : ''}</div>
      </div>
    </AbsoluteFill>
  );
};
