/* T07 · proof_pulse — THE TIMING (pure module: no React; tools/export-beats.mjs bundles it).
   Every structural hinge is a beat of the music grid; micro-animation is physical (fixed frames). At 120 BPM
   (beat 30 f) the frames below reproduce R07 exactly (motion-refs analysis/R07/SPEC.md §2/§4/§6):
   hook 0–28 · pull-back 29 · headline 57/88 · tool panel 147 · prompt 170 · tool calls 224–404 · filter 404–440 ·
   item 1 rise 441 + stamp 477→480 · items 2–5 every 60 f (540/600/660/720) · spotlight 782 · climax flash 810 ·
   compatibility 868 · implode 1012 · logo flash 1020 · CTA 1071 · end 1200.
   The motion functions (springs with R07's fitted constants) are defined HERE and rendered by the shots, so what
   is declared for the gate (hinges, tracks, transitions) is exactly what renders. */
import {FPS} from '../../brand';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, declared, hinge} from '../../engine/grammar/decl';
import {SPRING, SpringCfg, impactPulse, springTo} from '../../engine/grammar/springs';

export {declared};

/** R07 S4 panel zoom-up spring (SPEC §8: d18 k160) */
export const PANEL_SPRING: SpringCfg = {stiffness: 160, damping: 18, mass: 1};
/** R07 S9 swing (d18 k220) */
export const SWING_SPRING: SpringCfg = {stiffness: 220, damping: 18, mass: 1};
/** R07 S10 scatter: 9 words land in 13 f (f722-735) -> each flight ~8 f; SPEC's d16 k200 fit was too slow on the
 *  frames (words still colliding 15 f later); k520 d32 lands each word in ~5 f with a 4 % overshoot */
export const SCATTER_SPRING: SpringCfg = {stiffness: 520, damping: 32, mass: 1};
/** R07 code-panel settle (d24 k400) */
export const PANEL_SETTLE: SpringCfg = {stiffness: 400, damping: 24, mass: 1};

export const makePlan = (bpm = 120, offsetF = 0) => {
  const G = makeGrid(bpm, FPS, offsetF, 4, false);
  const b = (n: number) => G.beatF(n);
  const t = {
    metric: b(1) - 8, // the count on the source turns accent (4 f)
    ring0: b(1) - 2, // first shock ring (anticipates the beat)
    reveal: b(1) - 1, // pull-back starts
    head1: b(2) - 3, // "N items." blooms (peaks on the beat)
    head2: b(3) - 2, // "Which ones VERB?" — stagger 2.5 f
    panel: b(5) - 3, // everything defocuses, the tool panel zooms up out of the blur
    type: b(5) + 20, // prompt types at 1.5 chars/f (R07 90 cps)
    send: b(7), // send outline flash
    tool1: b(7) + 14, // tool call 1 appears
    exp1: b(8) - 8, // accordion 8 f, open on the beat
    bar1: b(8) + 10, // progress 47 f
    check1: b(10), // check + ring
    col1: b(10) + 20, // collapse 8 f
    tool2: b(11),
    exp2: b(11) + 6,
    bar2: b(11) + 16,
    check2: b(13),
    filter: b(13) + 14, // panel dissolves into the outlined wall
    count: b(13) + 18, // counter drops in and counts down (24 f)
    kept: b(14) + 12, // noun morphs into the kept word
    item1: b(14) + 21, // rise-from-wall (CARD spring)
    stamp: b(16) - 3, // stamp slam starts; lands on the beat
    land: b(16) + 1, // impact frame (glow flash, sparks, shake, ellipse)
    item2: b(18), // zoom-defocus (out from −5)
    item3: b(20), // echo smear −6, light bar −1
    item4: b(22), // 3D swing in (−6)
    item5: b(24), // swing out −4 + scatter-assemble
    best: b(26), // dissolve −4, spotlight +2
    spot: b(26) + 2,
    gold: b(27), // climax flash (2 f)
    compat: b(29) - 2,
    sweep: b(32) - 2, // accent outline sweep over the panels
    implode: b(34) - 8,
    logo: b(34), // warm flash, logo slam from +2
    tagline: b(34) + 13,
    sub: b(35) + 10,
    cta: b(36) - 9, // CTA pop — PEAKS on the beat
    url: b(36) + 4,
    shine: b(36) + 6,
    end: b(40),
  };
  const m = {
    /** S1 pull-back: 1 → 0.5 on SOFT (d12 k80), centre rises 14 % H */
    pullScale: (f: number) => springTo(f, t.reveal, 1, 0.5, SPRING.SOFT),
    pullY: (f: number) => springTo(f, t.reveal, 0, -152, SPRING.SOFT),
    /** S4 panel 0.35 → 1 */
    panelScale: (f: number) => springTo(f, t.panel + 3, 0.35, 1, PANEL_SPRING),
    /** S5 rise from the wall: 0.32 → 1.04 (+16 f) → 1 on CARD (d20 k250) */
    riseScale: (f: number) => springTo(f, t.item1, 0.32, 1, SPRING.CARD),
    /** S6 stamp 2.3× → 1 on STAMP (d39 k900, lands in 8 f, 0.91) + 1.05 rebound at +6 f */
    stampScale: (f: number) => springTo(f, t.stamp, 2.3, 1, SPRING.STAMP) * impactPulse(f, t.land, 0.05, 6, 12),
    /** S13 logo 1.65 → 0.93 (+13 f) → 1 on SLAM (d20 k300) */
    logoScale: (f: number) => springTo(f, t.logo + 2, 1.65, 1, SPRING.SLAM),
    /** S14 CTA 0.47 → 1.09 (+11 f) → 0.97 → 1 on POP (d20 k400) */
    ctaScale: (f: number) => springTo(f, t.cta, 0.47, 1, SPRING.POP),
    /** living holds: +rate %/s from `from` (negative = pull back). R07: items +3.7–4.0, item 1 −3, best −1, end +0.75 */
    push: (f: number, from: number, rate: number) => 1 + (rate / 100) * Math.max(0, f - from) / FPS,
  };
  return {G, b, t, m, bpm, offsetF, total: t.end};
};
export type Plan = ReturnType<typeof makePlan>;

/** declarations for the numeric gate (tools/signature.py via tools/export-beats.mjs) */
export const declarePlan = (p: Plan) => {
  const {b, t, m} = p;
  // structural hinges — every one ON a beat (kind 'flash' = the film's three flashes, R07 f481/f810/f1020)
  hinge('reveal', b(1), 'ring');
  hinge('headline', b(2), 'type');
  hinge('panel', b(5), 'zoomUp');
  hinge('tool1-open', b(8), 'accordion');
  hinge('check1', b(10), 'check');
  hinge('tool2', b(11), 'accordion');
  hinge('check2', b(13), 'check');
  hinge('stamp', b(16), 'flash');
  hinge('item2', b(18), 'zoomDefocus');
  hinge('item3', b(20), 'lightBar');
  hinge('item4', b(22), 'swing');
  hinge('item5', b(24), 'scatter');
  hinge('best', b(26), 'spotlight');
  hinge('climax', b(27), 'flash');
  hinge('compat', b(29), 'slideStagger');
  hinge('sweep', b(32), 'outline');
  hinge('logo', b(34), 'flash');
  hinge('cta', b(36), 'pop');
  // tracked springs (the gate reads overshoot / time-to-peak / settle)
  declareTrack('item1-rise', {at: t.item1, from: 0.32, to: 1, range: [t.item1 - 2, t.item1 + 40], fn: m.riseScale, group: 'landings'});
  declareTrack('stamp', {at: t.stamp, from: 2.3, to: 1, range: [t.stamp - 2, t.stamp + 30], fn: m.stampScale, group: 'landings'});
  declareTrack('logo', {at: t.logo + 2, from: 1.65, to: 1, range: [t.logo, t.logo + 45], fn: m.logoScale, group: 'landings'});
  declareTrack('cta', {at: t.cta, from: 0.47, to: 1, range: [t.cta - 2, t.cta + 35], fn: m.ctaScale, group: 'landings'});
  // every boundary is designed — one technique per beat (R07 ≥ 12 in 20 s, 0 hard cuts)
  declareTransition('pullBack', t.reveal, 23);
  declareTransition('rackFocus', t.reveal + 1, 20);
  declareTransition('bloom', t.head1, 12);
  declareTransition('zoomUp', t.panel, 21);
  declareTransition('accordion', t.exp1, 8);
  declareTransition('wallDissolve', t.filter, 10);
  declareTransition('converge', t.kept, 9);
  declareTransition('riseFromWall', t.item1, 26);
  declareTransition('zoomDefocus', t.item2 - 5, 11);
  declareTransition('echoSmear', t.item3 - 6, 5);
  declareTransition('lightBar', t.item3 - 1, 13);
  declareTransition('swing', t.item4 - 6, 12);
  declareTransition('swingOut', t.item5 - 4, 4);
  declareTransition('scatter', t.item5 + 2, 14);
  declareTransition('spotlight', t.best - 4, 30);
  declareTransition('slideStagger', t.compat + 7, 40);
  declareTransition('outlineSweep', t.sweep, 7);
  declareTransition('implode', t.implode, 8);
  declareTransition('slam', t.logo + 2, 28);
  // type scale: headline 112 px … code 17 px; the smallest text a viewer must read = UI prompt 25 px
  declareTypeRange(112, 17, 25);
};

/** the reference structure (120 BPM, first downbeat f0) — what the acceptance clone renders */
export const PLAN = makePlan(120, 0);
makeGrid(120, FPS, 0); // registers the grid for the gate
declarePlan(PLAN);
