/* The block dispatcher: one block on screen at a time, rendered from its own local frame `lf`. Blocks tolerate lf beyond
   their nominal duration (the composer may HOLD a block to put the next one's hinge on a beat): animations clamp and the
   slow pushes keep going. */
import React from 'react';
import type {BlockSpec} from '../params';
import {Burst, Click} from './Physics';
import {FocusRail, PlaneToTile, Wreath} from './Lists';
import {MorphToMark} from './Morph';
import {Conveyor, HandOff} from './Row';
import {GradientQuestion, LeanHold, Lockup, Opener, PullBack, Retype} from './Type';

export const BlockView: React.FC<{spec: BlockSpec; lf: number; dur: number}> = ({spec, lf, dur}) => {
  switch (spec.kind) {
    case 'opener':
      return <Opener lf={lf} spec={spec} />;
    case 'pullBack':
      return <PullBack lf={lf} spec={spec} />;
    case 'conveyor':
      return <Conveyor lf={lf} spec={spec} />;
    case 'handOff':
      return <HandOff lf={lf} spec={spec} />;
    case 'click':
      return <Click lf={lf} spec={spec} />;
    case 'burst':
      return <Burst lf={lf} dur={dur} spec={spec} />;
    case 'focusRail':
      return <FocusRail lf={lf} spec={spec} />;
    case 'planeToTile':
      return <PlaneToTile lf={lf} spec={spec} />;
    case 'wreath':
      return <Wreath lf={lf} spec={spec} />;
    case 'gradientQuestion':
      return <GradientQuestion lf={lf} spec={spec} />;
    case 'retype':
      return <Retype lf={lf} spec={spec} />;
    case 'leanHold':
      return <LeanHold lf={lf} dur={dur} spec={spec} />;
    case 'morphToMark':
      return <MorphToMark lf={lf} spec={spec} />;
    case 'lockup':
      return <Lockup lf={lf} spec={spec} />;
  }
};
