/* T01 · studio_reel — the NO-VO audio cue sheet (pure; tools/export-template-cues.mjs -> JSON -> tools/cue_synth.py).
   Everything is derived from the plan + scenes, so a new BPM/scene list re-times the sound with the picture.
   R01's measured score (SPEC §1/§4): 114.9 BPM trap/808 with a sidechain pump (64 % of the energy under 60 Hz) and a
   bright plucked arp; a LOW HIT on every cut (15 cuts -> 15 hits, 10/16 within +-2 f of a kick); a whoosh peaking 2 f
   before each cut; a soft click on each press; a tick on each counter landing; a riser INTO the logo, then the settle.
   Mix profile (no VO): -14 LUFS integrated +-0.5, true peak <= -1 dBTP, LRA <= 3, centroid >= 1.7 kHz, > 6 kHz >= 12 %.
   Sourcing ladder (references/templates.md): (1) ElevenLabs Music with the prompt "trap, 115 BPM, 4/4, 808 sub with
   sidechain pump, bright plucked arpeggio, low hit every 5 beats, riser into the last 6 beats, no vocals" + SFX per cue
   family — within the user's authorised spend only; (2) a licensed track the user picks (tools/music_analyze.py ->
   bpm/offsetF); (3) tools/cue_synth.py (free, deterministic, labelled SYNTHETIC). */
import {hasArabic} from '../../engine/ease';
import {T01_DEFAULTS} from './params';
import type {T01Props} from './params';
import {TM, makePlan, manifestoT, swapTimes} from './plan';

export type CueKind =
  | 'pluck'
  | 'whoosh'
  | 'swoosh'
  | 'zap'
  | 'flutter'
  | 'ring'
  | 'check'
  | 'tick'
  | 'type'
  | 'pop'
  | 'impact'
  | 'hit'
  | 'slam'
  | 'shimmer'
  | 'sparkle'
  | 'crackle'
  | 'reverse';

export type Cue = {f: number; kind: CueKind; gain?: number; dur?: number; pitch?: number};
/** pulse (kick on beats, 16th sub, 16th hats, clap 2/4) . riser (noise riser ENDING at `to`) . drone (sub drone + pad +
 *  air) . silence (one-sample gap before a hit) . fade (master fade) */
export type Section = {from: number; to: number; kind: 'intro' | 'riser' | 'pulse' | 'glide' | 'swell' | 'lite' | 'drone' | 'silence' | 'fade'};

export const makeCues = (P: Pick<T01Props, 'bpm' | 'offsetF' | 'dir' | 'scenes'>) => {
  const p = makePlan(P);
  const cues: Cue[] = [];
  const sections: Section[] = [];
  const lastA = p.starts[p.n - 1];
  sections.push({from: 0, to: Math.max(1, lastA - 46), kind: 'pulse'});
  // every cut: a whoosh that PEAKS 2 f before it + a low hit on it
  p.starts.forEach((a, i) => {
    if (i === 0) return;
    cues.push({f: a - 18, kind: 'whoosh', gain: 0.8, dur: 16});
    cues.push({f: a, kind: i === p.n - 1 ? 'slam' : 'hit', gain: i === p.n - 1 ? 1 : 0.7});
  });
  P.scenes.forEach((s, i) => {
    const a = p.starts[i];
    const L = p.lens[i];
    switch (s.kind) {
      case 'headline': {
        for (let w = 0; w < s.text.split(/\s+/).filter(Boolean).length; w++) cues.push({f: a + 6 + w * TM.headline.step, kind: 'tick', gain: 0.3, pitch: 1 + 0.06 * w});
        TM.headline.cursorAt.forEach((c) => cues.push({f: a + c, kind: 'pop', gain: 0.35, pitch: 1.3}));
        cues.push({f: a, kind: 'swoosh', gain: 0.6, pitch: 1.1});
        break;
      }
      case 'ui':
        cues.push({f: a + TM.ui.dragAt, kind: 'pop', gain: 0.5});
        cues.push({f: a + TM.ui.clickAt + 14, kind: 'tick', gain: 0.5, pitch: 1.2});
        break;
      case 'number': {
        const N = TM.number;
        cues.push({f: a + N.at, kind: 'whoosh', gain: 0.6, dur: 14});
        cues.push({f: a + N.at + 16, kind: 'tick', gain: 0.9, pitch: 0.9});
        cues.push({f: a + N.pillAt, kind: 'pop', gain: 0.6});
        cues.push({f: a + N.shrinkAt, kind: 'swoosh', gain: 0.6, pitch: 1.2});
        cues.push({f: a + N.cardAt + 4, kind: 'pop', gain: 0.6, pitch: 0.9});
        cues.push({f: a + N.bracketAt, kind: 'zap', gain: 0.4, pitch: 1.4});
        break;
      }
      case 'shape':
        TM.shape.pops.forEach((pt, j) => cues.push({f: a + pt, kind: 'pop', gain: 0.9, pitch: 0.8 + 0.25 * j}));
        for (let k = 0; k * Math.round(p.beat * TM.shape.chipBeats) < L; k++) cues.push({f: a + k * Math.round(p.beat * TM.shape.chipBeats), kind: 'tick', gain: 0.4});
        break;
      case 'form': {
        const F = TM.form;
        cues.push({f: a, kind: 'whoosh', gain: 0.8, dur: F.flyDur - 8});
        cues.push({f: a + F.flyDur, kind: 'shimmer', gain: 0.5});
        for (let k = 0; k < 6; k++) cues.push({f: a + F.dragAt + Math.round((k * F.dragDur) / 6), kind: 'tick', gain: 0.3, pitch: 1 + 0.1 * k});
        break;
      }
      case 'swap':
        swapTimes(s.names.length).forEach((t, k) => {
          cues.push({f: a + t, kind: 'tick', gain: 0.55, pitch: 1 + 0.07 * k});
          cues.push({f: a + t + 2, kind: 'pop', gain: 0.35, pitch: 1.3 + 0.05 * k});
        });
        break;
      case 'icons':
        for (let k = 0; k < 8; k++) cues.push({f: a + TM.icons.burstAt + k * TM.icons.step, kind: 'pop', gain: 0.45, pitch: 0.9 + 0.08 * k});
        break;
      case 'prompt': {
        const T = TM.prompt;
        if (hasArabic(s.text)) s.text.split(/\s+/).filter(Boolean).forEach((_, k) => cues.push({f: a + T.typeAt + k * 6, kind: 'type', gain: 0.45}));
        else for (let k = 0; k < Math.min(40, Math.ceil(s.text.length / 2)); k++) cues.push({f: a + T.typeAt + k * 2, kind: 'type', gain: 0.4});
        cues.push({f: a + T.zoomAt - 2, kind: 'whoosh', gain: 0.9, dur: 12});
        cues.push({f: a + T.pressAt, kind: 'pop', gain: 0.9, pitch: 0.9});
        cues.push({f: a + T.pressAt + 1, kind: 'ring', gain: 0.5, pitch: 1.2});
        break;
      }
      case 'object':
        cues.push({f: a, kind: 'whoosh', gain: 0.8, dur: TM.object.approachDur});
        cues.push({f: a + TM.object.rotAt, kind: 'shimmer', gain: 0.55});
        cues.push({f: a + TM.object.rotAt + TM.object.rotDur, kind: 'ring', gain: 0.5, pitch: 0.9});
        break;
      case 'manifesto': {
        const M = manifestoT(L);
        cues.push({f: a + M.ins1, kind: 'pop', gain: 0.7});
        cues.push({f: a + M.ins2, kind: 'pop', gain: 0.7, pitch: 1.15});
        cues.push({f: a + M.goo, kind: 'flutter', gain: 0.7});
        cues.push({f: a + M.goo + 2, kind: 'pop', gain: 0.6, pitch: 0.8});
        break;
      }
      case 'button': {
        const B = TM.button;
        cues.push({f: a + B.cursorAt, kind: 'swoosh', gain: 0.6, pitch: 1.3});
        cues.push({f: a + B.clickAt, kind: 'pop', gain: 1, pitch: 1.1});
        cues.push({f: a + B.clickAt + B.glowPeak, kind: 'sparkle', gain: 0.6});
        for (let k = 0; k < Math.min(24, s.mono.length); k++) cues.push({f: a + B.clickAt + 8 + k, kind: 'type', gain: 0.3});
        break;
      }
      case 'logo':
        cues.push({f: a + TM.logo.taglineAt, kind: 'shimmer', gain: 0.55});
        cues.push({f: a + TM.logo.taglineAt + 30, kind: 'sparkle', gain: 0.4});
        cues.push({f: a + 9, kind: 'sparkle', gain: 0.6});
        break;
    }
  });
  sections.push({from: Math.max(0, lastA - 46), to: lastA, kind: 'riser'});
  sections.push({from: Math.max(0, lastA - 1), to: lastA, kind: 'silence'});
  sections.push({from: lastA, to: p.total, kind: 'drone'});
  sections.push({from: Math.max(0, p.total - 30), to: p.total, kind: 'fade'});
  return {bpm: P.bpm, offsetF: P.offsetF, fps: 60, total: p.total, sections, cues: cues.sort((x, y) => x.f - y.f)};
};

export const CUE_SHEET = makeCues(T01_DEFAULTS);
