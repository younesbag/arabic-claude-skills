/* T07 · proof_pulse — dark cinematic product-UI story in two acts (technique of R07, motion-refs/analysis/R07).
   Layer order = the depth stack: back plane (ground, glow, dots, embers) → soft wall → hero acts → type → FX.
   One continuous film, 0 hard cuts: every boundary is a designed transition on a beat of the music grid (plan.ts).
   Frame-pure: everything is a function of useCurrentFrame(); randomness is seeded; no CSS animation. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {impactShake} from '../../engine/grammar/fx';
import {T07Provider, useT07} from './ctx';
import type {T07Props} from './params';
import {Agent} from './shots/Agent';
import {Background} from './shots/Background';
import {Climax} from './shots/Climax';
import {Compat} from './shots/Compat';
import {End} from './shots/End';
import {Filter} from './shots/Filter';
import {Hook, SoftWall} from './shots/Hook';
import {Items} from './shots/Items';

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan} = useT07();
  const sh = impactShake(f, plan.t.land, 6);
  return (
    <AbsoluteFill style={{background: P.palette.bg, overflow: 'hidden'}}>
      <Background f={f} />
      <AbsoluteFill style={{transform: sh.dx || sh.dy ? `translate(${sh.dx}px, ${sh.dy}px)` : undefined}}>
        <SoftWall f={f} />
        <Hook f={f} />
        <Agent f={f} />
        <Filter f={f} />
        <Items f={f} />
        <Climax f={f} />
        <Compat f={f} />
        <End f={f} />
      </AbsoluteFill>
      {P.music ? <Audio src={staticFile(P.music)} /> : null}
    </AbsoluteFill>
  );
};

export const ProofPulse: React.FC<T07Props> = (props) => (
  <T07Provider P={props}>
    <Film />
  </T07Provider>
);

export {T07_DEFAULTS, T07_REBUILD} from './params';
export type {T07Props} from './params';
export {PLAN, makePlan} from './plan';
