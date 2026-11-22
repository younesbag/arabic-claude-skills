/* CLOSE (L2 → last line) — SCAFFOLD showing the wiring only: the shot opens with an iris Wipe OVER the still-living
   Open (its tail), on the style's dark Backdrop; one KLine per remaining script line, each keyed to its spoken words
   and leaving (style exit) just before the next line; the last line is the CTA and holds fully visible to TOTAL
   (≥ 4 s, a declared HOLD in grid.ts). Replace with the board's beats — one shot per beat. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop, CK, Cam, E, KLine, ease, pr, useStepped, useStyle} from '../../engine/core';
import {Wipe} from '../../engine/transitions';
import {LINE_IDS, SHOT, ls, words, ws} from '../grid';

export const Close: React.FC = () => {
  const S = useStyle();
  const f = useStepped();
  const B = SHOT.close[0];
  const ids = LINE_IDS.slice(LINE_IDS.indexOf('L2'));
  const open = pr(f, 0, 30, ease(S.motion.move)); // the wipe (Open's tail = 30 frames lives underneath)
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 1.06},
    {f: 60, x: 960, y: 540, s: 1.0, e: E.expo},
    {f: SHOT.close[1] - B, x: 960, y: 530, s: 1.04, e: E.lin},
  ];
  return (
    <Wipe p={open} kind="iris" x={960} y={540}>
      <AbsoluteFill>
        <Backdrop name="dark" t={B} />
        <Cam keys={cam} seed={2}>
          {ids.map((id, k) => {
            const w = words(id);
            const next = ids[k + 1];
            return (
              <KLine
                key={id}
                words={w.map((t, i) => ({t, at: ws(id, i) - B - 6, key: i === w.length - 1}))}
                x={960}
                y={540}
                size={S.type.title}
                color={S.palette.onDark}
                exitAt={next ? ls(next) - B - S.motion.exitFrames - 2 : undefined}
              />
            );
          })}
        </Cam>
      </AbsoluteFill>
    </Wipe>
  );
};
