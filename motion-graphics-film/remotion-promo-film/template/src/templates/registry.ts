/* Template registry — every motion template (references/templates.md). Root.tsx registers two compositions per
   entry: `<id>` (the template with its default params — the starting point of a film) and `<id>-Rebuild` (the
   neutral placeholder rebuild of its reference, used by the acceptance test). `targets` is the numeric gate
   (tools/signature.py --targets), `plan` the module tools/export-beats.mjs bundles for the declared hinges/tracks.
   `status` is honest: 'accepted' only after the blind-judge acceptance test passed. One entry per template, sorted. */
import type React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {StudioReel, calcT01, T01_DEFAULTS, T01_REBUILD} from './T01_studio_reel';
import {MorphLoop, calcT02, T02_DEFAULTS, T02_REBUILD} from './T02_morph_loop';
import {WorldJourney, T04_META} from './T04_world_journey';
import {SentenceConveyor, T05_META} from './T05_sentence_conveyor';
import {T03_META} from './T03_beat_showreel';
import {T08_META} from './T08_soft_launch';
import {T09_META} from './T09_paper_collage';
import {ProofPulse, T07_DEFAULTS, T07_REBUILD} from './T07_proof_pulse';
import {T06TerminalLaunch, t06Duration} from './T06_terminal_launch';
import {ARABIC_SAMPLE as T06_AR, REBUILD_PARAMS as T06_REBUILD, REBUILD_SILENT as T06_SILENT, FULL_PARAMS as T06_FULL} from './T06_terminal_launch/params';

export type TemplateStatus = 'accepted' | 'built-not-accepted' | 'code-only';

export type TemplateEntry = {
  id: string;
  name: string;
  reference?: string;
  status?: TemplateStatus;
  fps: number;
  width: number;
  height: number;
  /** fixed length; ignored when calculateMetadata is given */
  durationInFrames?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.FC<any>;
  defaultParams: Record<string, unknown>;
  rebuildParams: Record<string, unknown>;
  /** extra named presets, registered as `<id>-<Name>` */
  presets?: Record<string, Record<string, unknown>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  calculateMetadata?: CalculateMetadataFunction<any>;
  /** paths relative to the template project root */
  targets?: string;
  plan?: string;
};

export const TEMPLATES: TemplateEntry[] = [
  {
    id: 'T01', name: 'studio_reel', status: 'code-only', fps: 60, width: 1920, height: 1080,
    reference: 'R01 — studio reel: beat-cut velocity-matched scene pairs, 3 art directions',
    component: StudioReel, defaultParams: T01_DEFAULTS, rebuildParams: T01_REBUILD,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    calculateMetadata: calcT01 as any,
    targets: 'src/templates/T01_studio_reel/targets.json', plan: 'src/templates/T01_studio_reel/plan.ts',
  },
  {
    id: 'T02', name: 'morph_loop', status: 'code-only', fps: 60, width: 1920, height: 1080,
    reference: 'R02 — one persistent glass object morphing through 8 UI states, seamless loop',
    component: MorphLoop, defaultParams: T02_DEFAULTS, rebuildParams: T02_REBUILD,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    calculateMetadata: calcT02 as any,
    targets: 'src/templates/T02_morph_loop/targets.json', plan: 'src/templates/T02_morph_loop/plan.ts',
  },
  {...(T03_META as TemplateEntry), status: 'built-not-accepted'},
  {
    id: 'T04', name: 'world_journey', status: 'code-only', fps: 60, width: 1920, height: 1080,
    reference: T04_META.reference, component: WorldJourney,
    defaultParams: T04_META.defaultProps, rebuildParams: T04_META.rebuildProps,
    presets: {Journey30: T04_META.journey30Props},
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    calculateMetadata: ({props}) => ({durationInFrames: T04_META.calcDuration(props as any)}),
    targets: T04_META.targets, plan: T04_META.plan,
  },
  {
    id: 'T05', name: 'sentence_conveyor', status: 'code-only', fps: 60, width: 1920, height: 1080,
    reference: T05_META.reference, component: SentenceConveyor,
    defaultParams: T05_META.defaultProps, rebuildParams: T05_META.rebuildProps,
    /** internal gallery of every block — never publish */
    presets: {Kit: T05_META.kitProps},
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    calculateMetadata: ({props}) => ({durationInFrames: T05_META.calcDuration(props as any)}),
    targets: T05_META.targets, plan: T05_META.plan,
  },
  {
    id: 'T06',
    name: 'terminal_launch',
    reference: 'R06 — dark terminal launch film, typed captions, CRT/pixel transitions (technique only)',
    status: 'built-not-accepted',
    fps: 60,
    width: 1920,
    height: 1080,
    component: T06TerminalLaunch,
    defaultParams: T06_SILENT as unknown as Record<string, unknown>,
    rebuildParams: T06_REBUILD as unknown as Record<string, unknown>,
    presets: {Full: T06_FULL as unknown as Record<string, unknown>, ArabicSample: T06_AR as unknown as Record<string, unknown>},
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    calculateMetadata: ({props}) => ({durationInFrames: t06Duration(props as any)}),
    targets: 'src/templates/T06_terminal_launch/targets.json',
    plan: 'src/templates/T06_terminal_launch/rebuild.plan.ts',
  },
  {
    id: 'T07',
    name: 'proof_pulse',
    reference: 'R07 — dark cinematic product-UI, 20 s @60, 120 BPM',
    status: 'built-not-accepted',
    fps: 60,
    width: 1920,
    height: 1080,
    durationInFrames: 1200,
    component: ProofPulse,
    defaultParams: T07_DEFAULTS,
    rebuildParams: T07_REBUILD,
    targets: 'src/templates/T07_proof_pulse/targets.json',
    plan: 'src/templates/T07_proof_pulse/plan.ts',
  },
  {...(T08_META as TemplateEntry), status: 'code-only'},
  {...(T09_META as TemplateEntry), status: 'code-only'},
];
