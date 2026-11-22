/* T02 · morph_loop — ONE persistent glass object that morphs through 8 UI states, one state per bar, and loops
   seamlessly (technique of R02, motion-refs/analysis/R02). 0 cuts, longest still 0.25 s: the object splits, merges,
   inflates and collapses; every arrival is a house spring (10-19 % overshoot), groups stagger 2.2 f, every state change
   STARTS on an 8th/beat and peaks 4 f later, a metronome HUD makes the rhythm visible.
   Layer order = the material stack: drifting mesh (back) -> the chapters' glass + content (mid) -> HUD (front).
   Frame-pure: everything is a function of useCurrentFrame(); randomness is seeded; no CSS animation. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {T02Provider, useT02} from './ctx';
import {T02_DEFAULTS} from './params';
import type {T02Props} from './params';
import {makePlan} from './plan';
import {Actions} from './shots/Actions';
import {Card} from './shots/Card';
import {Chart} from './shots/Chart';
import {Control} from './shots/Control';
import {Notifs} from './shots/Notifs';
import {Refract} from './shots/Refract';
import {Search} from './shots/Search';
import {Tabs} from './shots/Tabs';
import {Hud, Mesh} from './ui';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P, pal} = useT02();
  return (
    <AbsoluteFill style={{background: pal.mesh[4], overflow: 'hidden'}}>
      <Mesh f={f} />
      <Actions />
      <Card />
      <Refract />
      <Control />
      <Tabs />
      <Chart />
      <Search />
      <Notifs />
      <Hud f={f} />
      {P.music ? <Audio src={staticFile(P.music)} loop={P.loop} /> : null}
    </AbsoluteFill>
  );
};

export const MorphLoop: React.FC<T02Props> = (props) => (
  <T02Provider P={props}>
    <Film />
  </T02Provider>
);

/** registry meta (the lead merges it into templates/registry.ts + Root.tsx). 8 bars: 960 f at 120 BPM; other tempi change
 *  the length — use `calculateMetadata={calcT02}`. */
export const T02_META = {
  id: 'T02',
  name: 'morph_loop',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: makePlan(T02_DEFAULTS.bpm, T02_DEFAULTS.offsetF).total,
  defaultProps: T02_DEFAULTS,
};
export const calcT02 = ({props}: {props: T02Props}) => ({durationInFrames: Math.max(60, makePlan(props.bpm, props.offsetF).total)});

export {T02_DEFAULTS, T02_REBUILD} from './params';
export type {T02Props} from './params';
export {PLAN, makePlan} from './plan';
