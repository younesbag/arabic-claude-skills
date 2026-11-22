/* T04 · world_journey — one continuous camera journey through user-supplied PLATES (technique of R04,
   motion-refs/analysis/R04). 0 hard cuts: every boundary is a fly-through, an isolate-to-void, a macro dive/pull-back,
   a cross-fade under a shared element (chart → arc, roof outline → card plan, badge → coin → mark) or an iris.
   Layer order: scenes (each = plate + camera + mapped overlays, dissolving into the next under motion) → the shared
   top layer → the rigid chapter chrome. Code-only, not rendered, not acceptance-tested.
   Frame-pure: everything is a function of useCurrentFrame(); no randomness; no CSS animation. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Chrome} from './Chrome';
import {T04Provider, useT04} from './ctx';
import type {T04Props} from './params';
import {T04_DEFAULTS, T04_JOURNEY30, T04_REBUILD} from './params';
import {makePlan} from './plan';
import {Aerial} from './shots/Aerial';
import {Explode} from './shots/Explode';
import {Finale} from './shots/Finale';
import {House} from './shots/House';
import {Shared} from './shots/Shared';
import {Steps} from './shots/Steps';
import {Target} from './shots/Target';
import {Wide} from './shots/Wide';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P} = useT04();
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <Wide f={f} />
      <Target f={f} />
      <Explode f={f} />
      <Steps f={f} />
      <House f={f} />
      <Aerial f={f} />
      <Finale f={f} />
      <Shared f={f} />
      <Chrome f={f} />
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

export const WorldJourney: React.FC<T04Props> = (props) => (
  <T04Provider P={props}>
    <Film />
  </T04Provider>
);

/** registry data (the lead wires it into templates/registry.ts + Root.tsx): `durationInFrames` is the full film;
 *  use `calcDuration(props)` (Remotion calculateMetadata) when `skip` is set */
export const T04_META = {
  id: 'T04',
  name: 'world_journey',
  reference: 'R04 — one continuous camera journey through plates, 40 s @60',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 2400,
  calcDuration: (p: T04Props) => makePlan(p.bpm, p.offsetF, p.skip).total,
  defaultProps: T04_DEFAULTS,
  rebuildProps: T04_REBUILD,
  journey30Props: T04_JOURNEY30,
  targets: 'src/templates/T04_world_journey/targets.json',
  plan: 'src/templates/T04_world_journey/plan.ts',
} as const;

export {T04_DEFAULTS, T04_JOURNEY30, T04_REBUILD, PLACEHOLDER_PLATES} from './params';
export type {T04Props} from './params';
export {PLAN, makePlan} from './plan';
