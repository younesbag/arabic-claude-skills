/* T08 · soft_launch — bright white-canvas launch with continuity across every boundary (technique of R08,
   motion-refs/analysis/R08). Start mid-move → caret match-cut into giant type ridden by a spring-following camera →
   roll match-cut into an object that enters rotating → gravity tosses with occlusion → colour flood → peak-velocity
   carousel → chat with a click → ghost-then-ink closing lines with a living hold. Hue-cycling glow on every container.
   Frame-pure: everything is a function of useCurrentFrame() and the props; randomness is seeded; no CSS animation.
   Shots gate themselves by frame range (plan.ts), so hard cuts and match-cuts are exactly the declared hinges. */
import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, staticFile, useCurrentFrame} from 'remotion';
import {T08Provider, useT08} from './ctx';
import {T08Props, T08_DEFAULTS, T08_REBUILD, validateT08} from './params';
import {makePlan} from './plan';
import {Carousel} from './shots/Carousel';
import {Chat} from './shots/Chat';
import {Giant} from './shots/Giant';
import {Lines} from './shots/Lines';
import {ObjectShot} from './shots/Object';
import {Phone} from './shots/Phone';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P} = useT08();
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <Phone f={f} />
      <Giant f={f} />
      <ObjectShot f={f} />
      <Carousel f={f} />
      <Chat f={f} />
      <Lines f={f} />
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

export const SoftLaunch: React.FC<T08Props> = (props) => (
  <T08Provider P={validateT08(props)}>
    <Film />
  </T08Provider>
);

/** duration follows the grid: 33 beats (968 f in the reference → 990 f at 120 BPM) */
export const calculateT08Metadata: CalculateMetadataFunction<T08Props> = ({props}) => {
  const p = validateT08(props);
  return {durationInFrames: makePlan(p.bpm, p.offsetF).total};
};

export const T08_META = {
  id: 'T08',
  name: 'soft_launch',
  fps: 60,
  width: 1920,
  height: 1080,
  component: SoftLaunch,
  defaultParams: T08_DEFAULTS,
  rebuildParams: T08_REBUILD,
  calculateMetadata: calculateT08Metadata,
  /** fallback when calculateMetadata is not used (120 BPM) */
  durationInFrames: makePlan(120, 0).total,
  targets: 'src/templates/T08_soft_launch/targets.json',
  plan: 'src/templates/T08_soft_launch/plan.ts',
};

export {T08_DEFAULTS, T08_REBUILD} from './params';
export type {T08Props} from './params';
export {PLAN, makePlan} from './plan';
