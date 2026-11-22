/* The film: shots on one voice/score grid. Later shots are painted ABOVE earlier ones; a shot's `tail` keeps it
   alive under the next shot's entry (wipe, carry, push) so no transition ever opens on an empty frame.
   Add a shot = add it to SHOT (grid.ts, with ENERGY/HOLDS) + a component in shots/ + a row here.
   The look comes ONLY from src/style.ts (wrapped around this component in Root.tsx). */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {FontGate, UnsetTag, useStyle} from '../engine/core';
import {SHOT, ShotId} from './grid';
import {Close} from './shots/Close';
import {Open} from './shots/Open';

const LIST: {id: ShotId; C: React.FC; tail: number}[] = [
  {id: 'open', C: Open, tail: 30}, // lives under Close's iris wipe
  {id: 'close', C: Close, tail: 0},
];

export const Film: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill style={{background: s.palette.bg}}>
      <FontGate>
        {LIST.map(({id, C, tail}) => {
          const [a, b] = SHOT[id];
          return (
            <Sequence key={id} name={id} from={a} durationInFrames={b - a + tail}>
              <C />
            </Sequence>
          );
        })}
      </FontGate>
      <UnsetTag />
    </AbsoluteFill>
  );
};
