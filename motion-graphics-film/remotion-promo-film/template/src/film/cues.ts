/* SFX cue sheet, derived from the SAME grid as the picture (words / shots / bars), so any re-timing moves the
   sounds with it. t = film second where the sound's ANCHOR (its peak/onset inside the file) lands; g = gain dB.
   Rules that were paid for:
   - fewer is better (a 190-cue sheet was cut to 35 and got better); one sound per visual cause;
   - NEVER put a transient (typing, click, impact) on the consonant onset of a key word — it masks it
     («تكتب» heard as «اكتب» under typing; «معه» lost under an impact tail) → start 50–80 ms after, cut tails (len);
   - no click under the spoken CTA; whoosh = camera move / wipe, pop = reveal, impact = drop/turn, typing = typing;
   - the SFX family matches the style's materials (paper → paper, glass → glass, UI → digital) — docs/STYLE.md.
   Palette files live in audio/sfx/<name>.<mp3|wav|ogg|flac|m4a> (any name — the mix finds the file by name and
   warns about a cue whose file is missing); set ANCHOR to each file's measured peak (tools/sfx_anchor.py).
   SCAFFOLD: one cue (the wipe between the two placeholder shots). */
import {FPS, SHOT} from './grid';

/** names with a default palette meaning; any other file name in audio/sfx/ is accepted too (e.g. 'paper', 'tick') */
export type KnownSfx = 'whoosh' | 'click' | 'impact' | 'pop' | 'shimmer' | 'riser' | 'typing';
export type SfxName = KnownSfx | (string & {});
export type Cue = {t: number; sfx: SfxName; g: number; len?: number; note: string};
/** seconds from the file start to its peak/onset, per SFX name (missing = 0) */
export const ANCHOR: Partial<Record<SfxName, number>> = {whoosh: 1.0, click: 0.02, impact: 0, pop: 0, shimmer: 0, riser: 2.5, typing: 0.05};
export const TRIM: Partial<Record<SfxName, [number, number]>> = {click: [0.02, 0.13]};

const s = (frame: number) => frame / FPS;

export const CUES: Cue[] = [
  // the iris wipe open → close peaks ~12 frames after the cut
  {t: s(SHOT.close[0] + 12), sfx: 'whoosh', g: -10, note: 'wipe open → close'},
];
