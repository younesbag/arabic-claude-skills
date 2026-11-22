/* T09 · paper_collage — a tactile paper cut-out explainer, music-clocked, no voice-over (technique of R09,
   motion-refs/analysis/R09). Die-cut stickers with a white border and a paper shadow, STOP-MOTION stepping on every
   cut-out (built at 60 fps with stepped transforms: style.motion.stepped = props.step; particles run on ones),
   additive builds, physical paper transitions ONLY (scissors + tear, vertical collage pan, sheet slide, torn-edge rise:
   0 crossfades between scenes), handwritten whole-word captions, replacement-pose acting, rubber stamps + a light state
   machine, every cue on the 15-f (8th) grid. Highest event density of the nine: ≥ 3.8 events/s, longest dead run ≤ 0.8 s.
   Frame-pure: everything is a function of useCurrentFrame() and the props; randomness is seeded; no CSS animation.
   Layering (real frame f gates the scenes; the stepped clock animates inside them):
     Collage1 (scenes 1–4 + scissors) —ScissorsTear→ Brand (6–7) —vertical pan→ Rule (11, sheet slide 12)
     —TornEdgeRise (13 breath)→ End (14). */
import React from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, staticFile, useCurrentFrame} from 'remotion';
import {H} from '../../brand';
import {clamp} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {ScissorsTear, TornEdgeRise} from '../../engine/grammar/transitions/Paper';
import {T09Provider, useT09} from './ctx';
import {T09Props, T09_DEFAULTS, T09_REBUILD, validateT09} from './params';
import {PAN_DUR, TEAR_FLY, TORN_DUR, makePlan} from './plan';
import {Brand, WaterBG} from './shots/Brand';
import {Collage1} from './shots/Collage1';
import {End} from './shots/End';
import {Rule} from './shots/Rule';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan} = useT09();
  const {t} = plan;
  const pan = EG.inOutCubic(clamp((f - t.rulePan) / PAN_DUR));
  return (
    <AbsoluteFill style={{background: P.palette.paper, overflow: 'hidden'}}>
      {f < t.end ? (
        <>
          {f < t.rulePan + PAN_DUR ? (
            <AbsoluteFill style={{transform: `translateY(${(-pan * H).toFixed(1)}px)`}}>
              <ScissorsTear at={t.tear} from={<Collage1 />} tear={4} fly={TEAR_FLY}>
                <Brand />
              </ScissorsTear>
            </AbsoluteFill>
          ) : null}
          {f >= t.rulePan ? (
            <AbsoluteFill style={{transform: `translateY(${((1 - pan) * H).toFixed(1)}px)`}}>
              <Rule />
            </AbsoluteFill>
          ) : null}
          {f >= t.torn ? (
            <TornEdgeRise at={t.torn} dur={TORN_DUR} seed={5}>
              <WaterBG />
            </TornEdgeRise>
          ) : null}
        </>
      ) : (
        <End />
      )}
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

export const PaperCollage: React.FC<T09Props> = (props) => (
  <T09Provider P={validateT09(props)}>
    <Film />
  </T09Provider>
);

/** duration follows the grid: 60 beats (1800 f at 120 BPM) */
export const calculateT09Metadata: CalculateMetadataFunction<T09Props> = ({props}) => {
  const p = validateT09(props);
  return {durationInFrames: makePlan(p.bpm, p.offsetF, p.step).total};
};

export const T09_META = {
  id: 'T09',
  name: 'paper_collage',
  fps: 60,
  width: 1920,
  height: 1080,
  component: PaperCollage,
  defaultParams: T09_DEFAULTS,
  rebuildParams: T09_REBUILD,
  calculateMetadata: calculateT09Metadata,
  /** fallback when calculateMetadata is not used (120 BPM) */
  durationInFrames: makePlan(120, 0, 4).total,
  targets: 'src/templates/T09_paper_collage/targets.json',
  plan: 'src/templates/T09_paper_collage/plan.ts',
};

export {T09_DEFAULTS, T09_REBUILD} from './params';
export type {T09Props} from './params';
export {PLAN, makePlan} from './plan';
