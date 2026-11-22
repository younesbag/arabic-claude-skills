/* T02 · morph_loop — THE TIMING (pure module: no React; tools/export-beats.mjs bundles it).
   8 chapters = 8 bars. At 120 BPM: beat 30 f, 8th 15 f, bar 120 f, 960 f = 16.00 s (R02 SPEC §2/§4). Every state change
   STARTS on an 8th/beat and PEAKS about 4 f later (the audible transient: "start on the grid, peak on the hit");
   micro-motion inside a change is physical (spring frames), so t.* are `E(eighth, physicalOffset)`: at other tempi the
   structure follows the beat while the springs keep their frames. Measured frames @120 BPM are in the comments.
   The shots, the cue sheet and the gate declarations all read this module. */
import {FPS} from '../../brand';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {SPRING, SpringCfg, springP} from '../../engine/grammar/springs';

export {declared};

/** springs measured on R02 (SPEC §3): birth k257 c17.3 (18.6 %), split k658 c51 (dip 0.92 then 1.0), card size k420 c34,
 *  word roll-in k420 c32, lens hop k300 c28 / k380 c26, tile split k420 c30, house k250 c18 (bars, arrivals) */
export const SP = {
  birth: {stiffness: 257, damping: 17.3, mass: 1} as SpringCfg,
  split: {stiffness: 658, damping: 51, mass: 1} as SpringCfg,
  size: {stiffness: 420, damping: 34, mass: 1} as SpringCfg,
  tiles: {stiffness: 420, damping: 30, mass: 1} as SpringCfg,
  roll: {stiffness: 420, damping: 32, mass: 1} as SpringCfg,
  lens: {stiffness: 300, damping: 28, mass: 1} as SpringCfg,
  hop: {stiffness: 380, damping: 26, mass: 1} as SpringCfg,
  house: SPRING.HOUSE,
  stack: {stiffness: 300, damping: 24, mass: 1} as SpringCfg,
};
/** bar stagger 2.2 f measured as 596, 598, 601, 603, 605, 607, 609 -> offsets */
export const BAR_OFFS = [0, 2, 5, 7, 9, 11, 13] as const;

export const makePlan = (bpm = 120, offsetF = 0) => {
  const G = makeGrid(bpm, FPS, offsetF, 4, false);
  const E = (e: number, off = 0) => G.eighthF(e) + off;
  const bar = (n: number) => G.barF(n);
  const t = {
    // ch1 MORPH f0-119
    birth: E(0, 1), // glass drop born from a point f1
    split: E(2), // f30 splits into 3 buttons (goo bridges f32-36)
    icons: E(2, 8), // f38-58 icons, stagger 4
    tap: E(4), // f60 heart tap: 8 particles + fill
    swap: E(5), // f75 play -> pause
    merge: E(6), // f90 re-merge into a pill
    capsule: E(6, 6), // f96-118 pill turns dark and shrinks to a capsule
    // ch2 EXPAND f120-239
    expand: E(8), // f120 capsule -> card {420,34}
    playPause: E(8, 16), // f136
    track: E(12), // f180 track change (24 px slide + 10 f crossfade)
    collapse: E(14, -5), // f205-219 blur + desaturate + collapse to a circle
    // ch3 REFRACT f240-359
    roll: [E(16), E(18), E(20), E(22)], // f240/270/300/330 word rolls, 18 f, peak +4
    bend: E(23, 5), // f350-366 words bend rotateX 0 -> 18 deg as the lens inflates
    // ch4 CONTROL f360-479
    inflate: E(24), // f360-371 lens -> panel
    split6: E(24, 6), // f366 panel splits into 2 x 3 tiles
    toggles: [E(25, 3), E(25, 11), E(26, 3), E(27), E(29)], // f378/386/393/405/435
    melt: E(30), // f450-458 tiles melt into a pill
    wobble: E(30, 9), // f459-480 squash 196 -> 150 and back
    // ch5 NAVIGATE f480-599
    tabBar: E(32), // f480 the pill is a tab bar
    hops: [E(34), E(35, 9), E(37, 1)], // f510/534/556 selection lens hops
    expandBar: E(38), // f570-576 the bar blurs and expands
    // ch6 MEASURE f600-719
    bars: E(40, -4), // f596 bars, stagger 2.2 f
    counter: E(40), // f600 total counts up 50 f, then LiveTail
    glare: E(40, 12), // f612-626 specular glare
    tips: [E(43), E(44), E(45)], // f645/660/675 tooltip hops
    smear: E(46), // f690-700 everything smears upward
    // ch7 SEARCH f720-839
    fieldIn: E(46, 13), // f703-712 search field rises in (vertical smear)
    typing: E(48, 1), // f721 typing, 1 unit / 3 f
    panel: E(49, 7), // f742 results panel {size}
    hl: [E(51), E(52, -2), E(52, 10)], // f765/778/790 highlight moves
    enter: E(53), // f795 return
    notif: E(54, 1), // f811-820 panel collapses into a notification
    // ch8 MERGE f840-959
    drops: [E(55), E(56), E(57)], // f825/840/855 notifications drop in
    melt2: E(58), // f870-884 stack melts into one blob
    shrink: E(59, 2), // f887-902 blob -> circle -> small
    title: E(60, 5), // f905-923 the lens writes the title
    rollOut: E(62), // f930-950 text rolls up / warps away
    point: E(63, 2), // f947-956 lens shrinks to a point
    end: bar(8), // f960 = f0 (seamless loop)
  };
  /** the chapter that owns frame f (0-7) */
  const chapter = (f: number) => Math.max(0, Math.min(7, Math.floor((f - offsetF) / (G.beatLen * 4))));
  return {G, E, bar, t, bpm, offsetF, total: t.end, chapter};
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  const {t, bar} = p;
  // structural hinges (state changes on 30k +-1 f) — bar starts + every change measured ON a beat
  for (let k = 0; k < 8; k++) hinge(`bar-${k + 1}`, bar(k), 'morph');
  hinge('birth', t.birth, 'drop');
  hinge('split', t.split, 'gooSplit');
  hinge('tap', t.tap, 'tap');
  hinge('merge', t.merge, 'gooMerge');
  hinge('expand', t.expand, 'sizeSpring');
  hinge('track', t.track, 'crossfade');
  t.roll.forEach((f, i) => hinge(`roll-${i + 1}`, f, 'wordRoll'));
  hinge('inflate', t.inflate, 'gooInflate');
  hinge('melt', t.melt, 'gooMelt');
  hinge('tabBar', t.tabBar, 'tabs');
  hinge('counter', t.counter, 'count');
  hinge('tip-2', t.tips[1], 'tooltip');
  hinge('smear', t.smear, 'verticalSmear');
  hinge('typing', t.typing, 'type');
  hinge('notif', t.notif, 'collapse');
  hinge('drop-2', t.drops[1], 'drop');
  hinge('melt-2', t.melt2, 'gooMelt');
  hinge('roll-out', t.rollOut, 'rollOut');
  // tracked arrivals (the gate reads overshoot, time-to-peak, settle, stagger by group)
  declareTrack('birth', {at: t.birth, from: 0, to: 1, range: [t.birth - 1, t.birth + 40], group: 'landings', fn: (f) => springP(f, t.birth, SP.birth)});
  BAR_OFFS.forEach((o, i) => declareTrack(`bar-${i}`, {at: t.bars + o, from: 0, to: 1, range: [t.bars + o - 1, t.bars + o + 40], group: 'bars', fn: (f) => springP(f, t.bars + o, SP.house)}));
  [0, 1, 2].forEach((i) => declareTrack(`icon-${i}`, {at: t.icons + i * 4, from: 0, to: 1, range: [t.icons + i * 4 - 1, t.icons + i * 4 + 40], group: 'icons', fn: (f) => springP(f, t.icons + i * 4, SP.house)}));
  t.drops.forEach((d, i) => declareTrack(`drop-${i}`, {at: d, from: 0, to: 1, range: [d - 1, d + 40], group: 'landings', fn: (f) => springP(f, d, SP.stack)}));
  // designed boundaries — one technique per state change (R02: 0 cuts, every change morphs)
  declareTransition('gooSplit', t.split, 24);
  declareTransition('gooMerge', t.merge, 20);
  declareTransition('sizeSpring', t.expand, 30);
  declareTransition('collapseBlur', t.collapse, 14);
  t.roll.forEach((f, i) => declareTransition('wordRoll', f, 18, `wordRoll-${i + 1}`));
  declareTransition('gooInflate', t.inflate, 12);
  declareTransition('gooSplitGrid', t.split6, 14);
  declareTransition('gooMelt', t.melt, 9);
  t.hops.forEach((f, i) => declareTransition('lensHop', f, 10, `lensHop-${i + 1}`));
  declareTransition('verticalSmear', t.smear, 10);
  declareTransition('verticalSmear', t.fieldIn, 10, 'verticalSmear-in');
  declareTransition('notifCollapse', t.notif, 10);
  declareTransition('gooMelt', t.melt2, 14, 'gooMelt-2');
  declareTransition('lensWrite', t.title, 18);
  declareTransition('rollOut', t.rollOut, 20);
  declareTypeRange(270, 18, 18);
};

/** the reference structure (120 BPM, first downbeat f0) — what the acceptance clone renders */
export const PLAN = makePlan(120, 0);
makeGrid(120, FPS, 0); // registers the grid for the gate
declarePlan(PLAN);
