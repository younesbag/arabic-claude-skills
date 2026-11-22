/* T08 · soft_launch — the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs → JSON → tools/cue_synth.py).
   Everything is derived from the plan, so a new BPM re-times the sound with the picture. R08's measured score (SPEC
   §1): a bright melodic pop/electronic bed at 120 BPM (centroid ≈ 2.4 kHz, > 6 kHz share 14.5 %), plucked lead
   500–1300 Hz, two rising whooshes (≈ 7.0 s and ≈ 9.1 s = the flood and the chat scroll), no drop; it clipped at
   0.0 dBTP — ours must not. SFX (the toys of the film): key ticks, a caret "tink" on the match-cut, a swish on the roll,
   a cartoon tick/boing per toss and catch, the flood whoosh, a carousel whirr that decays with the pan, bubble pops,
   the click.
   Mix profile (no VO): −14 LUFS integrated ±0.5, true peak ≤ −1 dBTP, LRA ≤ 3, centroid ≥ 1.7 kHz (target 2.4 k),
   > 6 kHz ≥ 12 %. The `CueKind` names are the set tools/cue_synth.py renders. */
import {FLOOD_DUR, LINE_STAGGER, PLAN, Plan, ROLL_OUT, WORD_EVERY} from './plan';

export type CueKind = 'pluck' | 'whoosh' | 'swoosh' | 'zap' | 'flutter' | 'ring' | 'check' | 'tick' | 'type' | 'pop' | 'impact' | 'hit' | 'slam' | 'shimmer' | 'sparkle' | 'crackle' | 'reverse';
export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (p: Plan) => {
  const {t, tosses} = p;
  const sections: Section[] = [
    {from: 0, to: t.caretCut, kind: 'intro'},
    {from: t.caretCut, to: t.flood - 24, kind: 'lite'},
    {from: t.flood - 24, to: t.flood, kind: 'riser'}, // the whoosh INTO the flood ends ON the hinge
    {from: t.flood, to: t.line1, kind: 'pulse'},
    {from: t.line1, to: t.end, kind: 'lite'},
    {from: t.end - 30, to: t.end, kind: 'fade'},
  ];
  const cues: Cue[] = [
    // key ticks under the prompt (0.75 chars/f → a tick every 2 f, skipping every third so it reads as typing)
    ...Array.from({length: Math.floor((t.caretCut - 10) / 2)}, (_, i) => ({f: i * 2 - (i % 3 === 2 ? 1 : 0) + 1, kind: 'type' as const, gain: 0.3})),
    {f: t.caretCut, kind: 'ring', gain: 0.75, pitch: 1.7}, // caret "tink" on the match-cut
    ...[0, 1, 2].map((i) => ({f: t.kw0 + i * WORD_EVERY, kind: 'pop' as const, gain: 0.6, pitch: 0.9 + 0.15 * i})),
    {f: t.rollCut - ROLL_OUT, kind: 'swoosh', gain: 0.85, pitch: 1.0}, // swish on the roll
    {f: t.rollCut, kind: 'pop', gain: 0.7, pitch: 0.7},
    {f: t.rollCut + 20, kind: 'ring', gain: 0.4, pitch: 0.8}, // the +8.4° overshoot
    {f: t.status, kind: 'shimmer', gain: 0.35},
    ...tosses.flatMap((o, i) => [
      {f: o.at, kind: 'tick' as const, gain: 0.35, pitch: 1.2 + 0.05 * (i % 4)},
      {f: o.land, kind: 'pop' as const, gain: 0.4, pitch: 0.8 + 0.06 * (i % 4)},
    ]),
    {f: t.flood - 14, kind: 'reverse', gain: 0.8, dur: 14},
    {f: t.flood, kind: 'whoosh', gain: 0.95, dur: 12},
    {f: t.flood + FLOOD_DUR, kind: 'shimmer', gain: 0.5},
    {f: t.pan, kind: 'swoosh', gain: 1, pitch: 1.3}, // carousel whirr: a bright swish + a long decaying whoosh
    {f: t.pan, kind: 'whoosh', gain: 0.6, dur: 45},
    {f: t.cardRise, kind: 'pop', gain: 0.8, pitch: 1.0},
    ...[0, 1, 2, 3, 4].map((i) => ({f: t.bub0 + i * 8, kind: 'pop' as const, gain: 0.5, pitch: 1.0 + 0.1 * (i % 3)})),
    {f: t.cardRise + 30, kind: 'whoosh', gain: 0.4, dur: 30}, // the chat scroll
    {f: t.press, kind: 'tick', gain: 1, pitch: 1.1}, // the click
    {f: t.press + 3, kind: 'pop', gain: 0.5, pitch: 1.5},
    ...[0, 1, 2, 3, 4].map((i) => ({f: t.line1 + Math.round(i * LINE_STAGGER), kind: 'tick' as const, gain: 0.18, pitch: 1.6})),
    {f: t.line2, kind: 'whoosh', gain: 0.3, dur: 12},
    {f: t.url, kind: 'sparkle', gain: 0.5},
    {f: t.url + 12, kind: 'sparkle', gain: 0.35, pitch: 1.2},
  ];
  return {bpm: p.bpm, offsetF: p.offsetF, fps: 60, total: p.total, sections, cues: cues.sort((a, b) => a.f - b.f)};
};

export const CUE_SHEET = makeCues(PLAN);
