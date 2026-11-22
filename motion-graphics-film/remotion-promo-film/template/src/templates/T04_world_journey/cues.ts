/* T04 · the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs → JSON → tools/cue_synth.py — same cue
   vocabulary as T07). Everything derives from the plan, so `skip` re-times the sound with the picture.
   R04's score (SPEC §1/§5): a gentle TONAL bed — plucked/mallet arpeggios, F major, ~117 BPM, NO drum kit — with a few
   soft broadband swells and a slow fade; the picture has its own rhythm and is not beat-locked, so cues sit on EVENTS,
   not on the grid. SFX are sparse and soft: a whoosh under the fly-through and the dive, a tick per stagger group, a soft
   chime on the glint, a click on the form, a low swell under the iris. Mix: −14 LUFS (NOT R04's −28), TP ≤ −1 dBTP,
   LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %. Types mirror T07's cues.ts (templates stay self-contained). */
import {PLAN, Plan} from './plan';

export type CueKind = 'pluck' | 'whoosh' | 'swoosh' | 'zap' | 'flutter' | 'ring' | 'check' | 'tick' | 'type' | 'pop' | 'impact' | 'hit' | 'slam' | 'shimmer' | 'sparkle' | 'crackle' | 'reverse';
export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (p: Plan) => {
  const {t, has} = p;
  // the tonal bed (plucks + pad, no kick), a swell into the iris, a drone under the end card, a fade
  const sections: Section[] = [
    {from: 0, to: t.end, kind: 'intro'},
    {from: t.iris - 40, to: t.iris + 38, kind: 'swell'},
    {from: t.end, to: p.total, kind: 'drone'},
    {from: p.total - 90, to: p.total, kind: 'fade'},
  ];
  const cues: Cue[] = [
    // S2 fly-through: whoosh under the words + the plate
    {f: t.flyA - 2, kind: 'whoosh', gain: 0.7, dur: 30},
    {f: t.outline, kind: 'shimmer', gain: 0.4},
    // S4 data: a tick as the grid fills, the callout pop, the headline blooms
    {f: t.dataIn, kind: 'tick', gain: 0.3},
    {f: t.grid, kind: 'tick', gain: 0.35, pitch: 0.9},
    {f: t.callout, kind: 'pop', gain: 0.5, pitch: 1.2},
    // S5 build: tick per stagger group, a soft chime on the glint
    {f: t.buildIn, kind: 'tick', gain: 0.3},
    ...[0, 1, 2].map((i) => ({f: t.panels + i * 10, kind: 'tick' as const, gain: 0.3, pitch: 1 + 0.08 * i})),
    {f: t.glint + 8, kind: 'sparkle', gain: 0.5},
    // S6–S7 isolate + exploded view: a swoosh as the hero lifts, a soft tick per layer
    {f: t.isolate, kind: 'swoosh', gain: 0.45, pitch: 0.8},
    {f: t.exploded, kind: 'tick', gain: 0.3},
    ...[0, 1, 2].map((i) => ({f: t.explode + i * 8, kind: 'tick' as const, gain: 0.3, pitch: 0.85 + 0.15 * i})),
    {f: t.leaders, kind: 'shimmer', gain: 0.35},
    // S8 dive + pull-back
    {f: t.dive - 2, kind: 'whoosh', gain: 0.8, dur: 36},
    {f: t.pull, kind: 'whoosh', gain: 0.55, dur: 39, pitch: 0.8},
    // device (always) + shape match
    {f: t.device, kind: 'swoosh', gain: 0.5, pitch: 0.9},
    {f: t.rotate - 2, kind: 'whoosh', gain: 0.5, dur: 20},
    {f: t.rotate + 18, kind: 'ring', gain: 0.35},
    {f: t.chart, kind: 'shimmer', gain: 0.35},
    {f: t.shape, kind: 'shimmer', gain: 0.5, pitch: 1.2},
    // the mark build, the iris + a soft landing
    ...[0, 1, 2].map((i) => ({f: t.slats + i * 6, kind: 'tick' as const, gain: 0.35, pitch: 0.9 + 0.12 * i})),
    {f: t.iris - 20, kind: 'reverse', gain: 0.6, dur: 20},
    {f: t.iris + 38, kind: 'ring', gain: 0.45, pitch: 0.7},
    {f: t.shine + 6, kind: 'sparkle', gain: 0.5},
  ];
  if (has.steps) cues.push({f: t.stepsIn, kind: 'tick', gain: 0.3}, {f: t.cut, kind: 'swoosh', gain: 0.4}, ...[0, 1, 2].map((i) => ({f: t.cut + 30 + i * 14, kind: 'tick' as const, gain: 0.3, pitch: 1 + 0.1 * i})), ...[0, 1, 2, 3, 4, 5].map((i) => ({f: t.assembly + 14 + i * 6, kind: 'tick' as const, gain: 0.3})));
  if (has.system) cues.push({f: t.sysIn, kind: 'tick', gain: 0.3}, ...[0, 1, 2, 3].map((i) => ({f: t.flow + i * 14, kind: 'pop' as const, gain: 0.35, pitch: 1 + 0.1 * i})), {f: t.strike, kind: 'zap', gain: 0.4, pitch: 1.4}, {f: t.grade, kind: 'whoosh', gain: 0.5, dur: 44, pitch: 0.7});
  if (has.fly) cues.push({f: t.fly1 - 2, kind: 'whoosh', gain: 0.7, dur: 46}, ...[0, 1, 2, 3, 4].map((i) => ({f: t.marks + i * 5, kind: 'tick' as const, gain: 0.3, pitch: 1 + 0.06 * i})), {f: t.layouts, kind: 'shimmer', gain: 0.35});
  if (has.form) cues.push({f: t.formIn, kind: 'swoosh', gain: 0.45}, ...[0, 1, 2, 3].map((i) => ({f: t.type + i * 7, kind: 'type' as const, gain: 0.4})), {f: t.found, kind: 'pop', gain: 0.5}, {f: t.outlineFly, kind: 'swoosh', gain: 0.4, pitch: 1.3}, {f: t.press, kind: 'pop', gain: 0.7, pitch: 0.9}, {f: t.confirm, kind: 'check', gain: 0.7}, {f: t.collapse, kind: 'whoosh', gain: 0.5, dur: 15});
  return {bpm: p.bpm, offsetF: p.offsetF, fps: 60, total: p.total, sections, cues: cues.sort((a, b) => a.f - b.f)};
};

export const CUE_SHEET = makeCues(PLAN);
