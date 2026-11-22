/* T05 · the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs → JSON → tools/cue_synth.py — same vocabulary as T07).
   Derived from the plan, so any block order / BPM re-times the sound with the picture. R05's score (SPEC §1/§5): a
   FULL-BAND produced track (harmonic 73 %, 80–250 Hz heavy, centroid ≈ 2 kHz, 90–110 BPM, uncertain 89 BPM), a BREAKDOWN
   (top band thins) before the Click, then full energy; no separate SFX layer in R05 itself — accents come from the track.
   Films built on this kit are music-first with SFX added on the hinges: a soft pop per token, click + bloom whoosh, a burst shimmer,
   a list tick per step, a whip whoosh, typing ticks, a morph "gloop". The 3–4 structural hinges (state flip, rail start,
   morph) are on downbeats (plan.ts holds the previous block to put them there). Mix: −14 LUFS, TP ≤ −1 dBTP, LRA ≤ 3,
   centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %. Types mirror T07's cues.ts (templates stay self-contained). */
import {PLAN, Plan, RAIL, conveyorPops, railStarts, retypeTimes} from './plan';

export type CueKind = 'pluck' | 'whoosh' | 'swoosh' | 'zap' | 'flutter' | 'ring' | 'check' | 'tick' | 'type' | 'pop' | 'impact' | 'hit' | 'slam' | 'shimmer' | 'sparkle' | 'crackle' | 'reverse';
export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (p: Plan) => {
  const cues: Cue[] = [];
  const sections: Section[] = [{from: 0, to: p.total, kind: 'pulse'}];
  for (const b of p.blocks) {
    const s = b.start;
    const sp = b.spec;
    switch (sp.kind) {
      case 'opener':
        cues.push({f: s, kind: 'pop', gain: 0.5}, {f: s + 8, kind: 'shimmer', gain: 0.4});
        break;
      case 'pullBack':
        cues.push({f: s, kind: 'whoosh', gain: 0.6, dur: 56}, {f: s + 12, kind: 'pop', gain: 0.6, pitch: 1.1});
        break;
      case 'conveyor':
        conveyorPops(sp).forEach((at, i) => cues.push({f: s + at, kind: 'pop', gain: 0.4, pitch: 0.9 + 0.08 * (i % 4)}));
        break;
      case 'handOff':
        cues.push({f: s, kind: 'swoosh', gain: 0.6, pitch: 1.2});
        break;
      case 'click': {
        const flip = s + (sp.flipAt ?? 54);
        cues.push({f: flip - 20, kind: 'reverse', gain: 0.5, dur: 20}, {f: flip, kind: 'pop', gain: 0.9, pitch: 0.8}, {f: flip, kind: 'whoosh', gain: 0.5, dur: 28});
        // the breakdown before the click: the top band thins, then full energy returns ON the flip
        sections.push({from: Math.max(0, flip - 126), to: flip, kind: 'lite'});
        break;
      }
      case 'burst':
        cues.push({f: s + 4, kind: 'whoosh', gain: 0.6, dur: 44}, {f: s + 6, kind: 'shimmer', gain: 0.6});
        for (let i = 0; i < 11; i++) cues.push({f: s + 8 + i * 4, kind: 'tick', gain: 0.3, pitch: 1 + i * 0.03});
        break;
      case 'focusRail':
        railStarts(sp.steps ?? 8).forEach((at, i) => cues.push({f: s + at, kind: 'tick', gain: 0.45, pitch: 1 + 0.03 * (i % 4)}, {f: s + at + RAIL.midSwap, kind: 'pop', gain: 0.25, pitch: 1.3}));
        break;
      case 'planeToTile':
        cues.push({f: s, kind: 'impact', gain: 0.8}, {f: s + 26, kind: 'swoosh', gain: 0.5}, {f: s + 64, kind: 'whoosh', gain: 0.7, dur: 42, pitch: 1.1});
        break;
      case 'wreath':
        cues.push({f: s, kind: 'shimmer', gain: 0.5}, {f: s + 8, kind: 'sparkle', gain: 0.4});
        break;
      case 'gradientQuestion':
        cues.push({f: s, kind: 'whoosh', gain: 0.55, dur: 104, pitch: 0.8}, {f: s + 98, kind: 'pop', gain: 0.6}, {f: s + 98, kind: 'ring', gain: 0.4});
        break;
      case 'retype': {
        const T = retypeTimes(sp, p.rtl);
        const n = Math.round((T.delEnd - T.del0) / T.per);
        for (let i = 0; i < n; i++) cues.push({f: s + Math.round(T.del0 + i * T.per), kind: 'tick', gain: 0.35, pitch: 0.9});
        sp.typed.forEach((_, i) => cues.push({f: s + T.typeAt + i * T.word, kind: 'type', gain: 0.5}));
        cues.push({f: s + T.pillAt, kind: 'pop', gain: 0.6}, {f: s + T.arrowAt, kind: 'pop', gain: 0.6, pitch: 1.3});
        break;
      }
      case 'leanHold':
        cues.push({f: s, kind: 'reverse', gain: 0.5, dur: b.dur});
        break;
      case 'morphToMark':
        cues.push({f: s, kind: 'shimmer', gain: 0.7}, {f: s + 12, kind: 'pop', gain: 0.6, pitch: 0.7}, {f: s + 30, kind: 'ring', gain: 0.4, pitch: 0.8});
        break;
      case 'lockup':
        cues.push({f: s, kind: 'whoosh', gain: 0.6, dur: 46}, {f: s + 52, kind: 'shimmer', gain: 0.5}, {f: s + 76, kind: 'sparkle', gain: 0.4});
        break;
    }
  }
  sections.push({from: p.total - 30, to: p.total, kind: 'fade'});
  return {bpm: p.bpm, offsetF: p.offsetF, fps: 60, total: p.total, sections, cues: cues.sort((a, b) => a.f - b.f)};
};

export const CUE_SHEET = makeCues(PLAN);
