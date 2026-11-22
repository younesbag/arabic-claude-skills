/* T03 — the audio cue sheet for a NO-VO film (pure). Music + designed SFX, every hit on the grid the picture uses.
   R03 (SPEC §1/§4): 128 BPM; intro 0–1.9 s = sparse plucks on the 8ths + a kick per beat; the DROP on beat 4 (sub
   + pad + full kit); risers (0.3–0.4 s) whose tails END on the stat landings; a 3-frame SILENCE right before the
   final impact on beat 28; an outro chord decaying under the end card. −14 LUFS integrated, LRA ≤ 1.5.
     node tools/export-grid-cues.mjs --entry src/templates/T03_beat_showreel/cues.ts --out out/t03_cues.json
     python tools/synth_grid.py out/t03_cues.json --out audio/t03   (or ElevenLabs Music + SFX: templates.md › T03) */
import {capAt, slotAt} from './motion';
import {T03Params, T03_REBUILD} from './params';
import {buildTimeline} from './timeline';

/** SFX families the synth (or an ElevenLabs SFX prompt per family) provides */
export type CueKind = 'glitch' | 'zap' | 'boom' | 'shimmer' | 'whoosh' | 'thump' | 'tick' | 'pop' | 'blip' | 'impact' | 'riser' | 'click' | 'sparkle' | 'swoosh';
export type Cue = {f: number; kind: CueKind; gain: number; len?: number};

export const cueSheet = (p: T03Params, fps = 60) => {
  const T = buildTimeline({bpm: p.bpm, offsetF: p.offsetF}, fps);
  const {E, b} = T;
  const hits: Cue[] = [];
  const add = (f: number, kind: CueKind, gain = 1, len?: number) => hits.push({f: Math.round(f), kind, gain, len});
  // hook: a glitch tick on every punch (on its beat), a soft blip on each counter tick (8ths)
  [0, 1, 2, 3].forEach((i) => add(i === 0 ? 0 : b(i), 'glitch', i === 0 ? 0.7 : 0.9));
  E.counts.forEach((c) => add(c, 'blip', 0.5));
  add(E.crt, 'zap', 0.9);
  // the drop
  add(E.drop, 'boom', 1);
  add(E.drop, 'shimmer', 0.7);
  add(E.logo + 2, 'sparkle', 0.4);
  add(E.wordmark, 'swoosh', 0.5, 14);
  add(E.glint, 'sparkle', 0.45);
  // whip-zoom: the whoosh PEAKS on the fill (the end of the whip), the iris opens on the beat
  add(E.iris - 2, 'whoosh', 0.95, 18);
  add(E.iris, 'pop', 0.5);
  add(b(9), 'thump', 0.9); // the hero lands
  capWordsCue(add, E.cap1, p.captions[0]);
  add(E.morph + 4, 'swoosh', 0.8, 14);
  // typing: soft ticks every 3 f while the draft types (≤ 60 ticks)
  for (let k = 0; k < 24; k++) add(E.type + k * 3, 'tick', 0.18);
  add(E.cal - 2, 'whoosh', 0.55, 16);
  p.calendar.slots.forEach((_, i) => add(slotAt(T, i), 'tick', 0.32));
  add(E.tilt + 4, 'swoosh', 0.7, 20);
  p.bars.forEach((_, i) => add(E.bars + Math.round(i * 3.75), 'thump', 0.38));
  add(E.trend, 'shimmer', 0.45);
  add(E.push, 'riser', 0.8, E.white - E.push);
  add(E.white, 'impact', 1);
  // stats: tick cascades under the reels, risers ENDING on each landing
  E.stats.forEach((at, k) => {
    const land = at + E.statDur[k];
    for (let f = at; f < land; f += 2) add(f, 'tick', 0.22);
    add(land, 'thump', 0.7);
    hits.push({f: land, kind: 'riser', gain: 0.55, len: Math.round(0.35 * fps)});
  });
  add(E.out + 2, 'whoosh', 0.9, 12);
  add(E.flash, 'impact', 1.1);
  add(E.flash, 'shimmer', 0.6);
  add(E.tag + 12, 'sparkle', 0.4);
  add(E.cta, 'pop', 0.7);
  add(E.press, 'click', 0.8);
  return {
    fps,
    bpm: p.bpm,
    offsetF: p.offsetF,
    total: T.total,
    /** music structure (frames) */
    music: {
      key: 'F',
      mode: 'minor',
      intro: [0, E.drop] as [number, number],
      drop: E.drop,
      /** a calmer "product plateau" (R03 5–10 s energy dip) */
      plateau: [b(12), b(20)] as [number, number],
      /** 3-frame silence before the final impact */
      silence: [E.flash - 5, E.flash - 1] as [number, number],
      impact: E.flash,
      outro: [E.flash, T.total] as [number, number],
    },
    hits: hits.sort((x, y) => x.f - y.f),
  };
};

const capWordsCue = (add: (f: number, k: CueKind, g?: number, l?: number) => void, at: number, c: {text: string; accent: string}) => {
  const n = c.text.split(' ').filter(Boolean).length + 1;
  add(capAt(at, n - 1), 'sparkle', 0.3);
};

/** the acceptance rebuild's sheet (tools/export-grid-cues.mjs reads CUE_SHEET) */
export const CUE_SHEET = cueSheet(T03_REBUILD);
