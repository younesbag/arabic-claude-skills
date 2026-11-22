/* GALLERY — the instrument catalogue. Each ~2 s segment demonstrates ONE instrument or variant in the neutral grey
   style (NEUTRAL), labelled top-left. It is a reference for HOW things move (timing, easing, stagger, camera
   grammar, transitions), never for how a film should LOOK: a real film takes its look from src/style.ts.
   Render: node tools/render.mjs out/gallery.mp4 --draft --comp Gallery · stills: node tools/stills.mjs … --comp Gallery
   Every segment is frame-pure and keyed to its local frame (Sequence); nothing here is used by the Film. */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {translatePath} from '@remotion/paths';
import {
  Backdrop,
  CK,
  Cam,
  Counter,
  Cursor,
  E,
  FontGate,
  KLine,
  KW,
  PillRoll,
  Sheen,
  StyleProvider,
  alpha,
  clamp,
  pr,
  sp,
  useStepped,
  useStyle,
} from '../engine/core';
import {OutlineField, SpokenPills, TexWord, evolveW} from '../engine/effects';
import {Blob, DrawPath, Grain, MorphPath, Particles, ShapePath, makeCircle, makePolygon, makeRect, makeStar, makeTriangle, smoothClosed, squash} from '../engine/shapes';
import {textTexture} from '../engine/tex';
import {Flash, Push, ShapeCarry, Wipe, ZoomThrough, matchRect} from '../engine/transitions';
import {Btn, Card, Chip, DemoTag, Field, Notice} from '../engine/ui';
import type {BackdropSpec, Style, TextEntry, TextExit} from '../style';

/* ───────── shared bits ───────── */
const AR = ['كل', 'فكرة', 'تستحق', 'حركة', 'واضحة'];
const line = (ws: string[], start: number, step: number, extra: Partial<KW> = {}): KW[] => ws.map((t, i) => ({t, at: start + i * step, ...extra}));

/** a word sitting in a scene from before the segment started (for transitions / camera stations) */
const Word: React.FC<{t: string; x?: number; y?: number; size?: number; color?: string; weight?: number}> = ({t, x = 960, y = 540, size, color, weight}) => {
  const s = useStyle();
  return <KLine words={[{t, at: -60}]} x={x} y={y} size={size ?? s.type.display} color={color} weight={weight ?? s.type.key} accent={false} />;
};

const SceneA: React.FC<{t?: number; pill?: string}> = ({t = 0, pill}) => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" t={t} />
      <Word t="قبل" y={520} />
      <div style={{position: 'absolute', left: 860, top: 660, width: 200, height: 72, borderRadius: 36, background: pill ?? s.palette.accent}} />
    </AbsoluteFill>
  );
};
const SceneB: React.FC<{t?: number}> = ({t = 0}) => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="dark" t={t} />
      <Word t="بعد" y={520} color={s.palette.onDark} />
    </AbsoluteFill>
  );
};
/** the transition window every transition segment uses (frames 40 → 80 of 120) */
const TP = (f: number, a = 40, b = 80) => pr(f, a, b, E.inOutS);

const Caption: React.FC<{t: string; y?: number; dark?: boolean; size?: number}> = ({t, y = 860, dark, size = 34}) => {
  const s = useStyle();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: s.type.family, fontSize: size, fontWeight: 500, color: dark ? alpha(s.palette.onDark, 0.6) : s.palette.inkSoft, direction: 'ltr', letterSpacing: 1}}>
      {t}
    </div>
  );
};

/* ───────── backdrops ───────── */
const BD = (spec: BackdropSpec, name: string, dark = false): React.FC => () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop spec={spec} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontFamily: s.type.family, fontSize: 150, fontWeight: 800, color: dark ? s.palette.onDark : alpha(s.palette.ink, 0.85), direction: 'ltr'}}>{name}</div>
      <Caption t={`<Backdrop spec={{kind: '${spec.kind}', …}} /> — always drifting, grain + vignette`} dark={dark} y={700} size={30} />
    </AbsoluteFill>
  );
};

/* ───────── KLine entries / exits ───────── */
const Entry = (kind: TextEntry): React.FC => () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <KLine words={line(AR, 12, 12)} x={960} y={520} size={s.type.title * 1.2} entry={kind} />
      <Caption t={`entry="${kind}" · words at 12 + 12·i · ${s.motion.enterFrames} f · ease ${s.motion.enter}`} />
    </AbsoluteFill>
  );
};

const Exit = (kind: TextExit): React.FC => () => {
  const s = useStyle();
  const next = kind === 'none' ? 50 : 74; // 'none' = a hard swap: the next line lands on the same frame
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <KLine words={line(AR, -40, 0)} x={960} y={520} size={s.type.title * 1.2} exit={kind} exitAt={kind === 'none' ? next : 40} exitDur={24} exitStagger={4} accent={false} />
      <KLine words={line(['والسطر', 'التالي', 'يدخل'], next, 8)} x={960} y={520} size={s.type.title * 1.2} />
      <Caption t={`exit="${kind}" at ${kind === 'none' ? next : 40} · 24 f · exitStagger 4 → next line enters at ${next}`} />
    </AbsoluteFill>
  );
};

const Letters: React.FC = () => {
  const s = useStyle();
  const lat: KW[] = line(['Every', 'frame', 'on', 'purpose.'], 10, 14);
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <KLine words={lat} x={960} y={430} size={s.type.title * 1.25} dir="ltr" letters letterStagger={2} entry="pop" weight={700} />
      <KLine words={line(['والعربية', 'تبقى', 'كلمة', 'كاملة'], 40, 10)} x={960} y={640} size={s.type.title * 0.9} letters entry="pop" />
      <Caption t="letters: per-letter pop for Latin (stagger 2 f) · Arabic falls back to whole words (shaping)" />
    </AbsoluteFill>
  );
};

const Accent: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const words: KW[] = [
    {t: 'الكلمة', at: 6},
    {t: 'الجديدة', at: 22},
    {t: 'تلبس', at: 38},
    {t: 'لوناً', at: 54, hold: 30},
    {t: 'ثم', at: 70},
    {t: 'تستقر.', at: 82, key: true, weight: evolveW(f, 82, 4)},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <KLine words={words} x={960} y={520} size={s.type.title * 1.1} />
      <Caption t="accentRamp → ink over accentFrames · key word = type.key (+ evolveW) · measured reflow re-centres the line" />
    </AbsoluteFill>
  );
};

/* ───────── camera ───────── */
const CamPush: React.FC = () => {
  const s = useStyle();
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 0.94},
    {f: 120, x: 1010, y: 520, s: 1.22, e: E.inOutS},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Cam keys={cam} seed={3}>
        {[0, 1, 2].map((i) => (
          <Card key={i} x={560 + i * 400} y={560 + (i === 1 ? -30 : 20)} w={340} h={420} depth={1}>
            <div style={{position: 'absolute', inset: 40, top: 48}}>
              <div style={{height: 26, width: 180, borderRadius: 13, background: alpha(s.palette.ink, 0.08)}} />
              <div style={{height: 16, width: 240, marginTop: 28, borderRadius: 8, background: alpha(s.palette.ink, 0.05)}} />
              <div style={{height: 16, width: 200, marginTop: 18, borderRadius: 8, background: alpha(s.palette.ink, 0.05)}} />
              <div style={{height: 150, marginTop: 36, borderRadius: 18, background: alpha(s.palette.accent, 0.12)}} />
            </div>
          </Card>
        ))}
        <Word t="دفع" y={200} size={110} />
      </Cam>
      <Caption t="Cam push: s 0.94 → 1.22 over 120 f (inOutS) · handheld drift + breathing zoom" y={960} />
    </AbsoluteFill>
  );
};

const CamPunch: React.FC = () => {
  const f = useStepped();
  const items = ['نموذج', 'ميزة', 'تحديث'];
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 1},
    {f: 30, x: 970, y: 545, s: 1.02, e: E.inOutS},
    {f: 36, x: 1150, y: 548, s: 1.25, rz: -0.6, e: E.expo}, // 6-frame expo punch to +25 %
    {f: 86, x: 1040, y: 545, s: 1.1, rz: 0.2, e: E.inOutS}, // ~50-frame settle
    {f: 120, x: 1030, y: 545, s: 1.1, e: E.lin},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Cam keys={cam} seed={5} blur={f >= 30 && f < 86 ? 0.32 : 1}>
        {items.map((t, i) => (
          <Chip key={t} label={t} x={1400 - i * 440} y={560} size={70} on={i === 0 && f >= 32 ? 1 : 0} />
        ))}
      </Cam>
      <Caption t="Cam punch: 6-frame expo to +25 % on the named item · blur ×0.32 while it is read · 50-frame settle" y={960} />
    </AbsoluteFill>
  );
};

const CamWhip: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const B = 3360; // station B, 2400 px to the right in the world
  const pw = pr(f, 44, 64, E.whip);
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 1},
    {f: 44, x: 1000, y: 540, s: 1.02, e: E.inOutS},
    {f: 64, x: B, y: 540, s: 1.02, e: E.whip},
    {f: 120, x: B + 20, y: 530, s: 1.06, e: E.lin},
  ];
  const lag = -(1 - pw) * 1400; // B's content travels WITH the camera (starts 1400 px toward A, lands as the whip lands)
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Cam keys={cam} seed={6}>
        <Word t="هنا" x={960} y={500} />
        <Card x={960} y={760} w={520} h={120} />
        {Array.from({length: 7}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 1500 + i * 260, top: 300 + ((i * 137) % 480), width: 90 + (i % 3) * 40, height: 90 + (i % 3) * 40, borderRadius: 999, background: alpha(s.palette.accent, 0.18 + 0.08 * (i % 3))}} />
        ))}
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${lag}px)`}}>
          <KLine words={[{t: 'وهناك', at: 50}]} x={B} y={500} size={s.type.display} entry="slide" weight={s.type.key} />
          <Card x={B} y={760} w={520} h={120} style={{transform: `translateX(${-lag * 0.25}px)`}} />
        </div>
      </Cam>
      <Caption t="Cam whip (E.whip, 20 f) between two stations · the next station's content rides in with the whip" y={960} />
    </AbsoluteFill>
  );
};

const CamDive: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const cut = 66;
  const ox = 1240;
  const oy = 560;
  const cam: CK[] = [
    {f: 0, x: 960, y: 540, s: 1},
    {f: 36, x: 1010, y: 545, s: 1.06, e: E.inOutS},
    {f: cut, x: ox, y: oy, s: 12, e: E.in}, // ½ s ease-in: a dive that never stops
  ];
  if (f >= cut) {
    const cam2: CK[] = [
      {f: cut, x: 960, y: 540, s: 1.18},
      {f: cut + 40, x: 960, y: 540, s: 1.0, e: E.expo},
      {f: 120, x: 960, y: 535, s: 1.02, e: E.lin},
    ];
    return (
      <AbsoluteFill>
        <Backdrop name="dark" />
        <Cam keys={cam2} seed={8}>
          <KLine words={[{t: 'في', at: cut - 8}, {t: 'الداخل', at: cut}]} x={960} y={520} size={s.type.display} color={s.palette.onDark} />
        </Cam>
        <Caption t="…whose fill IS the next scene (carry, no flat frame)" y={960} dark />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Cam keys={cam} seed={7}>
        <Word t="ادخل" x={700} y={540} size={120} />
        <div style={{position: 'absolute', left: ox - 180, top: oy - 110, width: 360, height: 220, borderRadius: 40, background: s.palette.dark}} />
        <div style={{position: 'absolute', left: ox - 180, top: oy - 40, width: 360, textAlign: 'center', fontFamily: s.type.family, fontSize: 48, fontWeight: 700, color: s.palette.onDark, direction: 'rtl'}}>الداخل</div>
      </Cam>
      <Caption t="Cam dive: ½ s ease-in INTO an object…" y={960} />
    </AbsoluteFill>
  );
};

const CamOrbit: React.FC = () => {
  const s = useStyle();
  const cam: CK[] = [
    {f: 0, x: 960, y: 560, s: 0.86, rx: 20, ry: -24, rz: -2},
    {f: 120, x: 960, y: 540, s: 0.98, rx: 10, ry: 22, rz: 1, e: E.inOutS},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Cam keys={cam} seed={9} persp={1500}>
        {Array.from({length: 6}).map((_, i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          return (
            <Card key={i} x={560 + c * 400} y={380 + r * 330} w={340} h={280} depth={0.8} style={{transform: `translateZ(${(i % 3) * 60 + r * 40}px)`}}>
              <div style={{position: 'absolute', left: 30, right: 30, top: 34, height: 22, borderRadius: 11, background: alpha(s.palette.accent, 0.25 + 0.12 * c)}} />
              <div style={{position: 'absolute', left: 30, width: 160, top: 80, height: 14, borderRadius: 7, background: alpha(s.palette.ink, 0.06)}} />
            </Card>
          );
        })}
      </Cam>
      <Caption t="Cam orbit/tilt: rx/ry keys + perspective 1500 · cards at different translateZ (parallax)" y={960} />
    </AbsoluteFill>
  );
};

const CamMacro: React.FC = () => {
  const f = useStepped();
  const cam: CK[] = [
    {f: 0, x: 1180, y: 470, s: 3.1},
    {f: 22, x: 1120, y: 470, s: 3.0, e: E.lin},
    {f: 84, x: 960, y: 540, s: 1.0, e: E.inOutS},
    {f: 120, x: 960, y: 545, s: 1.03, e: E.lin},
  ];
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Cam keys={cam} seed={10}>
        <Card x={960} y={560} w={1000} h={560} />
        <Field x={960} y={380} w={860} label="الاسم" value="متجر تجريبي" a={0} b={40} focus={f < 60} />
        <Field x={960} y={560} w={860} label="الهدف" value="" a={0} b={1} />
        <DemoTag x={500} y={764} />
      </Cam>
      <Caption t="Cam macro → pull-back: open at s 3.1 on the caret (read the typing), pull back to reveal the form" y={970} />
    </AbsoluteFill>
  );
};

/* ───────── transitions ───────── */
const TWipe = (kind: 'linear' | 'iris' | 'diamond' | 'blinds' | 'clock'): React.FC => () => {
  const f = useStepped();
  return (
    <AbsoluteFill>
      <SceneA />
      <Wipe p={TP(f)} kind={kind} x={kind === 'iris' ? 960 : 960} y={kind === 'iris' ? 696 : 540} bands={10} feather={kind === 'linear' ? 0.08 : 0.04}>
        <SceneB />
      </Wipe>
      <Caption t={`Wipe kind="${kind}" · p = pr(f, 40, 80, inOutS)${kind === 'linear' ? ' · from the reading-start edge' : ''}`} y={960} dark={TP(f) > 0.6} />
    </AbsoluteFill>
  );
};

const TPush: React.FC = () => {
  const f = useStepped();
  return (
    <AbsoluteFill>
      <Push p={pr(f, 40, 72, E.whip)} from={<SceneA />} to={<SceneB />} blur={14} />
      <Caption t="Push (E.whip, 32 f) · directional blur peaks mid-move · direction follows reading order" y={960} dark={f > 56} />
    </AbsoluteFill>
  );
};

const TZoom: React.FC = () => {
  const f = useStepped();
  return (
    <AbsoluteFill>
      <ZoomThrough p={pr(f, 28, 72, E.in)} x={960} y={696} from={<SceneA />} to={<SceneB />} />
      <Caption t="ZoomThrough: dive into (x, y) of the outgoing scene · incoming lands 0.7 → 1 with a short blur" y={960} dark={f > 60} />
    </AbsoluteFill>
  );
};

const TCarry: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const p = pr(f, 40, 70, E.in);
  if (p >= 1) return <SceneB />;
  return (
    <AbsoluteFill>
      <SceneA pill={s.palette.dark} />
      <ShapeCarry p={p} from={{x: 860, y: 660, w: 200, h: 72, r: 36}} fill={<Backdrop name="dark" />} dur={30}>
        <Word t="بعد" y={520} color={s.palette.onDark} />
      </ShapeCarry>
      <Caption t="ShapeCarry: the dark pill grows to cover the frame; its fill IS the next ground; the next scene lands ON it" y={960} dark={p > 0.5} />
    </AbsoluteFill>
  );
};

const FLASH_STYLE = (s: Style): Style => ({...s, flashMaxFrames: 6});
const TFlash: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  return (
    <StyleProvider style={FLASH_STYLE(s)}>
      <AbsoluteFill>
        {f < 54 ? <SceneA /> : <SceneB />}
        <Flash p={(f - 51) / 6} frames={6} />
        <Caption t="Flash: a DECLARED 6-frame flash on the cut (style.flashMaxFrames must allow it — default 0 throws)" y={960} dark={f >= 54} />
      </AbsoluteFill>
    </StyleProvider>
  );
};

const TMatch: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const p = pr(f, 36, 80, E.inOutS);
  const r = matchRect(p, {x: 180, y: 360, w: 420, h: 300, r: 28}, {x: 560, y: 190, w: 800, h: 560, r: 16});
  return (
    <AbsoluteFill>
      {p < 0.5 ? <SceneA /> : <SceneB />}
      <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, background: s.palette.surface, boxShadow: `0 30px 70px ${alpha(s.palette.dark, 0.3)}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: '8%', right: '8%', top: '12%', height: '12%', borderRadius: 12, background: alpha(s.palette.accent, 0.5)}} />
        <div style={{position: 'absolute', left: '8%', width: '50%', top: '34%', height: '7%', borderRadius: 8, background: alpha(s.palette.ink, 0.08)}} />
        <div style={{position: 'absolute', left: '8%', right: '8%', top: '52%', bottom: '10%', borderRadius: 12, background: alpha(s.palette.ink, 0.04)}} />
      </div>
      <Caption t="match: matchRect(p, a, b) carries a shared element across the cut (ground cuts at p = 0.5)" y={960} dark={p >= 0.5} />
    </AbsoluteFill>
  );
};

/** matching point rings (same angles, same command structure) → a clean morph from a circle to the whole frame */
const RING = (() => {
  const cx = 960;
  const cy = 600;
  const bleed = [-40, -40, 1960, 1120];
  const corners = [
    [bleed[2], bleed[1]],
    [bleed[0], bleed[1]],
    [bleed[0], bleed[3]],
    [bleed[2], bleed[3]],
  ].map(([x, y]) => (Math.atan2(y - cy, x - cx) + Math.PI * 2) % (Math.PI * 2));
  const angs = Array.from({length: 16}, (_, k) => (k / 16) * Math.PI * 2)
    .concat(corners)
    .sort((m, n) => m - n);
  const circ = angs.map((a) => [cx + Math.cos(a) * 150, cy + Math.sin(a) * 150] as [number, number]);
  const rect = angs.map((a) => {
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const tx = dx > 1e-9 ? (bleed[2] - cx) / dx : dx < -1e-9 ? (bleed[0] - cx) / dx : Infinity;
    const ty = dy > 1e-9 ? (bleed[3] - cy) / dy : dy < -1e-9 ? (bleed[1] - cy) / dy : Infinity;
    const t = Math.min(tx, ty);
    return [cx + dx * t, cy + dy * t] as [number, number];
  });
  const straight = (pts: [number, number][]) =>
    pts
      .map((p, i) => {
        const q = pts[(i + 1) % pts.length];
        return `C ${(p[0] + (q[0] - p[0]) / 3).toFixed(2)} ${(p[1] + (q[1] - p[1]) / 3).toFixed(2)} ${(p[0] + ((q[0] - p[0]) * 2) / 3).toFixed(2)} ${(p[1] + ((q[1] - p[1]) * 2) / 3).toFixed(2)} ${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
      })
      .join(' ');
  return {a: smoothClosed(circ), b: `M ${rect[0][0].toFixed(2)} ${rect[0][1].toFixed(2)} ${straight(rect)} Z`};
})();

const TMorph: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const p = pr(f, 36, 84, E.inOutS);
  if (p >= 1) return <SceneB />;
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Word t="شكل" y={260} size={110} />
      <MorphPath a={RING.a} b={RING.b} p={p} fill={s.palette.dark} />
      {p > 0.8 ? (
        <AbsoluteFill style={{opacity: (p - 0.8) / 0.2}}>
          <SceneB />
        </AbsoluteFill>
      ) : null}
      <Caption t="morph: MorphPath circle → the frame (matching point rings); the shape becomes the next ground" y={960} dark={p > 0.5} />
    </AbsoluteFill>
  );
};

/* ───────── shapes & physics ───────── */
const SDraw: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const under = 'M 640 640 C 800 600, 1120 690, 1300 626';
  const loop = 'M 360 820 C 420 700, 560 700, 560 800 C 560 900, 440 900, 470 800 C 500 700, 700 690, 800 780';
  const star = translatePath(makeStar({points: 5, innerRadius: 60, outerRadius: 130}).path, 1390, 690);
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Word t="خط" y={470} />
      <DrawPath d={under} p={pr(f, 12, 50, E.inOutS)} width={10} stroke={s.palette.accent} />
      <DrawPath d={loop} p={pr(f, 30, 80, E.inOutS)} width={6} />
      <DrawPath d={star} p={pr(f, 50, 100, E.inOut)} width={6} cap="round" />
      <Caption t="DrawPath: evolvePath(p, d) — underline, loop, a @remotion/shapes star outline, staggered" y={960} />
    </AbsoluteFill>
  );
};

const SMorph: React.FC = () => {
  const f = useStepped();
  const c = (d: string, w: number, h: number) => translatePath(d, 960 - w / 2, 520 - h / 2);
  const circle = makeCircle({radius: 200});
  const star = makeStar({points: 6, innerRadius: 110, outerRadius: 230, cornerRadius: 10});
  const hex = makePolygon({points: 6, radius: 210, cornerRadius: 20});
  const tri = makeTriangle({length: 420, direction: 'up', cornerRadius: 24});
  const shapes = [circle, star, hex, tri].map((x) => c(x.path, x.width, x.height));
  const wins: [number, number][] = [
    [14, 38],
    [48, 72],
    [82, 106],
  ];
  let k = 0;
  let p = 0;
  wins.forEach(([a, b], i) => {
    if (f >= a) {
      k = i;
      p = pr(f, a, b, E.inOutS);
    }
  });
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <MorphPath a={shapes[k]} b={shapes[k + 1]} p={f < wins[0][0] ? 0 : p} />
      <Caption t="MorphPath: interpolatePath between makeCircle → makeStar → makePolygon → makeTriangle" y={900} />
    </AbsoluteFill>
  );
};

const SBlob: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Blob x={760} y={520} r={260} seed={1} fill={alpha(s.palette.accent, 0.55)} speed={1.4} />
      <Blob x={1160} y={560} r={220} seed={2} fill={alpha(s.palette.accent2, 0.5)} speed={1.1} wobble={0.24} />
      <Blob x={960} y={380} r={130} seed={3} fill={alpha(s.palette.ink, 0.12)} speed={1.8} />
      <Word t="عضوي" y={540} />
      <Caption t="Blob: noise2D-driven closed smooth path (seeded, frame-pure) · wobble / speed" y={940} />
    </AbsoluteFill>
  );
};

const SParticles: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <Particles n={70} seed={4} x={0} y={0} w={1920} h={1080} size={10} color={alpha(s.palette.onDark, 0.7)} drift={2.2} />
      <Particles n={24} seed={9} x={200} y={100} w={1520} h={880} size={26} color={alpha(s.palette.accent, 0.9)} drift={1.2} shape="ring" angle={-60} />
      <Word t="غبار" y={540} color={s.palette.onDark} />
      <Caption t="Particles: seeded dots / rings drifting in a box, wrap with edge fade, twinkle" y={940} dark />
    </AbsoluteFill>
  );
};

const SGrain: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop spec={{kind: 'paper', colors: ['#E9E4DA', '#D8CFBF'], grain: 0}} />
      <Word t="ورق" y={520} color={s.palette.ink} />
      <Grain amount={0.28} size={1.2} />
      <Caption t="Grain amount 0.28 (re-seeds every stepped frame) over a paper backdrop" y={940} />
    </AbsoluteFill>
  );
};

const SSquash: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const ground = 800;
  const period = 40;
  const pos = (fr: number) => {
    const u = (((fr % period) + period) % period) / period;
    const hgt = 420 * (1 - Math.pow(2 * u - 1, 2)) * Math.pow(0.86, Math.floor(fr / period));
    return {x: 380 + fr * 10, y: ground - hgt, u};
  };
  const p0 = pos(f);
  const p1 = pos(f - 1);
  const vy = p0.y - p1.y;
  const near = Math.min(p0.u, 1 - p0.u);
  const impact = near < 0.08 ? 1 - near / 0.08 : 0;
  const [sx, sy] = squash(vy, impact);
  const R = 70;
  const lift = clamp((ground - p0.y) / 420);
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <div style={{position: 'absolute', left: 0, right: 0, top: ground, height: 3, background: s.palette.line}} />
      <div style={{position: 'absolute', left: p0.x - R * (1.2 - 0.5 * lift), top: ground - 10, width: R * 2 * (1.2 - 0.5 * lift), height: 20, borderRadius: '50%', background: alpha(s.palette.dark, 0.18 * (1 - 0.6 * lift))}} />
      <div style={{position: 'absolute', left: p0.x - R, top: p0.y - 2 * R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: s.palette.accent, transform: `scale(${sx}, ${sy})`, transformOrigin: '50% 100%'}} />
      <Caption t="squash(vy, impact): stretch along the speed, squash on contact, volume kept (sx·sy = 1)" y={900} />
    </AbsoluteFill>
  );
};

const SSpring: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const n = 7;
  const shapes = [
    makeCircle({radius: 80}),
    makeRect({width: 160, height: 160, cornerRadius: 36}),
    makeStar({points: 5, innerRadius: 44, outerRadius: 92, cornerRadius: 6}),
    makePolygon({points: 6, radius: 86, cornerRadius: 14}),
    makeTriangle({length: 170, direction: 'up', cornerRadius: 14}),
    makeRect({width: 160, height: 110, cornerRadius: 55}),
    makeStar({points: 8, innerRadius: 60, outerRadius: 90}),
  ];
  const fills = [s.palette.accent, s.palette.ink, s.palette.accent2];
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      {shapes.slice(0, n).map((sh, i) => {
        const k = sp(f, 14 + i * 6, {damping: 9, stiffness: 170, mass: 0.8});
        return <ShapePath key={i} shape={sh} x={960 + (i - (n - 1) / 2) * 210} y={540} fill={fills[i % 3]} scale={k} rotate={(1 - k) * 60} />;
      })}
      <Caption t="sp(f, at, {damping 9, stiffness 170}) staggered 6 f · ShapePath + makeCircle/Rect/Star/Polygon/Triangle" y={820} />
    </AbsoluteFill>
  );
};

const Mover: React.FC<{y: number; label: string}> = ({y, label}) => {
  const s = useStyle();
  const f = useStepped();
  const x = 420 + kfx(f);
  return (
    <>
      <div style={{position: 'absolute', left: 120, top: y - 26, fontFamily: s.type.family, fontSize: 36, color: s.palette.inkSoft, direction: 'ltr'}}>{label}</div>
      <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 24, background: s.palette.accent, transform: `rotate(${f * 3}deg)`}} />
      <KLine words={[{t: 'حركة', at: 20}, {t: 'يدوية', at: 34}]} x={1560} y={y} size={80} entry="pop" accent={false} />
    </>
  );
};
const kfx = (f: number) => 700 * (0.5 - 0.5 * Math.cos((f / 120) * Math.PI * 2));
const SStepped: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Mover y={300} label="stepped 1" />
      <StyleProvider style={{...s, motion: {...s.motion, stepped: 2}}}>
        <Mover y={540} label="on twos" />
      </StyleProvider>
      <StyleProvider style={{...s, motion: {...s.motion, stepped: 3}}}>
        <Mover y={780} label="on threes" />
      </StyleProvider>
      <Caption t="style.motion.stepped / useStepped(n): every engine component animates on the quantised frame" y={960} />
    </AbsoluteFill>
  );
};

/* ───────── UI & data ───────── */
const UCounter: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Counter a={10} b={80} from={0} to={1250} x={960} y={440} size={240} />
      <KLine words={[{t: 'مستخدم', at: 70}]} x={960} y={620} size={70} weight={500} color={s.palette.inkSoft} accent={false} />
      <Counter a={20} b={90} from={0} to={98.6} x={960} y={780} size={90} weight={500} color={s.palette.accent} fmt={(n) => `${n.toFixed(1)}%`} />
      <Caption t="Counter: eased count with speed-derived blur · Arabic digits by default in RTL · custom fmt" y={940} />
    </AbsoluteFill>
  );
};

const UPills: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <PillRoll items={['نموذج', 'ميزة', 'تحديث', 'إصدار', 'أداة', 'منصة']} steps={[0, 30, 48, 66, 84, 100]} x={1180} y={540} size={72} appear={0} />
      <Caption t="PillRoll: the column glides between items (style move ease), blur from its speed" y={940} dark />
    </AbsoluteFill>
  );
};

const UField: React.FC = () => {
  const f = useStepped();
  const click = 78;
  const press = Math.max(0, 1 - Math.abs(f - click) / 6);
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      <Card x={960} y={520} w={1000} h={600} />
      <Field x={960} y={290} w={860} label="اسم المشروع" value="متجر تجريبي" a={4} b={34} focus={f < 36} />
      <Field x={960} y={470} w={860} label="الهدف" value="طلبات أكثر" a={38} b={62} focus={f >= 36 && f < click} />
      <Btn x={960} y={700} w={440} label="أنشئ" press={press}>
        <Sheen at={click + 2} dur={28} strength={0.6} />
      </Btn>
      <Cursor keys={[{f: 50, x: 1500, y: 980}, {f: click - 2, x: 990, y: 710}, {f: 118, x: 1320, y: 900}]} clicks={[click]} appear={50} />
      <DemoTag x={470} y={860} />
      <Caption t="Field typed() + Caret · Cursor moves & clicks (ripple) · Btn press · DemoTag" y={960} />
    </AbsoluteFill>
  );
};

const USheen: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Card x={700} y={520} w={560} h={360}>
        <div style={{position: 'absolute', left: 40, right: 40, top: 40, height: 30, borderRadius: 15, background: alpha(s.palette.accent, 0.35)}} />
        <Sheen at={34} dur={40} strength={0.9} />
      </Card>
      <Btn x={1320} y={520} w={460} h={130} label="ابدأ الآن" size={52}>
        <Sheen at={84} dur={34} strength={0.7} />
      </Btn>
      <Caption t="Sheen: a band of light across a card (34 f) then a button (84 f) — parent overflow hidden" y={900} />
    </AbsoluteFill>
  );
};

const UChips: React.FC = () => {
  const f = useStepped();
  const tags = ['تسويق', 'مبيعات', 'محتوى', 'دعم'];
  const sel = Math.min(3, Math.floor(Math.max(0, f - 10) / 18));
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      {tags.map((t, i) => (
        <Chip key={t} label={t} x={1320 - i * 240} y={380} size={44} on={i === sel ? 1 : 0} />
      ))}
      <Notice x={960} y={540} w={760} title="تم الحفظ" body="أُضيفت الخطوة إلى قائمتك" at={44} />
      <Caption t="Chip (selection walks every 18 f) · Notice slides in at 44 (overshoot from style)" y={900} />
    </AbsoluteFill>
  );
};

/* ───────── optional devices ───────── */
const ETex: React.FC = () => {
  const s = useStyle();
  const tex = textTexture(['نموذج جديد نزل اليوم', 'أداة جديدة كل يوم', 'قائمة أدوات الأسبوع', 'تحديث وصل للتو', 'احفظ هذا قبل يضيع'], {size: 24, color: s.palette.accent, lh: 1.4});
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <TexWord t="ضجيج" at={8} x={960} y={560} size={330} tex={tex} />
      <Caption t="TexWord: a giant word filled with moving text texture (textTexture) + glow" y={940} dark />
    </AbsoluteFill>
  );
};

const EOutline: React.FC = () => {
  const s = useStyle();
  const f = useStepped();
  const beats = [24, 54, 84];
  const kick = beats.reduce((acc, b) => acc + 60 * pr(f, b, b + 16, E.expo), 0);
  const cam: CK[] = [{f: 0, x: 960, y: 540, s: 1}, ...beats.flatMap((b, i) => [{f: b, x: 960, y: 540, s: 1 + i * 0.05, e: E.inOutS}, {f: b + 6, x: 960, y: 540, s: 1.12 + i * 0.05, e: E.expo}] as CK[]), {f: 120, x: 960, y: 540, s: 1.12, e: E.inOutS}];
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <Cam keys={cam} seed={12} blur={0.32}>
        <OutlineField words={['نموذج', 'أداة', 'تحديث', 'ميزة', 'إصدار']} g={f} kick={kick} />
        <KLine words={[{t: 'الضجيج', at: 6}, {t: 'يتسارع', at: 22}]} x={960} y={540} size={s.type.title * 1.1} color={s.palette.onDark} />
      </Cam>
      <Caption t="OutlineField: two depths of outline words · the field SURGES (kick) with each camera punch" y={940} dark />
    </AbsoluteFill>
  );
};

const ESpoken: React.FC = () => {
  const s = useStyle();
  const steps = [8, 34, 58, 82, 92, 100, 106];
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <KLine words={[{t: 'وكل', at: 0}, {t: 'أسبوع:', at: 8}]} x={1680} y={548} size={110} align="right" weight={500} color={s.palette.onDark} />
      <SpokenPills items={['نموذج جديد', 'ميزة جديدة', 'تحديث جديد', 'إصدار جديد', 'أداة أسرع', 'منصة جديدة', 'إضافة جديدة']} steps={steps} x={940} y={540} size={64} spoken={3} />
      <Caption t="SpokenPills: spoken steps snap in 8 f (expo) ON the word, then a flood; rolled-up pills fade by d ≈ −1.6" y={940} dark />
    </AbsoluteFill>
  );
};

/* ───────── the catalogue ───────── */
type Seg = {label: string; C: React.FC; dur?: number; dark?: boolean};
const SEGS: Seg[] = [
  {label: 'Backdrop · solid', C: BD({kind: 'solid', colors: ['#E4E4E4']}, 'solid'), dur: 90},
  {label: 'Backdrop · linear', C: BD({kind: 'linear', colors: ['#F6F6F6', '#D6D6D6', '#EDEDED'], angle: 135}, 'linear'), dur: 90},
  {label: 'Backdrop · radial', C: BD({kind: 'radial', colors: ['#FFFFFF', '#E4E4E4', '#C4C4C4']}, 'radial'), dur: 90},
  {label: 'Backdrop · mesh', C: BD({kind: 'mesh', colors: ['#D4D4D4', '#FAFAFA', '#AEB9C4', '#EFEFEF'], light: 'rgba(255,255,255,0.4)'}, 'mesh'), dur: 90},
  {label: 'Backdrop · paper', C: BD({kind: 'paper', colors: ['#EDE8DF', '#DCD3C3'], grain: 0.08}, 'paper'), dur: 90},
  {label: 'Backdrop · dark radial + light', C: BD({kind: 'radial', colors: ['#2E2E2E', '#1A1A1A', '#0E0E0E'], light: 'rgba(255,255,255,0.08)', vignette: 0.35}, 'dark', true), dur: 90, dark: true},
  ...(['rise', 'mask', 'pop', 'slide', 'fade', 'stamp', 'wipe', 'blur', 'none'] as TextEntry[]).map((k) => ({label: `KLine · entry=${k}`, C: Entry(k)})),
  ...(['up', 'down', 'fade', 'mask', 'scale', 'none'] as TextExit[]).map((k) => ({label: `KLine · exit=${k}`, C: Exit(k)})),
  {label: 'KLine · letters (Latin) + Arabic fallback', C: Letters},
  {label: 'KLine · accent settle · key weight · reflow', C: Accent},
  {label: 'Cam · push', C: CamPush},
  {label: 'Cam · punch', C: CamPunch},
  {label: 'Cam · whip + riding content', C: CamWhip},
  {label: 'Cam · dive (carry into the object)', C: CamDive},
  {label: 'Cam · orbit / tilt (perspective)', C: CamOrbit},
  {label: 'Cam · macro → pull-back', C: CamMacro},
  {label: 'Transition · wipe linear', C: TWipe('linear')},
  {label: 'Transition · iris', C: TWipe('iris')},
  {label: 'Transition · diamond', C: TWipe('diamond')},
  {label: 'Transition · blinds', C: TWipe('blinds')},
  {label: 'Transition · clock', C: TWipe('clock')},
  {label: 'Transition · push', C: TPush},
  {label: 'Transition · zoom-through', C: TZoom},
  {label: 'Transition · carry (ShapeCarry)', C: TCarry},
  {label: 'Transition · flash (declared)', C: TFlash},
  {label: 'Transition · match (matchRect)', C: TMatch},
  {label: 'Transition · morph', C: TMorph},
  {label: 'DrawPath', C: SDraw},
  {label: 'MorphPath', C: SMorph},
  {label: 'Blob', C: SBlob},
  {label: 'Particles', C: SParticles, dark: true},
  {label: 'Grain', C: SGrain},
  {label: 'squash & stretch', C: SSquash},
  {label: 'sp() spring pops · ShapePath', C: SSpring},
  {label: 'stepped · on twos / threes', C: SStepped},
  {label: 'Counter', C: UCounter},
  {label: 'PillRoll', C: UPills, dark: true},
  {label: 'Field · Caret · Cursor · Btn', C: UField},
  {label: 'Sheen', C: USheen},
  {label: 'Chip · Notice', C: UChips},
  {label: 'TexWord', C: ETex, dark: true},
  {label: 'OutlineField · kicks', C: EOutline, dark: true},
  {label: 'SpokenPills', C: ESpoken, dark: true},
];
const DEF = 120;
/** start frame and length of every segment (for stills / reports) */
export const GALLERY_SEGMENTS = SEGS.reduce<{label: string; start: number; dur: number}[]>((acc, s) => {
  const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].dur : 0;
  acc.push({label: s.label, start, dur: s.dur ?? DEF});
  return acc;
}, []);
export const GALLERY_TOTAL = GALLERY_SEGMENTS[GALLERY_SEGMENTS.length - 1].start + GALLERY_SEGMENTS[GALLERY_SEGMENTS.length - 1].dur;

const Label: React.FC<{i: number; text: string; dark?: boolean}> = ({i, text, dark}) => {
  const s = useStyle();
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        top: 30,
        padding: '8px 16px 10px',
        borderRadius: 8,
        background: dark ? alpha(s.palette.onDark, 0.1) : alpha(s.palette.surface, 0.8),
        color: dark ? s.palette.onDark : s.palette.ink,
        fontFamily: 'Consolas, Menlo, monospace',
        fontSize: 26,
        direction: 'ltr',
        whiteSpace: 'nowrap',
        letterSpacing: 0.3,
      }}
    >
      <span style={{opacity: 0.55}}>{String(i + 1).padStart(2, '0')}/{SEGS.length} · </span>
      {text}
    </div>
  );
};

export const Gallery: React.FC = () => {
  const s = useStyle();
  return (
    <AbsoluteFill style={{background: s.palette.bg}}>
      <FontGate>
        {SEGS.map((seg, i) => {
          const g = GALLERY_SEGMENTS[i];
          const C = seg.C;
          return (
            <Sequence key={seg.label} name={seg.label} from={g.start} durationInFrames={g.dur}>
              <C />
              <Label i={i} text={seg.label} dark={seg.dark} />
            </Sequence>
          );
        })}
      </FontGate>
    </AbsoluteFill>
  );
};
