/* T06 PLAN (pure, no React): lays the scene list on the beat grid and derives every event frame, the stage camera
   of each scene, the caption schedule, the glitch envelopes, the silences and the audio cue sheet.
   Structural hinges sit ON beats (R06: ±1.1 f); micro-events (typing, clicks, row stagger) stay free — R06 locks only
   its hinges (SPEC §5). The composition and tools/export-beats.mjs call the same buildPlan(), so the declarations the
   gate reads are the frames that render. All frames are @60 (R06 was 30 fps: its frame counts are doubled). */
import {clamp} from '../../engine/ease';
import {makeGrid} from '../../engine/grammar/beat';
import {declareTrack, declareTransition, declareTypeRange, hinge} from '../../engine/grammar/decl';
import {EG} from '../../engine/grammar/easings';
import {snapZoom, whipZoom} from '../../engine/grammar/rig';
import {springP, SpringCfg} from '../../engine/grammar/springs';
import {APP, APP_CAM, DIAG_CAM, TABLE_CAM, TELE, TELE_CAM} from './layout';
import type {CaptionSpec, SceneKind, SceneSpec, T06Props} from './params';
import {CamSpec, camAtF, parseMarkup, Styled, typeSchedule, TypeSchedule, uiTypeDur} from './timing';

export const T06_FPS = 60;

/** R06 reframe: an overdamped spring {k120, c30, m0.5} (SPEC §4 "Reframe ×0.92–0.97, 17–22 f overdamped") */
export const REFRAME: SpringCfg = {stiffness: 120, damping: 30, mass: 0.5};
/** a spring as an ease over `dur` frames, normalised to end exactly at 1 */
export const springEase = (cfg: SpringCfg, dur: number) => {
  const end = springP(dur, 0, cfg, T06_FPS);
  return (q: number) => springP(q * dur, 0, cfg, T06_FPS) / Math.max(1e-6, end);
};

/** a glitch envelope. `style`: 'plain' (halos only) · 'zoom' (outgoing zooms out, incoming settles from ×1.1 — R06
 *  f505) · 'dissolve' (blocky character-cell dissolve under the matrix field — R06 f1020–1050) · 'swing' (a 3D tilt
 *  hand-off with chromatic edges — R06 f1340–1350) */
export type Glitch = {id: string; peak: number; attack: number; release: number; halo: number; split: number; matrix: number; slices: number; style: 'plain' | 'zoom' | 'dissolve' | 'swing'};
export type Cue = {f: number; kind: string; gain?: number; dur?: number};
export type PlacedCaption = {
  idx: number;
  l1: Styled;
  l2: Styled | null;
  at: number;
  l2At: number;
  deleteAt: number;
  s1: TypeSchedule;
  s2: TypeSchedule | null;
  /** frame the deletion ends (the caption is empty) */
  gone: number;
  word: boolean;
};
export type Placed = {
  idx: number;
  kind: SceneKind;
  spec: SceneSpec;
  sb: number;
  eb: number;
  start: number;
  end: number;
  /** event frames (absolute) */
  ev: Record<string, number>;
  cam: CamSpec;
  /** frames this scene's layer is drawn (it may start before `start` / end after `end` for overlaps) */
  show: [number, number];
};
export type Plan = {
  fps: number;
  bpm: number;
  offsetF: number;
  beatLen: number;
  total: number;
  beat: (n: number) => number;
  scenes: Placed[];
  captions: PlacedCaption[];
  glitches: Glitch[];
  silences: [number, number][];
  cues: Cue[];
  /** caption layer alive (the lone caret blinks between captions) */
  capWindow: [number, number];
  warnings: string[];
};

/* default caption starts (beats after the scene start) — R06 captions start right after each scene's first move */
const CAP_AT: Partial<Record<SceneKind, number>> = {app: 4.06, diagram: 0.94, teleport: 0.3, hero: 0.25, queue: 1.25, table: 0.25, repo: 0.3};
const CAP_L2: Partial<Record<SceneKind, number>> = {teleport: 2.25, queue: 4.08};

export const buildPlan = (p: T06Props, declare = false): Plan => {
  const fps = T06_FPS;
  const G = makeGrid(p.bpm, fps, p.offsetF, 4, declare);
  const L = G.beatLen;
  const warnings: string[] = [];
  const H = (id: string, f: number, kind: string) => (declare ? hinge(id, f, kind) : f);
  const T = (kind: string, at: number, dur: number) => (declare ? declareTransition(kind, at, dur) : at);
  const cues: Cue[] = [];
  const silences: [number, number][] = [];
  const glitches: Glitch[] = [];
  const cue = (f: number, kind: string, gain?: number, dur?: number) => cues.push({f: Math.round(f), kind, gain, dur});
  const typingCues = (at: number, sch: TypeSchedule, gain = -20) => sch.appear.forEach((t) => cue(at + t, 'tick', gain));

  // 1) place scenes on the grid
  let beat = 0;
  const scenes: Placed[] = p.scenes.map((spec, idx) => {
    const sb = beat;
    const eb = beat + spec.beats;
    beat = eb;
    return {idx, kind: spec.kind, spec, sb, eb, start: G.beatF(sb), end: G.beatF(eb), ev: {}, cam: {base: {x: 960, y: 540, s: 1}, t0: 0, push: 0, segs: []}, show: [G.beatF(sb), G.beatF(eb)]};
  });
  const total = scenes.length ? scenes[scenes.length - 1].end : 0;

  // 2) per-scene events + camera
  for (const sc of scenes) {
    const b = (n: number) => G.beatF(sc.sb + n);
    const S = sc.start;
    const E = sc.end;
    const ev = sc.ev;
    const next = scenes[sc.idx + 1];
    switch (sc.spec.kind) {
      case 'boot': {
        const drop = sc.spec.drop ?? 4;
        ev.typeAt = b(0.75);
        ev.explode = b(1.75);
        ev.decode = b(2.5);
        ev.drop = H('drop', b(drop), 'glitch');
        ev.decodeEnd = ev.drop - 6;
        sc.cam = {base: {x: 960, y: 540, s: 1}, t0: S, push: 0.9, segs: [], sway: {ax: 10, ay: 6, period: 520}};
        glitches.push({id: 'drop', peak: ev.drop, attack: 4, release: 10, halo: 14, split: 9, matrix: 0, slices: 5, style: 'plain'});
        T('decode', ev.explode, ev.drop - ev.explode);
        cue(ev.drop, 'drop', 0);
        cue(ev.drop, 'glitch', -4, 0.3);
        cue(ev.explode, 'chatter', -14, (ev.drop - ev.explode) / fps);
        const sch = typeSchedule(p.productName, {word: /[؀-ۿ]/.test(p.productName)});
        typingCues(ev.typeAt, sch, -16);
        break;
      }
      case 'app': {
        const c = sc.spec.content;
        // CRT open from the boot wordmark: collapse ON beat 0, panel opens ON beat 1 (R06 −1.1 f / 0.0 f)
        ev.collapse = H('crt-collapse', S, 'crt');
        ev.expand = S + 10;
        ev.open = H('panel-open', b(1), 'crt');
        ev.lift = ev.open - 12;
        T('crt', S, ev.open + 8 - S);
        ev.promptAt = ev.open + 12;
        ev.promptEnd = ev.promptAt + uiTypeDur(c.prompt);
        const SZ = snapZoom(H('snap', b(4), 'snapZoom'));
        ev.snap = SZ.at;
        if (ev.promptEnd > ev.snap) warnings.push(`app: the prompt finishes typing at ${ev.promptEnd}, after the snap zoom ${ev.snap} — shorten it`);
        ev.click = b(5);
        ev.send = b(7);
        ev.log0 = ev.send + 26;
        const WZ = whipZoom(E - 10);
        ev.whip = WZ.at;
        ev.whipEnd = H('whip', E, 'whipZoom');
        T('whip', ev.whip, 10 + 8);
        const open = APP_CAM.open;
        sc.cam = {
          base: open,
          t0: ev.open,
          push: 0.9,
          sway: {ax: 16, ay: 10, period: 600, until: WZ.at},
          segs: [
            {at: SZ.at, dur: SZ.dur, to: {x: APP_CAM.snap.x, y: APP_CAM.snap.y, s: open.s * SZ.amount}, e: SZ.e},
            {at: ev.send, dur: 40, to: APP_CAM.wide, e: springEase(REFRAME, 40)},
            {at: WZ.at, dur: WZ.dur, to: {x: APP.whipTarget.x, y: APP.whipTarget.y, s: APP_CAM.wide.s * WZ.amount}, e: WZ.e},
          ],
        };
        sc.show = [ev.open, E + 8];
        if (declare) {
          const noPush = {...sc.cam, push: 0};
          const s0 = open.s;
          declareTrack('snap-zoom ×1.51', {at: SZ.at, from: 1, to: SZ.amount, range: [SZ.at - 4, SZ.at + 40], fn: (f) => camAtF(noPush, f).s / s0});
          const sw = APP_CAM.wide.s;
          declareTrack('whip-zoom ×3.6', {at: WZ.at, from: 1, to: WZ.amount, range: [WZ.at - 4, WZ.at + WZ.dur], fn: (f) => camAtF(noPush, f).s / sw});
        }
        cue(ev.collapse, 'crtOff', -6);
        cue(ev.open, 'crtOn', -6);
        cue(ev.snap, 'swish', -6);
        cue(ev.snap, 'impact', -8);
        cue(ev.click, 'click', -10);
        cue(ev.click + 2, 'chatter', -16, 0.3);
        cue(ev.send, 'click', -12);
        cue(ev.whipEnd, 'whoosh', -3, 0.5);
        cue(ev.whipEnd, 'impact', 0);
        for (let i = 0; i < Math.ceil(c.prompt.length / 2); i++) cue(ev.promptAt + i * 4.4, 'tick', -24);
        break;
      }
      case 'diagram': {
        ev.land = S;
        ev.flip = S + 14;
        ev.rows = S + 20;
        ev.links = b(1);
        ev.table = b(2);
        ev.reframe = b(3);
        ev.badges = b(5);
        sc.cam = {
          base: DIAG_CAM.land,
          t0: S,
          push: 0.9,
          sway: {ax: 26, ay: 12, period: 560},
          segs: [
            {at: S, dur: 26, to: DIAG_CAM.mid, e: EG.outExpo},
            {at: ev.reframe, dur: 40, to: DIAG_CAM.wide, e: springEase(REFRAME, 40)},
          ],
        };
        sc.show = [S, E + 4];
        T('morph', S, 8);
        cue(ev.flip, 'chatter', -18, 0.25);
        cue(ev.links, 'swish', -20);
        cue(ev.badges, 'pop', -16);
        break;
      }
      case 'teleport': {
        ev.glitch = H('glitch-split', S, 'glitch');
        glitches.push({id: 'split', peak: S, attack: 10, release: 20, halo: 22, split: 4, matrix: 0, slices: 3, style: 'zoom'});
        T('glitch', S - 8, 20);
        ev.cursor = S + 30;
        ev.menu = b(1) + 16;
        ev.pick = b(2) + 8;
        ev.flood = H('flood', b(3), 'pixel');
        ev.flight = ev.flood + 8;
        ev.landed = ev.flight + 24 + 84;
        ev.revealEnd = ev.landed + 22;
        ev.exit = E - 56;
        T('pixel', ev.flood, ev.revealEnd - ev.flood);
        const tb = TELE_CAM;
        const tPush = 0.6;
        const rate = Math.log(1 + tPush / 100) / fps;
        const pf = Math.exp(rate * (E - S));
        sc.cam = {
          base: tb.base,
          t0: S,
          push: tPush,
          sway: {ax: 18, ay: 8, period: 600, until: E - 56},
          segs: [
            // re-centre on the moved panel, then an ACCELERATING exit (R06: reframe ×0.855, 47 f @30, expo.in)
            {at: ev.landed + 2, dur: 50, to: tb.onB, e: springEase(REFRAME, 50)},
            {at: ev.exit, dur: E - ev.exit, to: {x: tb.hero.x, y: tb.hero.y, s: tb.hero.s / pf}, e: EG.inQuart},
          ],
        };
        if (ev.exit < ev.landed + 52) warnings.push('teleport: scene too short for flood → flight → reveal → re-centre → exit reframe');
        silences.push([E - 21, E]);
        cue(S, 'glitch', -6, 0.3);
        cue(S, 'impact', -4);
        cue(ev.menu, 'click', -10);
        cue(ev.pick, 'click', -10);
        cue(ev.flood, 'flood', -6);
        cue(ev.flight, 'sparkle', -12, (ev.landed - ev.flight) / fps);
        cue(E - 21 - 64, 'riser', -8, 64 / fps);
        break;
      }
      case 'hero': {
        ev.reveal = H('hero-reveal', S, 'reveal');
        T('decode', S, 30);
        ev.fan = S + 10;
        ev.cards = S + 16;
        ev.reframe = b(2.25);
        sc.cam = {base: TELE_CAM.hero, t0: S, push: 1.0, sway: {ax: 0, ay: 10, period: 500}, segs: [{at: ev.reframe, dur: 84, to: {x: TELE_CAM.hero.x + 170, s: 0.97}, e: EG.sineInOut}]};
        sc.show = [S, E + 8];
        cue(S, 'impact', -2);
        cue(S, 'chatter', -14, 0.5);
        cue(ev.cards, 'pop', -16);
        break;
      }
      case 'queue': {
        ev.glitch = H('glitch-matrix', S, 'glitch');
        glitches.push({id: 'matrix', peak: S, attack: 22, release: 60, halo: 14, split: 2, matrix: 1, slices: 2, style: 'dissolve'});
        T('glitch', S - 22, 82);
        ev.inputAt = S + 6;
        ev.sent = ev.inputAt + uiTypeDur(sc.spec.content.input) + 6;
        ev.flash = H('line-flash', b(3), 'crt');
        ev.reveal = H('result-reveal', b(4), 'reveal');
        if (ev.sent > ev.flash - 16) warnings.push('queue: the follow-up is sent too close to the line flash — shorten `input`');
        T('crt', ev.flash - 8, ev.reveal + 8 - (ev.flash - 8));
        glitches.push({id: 'result', peak: ev.reveal, attack: 3, release: 16, halo: 18, split: 3, matrix: 0, slices: 2, style: 'plain'});
        sc.cam = {base: {x: 960, y: 576, s: 1.28}, t0: S - 22, push: 0.9, segs: [], sway: {ax: 20, ay: 10, period: 520}};
        sc.show = [S - 6, E + 6];
        silences.push([ev.reveal - 18, ev.reveal]);
        cue(S, 'glitch', 0, 0.9);
        cue(S, 'impact', -2);
        cue(S + 20, 'crtOn', -6);
        cue(S + 20, 'pop', -8);
        cue(ev.sent, 'click', -12);
        cue(ev.flash, 'crtOff', -6);
        cue(ev.flash + 4, 'chatter', -20, 0.4);
        cue(ev.reveal, 'impact', -4);
        cue(ev.reveal, 'glitch', -12, 0.2);
        cue(ev.reveal - 18 - 48, 'riser', -12, 48 / fps);
        for (let i = 0; i < sc.spec.content.input.length; i++) cue(ev.inputAt + i / 0.45, 'tick', -26);
        break;
      }
      case 'table': {
        ev.in = H('table-in', S, 'zoomFade');
        T('zoomFade', S - 4, 12);
        ev.cli = S + 16;
        ev.multiply = b(1);
        sc.cam = {base: TABLE_CAM.start, t0: S, push: 0.7, sway: {ax: 18, ay: 8, period: 500}, segs: [{at: ev.multiply, dur: 40, to: TABLE_CAM.wide, e: springEase(REFRAME, 40)}]};
        sc.show = [S - 4, E + 4];
        cue(S, 'swish', -10);
        cue(S, 'impact', -8);
        cue(ev.multiply, 'pop', -14);
        for (let i = 0; i < 7; i++) cue(ev.multiply + 6 * (i + 1), 'tick', -18);
        break;
      }
      case 'repo': {
        ev.glitch = H('glitch-repo', S, 'glitch');
        glitches.push({id: 'repo', peak: S, attack: 8, release: 16, halo: 20, split: 4, matrix: 0, slices: 2, style: 'swing'});
        T('glitch', S - 8, 22);
        ev.stamp = H('stamp', b(1), 'stamp');
        ev.opt1 = b(1) + 34;
        ev.opt2 = b(2) + 14;
        sc.cam = {base: {x: 960, y: 495, s: 1}, t0: S, push: 0.9, segs: [], sway: {ax: 22, ay: 10, period: 540}};
        sc.show = [S - 4, E + 30];
        cue(S, 'glitch', -6, 0.3);
        cue(S, 'impact', -5);
        cue(ev.stamp, 'stamp', 0);
        cue(ev.opt1, 'pop', -18);
        cue(ev.opt2, 'pop', -18);
        break;
      }
      case 'end': {
        ev.collapse = H('outro-collapse', S, 'crt');
        T('crt', S, 30);
        ev.logo = H('logo-decode', b(1), 'glitch');
        T('decode', ev.logo, 16);
        glitches.push({id: 'logo', peak: ev.logo, attack: 1, release: 18, halo: 12, split: 6, matrix: 0, slices: 3, style: 'plain'});
        ev.url = b(2);
        ev.sheen = b(3.5);
        ev.sub = b(4);
        ev.fade = E - 60;
        sc.cam = {base: {x: 960, y: 540, s: 1}, t0: ev.logo, push: 1.1, segs: [], sway: {ax: 12, ay: 6, period: 600}};
        silences.push([ev.logo - 18, ev.logo]);
        cue(S, 'crtOff', -4);
        cue(ev.logo - 18 - 56, 'riser', -8, 56 / fps);
        cue(ev.logo, 'impact', 0);
        cue(ev.logo, 'glitch', -6, 0.3);
        cue(ev.logo, 'outro', -6, (E - ev.logo) / fps);
        typingCues(ev.url, typeSchedule(p.urlPrefix + p.url), -22);
        cue(ev.sheen, 'swish', -18);
        cue(ev.sub + 4, 'chatter', -22, 0.3);
        break;
      }
    }
    if (next && sc.spec.kind !== 'end') {
      // scene layers overlap at boundaries (whip cross-morph 8 f, glitch swap ±4, matrix ±6, zoom-fade 12 f)
      sc.show[1] = Math.max(sc.show[1], Math.min(next.end, next.start + 8));
    }
  }
  // the first music bar crash on every downbeat after the drop is the score's job (score.py reads the grid)

  // 3) captions: typed lines, deleted before the next scene's transition
  const capScenes = scenes.filter((s) => 'caption' in s.spec && s.spec.caption);
  const captions: PlacedCaption[] = capScenes.map((sc, i) => {
    const spec = (sc.spec as {caption: CaptionSpec}).caption;
    const l1 = parseMarkup(spec.l1);
    const l2 = spec.l2 ? parseMarkup(spec.l2) : null;
    const word = p.dir === 'rtl' || /[؀-ۿ]/.test(l1.text);
    const s1 = typeSchedule(l1.text, {word});
    const s2 = l2 ? typeSchedule(l2.text, {word}) : null;
    const at = G.beatF(sc.sb + (spec.at ?? CAP_AT[sc.kind] ?? 0.3));
    const auto = at + s1.end + 14;
    const l2At = spec.l2At !== undefined ? G.beatF(sc.sb + spec.l2At) : CAP_L2[sc.kind] !== undefined ? Math.max(auto, G.beatF(sc.sb + CAP_L2[sc.kind]!)) : auto;
    const nextScene = scenes[sc.idx + 1];
    const deleteAt = (nextScene ? nextScene.start : sc.end) - (sc.kind === 'teleport' ? 12 : 18);
    const units = s1.units.length + (s2 ? s2.units.length : 0);
    const gone = deleteAt + Math.ceil(units / 2);
    const typedEnd = s2 ? l2At + s2.end : at + s1.end;
    if (typedEnd > deleteAt - 10) warnings.push(`caption ${i + 1} ("${l1.text}") ends typing at ${typedEnd}, deletion starts ${deleteAt}`);
    typingCues(at, s1);
    if (s2) typingCues(l2At, s2);
    return {idx: i, l1, l2, at, l2At, deleteAt, s1, s2, gone, word};
  });
  const firstCap = captions.length ? captions[0].at - 20 : total;
  const endScene = scenes.find((s) => s.kind === 'end');
  const capWindow: [number, number] = [firstCap, endScene ? endScene.ev.logo ?? endScene.start : total];

  if (declare) {
    // largest type = the pixel wordmark (147 px), smallest read = 18 px mono UI metadata; captions 60 px
    declareTypeRange(147, 16, 18);
  }
  cues.sort((a, bb) => a.f - bb.f);
  return {
    fps,
    bpm: p.bpm,
    offsetF: p.offsetF,
    beatLen: L,
    total,
    beat: (n) => G.beatF(n),
    scenes,
    captions,
    glitches,
    silences,
    cues,
    capWindow,
    warnings,
  };
};

/** glitch amount 0…1 at frame f (attack inExpo to the peak, release cubicOut — R06 S9 11 f / 30–38 f @30) */
export const glitchAt = (g: Glitch, f: number) => {
  if (f < g.peak - g.attack || f > g.peak + g.release) return 0;
  if (f < g.peak) return g.attack <= 0 ? 1 : EG.inExpo(clamp((f - (g.peak - g.attack)) / g.attack));
  return 1 - EG.cubicOut(clamp((f - g.peak) / Math.max(1, g.release)));
};

/** the scene whose `start` is the latest ≤ f */
export const sceneAt = (plan: Plan, f: number) => {
  let cur = plan.scenes[0];
  for (const s of plan.scenes) if (s.start <= f) cur = s;
  return cur;
};
