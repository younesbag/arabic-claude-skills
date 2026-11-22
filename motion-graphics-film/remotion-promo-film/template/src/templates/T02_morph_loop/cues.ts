/* T02 · morph_loop — the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs -> JSON -> tools/cue_synth.py).
   R02's measured score (SPEC §1/§4): 120 BPM four-on-the-floor with 808 SUB DROPS at bar starts (pitch-falling sub
   tails), plucky synth chords on 8ths, high glass "plink" tones on UI events (tap, toggles — each on its 8th), a
   broadband swish on the chart smear, a soft pop per split/merge, a NOTIFICATION LADDER (rising plinks) over f800-870;
   constant loop energy (-13 LUFS, LRA 0.8). The music must be LOOP-SEAMLESS (starts and ends on the downbeat, no
   intro/outro/fade). Everything is derived from the plan, so a new BPM re-times the sound with the picture.
   Mix profile (no VO): -14 LUFS integrated +-0.5, true peak <= -1 dBTP, LRA <= 1.5, centroid >= 1.7 kHz, > 6 kHz >= 12 %.
   Sourcing ladder (references/templates.md): (1) ElevenLabs Music "house, 120 BPM, 4/4, four-on-the-floor kick, 808 sub
   drop on every bar, plucky chord stabs on 8th notes, seamless loop, 16 s, no vocals" + SFX for the glass plinks —
   within the user's authorised spend only; (2) a licensed loop the user picks (tools/music_analyze.py -> bpm/offsetF);
   (3) tools/cue_synth.py (free, deterministic, SYNTHETIC). */
import {hasArabic} from '../../engine/ease';
import {T02_DEFAULTS} from './params';
import type {T02Props} from './params';
import {BAR_OFFS, makePlan} from './plan';

export type CueKind = 'pluck' | 'whoosh' | 'swoosh' | 'zap' | 'flutter' | 'ring' | 'check' | 'tick' | 'type' | 'pop' | 'impact' | 'hit' | 'slam' | 'shimmer' | 'sparkle' | 'crackle' | 'reverse';
export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

/** chord roots per bar (a 4-chord loop, pitch multipliers) for the 8th-note plucks */
const CHORD = [1, 0.89, 1.12, 0.94];
const ARP = [1, 1.5, 1.25, 1.5, 1.33, 1.5, 1.25, 1.5];

export const makeCues = (P: Pick<T02Props, 'bpm' | 'offsetF' | 'states'>) => {
  const p = makePlan(P.bpm, P.offsetF);
  const {t, E, bar} = p;
  const cues: Cue[] = [];
  // 808 sub drop on every bar start + plucky 8th-note chords (the harmonic bed)
  for (let k = 0; k < 8; k++) {
    cues.push({f: bar(k), kind: 'hit', gain: 0.6});
    for (let j = 0; j < 8; j++) cues.push({f: E(k * 8 + j), kind: 'pluck', gain: 0.3, pitch: CHORD[k % 4] * ARP[j]});
  }
  // ch1
  cues.push({f: t.birth, kind: 'pop', gain: 0.8, pitch: 1.2});
  cues.push({f: t.birth + 2, kind: 'shimmer', gain: 0.4});
  cues.push({f: t.split, kind: 'pop', gain: 0.8});
  [0, 1, 2].forEach((i) => cues.push({f: t.icons + i * 4, kind: 'tick', gain: 0.4, pitch: 1 + 0.15 * i}));
  cues.push({f: t.tap, kind: 'ring', gain: 0.8, pitch: 1.3});
  cues.push({f: t.tap + 2, kind: 'sparkle', gain: 0.5});
  cues.push({f: t.swap, kind: 'tick', gain: 0.5, pitch: 0.9});
  cues.push({f: t.merge, kind: 'pop', gain: 0.7, pitch: 0.8});
  cues.push({f: t.capsule, kind: 'swoosh', gain: 0.5, pitch: 1.1});
  // ch2
  cues.push({f: t.expand, kind: 'whoosh', gain: 0.7, dur: 24});
  cues.push({f: t.playPause, kind: 'tick', gain: 0.5});
  cues.push({f: t.track, kind: 'swoosh', gain: 0.6, pitch: 1.2});
  cues.push({f: t.collapse, kind: 'whoosh', gain: 0.6, dur: 14, pitch: 0.8});
  // ch3
  t.roll.forEach((f, i) => cues.push({f, kind: 'swoosh', gain: 0.7, pitch: 0.9 + 0.12 * i}));
  cues.push({f: t.bend, kind: 'shimmer', gain: 0.5});
  // ch4
  cues.push({f: t.inflate, kind: 'pop', gain: 0.8, pitch: 0.7});
  cues.push({f: t.split6, kind: 'pop', gain: 0.6, pitch: 1.1});
  t.toggles.forEach((f, i) => cues.push({f, kind: 'ring', gain: 0.6, pitch: 1 + 0.12 * i}));
  cues.push({f: t.melt, kind: 'flutter', gain: 0.7});
  cues.push({f: t.wobble, kind: 'pop', gain: 0.5, pitch: 0.8});
  // ch5
  cues.push({f: t.tabBar, kind: 'tick', gain: 0.5});
  t.hops.forEach((f, i) => {
    cues.push({f, kind: 'swoosh', gain: 0.5, pitch: 1.3});
    cues.push({f: f + 4, kind: 'tick', gain: 0.4, pitch: 1.1 + 0.1 * i});
  });
  cues.push({f: t.expandBar, kind: 'whoosh', gain: 0.7, dur: 12});
  // ch6
  BAR_OFFS.forEach((o, i) => cues.push({f: t.bars + o, kind: 'tick', gain: 0.35, pitch: 1 + 0.06 * i}));
  for (let i = 0; i < 10; i++) cues.push({f: t.counter + i * 5, kind: 'tick', gain: 0.25, pitch: 1.3 + 0.03 * i});
  cues.push({f: t.glare, kind: 'sparkle', gain: 0.5});
  t.tips.forEach((f, i) => cues.push({f, kind: 'ring', gain: 0.5, pitch: 1.1 + 0.1 * i}));
  cues.push({f: t.smear, kind: 'swoosh', gain: 1, pitch: 0.8}); // the broadband swish on the chart smear
  // ch7
  cues.push({f: t.fieldIn, kind: 'swoosh', gain: 0.6, pitch: 1.4});
  const q = P.states.search.query;
  const units = hasArabic(q) ? q.split(/\s+/).filter(Boolean).length : Array.from(q).length;
  const per = hasArabic(q) ? 6 : 3;
  for (let i = 0; i < units; i++) cues.push({f: t.typing + i * per, kind: 'type', gain: 0.45});
  cues.push({f: t.panel, kind: 'pop', gain: 0.6});
  t.hl.forEach((f, i) => cues.push({f, kind: 'tick', gain: 0.5, pitch: i === 2 ? 1.3 : 1}));
  cues.push({f: t.enter, kind: 'pop', gain: 0.7, pitch: 1.2});
  cues.push({f: t.enter + 1, kind: 'ring', gain: 0.5, pitch: 1.4});
  // ch8 — the notification ladder (rising plinks over f800-870)
  [t.notif, t.drops[0], t.drops[1], t.drops[2], t.melt2].forEach((f, i) => cues.push({f, kind: 'ring', gain: 0.65, pitch: 1 + 0.2 * i}));
  cues.push({f: t.melt2 + 6, kind: 'flutter', gain: 0.6});
  cues.push({f: t.shrink, kind: 'pop', gain: 0.6, pitch: 1.4});
  cues.push({f: t.title, kind: 'shimmer', gain: 0.6});
  cues.push({f: t.title + 18, kind: 'sparkle', gain: 0.4});
  cues.push({f: t.rollOut, kind: 'whoosh', gain: 0.6, dur: 20});
  cues.push({f: t.point + 2, kind: 'pop', gain: 0.4, pitch: 1.8});
  // one section: four-on-the-floor kick, 16th sub, hats, clap 2/4 for the whole loop — no intro, drone or fade
  const sections: Section[] = [{from: 0, to: p.total, kind: 'pulse'}];
  return {bpm: P.bpm, offsetF: P.offsetF, fps: 60, total: p.total, loop: true, sections, cues: cues.sort((a, b) => a.f - b.f)};
};

export const CUE_SHEET = makeCues(T02_DEFAULTS);
