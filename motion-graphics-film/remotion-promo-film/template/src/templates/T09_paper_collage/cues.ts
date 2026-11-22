/* T09 · paper_collage — the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs → JSON → tools/cue_synth.py).
   R09's sound is a light acoustic/ukulele-pop bed (117 BPM by HPSS, steady 100–220 Hz body) UNDER the voice, with SFX as
   the rhythm: pops/clicks on sticker entrances, a rising whistle during the chat pile-up (≈ 6–10.5 s), a descending slide
   whistle on the fail state (≈ 27.5–29 s), paper tears (≈ 11 s, ≈ 39.4 s), confetti (≈ 30.3 s, ≈ 49.5 s) and NEAR-SILENT
   gaps at the cut breaths (11.2 s, 30.0 s). Without the voice the SFX ARE the score: every cue sits on the 8th grid (15 f
   at 120 BPM = R09's 0.25 s, mean error 9.5 ms) — the plan's events already are grid frames, so cues = plan frames.
   Rule (R09 SPEC §8): the +0.2 s (12 f) "after the transient" lag is for SFX-led pops only; the picture pop PEAKS ≈ +12 f
   after its start (POPC spring) while the sound is a 3–4 f click on the grid — if a judge hears a pop BEFORE its picture,
   add +12 to those `pop` cues here (one line) rather than moving the picture off the grid.
   Mix profile (no VO): −14 LUFS integrated ±0.5, true peak ≤ −1 dBTP, LRA ≤ 3 LU, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %
   (R09: −14.2 LUFS, 15.8 % > 6 kHz). The `CueKind` names are the set tools/cue_synth.py renders. */
import {PLAN, Plan, SCISSORS_DUR} from './plan';

export type CueKind = 'pluck' | 'whoosh' | 'swoosh' | 'zap' | 'flutter' | 'ring' | 'check' | 'tick' | 'type' | 'pop' | 'impact' | 'hit' | 'slam' | 'shimmer' | 'sparkle' | 'crackle' | 'reverse';
export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (p: Plan) => {
  const {t, e, b, slips} = p;
  const sections: Section[] = [
    {from: 0, to: t.s4, kind: 'lite'},
    {from: t.msg0, to: t.tear, kind: 'glide'}, // the rising whistle under the chat pile-up
    {from: t.s4, to: t.tear, kind: 'pulse'},
    {from: t.tear, to: t.torn, kind: 'lite'},
    {from: t.torn + 8, to: t.end, kind: 'silence'}, // the deliberate breath before the end card
    {from: t.end, to: p.total, kind: 'lite'},
  ];
  const cues: Cue[] = [
    {f: t.hero, kind: 'swoosh', gain: 0.6, pitch: 0.9},
    {f: t.idea, kind: 'pop', gain: 0.8, pitch: 1.3},
    {f: t.ideaNote, kind: 'flutter', gain: 0.25}, // pencil under the idea word
    {f: t.s2, kind: 'swoosh', gain: 0.7, pitch: 1.1},
    {f: t.note, kind: 'flutter', gain: 0.3, dur: 24}, // pencil scribble under the handwriting
    {f: t.dice, kind: 'pop', gain: 0.8, pitch: 1.0},
    ...[0, 1, 2].map((i) => ({f: e(14 + i), kind: 'pop' as const, gain: 0.6, pitch: 1.2 + 0.1 * i})),
    {f: t.s4, kind: 'impact', gain: 0.6, pitch: 1.4}, // pose swap
    ...Array.from({length: 7}, (_, i) => ({f: t.badge0 + i * 10, kind: 'tick' as const, gain: 0.3, pitch: 1.0 + 0.06 * i})),
    ...slips.map((s, i) => ({f: s.at, kind: 'pop' as const, gain: 0.55, pitch: 0.9 + 0.05 * (i % 5)})),
    ...t.q.map((f) => ({f, kind: 'pop' as const, gain: 0.7, pitch: 1.5})),
    ...[0, 1, 2].map((i) => ({f: t.scissors + i * Math.round(SCISSORS_DUR / 3), kind: 'tick' as const, gain: 0.6, pitch: 1.9})), // the snips
    {f: t.tear, kind: 'whoosh', gain: 0.9, dur: 30},
    {f: t.tear, kind: 'crackle', gain: 0.8, dur: 36}, // the paper tear
    {f: t.ellipse, kind: 'flutter', gain: 0.35, dur: 80}, // chalk ellipse draws itself
    ...[0, 1, 2, 3].map((i) => ({f: t.ellipse + 40 + i * 12, kind: 'sparkle' as const, gain: 0.35})),
    {f: t.logo, kind: 'hit', gain: 1},
    {f: t.logo + 6, kind: 'shimmer', gain: 0.5},
    {f: t.rulePan, kind: 'swoosh', gain: 0.8, pitch: 0.8},
    {f: t.card, kind: 'pop', gain: 0.8, pitch: 0.9},
    {f: t.card + 10, kind: 'swoosh', gain: 0.4, pitch: 0.6}, // the tape rip
    ...[0, 1, 2, 3].map((i) => ({f: e(47 + i), kind: 'flutter' as const, gain: 0.25, dur: 20})), // slots drawing on
    ...[0, 1, 2].map((i) => ({f: e(51 + i), kind: 'pop' as const, gain: 0.6, pitch: 1.1 + 0.1 * i})),
    {f: t.red, kind: 'zap', gain: 0.7, pitch: 0.7}, // the fail-state slide whistle, going DOWN
    {f: t.stamp1, kind: 'impact', gain: 1},
    {f: t.yellow, kind: 'tick', gain: 0.5, pitch: 1.2},
    {f: t.green, kind: 'check', gain: 0.8},
    {f: t.stamp2, kind: 'impact', gain: 1, pitch: 1.1},
    {f: t.stamp2, kind: 'crackle', gain: 0.8, dur: 60}, // confetti
    {f: t.sheet, kind: 'swoosh', gain: 0.9, pitch: 1.0},
    ...Array.from({length: 7}, (_, i) => ({f: e(63 + i), kind: 'pop' as const, gain: 0.6, pitch: 1.0 + 0.07 * i})),
    {f: t.torn, kind: 'whoosh', gain: 0.8, dur: 12}, // the torn-edge rise, then the near-silent breath
    {f: t.end, kind: 'slam', gain: 1},
    {f: t.end + 4, kind: 'crackle', gain: 0.5, dur: 24},
    {f: t.hero2, kind: 'swoosh', gain: 0.6, pitch: 0.9},
    ...[0, 1, 2].map((i) => ({f: b(39 + i), kind: 'pop' as const, gain: 0.8, pitch: 1.0 + 0.15 * i})),
    {f: t.done, kind: 'check', gain: 0.7, pitch: 1.1},
    {f: t.cta, kind: 'pop', gain: 0.9, pitch: 0.9},
    {f: t.seal, kind: 'sparkle', gain: 0.6},
    {f: t.url, kind: 'pop', gain: 0.6, pitch: 1.2},
    {f: t.url + 6, kind: 'flutter', gain: 0.3, dur: 20},
    ...[0, 1, 2].map((i) => ({f: t.avatars + i * 8, kind: 'pop' as const, gain: 0.5, pitch: 1.3 + 0.1 * i})),
    {f: t.tap, kind: 'tick', gain: 1, pitch: 1.1},
    {f: t.tap, kind: 'crackle', gain: 0.8, dur: 60},
  ];
  // R09 cue discipline: EVERY onset snaps to the 8th grid (15 f at 120 BPM); coincident cues of one kind collapse into one
  const seen = new Set<string>();
  const snapped = cues
    .map((c) => ({...c, f: p.G.quantise(c.f, 2)}))
    .filter((c) => {
      const k = `${c.kind}|${c.f}|${c.pitch ?? 1}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  return {bpm: p.bpm, offsetF: p.offsetF, fps: 60, total: p.total, sections, cues: snapped.sort((a, c) => a.f - c.f)};
};

export const CUE_SHEET = makeCues(PLAN);
