/* T05 · sentence_conveyor — a TECHNIQUE KIT of blocks (technique of R05, motion-refs/analysis/R05) + a short demo film.
   A film is an ORDERED LIST of blocks (`props.blocks`); the composer lays them end to end from the plan (block durations are
   R05's measured ones; a block carrying a structural hinge is shifted onto the next beat by holding the previous block).
   R05's studio objected to copying its work: a film may use at most 3 SIGNATURE blocks (params.ts SIGNATURE) in its own order —
   the composer THROWS when the budget is exceeded (the `T05-Kit` gallery runs in kit mode and is never published).
   Frame-pure: everything is a function of useCurrentFrame(); randomness is seeded; no CSS animation. Code-only, not rendered. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {REST, carryCut} from '../../engine/grammar/carryCut';
import {PoseLayer} from '../../engine/grammar/optics';
import {BlockView} from './blocks';
import {T05Provider, useT05} from './ctx';
import {SIGNATURE, SIGNATURE_BUDGET, T05Props, T05_DEFAULTS, T05_KIT, T05_REBUILD} from './params';
import {POSE_IN, POSE_OUT, blockAt, boundaryCarries, makePlan} from './plan';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, sg} = useT05();
  const b = blockAt(plan, f);
  // velocity-carried block boundaries: alternate a vertical and a horizontal carry so consecutive cuts do not repeat
  const vec = (i: number) => (i % 2 === 1 ? {y: -170} : {x: -sg * 240});
  let pose = REST;
  const prev = plan.blocks[b.index - 1];
  const next = plan.blocks[b.index + 1];
  if (prev && f - b.start < POSE_IN && boundaryCarries(prev, b)) pose = carryCut(f, b.start, vec(b.index), [POSE_OUT, POSE_IN]).in;
  else if (next && b.start + b.dur - f <= POSE_OUT && boundaryCarries(b, next)) pose = carryCut(f, next.start, vec(next.index), [POSE_OUT, POSE_IN]).out;
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <PoseLayer pose={pose}>
        <BlockView spec={b.spec} lf={f - b.start} dur={b.dur} />
      </PoseLayer>
      {P.demoLabel ? <div style={{position: 'absolute', bottom: 40, [P.dir === 'rtl' ? 'right' : 'left']: 60, fontFamily: P.fonts.sans.family, fontSize: 22, color: P.palette.mute}}>{P.demoLabel}</div> : null}
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

/** throws when a (non-kit) film uses more than 3 signature blocks — R05 SPEC §7.3 */
export const checkSignatureBudget = (P: Pick<T05Props, 'blocks' | 'kit'>) => {
  if (P.kit) return;
  const used = P.blocks.filter((b) => SIGNATURE.includes(b.kind)).map((b) => b.kind);
  if (used.length > SIGNATURE_BUDGET) throw new Error(`T05: ${used.length} signature blocks (${used.join(', ')}) — at most ${SIGNATURE_BUDGET} per film (R05 usage restriction)`);
};

export const SentenceConveyor: React.FC<T05Props> = (props) => {
  checkSignatureBudget(props);
  return (
    <T05Provider P={props}>
      <Film />
    </T05Provider>
  );
};

/** registry data (the lead wires it into templates/registry.ts + Root.tsx). Duration depends on the block list: use
 *  `calcDuration(props)` as calculateMetadata; `durationInFrames` is the demo's. */
export const T05_META = {
  id: 'T05',
  name: 'sentence_conveyor',
  reference: 'R05 — kinetic-type product promo, a TECHNIQUE KIT (≤ 3 signature blocks per film)',
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: makePlan(T05_DEFAULTS).total,
  calcDuration: (p: T05Props) => makePlan(p).total,
  defaultProps: T05_DEFAULTS,
  rebuildProps: T05_REBUILD,
  kitProps: T05_KIT,
  targets: 'src/templates/T05_sentence_conveyor/targets.json',
  plan: 'src/templates/T05_sentence_conveyor/plan.ts',
} as const;

export {T05_DEFAULTS, T05_KIT, T05_REBUILD, SIGNATURE, SIGNATURE_BUDGET} from './params';
export type {BlockSpec, T05Props, Tok} from './params';
export {PLAN, makePlan} from './plan';
