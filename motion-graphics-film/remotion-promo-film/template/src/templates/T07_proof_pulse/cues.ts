/* T07 · proof_pulse — the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs → JSON → tools/cue_synth.py).
   Everything is derived from the plan, so a new BPM re-times the sound with the picture. R07's measured score
   (SPEC §1/§5): 120 BPM synth; sparse plucked stabs 0–2.5 s; a noise riser INTO the tool panel (2.4–2.6 s); a 16th
   sub/kick pulse from the UI act to the climax (2.6–13 s); upward pitch glides under the two progress bars; one
   transient per proof item (every 60 f) with a DIFFERENT timbre per transition; a noise swell into the climax;
   one-sample silence then a big sub impact on the logo, a sustained sub drone and a 0.5 s fade.
   Mix profile (no VO): −14 LUFS integrated ±0.5, true peak ≤ −1 dBTP, LRA ≤ 2, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %. */
import {PLAN, Plan} from './plan';

export type CueKind =
  | 'pluck' // tonal stab (intro motif)
  | 'whoosh' // band-passed noise sweep (dissolves, zoom-defocus, pull-back)
  | 'swoosh' // faster, brighter whoosh (swings, slides)
  | 'zap' // light-bar: fast falling sine + fizz
  | 'flutter' // scatter: fluttering noise grains
  | 'ring' // shock ring: glassy two-partial ping
  | 'check' // tool check: two-tone ding
  | 'tick' // UI tick (accordion, counter)
  | 'type' // key tick (one per typed unit)
  | 'pop' // pill/badge pop
  | 'impact' // stamp slam: thump + crack + short tail
  | 'hit' // climax hit: bigger impact + shimmer
  | 'slam' // logo: huge sub impact with a long tail
  | 'shimmer' // airy high sparkle (type blooms, morphs)
  | 'sparkle' // tiny glints (sheen, sparks)
  | 'crackle' // confetti crackle over `dur`
  | 'reverse'; // reversed swell INTO the next cue (ends at f + dur)

export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
/** score sections: intro (plucks + pad + 8th hats), riser (noise riser ENDING at `to`), pulse (kick on beats, 16th sub,
 *  16th hats, clap 2/4), glide (upward pitch glide), swell (noise swell ending at `to`), lite (half-time groove),
 *  drone (sub drone + pad + air), silence (one-sample gap before a hit), fade (master fade) */
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (p: Plan) => {
  const {t} = p;
  const sections: Section[] = [
    {from: 0, to: t.panel + 3, kind: 'intro'},
    {from: t.panel - 9, to: t.panel + 3, kind: 'riser'},
    {from: t.panel + 9, to: t.gold, kind: 'pulse'},
    {from: t.bar1, to: t.bar1 + 47, kind: 'glide'},
    {from: t.bar2, to: t.bar2 + 40, kind: 'glide'},
    {from: t.best + 4, to: t.gold, kind: 'swell'},
    {from: t.gold, to: t.implode, kind: 'lite'},
    {from: t.logo - 1, to: t.logo, kind: 'silence'},
    {from: t.logo, to: t.end, kind: 'drone'},
    {from: t.end - 30, to: t.end, kind: 'fade'},
  ];
  const cues: Cue[] = [
    {f: t.ring0, kind: 'ring', gain: 0.8},
    {f: t.reveal, kind: 'whoosh', gain: 0.7, dur: 26},
    {f: t.head1, kind: 'shimmer', gain: 0.7},
    ...[0, 1, 2].map((i) => ({f: t.head2 + Math.round(i * 2.5), kind: 'tick' as const, gain: 0.35})),
    {f: t.panel, kind: 'whoosh', gain: 0.8, dur: 20},
    {f: t.panel + 10, kind: 'ring', gain: 0.5, pitch: 1.3},
    ...Array.from({length: 26}, (_, i) => ({f: t.type + i * 2 - (i % 3 === 2 ? 1 : 0), kind: 'type' as const, gain: 0.45})),
    {f: t.send, kind: 'pop', gain: 0.6},
    {f: t.tool1, kind: 'tick', gain: 0.5},
    {f: t.exp1, kind: 'tick', gain: 0.5, pitch: 1.2},
    {f: t.check1, kind: 'check', gain: 0.7},
    {f: t.col1, kind: 'tick', gain: 0.4, pitch: 0.9},
    {f: t.tool2, kind: 'tick', gain: 0.5},
    {f: t.exp2, kind: 'tick', gain: 0.5, pitch: 1.2},
    {f: t.check2, kind: 'check', gain: 0.7, pitch: 1.12},
    {f: t.filter, kind: 'whoosh', gain: 0.8, dur: 14},
    ...Array.from({length: 12}, (_, i) => ({f: t.count + i * 2, kind: 'tick' as const, gain: 0.4, pitch: 1.4 - i * 0.03})),
    {f: t.kept, kind: 'shimmer', gain: 0.6},
    {f: t.item1, kind: 'swoosh', gain: 0.8, pitch: 1.2},
    {f: t.item1 + 4, kind: 'ring', gain: 0.6, pitch: 0.8},
    {f: t.stamp - 8, kind: 'reverse', gain: 0.6, dur: 8},
    {f: t.land, kind: 'impact', gain: 1},
    // one transient per item, a different timbre per transition
    {f: t.item2 - 5, kind: 'whoosh', gain: 0.9, dur: 10},
    {f: t.item2, kind: 'ring', gain: 0.7},
    {f: t.item3 - 6, kind: 'swoosh', gain: 0.7, pitch: 1.4},
    {f: t.item3 - 1, kind: 'zap', gain: 0.9},
    {f: t.item4 - 6, kind: 'swoosh', gain: 0.9, pitch: 0.9},
    {f: t.item4, kind: 'ring', gain: 0.6, pitch: 1.2},
    {f: t.item5 - 4, kind: 'swoosh', gain: 0.8, pitch: 1.1},
    {f: t.item5 + 2, kind: 'flutter', gain: 0.9},
    {f: t.best - 4, kind: 'whoosh', gain: 0.7, dur: 12},
    {f: t.gold, kind: 'hit', gain: 1},
    {f: t.gold + 2, kind: 'pop', gain: 0.7, pitch: 1.3},
    {f: t.gold + 5, kind: 'crackle', gain: 0.8, dur: 60},
    {f: t.gold + 20, kind: 'sparkle', gain: 0.5},
    {f: t.gold + 35, kind: 'sparkle', gain: 0.5},
    {f: t.gold + 47, kind: 'sparkle', gain: 0.5},
    {f: t.compat - 3, kind: 'whoosh', gain: 0.8, dur: 12},
    ...[0, 1, 2].map((i) => ({f: t.compat + 2 + i * 14, kind: 'swoosh' as const, gain: 0.7, pitch: 0.8 + 0.12 * i})),
    {f: t.compat + 4, kind: 'shimmer', gain: 0.5},
    {f: t.compat + 32, kind: 'shimmer', gain: 0.5},
    {f: t.sweep, kind: 'zap', gain: 0.6, pitch: 1.3},
    {f: t.implode - 14, kind: 'reverse', gain: 1, dur: 21},
    {f: t.logo, kind: 'slam', gain: 1},
    {f: t.logo + 9, kind: 'sparkle', gain: 0.6},
    {f: t.tagline, kind: 'shimmer', gain: 0.55},
    {f: t.cta, kind: 'pop', gain: 0.8},
    {f: t.shine, kind: 'sparkle', gain: 0.6},
    {f: t.shine + 44, kind: 'sparkle', gain: 0.4},
  ];
  return {bpm: p.bpm, offsetF: p.offsetF, fps: 60, total: p.total, sections, cues: cues.sort((a, b) => a.f - b.f)};
};

export const CUE_SHEET = makeCues(PLAN);
