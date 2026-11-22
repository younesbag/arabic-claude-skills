/* a5 · The beat grid as the clock. In a no-VO (music-first) film every STRUCTURAL hinge — cut, drop, state change,
   landing — sits within ±1 f of a beat; micro-animation stays physical and free (R05/R06: only 3–5 hinges locked).
   Measured: R02 120 BPM, every state change starts on 30k and PEAKS on 30k+4; R03 127.9 BPM, swaps start 4 f
   before the beat; R06 hinges at −1.1/0.0/0.0/−1.0/−0.3 f; R01 10/16 cuts within ±2 f of a kick. Ours: 0.4–1.4×
   chance. Pure module. */
import {FPS} from '../../brand';
import {declareGrid, hinge as declHinge} from './decl';

export type Grid = {
  bpm: number;
  fps: number;
  offsetF: number;
  beatsPerBar: number;
  /** frames per beat (fractional: 28.14 at 127.9 BPM) */
  beatLen: number;
  beatF: (n: number) => number;
  eighthF: (n: number) => number;
  sixteenthF: (n: number) => number;
  barF: (n: number, beatsPerBar?: number) => number;
  /** nearest grid line (div 1 = beat, 2 = 8th, 4 = 16th): its index, frame and the signed error f − frame */
  nearestBeat: (f: number, div?: 1 | 2 | 4) => {n: number; f: number; err: number};
  /** snap any cue to the beat / 8th / 16th */
  quantise: (f: number, div?: 1 | 2 | 4) => number;
  /** "start on the grid − lead, peak on the hit" (R02 peaks at +4, R03 starts 4 f early) */
  anticipate: (n: number, lead?: number) => number;
  /** 0…1 position inside the current beat */
  phase: (f: number) => number;
  /** a decaying 1→0 envelope on every beat (or 8th): for HUD dots, glow pulses, bass-reactive scale */
  pulse: (f: number, decay?: number, div?: 1 | 2) => number;
};

/** grid from BPM (fps default = the composition's), first downbeat at `offsetF`. `declare` registers it for the gate. */
export const makeGrid = (bpm: number, fps = FPS, offsetF = 0, beatsPerBar = 4, declare = true): Grid => {
  const beatLen = (60 * fps) / bpm;
  const at = (n: number, div: number) => Math.round(offsetF + (n * beatLen) / div);
  const g: Grid = {
    bpm,
    fps,
    offsetF,
    beatsPerBar,
    beatLen,
    beatF: (n) => at(n, 1),
    eighthF: (n) => at(n, 2),
    sixteenthF: (n) => at(n, 4),
    barF: (n, bpb = beatsPerBar) => at(n * bpb, 1),
    nearestBeat: (f, div = 1) => {
      const len = beatLen / div;
      const n = Math.round((f - offsetF) / len);
      const bf = offsetF + n * len;
      return {n, f: Math.round(bf), err: f - bf};
    },
    quantise: (f, div = 2) => Math.round(offsetF + Math.round((f - offsetF) / (beatLen / div)) * (beatLen / div)),
    anticipate: (n, lead = 4) => at(n, 1) - lead,
    phase: (f) => {
      const x = (f - offsetF) / beatLen;
      return x - Math.floor(x);
    },
    pulse: (f, decay = 8, div = 1) => {
      const len = beatLen / div;
      const x = (f - offsetF) / len;
      const since = (x - Math.floor(x)) * len;
      return f < offsetF ? 0 : Math.exp(-since / Math.max(0.5, decay));
    },
  };
  if (declare) declareGrid({bpm, offsetF, fps});
  return g;
};

/** measured tempi (technique names — the tempo, never the reference's music) */
export const BPM_PRESETS = {
  /** R02 morph loop: 120 BPM, beat 30 f, bar 120 f @60; R07 proof pulse (16ths 7.5 f, items every 60 f) */
  house120: 120,
  /** R03 beat showreel: 127.9 BPM, beat 28.14 f, drop anchored f113 */
  showreel128: 127.9,
  /** R01 studio reel: 114.9 BPM, kick 31.3 f @60 */
  trap115: 114.9,
  /** R06 terminal launch: 112.3 BPM, beat 32 f @60 */
  terminal112: 112.3,
  /** R09 paper collage (VO film quantised to a 0.25 s grid) */
  collage92: 92,
} as const;

/** a hinge ON grid line n (div 1 = beat, 2 = 8th, 4 = 16th): records it (decl.ts `hinge`) and returns its frame.
 *  A move that must PEAK on the hit starts at `g.anticipate(n)`; the hinge is the hit itself.
 *  `hinge()`, `checkHinges()` and `hingeErrors()` come from decl.ts. */
export const beatHinge = (g: Grid, id: string, n: number, kind: string | null = null, div: 1 | 2 | 4 = 1) =>
  declHinge(id, div === 1 ? g.beatF(n) : div === 2 ? g.eighthF(n) : g.sixteenthF(n), kind);
