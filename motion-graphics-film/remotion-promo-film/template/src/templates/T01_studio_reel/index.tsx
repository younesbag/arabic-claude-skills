/* T01 · studio_reel — a multi-scene studio reel (technique of R01, motion-refs/analysis/R01).
   Every scene opens with a SNAP (19-23 % of its travel in the first frame) and then drifts; every cut is on a beat and
   carries its velocity across (exit-accelerate -> enter-moving, both blurred); DOF fly-ins with a focus pull; counters
   that physically land; accent-then-settle words; inline tile insertion; cursor choreography. 12 scene kinds,
   the Arabic default is the `reel20` preset (8 scenes x 5 beats = about 21 s at 114.9 BPM).
   Frame-pure: everything is a function of useCurrentFrame(); randomness is seeded; no CSS animation. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {T01Provider, useT01} from './ctx';
import {T01_DEFAULTS} from './params';
import type {T01Props} from './params';
import {makePlan} from './plan';
import {SceneShell} from './shots/Scene';

const Film: React.FC = () => {
  const {P, plan} = useT01();
  return (
    <AbsoluteFill style={{background: P.palettes[0].bg, overflow: 'hidden'}}>
      {plan.starts.map((_, i) => (
        <SceneShell key={i} i={i} />
      ))}
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

export const StudioReel: React.FC<T01Props> = (props) => (
  <T01Provider P={props}>
    <Film />
  </T01Provider>
);

/** registry meta (the lead merges it into templates/registry.ts + Root.tsx). The duration follows the scene list: use
 *  `calculateMetadata={calcT01}` on the <Composition> so a film with more/fewer scenes gets the right length. */
export const T01_META = {
  id: 'T01',
  name: 'studio_reel',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: makePlan(T01_DEFAULTS).total,
  defaultProps: T01_DEFAULTS,
};
export const calcT01 = ({props}: {props: T01Props}) => ({durationInFrames: Math.max(60, makePlan(props).total)});

export {T01_DEFAULTS, T01_REBUILD} from './params';
export type {T01Props, Scene, SceneKind} from './params';
export {PLAN, makePlan} from './plan';
