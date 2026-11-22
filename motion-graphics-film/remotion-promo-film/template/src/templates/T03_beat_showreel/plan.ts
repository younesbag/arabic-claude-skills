/* T03 — declarations for the numeric gate (pure). tools/export-beats.mjs bundles this module and writes the grid,
   the structural hinges, the tracked springs/entries (the SAME functions the shots render) and the transition
   vocabulary to out/beats.json; tools/signature.py measures them against targets.json.
     node tools/export-beats.mjs --entry src/templates/T03_beat_showreel/plan.ts --out out/t03_beats.json
   The declared film is the acceptance rebuild (T03_REBUILD); for a real film point PARAMS at its own props. */
import {declareTrack, declareTransition, declareTypeRange, hinge} from '../../engine/grammar/decl';
import * as M from './motion';
import {T03_REBUILD} from './params';
import {buildTimeline} from './timeline';

export {declared} from '../../engine/grammar/decl';
export const FPS = 60;
export const PARAMS = T03_REBUILD;
export const T = buildTimeline({bpm: PARAMS.bpm, offsetF: PARAMS.offsetF}, FPS, true);
const {E, b} = T;

/* structural hinges — each must sit within ±1 f of a beat */
[1, 2, 3].forEach((i) => hinge(`hook.punch${i}`, b(i), 'swap')); // swaps start 4 f early; the punch lands ON the beat
hinge('crt.end', E.crt + 9, 'crt');
hinge('drop', E.drop, 'flash');
hinge('wordmark', b(5), 'reveal');
hinge('whip.fill', E.iris, 'zoomIris');
hinge('pop.land', b(9), 'popout');
hinge('morph', b(12), 'flip3d');
hinge('calendar', b(16), 'blurSwap');
hinge('slots', b(17), 'cascade');
hinge('tilt.mid', b(20), 'tilt3d');
hinge('bars', b(21), 'extrude'); // bar 4 of 7 rises on the beat (first bar on the 8th before)
hinge('trend', b(22), 'draw');
hinge('whiteout', E.white, 'flash');
hinge('stat1.land', E.stats[0] + E.statDur[0], 'land');
hinge('stat2.land', E.stats[1] + E.statDur[1], 'land');
hinge('final.flash', E.flash, 'flash');

/* tracked values */
[1, 2, 3].forEach((i) => {
  const s = E.swaps[i];
  // the settle factor of the punch: 0.84 → 1.00 with ≈ 19 % overshoot of that travel = 1.03× (R03 f34–39)
  declareTrack(`head.settle${i}`, {at: s + 3, from: 0.84, to: 1, range: [s + 3, s + 27], fn: (f) => M.headSettle(f - s)});
});
declareTrack('logo.ignite', {at: E.logo, from: 0, to: 1, range: [E.logo, E.logo + 50], fn: (f) => M.logoScale(T, f)});
declareTrack('hero.pop', {at: E.pop, from: 0, to: 1, range: [E.pop, E.pop + 45], fn: (f) => M.popP(T, f)});
PARAMS.captions[0].text.split(' ').concat([PARAMS.captions[0].accent]).forEach((_, i) =>
  declareTrack(`cap1.w${i}`, {at: M.capAt(E.cap1, i), from: 0, to: 1, range: [E.cap1 - 2, E.cap1 + 30], fn: (f) => M.capWordP(f, E.cap1, i), group: 'caption'}),
);
PARAMS.calendar.slots.forEach((_, i) =>
  declareTrack(`slot${i}`, {at: M.slotAt(T, i), from: 0, to: 1, range: [E.slots - 2, E.slots + 90], fn: (f) => M.slotP(T, i, f), group: 'slots'}),
);
PARAMS.bars.forEach((_, i) => declareTrack(`bar${i}`, {at: M.barAt(T, i), from: 0, to: 1, range: [E.bars - 2, E.bars + 80], fn: (f) => M.barP(T, i, f), group: 'bars'}));
[0, 1, 2].forEach((k) => declareTrack(`stat${k}`, {at: E.stats[k], from: 0, to: 1, range: [E.stats[k], E.stats[k] + 60], fn: (f) => M.statP(T, k, f)}));
// end-card slam measured in log space (the SPEC fit): ln 1.59 → 0, 18 % overshoot
declareTrack('end.slam', {at: E.land, from: Math.log(1.59), to: 0, range: [E.land, E.land + 60], fn: (f) => Math.log(M.endScale(T, f))});
declareTrack('cta.pop', {at: E.cta, from: 0, to: 1, range: [E.cta, E.cta + 50], fn: (f) => M.ctaP(T, f)});

/* the transition vocabulary (R03: 7 kinds in 15 s) */
declareTransition('crt', E.crt, 9);
declareTransition('flash', E.drop, 1);
declareTransition('zoomIris', E.whip, M.WHIP_DUR + 2 + M.IRIS_DUR);
declareTransition('popout', E.pop, 10);
declareTransition('flip3d', E.morph, M.MORPH_DUR);
declareTransition('blurSwap', E.cal - 6, 20);
declareTransition('tilt3d', E.tilt, M.TILT_DUR);
declareTransition('flash', E.white, 2);
declareTransition('whip3d', E.out, E.flash - E.out);
declareTransition('flash', E.flash, 1);

/* type scale: the hook word (380 px) down to the smallest READ text (card body 32 px; chip labels 26 px) */
declareTypeRange(380, 26, 32);
