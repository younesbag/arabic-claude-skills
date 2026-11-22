/* T06 TERMINAL LAUNCH — the composition. Layers (R06 SPEC §8): Ground (bg + glow + dot grid) → STAGE (each scene in
   its own world under its own virtual camera; cross-overlaps at boundaries; the whole stage inside the glitch
   wrapper) → screen FX (CRT lines, time-skip label, matrix field) → the FIXED CAPTION LAYER (never moves with the
   camera) → grain → fade to black. Deterministic: every value is a function of the frame (plan.ts, seeded rnd).
   Props: params.ts (T06Props). Plan + declarations: plan.ts. Audio: a mixed track in `music` (see score.py). */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FontGate} from '../../engine/core';
import {clamp, lerp, rnd} from '../../engine/ease';
import {EG} from '../../engine/grammar/easings';
import {useVelocityFilter, worldTransform} from '../../engine/grammar/rig';
import {springP} from '../../engine/grammar/springs';
import {StyleProvider} from '../../engine/style-context';
import {NEUTRAL, Style} from '../../style';
import {CaptionLayer} from './caption';
import {CamProvider, T06Provider, useT06} from './ctx';
import {loadT06Fonts} from './fonts';
import {FadeBlack, GlitchWrap, Grain, Ground, CrtLine} from './fx';
import {isPixelable, MatrixField, scrambleText} from './glyphs';
import {APP, cy as rectCy, QUEUE, REPO} from './layout';
import type {QueueContent, T06Props} from './params';
import {buildPlan, glitchAt, Placed, Plan, sceneAt} from './plan';
import {AppFocus, AppScene} from './scenes/app';
import {BootScene, lockup} from './scenes/boot';
import {DiagramScene} from './scenes/diagram';
import {EndScene} from './scenes/end';
import {HeroScene, TeleportScene} from './scenes/teleport';
import {QueueScene, RepoScene, TableScene} from './scenes/work';
import {camAtF, Cam} from './timing';

loadT06Fonts();

const SCENES: Record<string, React.FC<{idx: number; f: number}>> = {
  boot: BootScene,
  app: AppScene,
  diagram: DiagramScene,
  teleport: TeleportScene,
  hero: HeroScene,
  queue: QueueScene,
  table: TableScene,
  repo: RepoScene,
  end: EndScene,
};

/** world → screen y of a world point under a camera */
const screenY = (c: Cam, y: number) => 540 + (y - c.y) * c.s;
const screenX = (c: Cam, x: number) => 960 + (x - c.x) * c.s;

type Layer = {o: number; sy: number; oy: number; clip?: string; blur: number; tf?: string; mask?: string};

/** a blocky character-cell dissolve mask (CSS mask-image, SVG data URI): cells with rnd < q are opaque */
const cellMask = (q: number, invert: boolean, seed = 5) => {
  const cols = 40;
  const rows = 23;
  const w = 1920 / cols;
  const h = 1080 / rows;
  let r = '';
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const v = rnd(seed * 13.7 + i * 7.1 + j * 3.3) * 0.85 + 0.15 * (j / rows);
      if ((v < q) !== invert) r += `<rect x='${(i * w).toFixed(1)}' y='${(j * h).toFixed(1)}' width='${(w + 0.6).toFixed(1)}' height='${(h + 0.6).toFixed(1)}'/>`;
    }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='1920' height='1080'>${r}</svg>`)}")`;
};

/** how scene i is drawn at frame f (visibility, cross-overlap opacity, CRT squash/clip, whip blur) */
const layerOf = (plan: Plan, sc: Placed, f: number): Layer | null => {
  if (f < sc.show[0] || f > sc.show[1]) return null;
  const next = plan.scenes[sc.idx + 1];
  const ev = sc.ev;
  const S = sc.start;
  const E = sc.end;
  const L: Layer = {o: 1, sy: 1, oy: 540, blur: 0};
  const outBy = (a: number, dur: number) => 1 - clamp((f - a) / dur);
  switch (sc.kind) {
    case 'boot':
      if (next && f > next.ev.collapse + 12) return null;
      break;
    case 'app': {
      const cOpen = camAtF(sc.cam, ev.open);
      const y0 = screenY(cOpen, rectCy(APP.box));
      if (f < ev.open + 8) {
        const h = lerp(2, 1100, EG.cubicOut(clamp((f - ev.open) / 8)));
        L.clip = `inset(${Math.max(0, y0 - h).toFixed(1)}px 0 ${Math.max(0, 1080 - y0 - h).toFixed(1)}px 0)`;
      }
      if (f >= ev.whip) L.blur = f <= E ? 16 * EG.inQuad(clamp((f - ev.whip) / (E - ev.whip))) : 16;
      if (f > E) L.o = outBy(E, 8);
      break;
    }
    case 'diagram':
      L.o = clamp((f - S) / 8) * (next ? outBy(E - 3, 6) : 1);
      L.blur = 7 * (1 - clamp((f - S) / 9));
      break;
    case 'teleport':
      L.o = clamp((f - (S - 3)) / 6);
      if (f >= E) return null;
      break;
    case 'hero':
      L.o = next ? outBy(E - 6, 12) : 1;
      break;
    case 'queue': {
      L.o = clamp((f - (S - 6)) / 12) * (next ? outBy(E - 2, 8) : 1);
      if (next && f > E - 6) L.tf = `scale(${lerp(1, 1.25, EG.inCubic(clamp((f - (E - 6)) / 12))).toFixed(4)})`;
      const c = camAtF(sc.cam, f);
      L.oy = screenY(c, rectCy(QUEUE.panel));
      if (f >= ev.flash - 8 && f < ev.flash) L.sy = lerp(1, 0.004, EG.inCubic(clamp((f - (ev.flash - 8)) / 8)));
      else if (f >= ev.flash && f < ev.reveal) return null;
      else if (f >= ev.reveal && f < ev.reveal + 8) L.sy = lerp(0.004, 1, EG.cubicOut(clamp((f - ev.reveal) / 8)));
      break;
    }
    case 'table':
      L.o = clamp((f - (S - 2)) / 8) * (next ? outBy(E - 3, 6) : 1);
      L.blur = 10 * (1 - clamp((f - (S - 2)) / 18));
      break;
    case 'repo': {
      L.o = clamp((f - (S - 3)) / 6);
      const c = camAtF(sc.cam, f);
      L.oy = screenY(c, rectCy(REPO.panel));
      if (f >= E) {
        if (f >= E + 12) return null;
        L.sy = lerp(1, 0.004, EG.inCubic(clamp((f - E) / 12)));
      }
      break;
    }
    case 'end':
      break;
  }
  // glitch boundaries each have their own shape (zoom-out / character dissolve / 3D swing)
  const gOut = next ? plan.glitches.find((g) => g.peak === next.start && g.style !== 'plain') : undefined;
  const gIn = plan.glitches.find((g) => g.peak === S && g.style !== 'plain');
  if (gOut) {
    if (gOut.style === 'zoom') {
      L.tf = `scale(${lerp(1, 0.84, EG.inCubic(clamp((f - (E - 10)) / 10))).toFixed(4)})`;
      L.o = f < E - 2 ? 1 : outBy(E - 2, 6);
    } else if (gOut.style === 'dissolve') {
      const q = clamp((f - (E - 22)) / 28);
      if (q > 0) L.mask = cellMask(q, true, 5);
      L.tf = `scale(${lerp(1, 1.4, EG.inCubic(q)).toFixed(4)})`;
      L.o = f < E + 6 ? 1 : 0;
    } else if (gOut.style === 'swing') {
      const q = EG.inCubic(clamp((f - (E - 8)) / 10));
      L.tf = `perspective(1600px) rotateY(${(-26 * q).toFixed(2)}deg) rotateX(${(7 * q).toFixed(2)}deg) scale(${(1 - 0.1 * q).toFixed(4)})`;
      L.o = f < E - 1 ? 1 : outBy(E - 1, 5);
    }
  }
  if (gIn && f < S + 40) {
    if (gIn.style === 'zoom') {
      // the new world lands TILTED in 3D and settles flat (R06 f510–520)
      const k = f >= S - 3 ? springP(f, S - 3, {stiffness: 200, damping: 19, mass: 1}) : 0;
      L.tf = `perspective(1500px) rotateX(${lerp(18, 0, k).toFixed(2)}deg) scale(${lerp(1.1, 1, k).toFixed(4)})`;
      L.o = Math.min(L.o, clamp((f - (S - 4)) / 6));
      L.blur = Math.max(L.blur, 6 * (1 - clamp((f - S) / 12)));
    } else if (gIn.style === 'dissolve') {
      const q = clamp((f - (S - 8)) / 26);
      if (q < 1) L.mask = cellMask(q, false, 5);
      L.tf = `scale(${lerp(1.3, 1, EG.outExpo(clamp((f - (S - 6)) / 30))).toFixed(4)})`;
      L.o = f >= S - 8 ? 1 : 0;
    } else if (gIn.style === 'swing') {
      L.blur = Math.max(L.blur, 6 * (1 - clamp((f - S) / 12)));
      const k = f >= S - 4 ? springP(f, S - 4, {stiffness: 220, damping: 20, mass: 1}) : 0;
      L.tf = `perspective(1600px) rotateY(${lerp(24, 0, k).toFixed(2)}deg) rotateX(${lerp(-5, 0, k).toFixed(2)}deg) scale(${lerp(0.92, 1, k).toFixed(4)})`;
      L.o = Math.min(L.o, clamp((f - (S - 4)) / 5));
    }
  }
  if (L.o <= 0.003) return null;
  return L;
};

const SceneLayer: React.FC<{sc: Placed; f: number; layer: Layer}> = ({sc, f, layer}) => {
  const Comp = SCENES[sc.kind];
  const c = camAtF(sc.cam, f);
  const pv = camAtF(sc.cam, f - 1);
  const vx = Math.abs(c.x - pv.x) * c.s;
  const vy = Math.abs(c.y - pv.y) * c.s;
  const vz = Math.abs(Math.log(c.s) - Math.log(pv.s)) * 1100;
  // camera velocity blur (soft knee, directional) — the whip overrides it with its declared 0 → 16 px
  const [vf, svg] = useVelocityFilter(vx, vy, vz, layer.blur > 0.3 ? 0 : 0.22, 3);
  const filt = [layer.blur > 0.3 ? `blur(${layer.blur.toFixed(2)}px)` : vf, layer.sy < 0.999 ? `brightness(${(1 + 1.6 * (1 - layer.sy)).toFixed(2)})` : undefined].filter(Boolean).join(' ') || undefined;
  const wt = worldTransform({...c, rx: 0, ry: 0, rz: 0});
  const settle = sc.cam.segs.reduce((m, s) => Math.max(m, s.at + s.dur), sc.cam.t0);
  const base = camAtF({...sc.cam, sway: undefined, push: 0}, settle);
  // whip depth of field: the target row stays sharp over the blurred layer
  const focus = sc.kind === 'app' && layer.blur > 0.3 && f >= sc.ev.whip;
  return (
    <AbsoluteFill
      style={{
        opacity: layer.o,
        clipPath: layer.clip,
        transform: [layer.tf, layer.sy < 0.999 ? `scaleY(${layer.sy.toFixed(4)})` : undefined].filter(Boolean).join(' ') || undefined,
        transformOrigin: `960px ${layer.oy.toFixed(1)}px`,
        WebkitMaskImage: layer.mask,
        maskImage: layer.mask,
      }}
    >
      <AbsoluteFill style={{filter: filt}}>
        {svg}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: wt}}>
          <CamProvider value={{c, base}}>
            <Comp idx={sc.idx} f={f} />
          </CamProvider>
        </div>
      </AbsoluteFill>
      {focus ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: wt}}>
          <AppFocus idx={sc.idx} f={f} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Stage: React.FC<{f: number}> = ({f}) => {
  const {plan} = useT06();
  let g = null as null | (typeof plan.glitches)[number];
  let gk = 0;
  for (const x of plan.glitches) {
    const k = glitchAt(x, f);
    if (k > gk) {
      gk = k;
      g = x;
    }
  }
  const layers = plan.scenes
    .map((sc) => ({sc, layer: layerOf(plan, sc, f)}))
    .filter((x): x is {sc: Placed; layer: Layer} => x.layer !== null);
  return (
    <GlitchWrap k={gk} f={f} halo={g?.halo} split={g?.split} slices={g?.slices} seed={g ? g.peak : 1} tint={g?.matrix ? 0.34 : 0.22}>
      {layers.map(({sc, layer}) => (
        <SceneLayer key={sc.idx} sc={sc} f={f} layer={layer} />
      ))}
    </GlitchWrap>
  );
};

/** screen-space CRT lines: boot → app open, the queue line flash (+ time-skip label), the outro collapse */
const ScreenFX: React.FC<{f: number}> = ({f}) => {
  const {p, plan, pal, mono, sans} = useT06();
  const out: React.ReactNode[] = [];
  for (const sc of plan.scenes) {
    const ev = sc.ev;
    if (sc.kind === 'app') {
      const prev = plan.scenes[sc.idx - 1];
      const C = ev.collapse;
      const O = ev.open;
      if (f >= C + 6 && f < O + 8) {
        const cb = prev ? camAtF(prev.cam, C) : {x: 960, y: 540, s: 1};
        const Lk = lockup(p.productName, p.wordmark === 'pixel' || (p.wordmark === 'auto' && isPixelable(p.productName)), sans);
        const wx = screenX(cb, Lk.wordXLock + Lk.wordW / 2);
        const wy = screenY(cb, 540);
        const w0 = Lk.wordW * cb.s;
        const cOpen = camAtF(sc.cam, O);
        const yO = screenY(cOpen, rectCy(APP.box));
        const wO = APP.box.w * cOpen.s;
        const kx = springP(f, C + 10, {stiffness: 250, damping: 16, mass: 0.5});
        const lq = EG.inOutCubic(clamp((f - (O - 12)) / 12));
        let x = lerp(wx, 960, kx);
        let w = lerp(w0, 1920 * 0.99, kx);
        let y = wy;
        if (f >= O - 12) {
          y = lerp(wy, yO, lq);
          w = lerp(1920 * 0.99, wO, lq);
          x = 960;
        }
        const o = clamp((f - (C + 6)) / 5);
        if (f < O) out.push(<CrtLine key="l1" x={x} y={y} w={w} h={3.5} o={o} />);
        if (f >= C + 8 && f < O + 4) {
          for (let i = 0; i < 14; i++) {
            const t = f - (C + 8) - (i % 7) * 2;
            if (t < 0 || t > 18) continue;
            const side = i < 7 ? -1 : 1;
            const px = x + side * (w / 2 + t * (4 + 5 * rnd(i * 3.1)));
            const py = y + (rnd(i * 7.7) - 0.5) * 2 * t * 2.2;
            out.push(<div key={`sp${i}`} style={{position: 'absolute', left: px, top: py, width: 5, height: 5, background: pal.accent, opacity: 1 - t / 18, boxShadow: `0 0 8px ${pal.accent}`}} />);
          }
        }
        else {
          const q = clamp((f - O) / 4);
          const h = lerp(2, 560, EG.cubicOut(clamp((f - O) / 8)));
          out.push(<CrtLine key="l1a" x={960} y={yO - h} w={wO} h={3} o={1 - q} />, <CrtLine key="l1b" x={960} y={yO + h} w={wO} h={3} o={1 - q} />);
        }
      }
    }
    if (sc.kind === 'queue') {
      const F = ev.flash;
      const R = ev.reveal;
      const c = camAtF(sc.cam, F);
      const yc = screenY(c, rectCy(QUEUE.panel));
      const w0 = QUEUE.panel.w * c.s;
      if (f >= F - 4 && f < R) {
        const q = EG.inOutCubic(clamp((f - F) / 18));
        const flick = f >= R - 18 ? 0.25 + 0.2 * (Math.floor(f / 3) % 2) : 1;
        out.push(<CrtLine key="q1" x={960} y={yc + 34 * q} w={lerp(w0, 1920 * 0.3, q)} h={3} o={clamp((f - (F - 4)) / 4) * lerp(1, 0.55, q) * flick} />);
      }
      const label = (sc.spec as {content: QueueContent}).content.flashLabel;
      if (f >= F + 4 && f < R - 2) {
        const txt = scrambleText(label, f, (i) => F + 6 + i * 1.1, 13);
        out.push(
          <div key="ql" style={{position: 'absolute', left: 0, width: 1920, top: yc - 30, textAlign: 'center', fontFamily: `'${mono}'`, fontSize: 30, color: pal.ink, whiteSpace: 'pre', opacity: clamp((f - F - 4) / 4)}}>
            {txt}
          </div>,
        );
      }
      if (f >= R && f < R + 8) {
        const q = clamp((f - R) / 8);
        const h = lerp(2, (QUEUE.panel.h * c.s) / 2, EG.cubicOut(q));
        out.push(<CrtLine key="q2a" x={960} y={yc - h} w={w0} h={3} o={1 - q} />, <CrtLine key="q2b" x={960} y={yc + h} w={w0} h={3} o={1 - q} />);
      }
    }
    if (sc.kind === 'end') {
      const prev = plan.scenes[sc.idx - 1];
      const E0 = sc.start;
      const c = prev ? camAtF(prev.cam, E0) : {x: 960, y: 540, s: 1};
      const yc = prev && prev.kind === 'repo' ? screenY(c, rectCy(REPO.panel)) : 540;
      const w0 = prev && prev.kind === 'repo' ? REPO.panel.w * c.s : 1400;
      if (f >= E0 + 6 && f < ev.logo + 4) {
        const q = EG.inOutCubic(clamp((f - (E0 + 12)) / 18));
        const w = lerp(w0, 1920 * 0.34, q);
        const flick = f >= ev.logo - 18 && f < ev.logo ? 0.75 + 0.25 * (Math.floor(f / 3) % 2) : 1;
        const o = clamp((f - (E0 + 6)) / 5) * lerp(1, 0.7, q) * flick * (1 - clamp((f - ev.logo) / 4));
        out.push(<CrtLine key="e1" x={960} y={lerp(yc, 470, q)} w={w} h={3} o={o} />);
      }
    }
  }
  // the matrix field of the big glitch
  for (const g of plan.glitches) {
    if (g.matrix <= 0) continue;
    const k = glitchAt(g, f) * g.matrix;
    const zs = 1 + 0.35 * EG.inOutCubic(clamp((f - (g.peak - g.attack)) / (g.attack + g.release)));
    if (k > 0.01)
      out.push(
        <AbsoluteFill key={`m${g.id}`} style={{transform: `scale(${zs.toFixed(4)})`}}>
          <MatrixField k={k} f={f} seed={7} />
        </AbsoluteFill>,
      );
  }
  return <>{out}</>;
};

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {plan} = useT06();
  const endSc = plan.scenes.find((s) => s.kind === 'end');
  const cur = sceneAt(plan, f);
  return (
    <AbsoluteFill>
      <Ground f={f} cam={camAtF(cur.cam, f)} />
      <Stage f={f} />
      <ScreenFX f={f} />
      <CaptionLayer />
      <Grain f={f} amount={0.045} />
      {endSc ? <FadeBlack f={f} from={endSc.ev.fade} to={plan.total} /> : null}
    </AbsoluteFill>
  );
};

/** style for the engine components (FontGate reads the families from it) */
const styleFor = (p: T06Props): Style => ({
  ...NEUTRAL,
  name: 'T06 terminal launch',
  palette: {...NEUTRAL.palette, bg: p.palette.bg, surface: p.palette.surface, ink: p.palette.ink, inkSoft: p.palette.inkSoft, accent: p.palette.accent, accent2: p.palette.fringeB, onAccent: p.palette.onAccent, line: p.palette.line, dark: p.palette.bg, onDark: p.palette.ink},
  type: {...NEUTRAL.type, family: p.fonts.sans, monoFamily: p.fonts.mono, rest: 500, key: 600, light: 400},
});

export const T06TerminalLaunch: React.FC<T06Props> = (props) => {
  const plan = useMemo(() => buildPlan(props), [props]);
  const style = useMemo(() => styleFor(props), [props]);
  return (
    <StyleProvider style={style}>
      <T06Provider value={{p: props, plan, pal: props.palette, mono: props.fonts.mono, sans: props.fonts.sans, rtl: props.dir === 'rtl'}}>
        <AbsoluteFill style={{background: props.palette.bg}}>
          <FontGate>
            <Film />
          </FontGate>
          {props.music ? <Audio src={staticFile(props.music)} /> : null}
        </AbsoluteFill>
      </T06Provider>
    </StyleProvider>
  );
};

/** duration of a T06 film for given props (for <Composition calculateMetadata> / registry) */
export const t06Duration = (props: T06Props) => buildPlan(props).total;
