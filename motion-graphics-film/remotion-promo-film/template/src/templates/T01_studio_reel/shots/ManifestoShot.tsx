/* Shot 12 (R01 S12, f1462-1642): the MANIFESTO line with INLINE OBJECT INSERTION. Words appear on a slow stagger
   (16/8/12 f); then a round tile GROWS INSIDE the sentence — its slot width is a spring (k180 c16) so the words on
   both sides slide apart, no positioning hacks — a second tile slides in later; then the text fades and the two tiles
   RE-LAYOUT into one cluster joined by gooey connectors (GooLayer, wobble spring), the content crisp on top. The last
   24 f push 1.0 -> 1.4. The layout is computed with measure() (fonts are loaded before render), every frame, from the
   slot springs — so tile centres are exact for the goo. Arabic: whole words, row runs right to left in RTL. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {measure} from '../../../engine/core';
import {alpha, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {GooBlob, GooLayer, gooMorph} from '../../../engine/grammar/glass';
import {SPRING, springP} from '../../../engine/grammar/springs';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM, manifestoT, manifestoWordAt} from '../plan';
import {H, W, blurCss, q} from '../ui';

type Item = {kind: 'word'; text: string; k: number} | {kind: 'tile'; n: 0 | 1};

export const ManifestoShot: React.FC<{s: Extract<Scene, {kind: 'manifesto'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {disp, rtl} = useT01();
  const {a, L, pal} = useShot();
  const l = f - a;
  const size = 96;
  const TD = size * 1.5;
  const g = size * 0.3;
  const M = manifestoT(L);
  const words = s.text.split(/\s+/).filter(Boolean);
  const n = words.length;
  const i1 = Math.min(2, Math.max(1, n - 2));
  const i2 = Math.max(i1 + 1, n - 1);
  const items: Item[] = [];
  words.forEach((w, k) => {
    if (k === i1) items.push({kind: 'tile', n: 0});
    if (k === i2) items.push({kind: 'tile', n: 1});
    items.push({kind: 'word', text: w, k});
  });
  if (!items.some((it) => it.kind === 'tile' && it.n === 1)) items.push({kind: 'tile', n: 1});
  const slot = [springP(f, a + M.ins1, TM.manifesto.slot), springP(f, a + M.ins2, TM.manifesto.slot)];
  const widthOf = (it: Item) => (it.kind === 'word' ? measure(it.text, size, 800, disp) : TD * Math.max(0, slot[it.n]));
  const gapOf = (it: Item) => (it.kind === 'word' ? g : g * Math.max(0, Math.min(1, slot[it.n])));
  const total = items.reduce((t, it, j) => t + widthOf(it) + (j < items.length - 1 ? gapOf(it) : 0), 0);
  const y = H * 0.45;
  let x = rtl ? W / 2 + total / 2 : W / 2 - total / 2;
  const placed = items.map((it, j) => {
    const w = widthOf(it);
    const c = rtl ? x - w / 2 : x + w / 2;
    x += (rtl ? -1 : 1) * (w + (j < items.length - 1 ? gapOf(it) : 0));
    return {it, w, c};
  });
  const tileC = placed.filter((p) => p.it.kind === 'tile').map((p) => ({x: p.c, y, r: TD / 2 * Math.min(1.15, Math.max(0, slot[(p.it as {n: 0 | 1}).n]))}));
  const gooOn = l >= M.goo;
  const textOp = 1 - EG.cubicOut(q(l, M.goo, 8));
  const pGoo = springP(f, a + M.goo, SPRING.GOO);
  const cluster: GooBlob[] = [
    {x: W / 2 - TD * 0.5, y, r: TD * 0.58},
    {x: W / 2 + TD * 0.5, y, r: TD * 0.58},
    {x: W / 2, y: y + TD * 0.3, r: TD * 0.4},
  ];
  const blobs = gooMorph(tileC.map((b) => ({...b, r: TD / 2})), cluster, pGoo);
  const push = 1 + 0.4 * EG.inCubic(q(l, M.push, TM.manifesto.push));
  const glyph = (t: string, cx: number, cy: number, o = 1) => (
    <div key={t + cx.toFixed(0)} style={{position: 'absolute', left: cx - TD / 2, top: cy - TD / 2, width: TD, height: TD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: disp, fontWeight: 800, fontSize: size * 0.7, color: pal.surface, opacity: o, lineHeight: 1}}>{t}</div>
  );
  return (
    <AbsoluteFill style={{transform: `scale(${push.toFixed(4)})`}}>
      <div style={{position: 'absolute', inset: 0, opacity: textOp}}>
        {placed.map(({it, w, c}, j) => {
          if (it.kind === 'tile') {
            const sp = Math.max(0, slot[it.n]);
            if (sp <= 0.001 || gooOn) return null;
            return (
              <div key={j} style={{position: 'absolute', left: c - TD / 2, top: y - TD / 2, width: TD, height: TD, borderRadius: '50%', background: pal.accent, transform: `scale(${Math.min(1.15, sp).toFixed(4)})`, boxShadow: `0 16px 40px -12px ${alpha(pal.dark, 0.5)}`}} />
            );
          }
          const t0 = a + manifestoWordAt(it.k);
          const p = EG.cubicOut(q(f, t0, 10));
          const col = f < t0 + 8 ? pal.accent : mix(pal.accent, pal.ink, EG.sineInOut(q(f, t0 + 8, 6)));
          return (
            <div key={j} style={{position: 'absolute', left: c - w / 2 - 20, width: w + 40, top: y - size * 0.75, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: disp, fontWeight: 800, fontSize: size, lineHeight: 1.5, color: col, opacity: p, transform: `translateY(${(0.3 * size * (1 - p)).toFixed(2)}px)`, filter: blurCss(8 * (1 - p))}}>
              {it.text}
            </div>
          );
        })}
        {!gooOn
          ? placed.map(({it, c}, j) => (it.kind === 'tile' && slot[it.n] > 0.3 ? <React.Fragment key={j}>{glyph(s.tiles[it.n], c, y, Math.min(1, slot[it.n]))}</React.Fragment> : null))
          : null}
      </div>
      {gooOn ? (
        <>
          <GooLayer blobs={blobs} fill={pal.accent} std={14} rim={alpha('#FFFFFF', 0.6)} />
          {glyph(s.tiles[0], blobs[0].x, blobs[0].y)}
          {glyph(s.tiles[1], blobs[1].x, blobs[1].y)}
        </>
      ) : null}
    </AbsoluteFill>
  );
};
