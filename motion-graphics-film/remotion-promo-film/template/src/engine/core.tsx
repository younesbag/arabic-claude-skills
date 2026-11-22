/* Film engine — a NEUTRAL instrument kit: measured kinetic type (RTL or LTR), keyframed camera with velocity blur,
   backdrops, counters, pill rolls, cursor & click, light. It has no look of its own: every default (colours, font,
   radius, easing, text entry/exit, camera blur/drift, grain, stepping) comes from useStyle() — src/style.ts.
   Everything is a pure function of the frame (deterministic, render-safe). Never drive anything from CSS
   animations/transitions, setTimeout, Date, Math.random or an independent GSAP clock — only the frame. */
import React, {CSSProperties, useEffect, useState} from 'react';
import {AbsoluteFill, SpringConfig, continueRender, delayRender, spring, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {DIR, FILES, FONT, FONT_PROBES, FPS} from '../brand';
import type {BackdropSpec, TextEntry, TextExit} from '../style';
import {E, Ease, alpha, backOut, clamp, ease, hasArabic, lerp, mixA, pr, rnd, toAr} from './ease';
import {SPRING, SpringCfg, snapSpringP} from './grammar/springs';
import {Grain} from './shapes';
import {familyOf, useStepped, useStyle} from './style-context';

export * from './ease';
export {StyleProvider, UnsetTag, familyOf, monoOf, shadowOf, useStepped, useStyle} from './style-context';
export {FONT, DIR};
/* the motion grammar (measured springs, easings, carried cuts, optics, beat grid, rig, depth, transitions, FX…) —
   references/grammar.md. Re-exported here so a shot imports everything from '../engine/core'. */
export * from './grammar';

/** spring progress (remotion spring at the composition fps) for an event at frame `at`; 0 before it */
export const sp = (f: number, at: number, cfg?: Partial<SpringConfig>) => (f < at ? 0 : spring({frame: f - at, fps: FPS, config: cfg}));

/* ───────── fonts: gate + measurement ───────── */
const WEIGHTS = [400, 500, 700, 800];
let fontsReady = false;
const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;

/** blocks rendering (delayRender) until every declared family/weight is loaded — style.type.family, displayFamily,
 *  monoFamily and every family with files in brand.ts FILES — measure() is only valid after */
export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const s = useStyle();
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('fonts for measurement')));
  useEffect(() => {
    if (fontsReady) return;
    const fams = Array.from(new Set([FONT, s.type.family, s.type.displayFamily, s.type.monoFamily, ...FILES.map((f) => f.family)].filter((x): x is string => Boolean(x))));
    const weights = Array.from(new Set([...WEIGHTS, s.type.rest, s.type.key, s.type.light]));
    Promise.all(weights.flatMap((w) => fams.flatMap((fam) => FONT_PROBES.map((probe) => document.fonts.load(`${w} 64px "${fam}"`, probe)))))
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
        cache.clear();
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        if (handle !== null) continueRender(handle);
      });
  }, [handle, s]);
  return ready ? <>{children}</> : null;
};

/** rendered width of a string (canvas, cached). `tracking` = letter-spacing in px (added per character, as CSS does) */
export const measure = (text: string, size: number, weight = 800, family = FONT, tracking = 0) => {
  const key = `${family}|${weight}|${size}|${text}`;
  let w = cache.get(key);
  if (w === undefined) {
    if (!ctx) ctx = document.createElement('canvas').getContext('2d');
    ctx!.font = `${weight} ${size}px "${family}"`;
    w = ctx!.measureText(text).width;
    cache.set(key, w);
  }
  return w + (tracking ? tracking * Array.from(text).length : 0);
};

/* ───────── kinetic line (RTL or LTR) with live reflow ───────── */
export type KW = {
  t: string;
  at: number; // frame the word starts entering (usually its spoken start minus a lead)
  size?: number;
  weight?: number;
  /** key word: weight = style.type.key */
  key?: boolean;
  color?: string;
  accent?: string[] | false; // gradient while fresh
  font?: string;
  hold?: number; // frames the accent stays before settling
  glow?: string;
  /** per-word override of the line's entry */
  entry?: TextEntry;
};

export type KLineProps = {
  words: KW[];
  x?: number;
  y?: number;
  /** default style.type.title */
  size?: number;
  /** default style.type.rest */
  weight?: number;
  /** default style.palette.ink */
  color?: string;
  gap?: number; // em
  /** default style.accentRamp ([] or accentFrames 0 → none) */
  accent?: string[] | false;
  /** entry length in frames (default style.motion.enterFrames) */
  enter?: number;
  hold?: number;
  align?: 'center' | 'right' | 'left';
  exitAt?: number;
  /** default style.motion.exitFrames */
  exitDur?: number;
  /** default style.motion.textEntry */
  entry?: TextEntry;
  /** default style.motion.textExit */
  exit?: TextExit;
  /** per-letter stagger for words WITHOUT Arabic characters; Arabic words fall back to word level (shaping) */
  letters?: boolean;
  /** frames between letters (default ≈ style.motion.stagger / 2) */
  letterStagger?: number;
  /** frames between words on exit (default 0 = together) */
  exitStagger?: number;
  /** true (default): the line re-centres continuously while words arrive; false: words appear in final positions */
  reflow?: boolean;
  shadow?: string;
  style?: CSSProperties;
  dir?: 'rtl' | 'ltr';
  /** default style.type.displayFamily ?? family */
  font?: string;
  lineHeight?: number;
};

type Pose = {tx: number; ty: number; sc: number; blur: number; op: number; mask: number | null; wipe: number | null};
const POSE0 = (): Pose => ({tx: 0, ty: 0, sc: 1, blur: 0, op: 1, mask: null, wipe: null});

/** frames a 'spring' entry runs (the house spring settles in ≈ 22–27 f) */
const SPRING_ENTRY_MIN = 32;

/** the entry pose of one unit (word or letter) whose entry started `q` (linear 0…1) ago; `dur` = its length in
 *  frames (the 'spring' entry evaluates the spring at q·dur) */
const entryPose = (kind: TextEntry, q: number, eIn: Ease, s: number, side: number, lh: number, overshoot: number, dur = 20, cfg: SpringCfg = SPRING.HOUSE): Pose => {
  const o = POSE0();
  const p = eIn(q);
  switch (kind) {
    case 'spring': {
      // snap-then-settle on the house spring: starts MOVING (17 % of the rise in frame 1, 35 % by frame 2),
      // lands with ≈ 15 % overshoot (R02 10–19 %), opaque by frame 2 — a front-loaded burst, not a slow start
      const k = snapSpringP(q * dur, 0, cfg);
      o.ty = (1 - k) * s * 0.34;
      o.sc = 0.82 + 0.18 * k;
      o.blur = Math.max(0, 1 - k) * s * 0.1;
      o.op = clamp(q * dur * 0.5);
      break;
    }
    case 'rise':
      o.ty = (1 - p) * s * 0.45;
      o.blur = (1 - p) * s * 0.12;
      o.op = clamp(p * 1.6);
      break;
    case 'slide': // from the reading direction's far side
      o.tx = side * (1 - p) * s * 0.55;
      o.blur = (1 - p) * s * 0.14;
      o.sc = 0.92 + 0.08 * p;
      o.op = clamp(p * 1.6);
      break;
    case 'zoom':
      o.sc = 1 + (1 - p) * 2.2;
      o.blur = (1 - p) * s * 0.2;
      o.op = clamp(p * 2);
      break;
    case 'mask': // the word slides up out of a clipping box (no blur: the edge is the effect)
      o.mask = (1 - p) * s * (lh + 0.12);
      // Arabic dots/hamzas above the letters cross the clip edge before the letter bodies — without a fade they
      // read as stray specks for 2–4 frames (seen by an independent judge in two films)
      o.op = clamp(p * 2.2);
      break;
    case 'pop':
      o.sc = 0.6 + 0.4 * backOut(q, overshoot);
      o.op = clamp(q * 3);
      break;
    case 'fade':
      o.op = p;
      break;
    case 'stamp': {
      // slams down (accelerating) in the first 40 %, then a quick squash-settle
      const k = clamp(q / 0.4);
      const down = E.in(k);
      const r = clamp((q - 0.4) / 0.6);
      o.sc = 1.5 - 0.5 * down - (k >= 1 ? 0.06 * Math.sin(Math.PI * r) * (1 - r) : 0);
      o.op = clamp(k * 3);
      o.blur = (1 - down) * s * 0.03;
      break;
    }
    case 'wipe': // soft-edged reveal from the reading-start edge — the RTL-safe typewriter
      o.wipe = p;
      break;
    case 'blur':
      o.blur = (1 - p) * s * 0.25;
      o.op = clamp(p * 1.4);
      o.sc = 1.04 - 0.04 * p;
      break;
    default:
      break;
  }
  return o;
};

/** applies an exit (ex 0…1, eased) onto a pose */
const exitPose = (o: Pose, kind: TextExit, ex: number, s: number, lh: number, cx: number, x: number) => {
  if (ex <= 0) return;
  switch (kind) {
    case 'up':
      o.ty -= s * 0.62 * ex;
      o.blur += s * 0.125 * ex;
      o.op *= 1 - ex;
      break;
    case 'down':
      o.ty += s * 0.62 * ex;
      o.blur += s * 0.125 * ex;
      o.op *= 1 - ex;
      break;
    case 'mask':
      o.mask = (o.mask ?? 0) - s * (lh + 0.12) * ex;
      o.op *= 1 - clamp((ex - 0.55) / 0.45); // no dot/descender fragments left behind at the end of the exit
      break;
    case 'scale':
      o.sc *= 1 - 0.4 * ex;
      o.op *= 1 - clamp((ex - 0.25) / 0.75);
      break;
    case 'blow':
      o.tx += (cx - x) * 0.55 * ex + (cx >= x ? 1 : -1) * 90 * ex;
      o.blur += 18 * ex;
      o.op *= 1 - ex;
      o.sc *= 1 + 0.1 * ex;
      break;
    case 'none':
      break;
    default: // fade
      o.op *= 1 - ex;
      o.blur += s * 0.08 * ex;
  }
};

export const KLine: React.FC<KLineProps> = (props) => {
  const S = useStyle();
  const f = useStepped();
  const {
    words,
    x = 960,
    y = 540,
    size = S.type.title,
    weight = S.type.rest,
    color = S.palette.ink,
    gap = 0.28,
    enter = S.motion.enterFrames,
    hold = 22,
    align = 'center',
    exitAt,
    exitDur = S.motion.exitFrames,
    entry = S.motion.textEntry,
    exit = S.motion.textExit,
    letters = false,
    exitStagger = 0,
    reflow = true,
    shadow,
    style,
    dir = DIR,
    font,
    lineHeight = S.type.lineHeight,
  } = props;
  const accent = props.accent === undefined ? (S.accentRamp.length > 0 && S.motion.accentFrames > 0 ? S.accentRamp : false) : props.accent;
  const ls = props.letterStagger ?? Math.max(1, Math.round(S.motion.stagger / 2));
  const eIn = ease(S.motion.enter);
  const eOut = ease(S.motion.exit);
  const eSet = ease(S.motion.settle);
  const sCfg: SpringCfg = SPRING[S.motion.spring ?? 'HOUSE'];
  const fam0 = font ?? familyOf(S);
  if (exitAt !== undefined) {
    const gone = exit === 'none' ? exitAt : exitAt + exitDur + exitStagger * (words.length - 1);
    if (f >= gone) return null;
  }
  const items = words.map((w) => {
    const s = w.size ?? size;
    const wt = w.weight ?? (w.key ? S.type.key : weight);
    const fam = w.font ?? fam0;
    const ar = hasArabic(w.t);
    const txt = !ar && S.type.upper ? w.t.toUpperCase() : w.t;
    const trk = ar ? 0 : S.type.tracking * s;
    const width = measure(txt, s, wt, fam, trk);
    const kind: TextEntry = w.entry ?? entry;
    const p = f < w.at ? 0 : kind === 'none' ? 1 : kind === 'spring' ? clamp(snapSpringP(f, w.at, sCfg)) : pr(f, w.at, w.at + enter, eIn);
    return {w, s, wt, fam, ar, txt, trk, width, kind, p, lp: reflow ? p : 1};
  });
  const gapPx = gap * size;
  let total = 0;
  items.forEach((it, i) => (total += (it.width + (i > 0 ? gapPx : 0)) * it.lp));
  // reading order: RTL grows leftwards from the right edge, LTR grows rightwards from the left edge; the line
  // re-centres continuously while words arrive (the "measured reflow")
  const rtl = dir === 'rtl';
  const right = align === 'center' ? x + total / 2 : align === 'right' ? x : x + total;
  const leftEdge = align === 'center' ? x - total / 2 : align === 'left' ? x : x - total;
  let cursor = rtl ? right : leftEdge;
  const side = rtl ? -1 : 1; // 'slide' words come in from the reading direction's far side
  const out: React.ReactNode[] = [];
  items.forEach((it, i) => {
    const g = i > 0 ? gapPx * it.lp : 0;
    let left: number;
    if (rtl) {
      const r = cursor - g;
      cursor = r - it.width * it.lp;
      left = r - it.width;
    } else {
      left = cursor + g;
      cursor = left + it.width * it.lp;
    }
    if (f < it.w.at) return;
    const acc = it.w.accent === undefined ? accent : it.w.accent;
    const hd = it.w.hold ?? hold;
    const settle = acc && S.motion.accentFrames > 0 ? pr(f, it.w.at + hd, it.w.at + hd + S.motion.accentFrames, eSet) : 1;
    const col = it.w.color ?? color;
    const s = it.s;
    const top = y - (s * lineHeight) / 2;
    const cx = left + it.width / 2;
    const exStart = exitAt === undefined ? Infinity : exitAt + exitStagger * i;
    const ex = exit === 'none' ? 0 : pr(f, exStart, exStart + exitDur, eOut);
    if (ex >= 1) return;
    // units: the whole word, or its letters (only for words with no Arabic characters)
    const units: {txt: string; dx: number; at: number; k: number}[] =
      letters && !it.ar
        ? Array.from(it.txt).map((ch, k, arr) => ({txt: ch, dx: measure(arr.slice(0, k).join(''), s, it.wt, it.fam, it.trk), at: it.w.at + k * ls, k}))
        : [{txt: it.txt, dx: 0, at: it.w.at, k: 0}];
    units.forEach((u) => {
      if (f < u.at) return;
      const dur = it.kind === 'spring' ? Math.max(enter, SPRING_ENTRY_MIN) : enter;
      const q = it.kind === 'none' ? 1 : clamp((f - u.at) / Math.max(1, dur));
      const o = entryPose(it.kind, q, eIn, s, side, lineHeight, S.motion.overshoot, dur, sCfg);
      exitPose(o, exit, ex, s, lineHeight, cx, x);
      const isLetter = units.length > 1;
      const uw = isLetter ? measure(u.txt, s, it.wt, it.fam, it.trk) : it.width;
      const padH = s * 0.3;
      const padV = s * 0.12;
      const wrap = o.mask !== null;
      const ul = left + u.dx;
      // a unit reads right-to-left when it is Arabic (or RTL-script text in an RTL line); Latin reads left-to-right
      const unitRtl = !isLetter && (it.ar || (rtl && !/[A-Za-z0-9]/.test(it.txt)));
      const wipeMask =
        o.wipe !== null && o.wipe < 1
          ? `linear-gradient(${unitRtl ? 'to left' : 'to right'}, #000 ${(o.wipe * 114 - 14).toFixed(1)}%, rgba(0,0,0,0) ${(o.wipe * 114).toFixed(1)}%)`
          : undefined;
      const base: CSSProperties = {
        position: 'absolute',
        left: wrap ? padH : ul,
        top: wrap ? padV : top,
        fontFamily: it.fam,
        fontSize: s,
        fontWeight: it.wt,
        lineHeight,
        whiteSpace: 'nowrap',
        direction: unitRtl ? 'rtl' : 'ltr',
        letterSpacing: it.trk ? it.trk : undefined,
        transform: `translate(${o.tx}px, ${o.ty + (wrap ? o.mask ?? 0 : 0)}px) scale(${o.sc})`,
        transformOrigin: '50% 60%',
        filter: o.blur > 0.15 ? `blur(${o.blur.toFixed(2)}px)` : undefined,
        opacity: o.op,
        textShadow: it.w.glow ?? shadow,
        WebkitMaskImage: wipeMask,
        maskImage: wipeMask,
        ...style,
      };
      let node: React.ReactNode;
      const key = `${i}-${u.k}`;
      if (!acc || settle >= 1) {
        node = (
          <span key={key} style={{...base, color: col}}>
            {u.txt}
          </span>
        );
      } else if (isLetter) {
        node = (
          <span key={key} style={{...base, color: mixA(acc[u.k % acc.length], col, settle)}}>
            {u.txt}
          </span>
        );
      } else {
        // fresh / settling: ONE opaque fill whose colours travel from the accent gradient to the base colour.
        // v8.4: the old two-layer crossfade (base at op·settle over accent at op·(1−settle)) dipped ink coverage to
        // ~75 % mid-settle — a light pulse on every word; a lone word on white read as a blank frame.
        const p = it.p;
        node = (
          <React.Fragment key={key}>
            {/* glow / shadow only (transparent glyph), fading in as the word settles, under the fill */}
            <span style={{...base, color: 'transparent', opacity: o.op * settle}}>{u.txt}</span>
            <span
              style={{
                ...base,
                textShadow: undefined,
                color: 'transparent',
                backgroundImage: `linear-gradient(100deg, ${mixA(acc[0], col, settle)} 0%, ${mixA(acc[1] ?? acc[0], col, settle)} ${40 + 60 * (1 - p)}%, ${mixA(acc[2] ?? acc[0], col, settle)} 100%)`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
              }}
            >
              {u.txt}
            </span>
          </React.Fragment>
        );
      }
      if (wrap) {
        // clipping box = the unit's line box (+ pads for Arabic overhangs); the glyph travels inside it
        out.push(
          <span key={`w${key}`} style={{position: 'absolute', left: ul - padH, top: top - padV, width: uw + padH * 2, height: s * lineHeight + padV * 2, overflow: 'hidden'}}>
            {node}
          </span>,
        );
      } else out.push(node);
    });
  });
  return <>{out}</>;
};

/** words("a b c", [f1,f2,f3]) → KW[]; words beyond the given frames follow every `step` frames (default 3 f — the
 *  references stagger words 2–3 f; the old 6 f read as one-then-the-next) */
export const kw = (text: string, ats: number[], extra: Partial<KW> = {}, step = 3): KW[] =>
  text
    .split(' ')
    .filter(Boolean)
    .map((t, i) => ({t, at: ats[Math.min(i, ats.length - 1)] + (i >= ats.length ? (i - ats.length + 1) * step : 0), ...extra}));

/* ───────── camera ───────── */
export type CK = {f: number; x: number; y: number; s: number; rx?: number; ry?: number; rz?: number; e?: Ease};
export const camAt = (keys: CK[], f: number) => {
  let a = keys[0];
  let b = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].f <= f) a = keys[i];
    if (keys[i].f >= f) {
      b = keys[i];
      break;
    }
    b = keys[i];
  }
  const t = a === b ? 1 : (b.e ?? E.inOut)(clamp((f - a.f) / (b.f - a.f)));
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), t)),
    rx: lerp(a.rx ?? 0, b.rx ?? 0, t),
    ry: lerp(a.ry ?? 0, b.ry ?? 0, t),
    rz: lerp(a.rz ?? 0, b.rz ?? 0, t),
  };
};
/** where a world point lands on screen under the camera at frame f (ignores rotation, drift and breathing) — use it
 *  to hand an element's rect to a screen-space transition (ShapeCarry, Wipe iris centre, ZoomThrough). */
export const worldToScreen = (keys: CK[], f: number, x: number, y: number) => {
  const c = camAt(keys, f);
  return {x: 960 + (x - c.x) * c.s, y: 540 + (y - c.y) * c.s, s: c.s};
};

/** World camera: looks at (x,y) of a 1920×1080 world with zoom s; micro handheld drift keeps every frame alive.
    Motion blur is derived from the camera's own velocity (directional Gaussian on the whole view, one render —
    no multi-sample ghosting). `blur` scales it; 0 disables. style.motion.cameraBlur / drift / breathing multiply
    blur, handheld drift and the breathing zoom (0 = a locked-off camera).
    Holds PUSH: `push` (%/s, default style.motion.push ?? 0) is a monotonic zoom-in from the shot's first frame —
    the references push 0.75–4 %/s through every hold; the breathing sine is now ≤ 0.3 % (it used to be ±1.4 %,
    read as floating). Blur uses a SOFT knee (σ = 0.175·v²/(v+knee)) instead of the old hard 3 px/f dead zone:
    drifts stay sharp, a medium move now streaks a little instead of nothing (WHY_BETTER RC4/RC5).
    Keys still ease rest-to-rest per segment (E.inOut by default) — for a camera that never parks use grammar <Rig>. */
export const Cam: React.FC<{keys: CK[]; drift?: number; persp?: number; seed?: number; blur?: number; push?: number; knee?: number; children: React.ReactNode; style?: CSSProperties}> = ({
  keys,
  drift = 1,
  persp = 2200,
  seed = 1,
  blur = 1,
  push,
  knee = 3,
  children,
  style,
}) => {
  const S = useStyle();
  const f = useStepped();
  const n = Math.max(1, Math.round(S.motion.stepped));
  const dr = drift * S.motion.drift;
  const br = drift * S.motion.breathing;
  const pushPct = push ?? S.motion.push ?? 0;
  // continuous float (the camera never parks): a directional push + drift + a faint breathing — applied to BOTH frames
  const breathe = (fr: number) => (1 + 0.003 * br * Math.sin(fr / 83 + seed * 0.7)) * (1 + ((pushPct / 100) * Math.max(0, fr)) / FPS);
  const c = camAt(keys, f);
  const cp = camAt(keys, f - n);
  c.s *= breathe(f);
  cp.s *= breathe(f - n);
  const dx = Math.sin(f / 53 + seed) * 6 * dr + Math.sin(f / 23 + seed * 2) * 1.4 * dr;
  const dy = Math.cos(f / 61 + seed * 1.3) * 4.5 * dr;
  const dz = Math.sin(f / 97 + seed) * 0.22 * dr;
  // motion blur = a 180° shutter streak (half the per-frame displacement), directional, soft knee so drifts and
  // slow pushes stay perfectly sharp (σ < 0.05 px below 1 px/f) while real moves streak in proportion
  const vx = (Math.abs(c.x - cp.x) * c.s) / n;
  const vy = (Math.abs(c.y - cp.y) * c.s) / n;
  const vz = (Math.abs(Math.log(c.s) - Math.log(cp.s)) * 1100) / n;
  const soft = (v: number) => (v * v) / (v + Math.max(0.01, knee));
  const K180 = 0.175; // sigma ≈ 0.35 × streak, streak = 0.5 × speed
  const zi = soft(vz) * K180 * 0.5;
  const bk = blur * S.motion.cameraBlur;
  const sx = Math.min(30, (soft(vx) * K180 + zi) * bk);
  const sy = Math.min(30, (soft(vy) * K180 + zi) * bk);
  const fid = `vb${seed}`;
  const blurOn = sx + sy > 0.35;
  return (
    <AbsoluteFill style={{perspective: persp, perspectiveOrigin: '50% 50%', overflow: 'hidden', filter: blurOn ? `url(#${fid})` : undefined, ...style}}>
      {blurOn ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={fid} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} edgeMode="duplicate" />
          </filter>
        </svg>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transformStyle: 'preserve-3d',
          transform: `translate(960px, 540px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz + dz}deg) scale(${c.s}) translate(${-c.x + dx}px, ${-c.y + dy}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** multi-sample motion blur — kept only for opt-in use (`hq`): with 8 samples it ghosts on fast moves (review D1),
    so by default this is a pass-through and the camera's velocity blur does the job. */
export const MB: React.FC<{on: [number, number][]; samples?: number; shutter?: number; hq?: boolean; children: React.ReactNode}> = ({on, samples = 16, shutter = 180, hq = false, children}) => {
  const f = useCurrentFrame();
  const active = hq && on.some(([a, b]) => f >= a && f <= b);
  if (!active) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <CameraMotionBlur samples={samples} shutterAngle={shutter}>
      {children}
    </CameraMotionBlur>
  );
};

/** isolate Latin runs inside Arabic text (Claude, ChatGPT, Telegram…) so bidi never reorders them */
export const bidi = (s: string): React.ReactNode[] =>
  // a thin space keeps an Arabic letter from gluing onto a Latin word («وClaude» read as «Claudeg», review D2)
  s
    .replace(/([؀-ۿ])([A-Za-z])/g, '$1 $2')
    .split(/([A-Za-z][A-Za-z0-9.+#\-]*(?: [A-Za-z0-9][A-Za-z0-9.+#\-]*)*)/g)
    .map((part, i) =>
      /[A-Za-z]/.test(part) ? (
        <bdi key={i} style={{unicodeBidi: 'isolate', direction: 'ltr'}}>
          {part}
        </bdi>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    );

/* ───────── counters, rolls, scramble, typing ───────── */
export const Counter: React.FC<{
  a: number;
  b: number;
  from: number;
  to: number;
  x: number;
  y: number;
  size: number;
  color?: string;
  weight?: number;
  ease?: Ease;
  fmt?: (n: number) => string;
  blurK?: number;
  font?: string;
  style?: CSSProperties;
}> = ({a, b, from, to, x, y, size, color, weight, ease: ez = E.expo, fmt, blurK = 1, font, style}) => {
  const S = useStyle();
  const f = useStepped();
  const v = lerp(from, to, pr(f, a, b, ez));
  const v2 = lerp(from, to, pr(f - 1, a, b, ez));
  const speed = Math.abs(v - v2);
  const blur = Math.min(14, speed * 0.9 * blurK);
  const format = fmt ?? ((n: number) => (DIR === 'rtl' ? toAr(Math.round(n)) : String(Math.round(n))));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        fontFamily: font ?? familyOf(S),
        fontSize: size,
        fontWeight: weight ?? S.type.key,
        color: color ?? S.palette.ink,
        whiteSpace: 'nowrap',
        lineHeight: 1,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        direction: DIR,
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {format(v)}
    </div>
  );
};

/** vertical roll of pills — the active one (centre) is filled; the column glides between items with blur.
 *  dark = on a dark backdrop (onDark tints); light = accent fill on a light backdrop. */
export const PillRoll: React.FC<{
  items: string[];
  steps: number[]; // frame when item i becomes active (steps[0] ignored → 0)
  x: number;
  y: number;
  size?: number;
  step?: number;
  dur?: number;
  dark?: boolean;
  appear?: number;
  exitAt?: number;
}> = ({items, steps, x, y, size = 64, step, dur = 14, dark = true, appear = 0, exitAt}) => {
  const S = useStyle();
  const P = S.palette;
  const f = useStepped();
  const st = step ?? size * 1.55;
  const eMove = ease(S.motion.move);
  let idx = 0;
  for (let i = 1; i < steps.length; i++) idx += pr(f, steps[i], steps[i] + dur, eMove);
  const ap = pr(f, appear, appear + 18, ease(S.motion.enter));
  const ex = exitAt === undefined ? 0 : pr(f, exitAt, exitAt + 14, ease(S.motion.exit));
  if (ap <= 0 || ex >= 1) return null;
  const vel = steps.slice(1).reduce((acc, s) => acc + Math.max(0, 1 - Math.abs(f - (s + dur * 0.4)) / (dur * 0.6)), 0);
  const rtl = DIR === 'rtl';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
      {items.map((t, i) => {
        const d = i - idx;
        if (Math.abs(d) > 3.2) return null;
        const a = Math.abs(d);
        const act = clamp(1 - a * 1.6);
        const op = clamp(1 - a * 0.28) * ap * (1 - ex);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              [rtl ? 'right' : 'left']: 0,
              top: d * st,
              transform: `translate(0, -50%) scale(${1 - a * 0.05})`,
              transformOrigin: rtl ? '100% 50%' : '0% 50%',
              whiteSpace: 'nowrap',
              fontFamily: familyOf(S),
              fontSize: size,
              fontWeight: S.type.key >= 700 ? 700 : S.type.key,
              lineHeight: 1.2,
              padding: `${size * 0.16}px ${size * 0.5}px ${size * 0.24}px`,
              borderRadius: 999,
              color: dark ? alpha(P.onDark, 0.55 + 0.45 * act) : act > 0.5 ? P.onAccent : P.ink,
              background: dark ? alpha(P.onDark, 0.1 + 0.14 * act) : alpha(P.accent, 0.95 * act),
              border: `${Math.max(2, size * 0.05)}px solid ${dark ? alpha(P.onDark, 0.35 + 0.65 * act) : alpha(P.accent, 0.25 + 0.75 * act)}`,
              boxShadow: act > 0.4 ? `0 0 ${30 * act}px ${alpha(dark ? P.onDark : P.accent, 0.35 * act)}` : undefined,
              opacity: op,
              filter: `blur(${(a * 1.4 + vel * 3).toFixed(2)}px)`,
              direction: DIR,
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};

const POOL_AR = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const POOL_LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
/** decoding scramble: letters cycle randomly, then resolve in logical order (Arabic pool for Arabic text) */
export const scrambled = (text: string, f: number, a: number, b: number, seed = 1) => {
  if (f >= b) return text;
  const pool = hasArabic(text) ? POOL_AR : POOL_LAT;
  const chars = Array.from(text);
  const n = chars.length;
  let out = '';
  for (let k = 0; k < n; k++) {
    const ch = chars[k];
    const done = f >= a + ((b - a) * (k + 1)) / (n + 1);
    if (done || ch === ' ' || /[،.؟…:,!?]/.test(ch)) out += ch;
    else out += pool[Math.floor(rnd(k * 17.3 + Math.floor(f / 2) * 3.1 + seed) * pool.length)];
  }
  return out;
};

/** characters typed between a and b (real typing of Arabic shapes letters as they arrive) */
export const typed = (text: string, f: number, a: number, b: number) => {
  const chars = Array.from(text);
  const n = Math.round(clamp((f - a) / Math.max(1, b - a)) * chars.length);
  return chars.slice(0, n).join('');
};

/** blinking caret; `blink` = full period in frames (default 32; set it to the beat length to blink on the beat —
 *  R06), `solid` keeps it on (while typing, a real caret doesn't blink) */
export const Caret: React.FC<{h: number; color?: string; on?: boolean; blink?: number; solid?: boolean}> = ({h, color, on = true, blink = 32, solid = false}) => {
  const S = useStyle();
  const f = useCurrentFrame();
  const vis = on && (solid || Math.floor(f / Math.max(1, blink / 2)) % 2 === 0);
  return <span style={{display: 'inline-block', width: Math.max(2, h * 0.06), height: h, background: color ?? S.palette.accent, verticalAlign: 'middle', opacity: vis ? 1 : 0, marginInline: h * 0.04, borderRadius: 2}} />;
};

/* ───────── cursor & click ───────── */
export type CurKey = {f: number; x: number; y: number; e?: Ease};
export const curAt = (keys: CurKey[], f: number) => {
  let a = keys[0];
  let b = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].f <= f) a = keys[i];
    if (keys[i].f >= f) {
      b = keys[i];
      break;
    }
    b = keys[i];
  }
  const t = a === b ? 1 : (b.e ?? E.inOutS)(clamp((f - a.f) / (b.f - a.f)));
  return {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t)};
};

/** OS-like black arrow with white rim; clicks = press + ripple (default: the style accent) */
export const Cursor: React.FC<{keys: CurKey[]; clicks?: number[]; size?: number; appear?: number; hideAt?: number; ripple?: string}> = ({keys, clicks = [], size = 64, appear = keys[0].f, hideAt, ripple}) => {
  const S = useStyle();
  const f = useStepped();
  if (f < appear - 2 || (hideAt !== undefined && f > hideAt + 10)) return null;
  const rip = ripple ?? alpha(S.palette.accent, 0.55);
  const {x, y} = curAt(keys, f);
  const vis = pr(f, appear - 2, appear + 8) * (hideAt === undefined ? 1 : 1 - pr(f, hideAt, hideAt + 10));
  let press = 0;
  for (const c of clicks) press = Math.max(press, f >= c - 4 && f <= c + 8 ? 1 - Math.abs(f - c) / 8 : 0);
  const prev = curAt(keys, f - 1);
  const spd = Math.hypot(x - prev.x, y - prev.y);
  return (
    <>
      {clicks.map((c, i) =>
        f >= c && f < c + 34 ? (
          <div key={i} style={{position: 'absolute', left: curAt(keys, c).x, top: curAt(keys, c).y, width: 0, height: 0}}>
            <div
              style={{
                position: 'absolute',
                left: -size * 1.6 * pr(f, c, c + 30),
                top: -size * 1.6 * pr(f, c, c + 30),
                width: size * 3.2 * pr(f, c, c + 30),
                height: size * 3.2 * pr(f, c, c + 30),
                borderRadius: '50%',
                border: `${3 + 5 * (1 - pr(f, c, c + 30))}px solid ${rip}`,
                opacity: 1 - pr(f, c, c + 34, E.lin),
              }}
            />
          </div>
        ) : null,
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        style={{
          position: 'absolute',
          left: x - size * 0.16,
          top: y - size * 0.1,
          transform: `scale(${1 - press * 0.16})`,
          transformOrigin: '16% 10%',
          opacity: vis,
          filter: `drop-shadow(0 ${size * 0.08}px ${size * 0.12}px rgba(0,0,0,0.35))${spd > 18 ? ` blur(${Math.min(3, (spd - 18) * 0.06).toFixed(2)}px)` : ''}`,
          overflow: 'visible',
        }}
      >
        <path d="M5 2 L5 25 L11 19.5 L15 28.5 L19 26.8 L15 18 L23 18 Z" fill="#000000" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ───────── light ───────── */
/** a band of light sweeping across its parent (give the parent overflow: hidden + a radius) */
export const Sheen: React.FC<{at: number; dur?: number; angle?: number; strength?: number; color?: string; style?: CSSProperties}> = ({at, dur = 34, angle = 105, strength = 0.8, color = '#FFFFFF', style}) => {
  const f = useStepped();
  if (f < at || f > at + dur) return null;
  const p = pr(f, at, at + dur, E.inOut) * 180 - 40;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: `linear-gradient(${angle}deg, ${alpha(color, 0)} ${p - 16}%, ${alpha(color, strength)} ${p}%, ${alpha(color, 0)} ${p + 16}%)`,
        mixBlendMode: 'screen',
        borderRadius: 'inherit',
        ...style,
      }}
    />
  );
};

export const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number}> = ({x, y, r, color, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, ${alpha(color, 0)} 70%)`, opacity: o, pointerEvents: 'none'}} />
);

/* ───────── backdrop ───────── */
const stops = (cs: string[]) => cs.map((c, i) => `${c} ${cs.length === 1 ? 0 : ((i / (cs.length - 1)) * 100).toFixed(1)}%`).join(', ');

/** The film's ground, from a named style backdrop (style.backdrops[name]) or an explicit spec. Always alive: the
 *  geometry drifts slowly (spec.drift, 0 = static), an optional light blob wanders, grain re-seeds, a vignette
 *  frames. `t` = the shot's start frame, so a backdrop continues seamlessly across a cut to another shot on it. */
export const Backdrop: React.FC<{name?: string; spec?: BackdropSpec; t?: number; style?: CSSProperties}> = ({name = 'main', spec, t = 0, style}) => {
  const S = useStyle();
  const f = useStepped() + t;
  const b: BackdropSpec = spec ?? S.backdrops[name] ?? Object.values(S.backdrops)[0] ?? {kind: 'solid', colors: [S.palette.bg]};
  const dr = b.drift ?? 1;
  const s = (f / 60) * dr;
  const C = b.colors.length ? b.colors : [S.palette.bg];
  const vig = b.vignette ?? S.texture.vignette;
  const layers: React.ReactNode[] = [];
  if (b.kind === 'linear' && C.length > 1) {
    const ang = (b.angle ?? 180) + Math.sin(s * 0.35) * 7;
    layers.push(
      <AbsoluteFill key="lin" style={{backgroundImage: `linear-gradient(${ang.toFixed(2)}deg, ${stops(C)})`, backgroundSize: '150% 150%', backgroundPosition: `${(50 + Math.sin(s * 0.5) * 40).toFixed(2)}% ${(50 + Math.cos(s * 0.4) * 40).toFixed(2)}%`}} />,
    );
  } else if (b.kind === 'radial' && C.length > 1) {
    const x = 50 + Math.sin(s * 0.6) * 10;
    const y = 45 + Math.cos(s * 0.45) * 8;
    layers.push(<AbsoluteFill key="rad" style={{background: `radial-gradient(120% 110% at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${stops(C)})`}} />);
  } else if (b.kind === 'mesh' && C.length > 1) {
    C.slice(1).forEach((c, i) => {
      const k = i + 1;
      const x = 50 + Math.sin(s * (0.33 + k * 0.11) + k * 2.1) * 34;
      const y = 50 + Math.cos(s * (0.27 + k * 0.09) + k * 1.3) * 30;
      const r = 55 + 10 * Math.sin(s * 0.2 + k);
      layers.push(<AbsoluteFill key={`m${k}`} style={{background: `radial-gradient(${r.toFixed(1)}% ${(r * 1.2).toFixed(1)}% at ${x.toFixed(2)}% ${y.toFixed(2)}%, ${c} 0%, ${alpha(c, 0)} 72%)`}} />);
    });
  } else if (b.kind === 'paper') {
    // static fibres (paper does not move) + low-frequency mottling; a tint wash if a second colour is given
    layers.push(
      <svg key="paper" width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.55}}>
        <filter id="paperF" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves={3} seed={7} result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 0.62" result="mottle" />
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves={2} seed={3} result="fb" />
          <feColorMatrix in="fb" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 0.84" result="fibre" />
          <feMerge>
            <feMergeNode in="mottle" />
            <feMergeNode in="fibre" />
          </feMerge>
        </filter>
        <rect width="100%" height="100%" filter="url(#paperF)" opacity={0.28} />
      </svg>,
    );
    if (C[1]) layers.push(<AbsoluteFill key="tint" style={{background: `radial-gradient(90% 80% at ${(40 + Math.sin(s * 0.3) * 12).toFixed(2)}% ${(35 + Math.cos(s * 0.25) * 10).toFixed(2)}%, ${alpha(C[1], 0.5)}, ${alpha(C[1], 0)} 75%)`}} />);
  }
  // solid (and any kind): a soft drifting shade keeps a flat ground alive without changing its colour
  if (dr > 0) {
    const x = 50 + Math.sin(s * 0.42 + 1.3) * 30;
    const y = 50 + Math.cos(s * 0.31) * 24;
    layers.push(<AbsoluteFill key="shade" style={{background: `radial-gradient(90% 80% at ${x.toFixed(2)}% ${y.toFixed(2)}%, rgba(0,0,0,0) 45%, rgba(0,0,0,${(0.05 * Math.min(1, dr)).toFixed(3)}) 100%)`}} />);
  }
  if (b.light) {
    const lx = 50 + Math.sin(s * 0.55 + 0.4) * 26;
    const ly = 30 + Math.cos(s * 0.4) * 16;
    layers.push(<AbsoluteFill key="light" style={{background: `radial-gradient(45% 50% at ${lx.toFixed(2)}% ${ly.toFixed(2)}%, ${b.light}, ${alpha(b.light, 0)} 70%)`}} />);
  }
  if (vig > 0) layers.push(<AbsoluteFill key="vig" style={{background: `radial-gradient(120% 95% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vig.toFixed(3)}) 100%)`}} />);
  return (
    <AbsoluteFill style={{background: C[0], overflow: 'hidden', ...style}}>
      {layers}
      <Grain amount={b.grain ?? S.texture.grain} />
    </AbsoluteFill>
  );
};

/** fade a layer in/out by frame ranges */
export const Fade: React.FC<{a?: number; b?: number; c?: number; d?: number; children: React.ReactNode; style?: CSSProperties}> = ({a = -1e9, b = -1e9, c = 1e9, d = 1e9, children, style}) => {
  const f = useStepped();
  const o = pr(f, a, b, E.inOut) * (1 - pr(f, c, d, E.inOut));
  if (o <= 0) return null;
  return <AbsoluteFill style={{opacity: o, ...style}}>{children}</AbsoluteFill>;
};
