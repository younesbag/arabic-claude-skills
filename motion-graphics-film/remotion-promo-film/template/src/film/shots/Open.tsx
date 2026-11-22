/* OPEN (L1) — SCAFFOLD showing the wiring only, not a look: timing keyed to spoken words (ws + SHOT), the style's
   main Backdrop continued by global frame (t = B), a camera move, and a KLine whose entry/exit/accent/easing all
   come from src/style.ts. Frame 0 is already a poster (the first word is on screen). Replace with the board's beat.
   Its `tail` in Film.tsx keeps it alive under Close's iris wipe. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, CK, Cam, E, KLine, KW, useStyle} from '../../engine/core';
import {SHOT, words, ws} from '../grid';

export const Open: React.FC = () => {
  const S = useStyle();
  const B = SHOT.open[0];
  const end = SHOT.open[1] - B;
  const w = words('L1');
  const line: KW[] = w.map((t, i) => ({t, at: ws('L1', i) - B - 8, key: i === w.length - 1}));
  line[0].at = Math.min(line[0].at, -S.motion.enterFrames); // on screen at frame 0 (thumbnail / first impression)
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 1.1},
    {f: end + 30, x: 960, y: 550, s: 1.0, e: E.lin},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="main" t={B} />
      <Cam keys={cam} seed={1}>
        <KLine words={line} x={960} y={540} size={S.type.display} />
      </Cam>
    </AbsoluteFill>
  );
};
