/* THE timing source for picture, music cut and SFX. Everything is keyed to spoken words (ws/we) or to music bars
   (barF) — never to hand-typed seconds — so a new voice take or a re-timed line moves the whole film with it.
   src/voice.generated.json comes from tools/fake_timing.py (placeholder) or, after the voice lock, from
   tools/whisper_words.py + tools/voice_from_whisper.py (measured, film time = take time + offset). */
import voice from '../voice.generated.json';
import script from '../../script/script.json';
import {FPS, H, W} from '../brand';
import {makeGrid} from '../engine/grammar/beat';

export {FPS, W, H};

type VL = {id: string; start: number; end: number; words: number[]; ends: number[]};
const V = voice as unknown as {offset: number; duration: number; lines: VL[]};

export const line = (id: string) => {
  const l = V.lines.find((x) => x.id === id);
  if (!l) throw new Error(`no line ${id} in voice.generated.json`);
  return l;
};
/** the spoken words of line id, from script/script.json (the single source of the narration text) */
export const words = (id: string): string[] => {
  const l = (script as {lines: {id: string; text: string}[]}).lines.find((x) => x.id === id);
  if (!l) throw new Error(`no line ${id} in script/script.json`);
  return l.text.split(/\s+/).filter(Boolean);
};
/** film frame where word i of line id starts / ends */
export const ws = (id: string, i: number) => Math.round(line(id).words[i] * FPS);
export const we = (id: string, i: number) => Math.round(line(id).ends[i] * FPS);
export const ls = (id: string) => Math.round(line(id).start * FPS);
export const le = (id: string) => Math.round(line(id).end * FPS);

/** music grid (set BPM to the chosen score; OFFSET_F = the frame of its first downbeat). VOICE films: place the
 *  voice offset so ONE key word (the turn, e.g. «طيب…») lands on a bar line, then cut the score on bars
 *  (tools/score_cut.py). NO-VO (music-first) films: the grid is THE clock — every structural hinge (cut, drop, state
 *  change, landing) is declared with hinge()/beatHinge() on G and must sit ±1 f of a beat (tools/signature.py);
 *  length = N bars, not "last word + 4.2 s" (references/grammar.md › a5). */
export const BPM = 100;
export const OFFSET_F = 0;
export const G = makeGrid(BPM, FPS, OFFSET_F);
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const barF = (n: number) => G.barF(n);
export const beatF = (n: number) => G.beatF(n);
/** declared hinges/tracks/transitions for tools/export-beats.mjs → out/beats.json (read by tools/signature.py) */
export {declared, hinge} from '../engine/grammar/decl';

/** end card: the CTA line + a FULLY visible hold (≥ 4 s after the last word) */
const LAST = V.lines[V.lines.length - 1];
export const TOTAL_SEC = Math.ceil((LAST.end + 4.2) * 10) / 10;
export const TOTAL = Math.round(TOTAL_SEC * FPS);

/** every line id in speaking order (from the voice timing) */
export const LINE_IDS = V.lines.map((l) => l.id);

/** shot boundaries (film frames). A shot may render a few frames past its end (`tail` in Film.tsx) so the next
 *  shot's entry never opens on an empty frame. Cut a few frames BEFORE the word that belongs to the next shot.
 *  SCAFFOLD: two shots (L1 → open, L2… → close). Replace with one row per beat of docs/BOARD.md. */
export const SHOT = {
  open: [0, ws('L2', 0) - 6],
  close: [ws('L2', 0) - 6, TOTAL],
} as const;
export type ShotId = keyof typeof SHOT;

/** energy per shot (1 calm · 2 balanced · 3 high) from docs/BOARD.md — exported to out/beats.json for the gates */
export const ENERGY: Partial<Record<ShotId, 1 | 2 | 3>> = {open: 2, close: 1};
/** declared reading holds (a still-ish beat the viewer must read: a report, a CTA) — the motion gate exempts them */
export const HOLDS: Partial<Record<ShotId, boolean>> = {close: true};
