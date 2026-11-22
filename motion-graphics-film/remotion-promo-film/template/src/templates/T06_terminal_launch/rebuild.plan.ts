/* Declarations of the T06 acceptance rebuild for the numeric gate (pure):
     node tools/export-beats.mjs --entry src/templates/T06_terminal_launch/rebuild.plan.ts --out out/t06_beats.json
   The file carries the grammar declarations (grid, hinges, tracks, transitions, type range) plus T06's own
   `cues` / `silences` / `typing` / `sections` — read by score.py (audio on the grid) and check.py (T06 targets). */
import {declared as grammarDeclared} from '../../engine/grammar/decl';
import {REBUILD_PARAMS} from './params';
import {buildPlan, T06_FPS} from './plan';

export const FPS = T06_FPS;
export const PLAN = buildPlan(REBUILD_PARAMS, true);

export const declared = () => ({
  ...grammarDeclared(),
  _dur_frames: PLAN.total,
  total: PLAN.total,
  cues: PLAN.cues,
  silences: PLAN.silences,
  warnings: PLAN.warnings,
  sections: PLAN.scenes.map((s) => ({kind: s.kind, start: s.start, end: s.end, ev: s.ev})),
  glitches: PLAN.glitches,
  // the caption clock, for the cadence check (units/s and the 3-on/1-off pattern)
  typing: PLAN.captions.map((c) => ({at: c.at, appear: c.s1.appear, l2At: c.l2At, appear2: c.s2 ? c.s2.appear : [], word: c.word})),
});
