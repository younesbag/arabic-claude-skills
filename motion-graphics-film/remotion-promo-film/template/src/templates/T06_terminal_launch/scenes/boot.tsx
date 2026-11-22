/* S1 BOOT (R06 B1, f0–110 @30): a terminal caret blinking on the beat → the product name types on the caption
   cadence → the text explodes into scrambled glyph rows → decodes left→right into the dot-matrix wordmark behind an
   accent block cursor → on the music DROP an RGB glitch (plan glitch 'drop') and the icon tile snaps in; then the
   wordmark collapses into the CRT line (next scene's collapse hinge: icon pixel-shrinks, wordmark squashes 13.7 →
   1.9 % H in 12 f with a pixel dropout). Arabic names: live shaped text, revealed by whole-word mask (never letters). */
import React from 'react';
import {measure} from '../../../engine/core';
import {alpha, clamp, hasArabic, lerp, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT06} from '../ctx';
import {isPixelable, MarkTile, noiseRow, pixelWidthCells, PixelWord} from '../glyphs';
import {BOOT} from '../layout';
import {shownAt, typeSchedule} from '../timing';
import {wordUnits} from '../../../engine/grammar/typing';

/** lockup geometry (world px) shared by boot, the CRT overlay and the end card */
export const lockup = (name: string, pixel: boolean, sans: string) => {
  const c = BOOT.cell;
  const wordW = pixel ? pixelWidthCells(name) * c : measure(name, 150, 700, sans);
  const h = pixel ? 7 * c : 150;
  const total = BOOT.iconSize + BOOT.iconGap + wordW;
  // RTL names: the mark sits at the reading start (right), the word to its left
  const rtl = hasArabic(name);
  return {
    c,
    wordW,
    h,
    total,
    rtl,
    wordX0: 960 - wordW / 2,
    wordXLock: rtl ? 960 - total / 2 : 960 - total / 2 + BOOT.iconSize + BOOT.iconGap,
    iconX: rtl ? 960 + total / 2 - BOOT.iconSize : 960 - total / 2,
  };
};

export const BootScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {p, plan, pal, mono, sans} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const next = plan.scenes[idx + 1];
  const collapse = next?.ev.collapse ?? sc.end;
  const name = p.productName;
  const pixel = p.wordmark === 'pixel' || (p.wordmark === 'auto' && isPixelable(name));
  const ar = hasArabic(name);
  const L = lockup(name, pixel, sans);
  const cy = BOOT.promptY;
  const top = cy - L.h / 2;
  const nodes: React.ReactNode[] = [];
  const beatOn = (() => {
    const ph = (f - p.offsetF) / plan.beatLen;
    return ph - Math.floor(ph) < 0.5;
  })();

  // 1) terminal line "$ name▌" (until the explode)
  if (f < ev.explode + 4) {
    const sch = typeSchedule(name, {word: ar});
    const n = shownAt(sch, f - ev.typeAt);
    const typed = sch.units.slice(0, n).join('');
    const line = `$ ${typed}`;
    const size = BOOT.promptSize;
    const w = measure(line, size, 500, ar ? sans : mono) + size * 0.7;
    const x0 = 960 - w / 2;
    const typing = f >= ev.typeAt && n < sch.units.length;
    const caret = typing || beatOn;
    const o = 1 - clamp((f - ev.explode) / 4);
    nodes.push(
      <div key="term" style={{position: 'absolute', left: x0, top: cy - size * 0.72, fontFamily: `'${mono}', '${sans}'`, fontSize: size, fontWeight: 500, color: pal.ink, whiteSpace: 'pre', opacity: o}}>
        <span style={{color: pal.inkSoft}}>$ </span>
        {typed}
      </div>,
    );
    if (caret) nodes.push(<div key="tc" style={{position: 'absolute', left: x0 + w - size * 0.62, top: cy - size * 0.58, width: size * 0.56, height: size * 1.02, background: pal.accent, opacity: o}} />);
  }

  // 2) glyph cloud: rows of noise between the cursor and the wordmark's right edge (grows out of the typed text)
  const decodeDur = Math.max(8, ev.decodeEnd - ev.decode);
  const nL = Math.max(1, Array.from(name).length);
  const qDecode = clamp((f - ev.decode) / decodeDur);
  const lettersLocked = pixel ? Math.min(nL, Math.floor(qDecode * nL + 0.0001)) : 0;
  // text mode (Arabic): whole words appear in reading order behind a cursor sweeping from the reading start
  const words = wordUnits(name);
  const wordsShown = pixel ? 0 : Math.min(words.length, Math.floor(qDecode * words.length + 0.55));
  const cursorX = pixel ? L.wordX0 + lettersLocked * 6 * L.c : ar ? lerp(L.wordX0 + L.wordW, L.wordX0, qDecode) : lerp(L.wordX0, L.wordX0 + L.wordW, qDecode);
  const shownW = pixel ? 0 : measure(words.slice(0, wordsShown).join(''), 150, 700, sans);
  const revealPct = pixel ? 100 : (shownW / Math.max(1, L.wordW)) * 100;
  if (f >= ev.explode && f < ev.drop) {
    const grow = EG.outExpo(clamp((f - ev.explode) / 24));
    const startW = measure(`$ ${name}`, BOOT.promptSize, 500, mono);
    const halfW = lerp(startW / 2, L.wordW / 2 + 60, grow);
    const x0 = f < ev.decode ? 960 - halfW : ar ? 960 - halfW : cursorX + L.c * 1.4;
    const x1 = f >= ev.decode && ar ? cursorX - 12 : 960 + halfW;
    const cols = Math.max(0, Math.floor((x1 - x0) / 17.4));
    const rowsY = [-1.35, -0.55, 0.3, 1.1].map((k) => cy + k * L.h * 0.42);
    rowsY.forEach((y, r) => {
      const dens = r === 1 || r === 2 ? 0.8 : 0.45;
      nodes.push(
        <div key={`g${r}`} style={{position: 'absolute', left: x0, top: y - 16, fontFamily: `'${mono}'`, fontSize: 29, fontWeight: 500, color: r % 2 ? pal.accent : alpha(pal.accent, 0.72), whiteSpace: 'pre', textShadow: `0 0 10px ${alpha(pal.accent, 0.4)}`}}>
          {noiseRow(cols, 11 + r * 7, f, 2, dens)}
        </div>,
      );
    });
  }

  // 3) the wordmark: decoded letters (left of the cursor), lockup shift + icon snap on the drop, CRT collapse
  if (f >= ev.decode) {
    const shift = EG.outExpo(clamp((f - ev.drop) / 8));
    const wx = lerp(L.wordX0, L.wordXLock, shift);
    // collapse: squash to the line (12 f, accelerating) with a growing pixel dropout
    const cq = clamp((f - collapse) / 12);
    const sy = f >= collapse ? lerp(1, 0.14, EG.inCubic(cq)) : 1;
    const drop = f >= collapse ? EG.inQuad(cq) : 0;
    if (f < collapse + 12) {
      const vis = (c: {ch: number; col: number; row: number}) => {
        if (pixel && c.ch >= lettersLocked && f < ev.drop) {
          // the letter under the cursor flickers in (2 frames of partial cells)
          if (c.ch === lettersLocked && rnd(c.col * 3.7 + c.row * 1.9 + f) < 0.45) return 0.9;
          return 0;
        }
        if (drop > 0 && rnd(c.col * 7.1 + c.row * 3.3 + Math.floor(f / 2)) < drop) return 0;
        return 1;
      };
      nodes.push(
        <div key="wm" style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scaleY(${sy.toFixed(4)})`, transformOrigin: `960px ${cy}px`, filter: f >= collapse ? `brightness(${(1 + 1.4 * cq).toFixed(2)})` : undefined}}>
          {pixel ? (
            <PixelWord text={name} x={wx} y={top} cell={L.c} brightFrom={p.wordmarkBrightFrom ?? Math.ceil(nL / 2)} vis={vis} />
          ) : (
            <div style={{position: 'absolute', left: wx, top: cy - 105, fontFamily: `'${sans}'`, fontSize: 150, fontWeight: 700, color: pal.ink, whiteSpace: 'pre', direction: ar ? 'rtl' : 'ltr', WebkitMaskImage: f < ev.drop ? `linear-gradient(${ar ? 'to left' : 'to right'}, #000 ${revealPct.toFixed(1)}%, transparent ${(revealPct + 0.1).toFixed(1)}%)` : undefined}}>
              {name}
            </div>
          )}
        </div>,
      );
    }
    // decode cursor (an accent block the height of the letters)
    if (f < ev.drop) nodes.push(<div key="dc" style={{position: 'absolute', left: cursorX + (pixel ? 0 : 6), top: top - 4, width: L.c * 0.9, height: L.h + 8, background: pal.accent, boxShadow: `0 0 16px ${alpha(pal.accent, 0.6)}`}} />);
    // icon tile: snaps in on the drop (SNAP spring from 0.35), pixel-shrinks before the collapse (quantised steps)
    if (f >= ev.drop && f < collapse + 3) {
      const k = springP(f, ev.drop, {stiffness: 420, damping: 22, mass: 1});
      const shrink = f >= collapse - 6 ? 1 - Math.floor(clamp((f - (collapse - 6)) / 8) * 4) / 4 : 1;
      const s = lerp(0.35, 1, k) * shrink;
      const size = BOOT.iconSize;
      if (s > 0.02)
        nodes.push(<MarkTile key="ic" x={L.iconX} y={cy - size / 2} size={size} logo={p.logo} scale={s} style={{filter: f < ev.drop + 4 ? 'brightness(1.8)' : undefined, imageRendering: 'pixelated'}} />);
    }
  }
  return <>{nodes}</>;
};
