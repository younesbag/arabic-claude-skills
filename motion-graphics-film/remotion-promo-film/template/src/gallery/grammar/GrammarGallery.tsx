/* GRAMMAR GALLERY — every motion-grammar primitive (engine/grammar, references/grammar.md) demonstrated once, in the
   neutral grey, on a 120 BPM grid: 13 screens × one bar (2×2 tiles, each a full 1920×1080 stage at half scale) and
   a full-frame finale that composes them (rig + depth planes + spring words + carried cut + slam + shock + flash).
   It shows HOW things move, never how a film should look. Timing + declarations: ./plan.ts.
   Render: node tools/render.mjs out/grammar.mp4 --draft --comp Grammar · stills: node tools/stills.mjs … --comp Grammar */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {DIR, W} from '../../brand';
import {
  Atmosphere,
  Backdrop,
  CRTCollapse,
  CRTOpen,
  CaptionLayer,
  CardWall,
  ChapterChrome,
  ColourFlood,
  Confetti,
  Conveyor,
  DepthStack,
  Doodle,
  DropCounter,
  EG,
  EchoTrail,
  FocusRail,
  FontGate,
  Glass,
  GlitchRGB,
  Glint,
  GooMorph,
  Handwrite,
  HueGlow,
  ImpactKit,
  ImplodeFlash,
  KLine,
  KeyCast,
  Lens,
  LensFlare,
  LightBarWipe,
  LiveTail,
  MetronomeHUD,
  MoBlur,
  PaperBG,
  PixelTeleport,
  Plane,
  PoseLayer,
  Rig,
  RollMatch,
  ScatterAssemble,
  ScissorsTear,
  ShapeMatch,
  SheetSlide,
  ShockRing,
  SlotCounter,
  Sparks,
  Spotlight,
  Stamp,
  StepCounter,
  Sticker,
  StopMotion,
  Swing3D,
  Tape,
  TornEdgeRise,
  TypeLine,
  VerticalSmear,
  ZoomDefocus,
  ZoomThroughIris,
  alpha,
  ambientPush,
  blurFromScale,
  carryCut,
  clamp,
  colorState,
  focusPull,
  impactShake,
  leanIn,
  lerp,
  logScale,
  midMove,
  parabola,
  peakVelocityPan,
  pressSquash,
  quadToMatrix3d,
  snapZoom,
  springTo,
  sway,
  toAr,
  useStepped,
  useStyle,
  vel,
  whipZoom,
} from '../../engine/core';
import {Blob as Blobby} from '../../engine/shapes';
import {Flash, Rect} from '../../engine/transitions';
import {BARS_N, FIN, FINALE, FINALE_AT, G, LOGSCALE, SCREEN, SCREENS, SPRING_TILE, TOTAL, finaleSlam, houseBar, screenStart, springBar, transAt, wordAt} from './plan';

export const GRAMMAR_TOTAL = TOTAL;
const useF = () => useStepped();
const mono = 'Consolas, Menlo, monospace';

/* ───────── shared bits ───────── */
const Label: React.FC<{t: string; dark?: boolean}> = ({t, dark}) => {
  const S = useStyle();
  return (
    <div style={{position: 'absolute', left: 40, bottom: 34, padding: '10px 22px 12px', borderRadius: 12, background: dark ? alpha(S.palette.onDark, 0.12) : alpha(S.palette.surface, 0.85), color: dark ? S.palette.onDark : S.palette.ink, fontFamily: mono, fontSize: 40, direction: 'ltr', whiteSpace: 'nowrap', zIndex: 900}}>
      {t}
    </div>
  );
};
const Word: React.FC<{t: string; x?: number; y?: number; size?: number; color?: string}> = ({t, x = 960, y = 520, size = 170, color}) => {
  const S = useStyle();
  return <KLine words={[{t, at: -60}]} x={x} y={y} size={size} color={color} weight={S.type.key} accent={false} />;
};
const PILL: Rect = {x: 860, y: 664, w: 200, h: 72, r: 36};
const SceneA: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <Word t="قبل" />
      <div style={{position: 'absolute', left: PILL.x, top: PILL.y, width: PILL.w, height: PILL.h, borderRadius: PILL.r, background: S.palette.accent}} />
    </AbsoluteFill>
  );
};
const SceneB: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <Word t="بعد" color={S.palette.onDark} />
    </AbsoluteFill>
  );
};
const Card: React.FC<{x: number; y: number; w: number; h: number; t?: string; dark?: boolean; r?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, t, dark, r = 40, children, style}) => {
  const S = useStyle();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, background: dark ? S.palette.dark : S.palette.surface, boxShadow: '0 30px 70px -20px rgba(0,0,0,0.35)', overflow: 'hidden', ...style}}>
      {t ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: S.type.family, fontWeight: S.type.key, fontSize: h * 0.32, color: dark ? S.palette.onDark : S.palette.ink, direction: 'rtl'}}>{t}</div> : null}
      {children}
    </div>
  );
};

/* ───────── s01 springs · easings · stagger ───────── */
const DSprings: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const base = 900;
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <div style={{position: 'absolute', left: 160, right: 160, top: base - 560, height: 4, background: alpha(S.palette.ink, 0.3)}} />
      {SPRING_TILE.map((n, i) => {
        const h = 560 * springBar(n, f);
        return (
          <React.Fragment key={n}>
            <div style={{position: 'absolute', left: 240 + i * 300, width: 180, top: base - Math.max(0, h), height: Math.max(0, h), borderRadius: 14, background: S.palette.accent}} />
            <div style={{position: 'absolute', left: 240 + i * 300, width: 180, top: base + 16, textAlign: 'center', fontFamily: mono, fontSize: 40, color: S.palette.ink}}>{n}</div>
          </React.Fragment>
        );
      })}
      <Label t="SPRING presets · measured overshoot" />
    </AbsoluteFill>
  );
};
const DEasings: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const row = (e: (t: number) => number, y: number, name: string) => {
    const xOf = (t: number) => lerp(1640, 280, e(clamp(t)));
    const q = clamp((f - 30) / 60);
    return (
      <React.Fragment key={name}>
        {Array.from({length: 16}, (_, k) => (
          <div key={k} style={{position: 'absolute', left: xOf(k / 15) - 10, top: y - 10, width: 20, height: 20, borderRadius: 10, background: alpha(S.palette.ink, 0.22)}} />
        ))}
        <div style={{position: 'absolute', left: xOf(q) - 44, top: y - 44, width: 88, height: 88, borderRadius: 44, background: S.palette.accent}} />
        <div style={{position: 'absolute', left: 280, top: y + 70, fontFamily: mono, fontSize: 40, color: S.palette.ink}}>{name}</div>
      </React.Fragment>
    );
  };
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      {row(EG.snapDrift, 330, 'EG.snapDrift — 40 % by 10 % of time')}
      {row(EG.inOutCubic, 700, 'inOut — rest-to-rest (the exception)')}
      <Label t="easings · spacing every 4 f" />
    </AbsoluteFill>
  );
};
const DBars: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const H0 = [420, 610, 330, 700, 520, 450, 640];
  const rtl = DIR === 'rtl';
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      {Array.from({length: BARS_N}, (_, i) => {
        const k = houseBar(i, f);
        const x = rtl ? 1560 - i * 190 : 260 + i * 190;
        const h = H0[i] * k;
        return <div key={i} style={{position: 'absolute', left: x, width: 130, top: 880 - Math.max(0, h), height: Math.max(0, h), borderRadius: 12, background: i === 3 ? S.palette.accent : alpha(S.palette.ink, 0.55)}} />;
      })}
      <Label t="HOUSE spring · stagger 2.2 f (R→L)" />
    </AbsoluteFill>
  );
};
const DWords: React.FC = () => {
  const words = ['كل', 'فكرة', 'تستحق', 'حركة'];
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <KLine words={words.map((t, i) => ({t, at: wordAt(i)}))} y={500} size={170} entry="spring" exitAt={100} exit="up" />
      <Label t="KLine entry='spring' · 3 f stagger" />
    </AbsoluteFill>
  );
};

/* ───────── s02 carry cut · optics · beat ───────── */
const DCarry: React.FC = () => {
  const f = useF();
  const cc = carryCut(f, transAt('carryCut') + 20, {y: -520, s: 0.06}, [20, 16]);
  return (
    <AbsoluteFill>
      <Backdrop name="alt" />
      {cc.showOut ? (
        <PoseLayer pose={cc.out}>
          <Card x={560} y={290} w={800} h={420} t="قبل" />
        </PoseLayer>
      ) : (
        <PoseLayer pose={cc.in}>
          <Card x={560} y={290} w={800} h={420} t="بعد" dark />
        </PoseLayer>
      )}
      <Label t={`carryCut · v matched (in = ${cc.k.toFixed(2)}× out)`} />
    </AbsoluteFill>
  );
};
const DMoBlur: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const xOf = (fr: number) => (fr < 90 ? springTo(fr, 30, 1570, 350, 'SNAP') : springTo(fr, 90, 350, 1570, 'SNAP'));
  const x = xOf(f);
  const vx = vel(xOf, f);
  const ball = (y: number) => <div style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: 90, background: S.palette.accent}} />;
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <MoBlur vx={vx} vy={0}>
        {ball(340)}
      </MoBlur>
      <EchoTrail dx={vx} dy={0}>
        {ball(720)}
      </EchoTrail>
      <Label t="MoBlur (own velocity, no dead zone) · EchoTrail" />
    </AbsoluteFill>
  );
};
const DFocus: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const s = logScale(f, 24, 60, 4, 1, EG.cubicOut) * ambientPush(f, 60, 3.8);
  const front = Math.max(focusPull(f, 60, 36, 18), blurFromScale(s, 1.05, 8)) + (f > 90 ? 10 * EG.inOutQuad(clamp((f - 90) / 16)) : 0);
  const back = f < 90 ? 10 : focusPull(f, 106, 16, 10);
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <div style={{position: 'absolute', inset: 0, filter: `blur(${back.toFixed(2)}px)`}}>
        <Word t="خلفية" y={300} size={130} color={alpha(S.palette.onDark, 0.8)} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${s.toFixed(4)})`, transformOrigin: '960px 640px', filter: front > 0.2 ? `blur(${front.toFixed(2)}px)` : undefined}}>
        <Card x={610} y={500} w={700} h={300} t="تركيز" />
      </div>
      <Label t="focusPull (sharp ON the beat) · rack focus" dark />
    </AbsoluteFill>
  );
};
const DBeat: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const beat = Math.floor(f / G.beatLen);
  const p = G.pulse(f, 8);
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <div style={{position: 'absolute', left: 960 - 200, top: 520 - 200, width: 400, height: 400, borderRadius: 200, border: `10px solid ${S.palette.onDark}`, transform: `scale(${(1 + 0.22 * p).toFixed(4)})`, opacity: 0.4 + 0.6 * p}} />
      <Word t={toAr(beat + 1)} y={520} size={200} color={S.palette.onDark} />
      <MetronomeHUD grid={G} x={80} y={70} size={40} label="120 BPM" color={S.palette.onDark} />
      <Label t="makeGrid(120) · pulse · MetronomeHUD" dark />
    </AbsoluteFill>
  );
};

/* ───────── s03 typing ───────── */
const AR_LINE = 'اكتب فكرتك وخلّ الحركة تتكلم';
const DTypeWord: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="main" />
    <TypeLine text={AR_LINE} at={10} x={1760} y={520} size={100} mode="word" every={7} />
    <Label t="TypeLine · Arabic word mode · 1 word / 7 f" />
  </AbsoluteFill>
);
const DTypeLatin: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="main" />
    <TypeLine text="Plan the next step in minutes" at={10} x={160} y={520} size={92} mode="grapheme" cps={45} selection={{k: 3}} />
    <Label t="grapheme · 45 cps · SelectionTrail" />
  </AbsoluteFill>
);
const DTypeMask: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <TypeLine text={AR_LINE} at={10} x={1760} y={520} size={100} mode="grapheme" cps={22.5} />
    <Label t="Arabic grapheme · MASK (joins intact) · 22.5 cps" />
  </AbsoluteFill>
);
const DTypeDelete: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="dark" />
    <TypeLine text="npx motion init --beat" at={4} x={200} y={500} size={88} mono mode="r06" deleteAt={82} deletePer={2.3} color="#F2F2F2" blink={30} />
    <KeyCast label="⌘ K" at={30} x={560} y={760} size={52} />
    <KeyCast label="⏎" at={60} x={900} y={760} size={52} />
    <Label t="r06 cadence (3 on / 1 off) · deleteClock · KeyCast" dark />
  </AbsoluteFill>
);

/* ───────── s04 rig · depth · counters ───────── */
const DRig: React.FC = () => {
  const S = useStyle();
  const keys = [
    {f: 0, x: 820, y: 540, s: 1},
    {f: 60, x: 1150, y: 510, s: 1.22},
    {f: 119, x: 1330, y: 600, s: 1.3, hold: true},
  ];
  return (
    <AbsoluteFill style={{background: S.palette.bg}}>
      <Rig keys={keys} moves={[snapZoom(90, 1.18, 16)]} layered push={2}>
        <DepthStack>
          <Plane z={-1} parallax={0.45} blur={6} dim={0.8}>
            {Array.from({length: 28}, (_, i) => (
              <div key={i} style={{position: 'absolute', left: -300 + (i % 7) * 420, top: -120 + Math.floor(i / 7) * 330, width: 340, height: 240, borderRadius: 24, background: alpha(S.palette.ink, 0.12)}} />
            ))}
          </Plane>
          <Plane z={0}>
            <Card x={700} y={380} w={560} h={320} t="واجهة" />
            <Card x={1320} y={330} w={420} h={260} t="بيانات" dark />
          </Plane>
          <Plane z={1} parallax={1.6} blur={12}>
            <div style={{position: 'absolute', left: 300, top: 740, width: 300, height: 300, borderRadius: 150, background: alpha(S.palette.accent, 0.8)}} />
            <div style={{position: 'absolute', left: 1650, top: 120, width: 200, height: 200, borderRadius: 100, background: alpha(S.palette.accent, 0.6)}} />
          </Plane>
        </DepthStack>
      </Rig>
      <Label t="Rig (never parks) · DepthStack 3 planes · parallax" />
    </AbsoluteFill>
  );
};
const DCardWall: React.FC = () => {
  const f = useF();
  const s = springTo(f, 26, 0.35, 1, 'CARD') * ambientPush(f, 50, 3.8);
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <CardWall n={32} cols={8} at={0} dur={60} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${s.toFixed(4)})`, transformOrigin: '960px 540px'}}>
        <Card x={610} y={330} w={700} h={420} t="بطل" />
      </div>
      <Label t="CardWall (blurred back plane) · CARD spring + push 3.8 %/s" dark />
    </AbsoluteFill>
  );
};
const DDrop: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="main" />
    <DropCounter from={0} to={1284} at={26} x={960} y={520} size={260} />
    <Label t="DropCounter · lands with 7 % squash" />
  </AbsoluteFill>
);
const DSlot: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <SlotCounter value={4850} at={22} x={960} y={520} size={250} stagger={6} />
    <Label t="SlotCounter · per-digit reels, spring landing" />
  </AbsoluteFill>
);

/* ───────── s05 counters · fx ───────── */
const DLive: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <LiveTail base={1284} at={30} x={960} y={360} size={200} />
      <StepCounter values={[53, 44, 33, 31, 25]} at={30} every={12} x={960} y={720} size={170} color={S.palette.accent} />
      <Label t="LiveTail (+1…3 / 3 f) · StepCounter pulse" />
    </AbsoluteFill>
  );
};
const DShock: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const k = springTo(f, 26, 0, 1, 'POP');
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <div style={{position: 'absolute', left: 960 - 80, top: 540 - 80, width: 160, height: 160, borderRadius: 40, background: S.palette.onDark, transform: `scale(${k.toFixed(4)})`}} />
      <ShockRing at={30} x={960} y={540} r={300} chroma />
      <ShockRing at={90} x={960} y={540} r={300} />
      <Sparks at={30} x={960} y={540} n={40} />
      <LensFlare at={30} x={960} y={540} />
      <Label t="ShockRing (chroma) · Sparks · LensFlare" dark />
    </AbsoluteFill>
  );
};
const DImpact: React.FC = () => {
  const f = useF();
  const sh = impactShake(f, 35, 12);
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <AbsoluteFill style={{transform: `translate(${sh.dx}px, ${sh.dy}px)`}}>
        <Stamp text="معتمد" at={30} x={960} y={520} size={130} rot={-5} />
        <ImpactKit at={35} x={960} y={520} />
      </AbsoluteFill>
      <Label t="STAMP spring · ImpactKit · impactShake" />
    </AbsoluteFill>
  );
};
const DGlint: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="dark" />
    <HueGlow x={510} y={290} w={900} h={440} r={48} />
    <Card x={510} y={290} w={900} h={440} r={48} t="لمعة">
      <Glint at={30} />
      <Glint at={90} />
    </Card>
    <Label t="Glint (one pass, 15 f) · HueGlow (hue 360°/120 f)" dark />
  </AbsoluteFill>
);

/* ───────── s06 atmosphere · glass · goo ───────── */
const DAtmo: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill style={{background: S.palette.dark}}>
      <Atmosphere embers={30} />
      <Word t="عمق" color={S.palette.onDark} />
      <Label t="Atmosphere: dot grid · nebula · embers (permanent plane)" dark />
    </AbsoluteFill>
  );
};
const DSpot: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <Card x={660} y={380} w={600} h={320} t="نجم" />
    <Spotlight at={30} x={960} y={540} />
    <Confetti at={60} x={960} y={420} />
    <Label t="Spotlight (dim 55 %) · Confetti" />
  </AbsoluteFill>
);
const GlassGround: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop spec={{kind: 'mesh', colors: ['#D9D9D9', '#8FA3B8', '#F2F2F2', '#6E7F92'], drift: 2}} />
      <Blobby x={620} y={420} r={230} seed={3} fill={S.palette.accent} speed={2} />
      <Blobby x={1340} y={640} r={190} seed={5} fill={alpha(S.palette.ink, 0.6)} speed={2} />
      <Word t="زجاج" y={420} size={220} color={S.palette.ink} />
    </AbsoluteFill>
  );
};
const DGlass: React.FC = () => {
  const f = useF();
  const y = springTo(f, 26, 760, 330, 'HOUSE');
  return (
    <AbsoluteFill>
      <GlassGround />
      <Glass x={460} y={y} w={1000} h={420} r={60}>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Tajawal', fontSize: 110, fontWeight: 800, color: '#FFFFFF', direction: 'rtl'}}>واجهة</div>
      </Glass>
      <Label t="Glass: backdrop blur 14 · saturate 1.4 · rim · contact shadow" />
    </AbsoluteFill>
  );
};
const ONE = [{x: 960, y: 520, r: 190}];
// the split keeps the source blob as the CENTRE one (index 0 pairs with index 0); the others are born from it
const THREE = [
  {x: 960, y: 520, r: 130},
  {x: 520, y: 520, r: 130},
  {x: 1400, y: 520, r: 130},
];
const DGoo: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      {f < 90 ? <GooMorph at={transAt('goo')} a={ONE} b={THREE} fill="#E8E8E8" /> : <GooMorph at={90} a={THREE} b={ONE} fill="#E8E8E8" />}
      <Label t="GooMorph split / merge (GOO spring +26 %)" dark />
    </AbsoluteFill>
  );
};

/* ───────── s07 lens · paper ───────── */
const LensScene: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="main" />
    <Word t="عدسة فوق النص تكبّره" y={520} size={120} />
  </AbsoluteFill>
);
const DLens: React.FC = () => {
  const f = useF();
  const xs = [1560, 1180, 800, 420];
  let x = xs[0];
  for (let n = 1; n < xs.length; n++) x = lerp(x, xs[n], clamp(springTo(f, G.beatF(n) - 4, 0, 1, 'HOUSE')));
  return (
    <AbsoluteFill>
      <LensScene />
      <Lens x={x} y={520} r={190}>
        <LensScene />
      </Lens>
      <Label t="Lens: magnified re-render · chromatic fringe · HOUSE hops" />
    </AbsoluteFill>
  );
};
const DSticker: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const k = springTo(f, 26, 0.3, 1, 'POP');
  return (
    <AbsoluteFill>
      <PaperBG kind="kraft" />
      <StopMotion n={2}>
        <Sticker rot={-6}>
          <div style={{position: 'absolute', left: 760, top: 300, width: 400, height: 400, borderRadius: 200, background: S.palette.accent, transform: `scale(${k.toFixed(4)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Tajawal', fontSize: 110, fontWeight: 800, color: '#FFFFFF'}}>لصقة</div>
        </Sticker>
      </StopMotion>
      {f > 32 ? <Tape x={960} y={300} rot={-8} /> : null}
      <Stamp text="جديد" at={60} x={1450} y={760} size={90} />
      <Label t="Sticker (die-cut) · Tape · Stamp · on twos" />
    </AbsoluteFill>
  );
};
const DHand: React.FC = () => {
  const f = useF();
  const pts: [number, number][] = [
    [1560, 700],
    [1300, 720],
    [1000, 690],
    [700, 730],
    [420, 700],
  ];
  return (
    <AbsoluteFill>
      <PaperBG kind="white" />
      <Handwrite text="فكرة واحدة كل أسبوع" at={8} x={1580} y={500} size={120} />
      <Doodle pts={pts} p={clamp((f - 40) / 26)} width={10} />
      <Label t="Handwrite (whole words) · Doodle (line boil)" />
    </AbsoluteFill>
  );
};
const DSway: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const sw = sway(f, 2, 2.5, 10, 0.5, 2);
  return (
    <AbsoluteFill>
      <PaperBG kind="watercolour" />
      <StopMotion n={2}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${sw.dx}px, ${sw.dy}px) rotate(${sw.rz}deg)`, transformOrigin: '960px 540px'}}>
          <Card x={610} y={340} w={700} h={400} t="قصاصة" style={{boxShadow: `10px 14px 0 ${alpha(S.palette.ink, 0.25)}`}} />
        </div>
      </StopMotion>
      <Label t="PaperBG watercolour · sway on twos (StopMotion)" />
    </AbsoluteFill>
  );
};

/* ───────── s08 misc ───────── */
const DColor: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const s = pressSquash(f, 30);
  const c = colorState(f, 30, S.palette.accent, S.palette.ink, 22);
  const glow = f >= 38 && f < 70 ? 1 - (f - 38) / 32 : 0;
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <div style={{position: 'absolute', left: 560, top: 400, width: 800, height: 240, borderRadius: 120, background: S.palette.surface, border: `8px solid ${c}`, transform: `scale(${s.toFixed(4)})`, boxShadow: `0 0 ${60 * glow}px ${alpha(S.palette.accent, 0.6 * glow)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Tajawal', fontSize: 110, fontWeight: 800, color: c}}>اضغط</div>
      <Label t="pressSquash 3 f → 0.74 · colorState accent → ink 22 f" />
    </AbsoluteFill>
  );
};
const DConveyor: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <Conveyor words={['كل', 'خطوة', 'تفتح', 'الخطوة', 'التالية']} at={0} every={20} move={40} y={520} size={130} />
    <Label t="Conveyor: tokens pop, row keeps sliding" />
  </AbsoluteFill>
);
const DRail: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="main" />
    <FocusRail items={['فكرة', 'خطة', 'تنفيذ', 'نتيجة', 'قياس', 'تحسين']} at={0} step={30} move={24} x={1500} y={520} size={110} />
    <Label t="FocusRail · listStep · opacity by distance" />
  </AbsoluteFill>
);
const DChrome: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <ChapterChrome kicker="01 · FIRST STEP" line1="ابدأ من هنا" line2="خطوة واحدة" at={6} outAt={100} size={100} top={330} />
    <CaptionLayer text="ترجمة خارج الكاميرا" at={20} end={112} size={56} />
    <Label t="ChapterChrome (fixed rows) · CaptionLayer" />
  </AbsoluteFill>
);

/* ───────── s09 misc · camera moves ───────── */
const DHomo: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const quad: [[number, number], [number, number], [number, number], [number, number]] = [
    [520, 300],
    [1500, 250],
    [1700, 850],
    [320, 900],
  ];
  const m = quadToMatrix3d(1000, 600, quad);
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <polygon points={quad.map((p) => p.join(',')).join(' ')} fill={alpha(S.palette.onDark, 0.08)} stroke={alpha(S.palette.onDark, 0.3)} strokeWidth={3} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 600, transformOrigin: '0 0', transform: m}}>
        {Array.from({length: 60}, (_, k) => {
          const i = k % 10;
          const j = Math.floor(k / 10);
          const o = clamp((f - 20 - (9 - i) * 3 - j * 2) / 10);
          return <div key={k} style={{position: 'absolute', left: i * 100 + 4, top: j * 100 + 4, width: 92, height: 92, borderRadius: 8, background: alpha(S.palette.accent, 0.85 * o)}} />;
        })}
      </div>
      <Label t="quadToMatrix3d · data painted in perspective" dark />
    </AbsoluteFill>
  );
};
const DParabola: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const p = parabola(f, 18, {x0: 1650, y0: 820, vx: -19, vy: -30, g: 0.8});
  const lean = leanIn(f, 60, 119, 0.176);
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lean.toFixed(4)})`, transformOrigin: '600px 480px'}}>
        <Card x={300} y={300} w={600} h={360} t="ميل" />
      </div>
      {Array.from({length: 12}, (_, k) => {
        const q = parabola(f - k * 3, 18, {x0: 1650, y0: 820, vx: -19, vy: -30, g: 0.8});
        return f - k * 3 >= 18 ? <div key={k} style={{position: 'absolute', left: q.x - 14, top: q.y - 14, width: 28, height: 28, borderRadius: 14, background: alpha(S.palette.accent, 0.3 - k * 0.02)}} /> : null;
      })}
      {f >= 18 && p.y < 1100 ? <div style={{position: 'absolute', left: p.x - 50, top: p.y - 50, width: 100, height: 100, borderRadius: 50, background: S.palette.accent}} /> : null}
      <Label t="parabola (g 0.8 px/f²) · leanIn +17.6 % cubic.in" />
    </AbsoluteFill>
  );
};
const DWhip: React.FC = () => {
  const S = useStyle();
  const keys = [
    {f: 0, x: 960, y: 540, s: 1},
    {f: 119, x: 1000, y: 520, s: 1.08},
  ];
  return (
    <AbsoluteFill style={{background: S.palette.bg}}>
      <Rig keys={keys} moves={[peakVelocityPan(8, 260, 40), whipZoom(90, 3.6, 10)]}>
        <Backdrop name="alt" />
        {Array.from({length: 12}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 120 + (i % 6) * 300, top: 200 + Math.floor(i / 6) * 420, width: 220, height: 220, borderRadius: 30, background: alpha(S.palette.ink, 0.12)}} />
        ))}
        <Word t="هدف" x={1220} y={520} size={120} />
      </Rig>
      <Label t="peakVelocityPan (starts at max v) · whipZoom ×3.6 / 10 f" />
    </AbsoluteFill>
  );
};
const DLogScale: React.FC = () => {
  const f = useF();
  const s = LOGSCALE(f);
  const dx = lerp(0, -160, midMove(f, 0, 119, EG.snapDrift, 0.3));
  return (
    <AbsoluteFill>
      <Backdrop name="main" />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx.toFixed(1)}px) scale(${s.toFixed(4)})`, transformOrigin: '960px 520px', filter: f > 30 && f < 36 ? 'blur(3px)' : undefined}}>
        <Word t="افتتاح" y={520} size={200} />
      </div>
      <Label t="logScale 1.6 → 1 snapDrift (R01 opening) · midMove" />
    </AbsoluteFill>
  );
};

/* ───────── s10–s13 transitions ───────── */
const DCRT: React.FC = () => {
  const f = useF();
  const at = transAt('crt');
  return (
    <AbsoluteFill>
      {f < at + 9 ? (
        <CRTCollapse at={at}>
          <SceneA />
        </CRTCollapse>
      ) : (
        <CRTOpen at={at + 9}>
          <SceneB />
        </CRTOpen>
      )}
      <Label t="CRTCollapse → CRTOpen (9 + 11 f)" dark />
    </AbsoluteFill>
  );
};
const DZoomIris: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <ZoomThroughIris at={transAt('zoomIris')} x={960} y={700} from={<SceneA />} to={<SceneB />} fill={S.palette.accent} />
      <Label t="ZoomThroughIris ×9 / 12 f → iris 11 f" dark />
    </AbsoluteFill>
  );
};
const DLightBar: React.FC = () => (
  <AbsoluteFill>
    <LightBarWipe at={transAt('lightBar')} from={<SceneA />} to={<SceneB />} />
    <Label t="LightBarWipe quartOut 13 f · echo smear 4 f" dark />
  </AbsoluteFill>
);
const DZoomDefocus: React.FC = () => (
  <AbsoluteFill>
    <ZoomDefocus at={transAt('zoomDefocus')} from={<SceneA />} to={<SceneB />} />
    <Label t="ZoomDefocus (out 6 f, in 3–11 f) + ring" dark />
  </AbsoluteFill>
);
const DFlood: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <SceneA />
      <ColourFlood at={transAt('flood')} x={PILL.x + PILL.w / 2} y={PILL.y + PILL.h / 2} r0={36} color={S.palette.dark}>
        <SceneB />
      </ColourFlood>
      <Label t="ColourFlood 6 f inExpo (next scene inside)" dark />
    </AbsoluteFill>
  );
};
const DShapeMatch: React.FC = () => {
  const S = useStyle();
  const B: Rect = {x: 460, y: 280, w: 1000, h: 480, r: 48};
  return (
    <AbsoluteFill>
      <ShapeMatch at={transAt('shapeMatch')} a={PILL} b={B} from={<SceneA />} to={<Backdrop name="dark" />} shape={(r) => <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, background: S.palette.accent}} />} />
      <Label t="ShapeMatch · shared element over a 16 f cross-fade" dark />
    </AbsoluteFill>
  );
};
const DPixel: React.FC = () => {
  const S = useStyle();
  const a: Rect = {x: 260, y: 300, w: 420, h: 420, r: 40};
  const b: Rect = {x: 1240, y: 300, w: 420, h: 420, r: 210};
  return (
    <AbsoluteFill>
      <PixelTeleport
        at={transAt('pixel')}
        a={a}
        b={b}
        cols={12}
        rows={12}
        ground={<Backdrop name="dark" />}
        element={<div style={{position: 'absolute', left: a.x, top: a.y, width: a.w, height: a.h, borderRadius: a.r, background: S.palette.onDark}} />}
        to={<div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, background: S.palette.accent}} />}
      />
      <Label t="PixelTeleport · flood 4 f · column delay 0–12 f" dark />
    </AbsoluteFill>
  );
};
const DGlitch: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const at = transAt('glitch');
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <GlitchRGB at={at}>
        <Word t={f < at + 11 ? 'إشارة' : 'تشويش'} color={S.palette.onDark} />
      </GlitchRGB>
      <Label t="GlitchRGB · split 0→20 px / 11 f · slices" dark />
    </AbsoluteFill>
  );
};
const DTorn: React.FC = () => (
  <AbsoluteFill>
    <SceneA />
    <TornEdgeRise at={transAt('torn')}>
      <SceneB />
    </TornEdgeRise>
    <Label t="TornEdgeRise 8 f expoOut" dark />
  </AbsoluteFill>
);
const DScissors: React.FC = () => (
  <AbsoluteFill>
    <ScissorsTear at={transAt('scissors')} from={<SceneA />}>
      <SceneB />
    </ScissorsTear>
    <Label t="ScissorsTear · halves ∓55 % H cubicIn" dark />
  </AbsoluteFill>
);
const DSheet: React.FC = () => (
  <AbsoluteFill>
    <SceneA />
    <SheetSlide at={transAt('sheet')}>
      <SceneB />
    </SheetSlide>
    <Label t="SheetSlide 10 f expoOut + shadow" dark />
  </AbsoluteFill>
);
const DRoll: React.FC = () => (
  <AbsoluteFill>
    <Backdrop name="alt" />
    <RollMatch at={transAt('roll')} from={<SceneA />} to={<SceneB />} />
    <Label t="RollMatch · cut at max ω · SWING in from −88°" dark />
  </AbsoluteFill>
);
const DSwing: React.FC = () => (
  <AbsoluteFill>
    <SceneA />
    <Swing3D at={transAt('swing')} outAt={96}>
      <Card x={460} y={280} w={1000} h={500} t="بطاقة" dark />
    </Swing3D>
    <Label t="Swing3D in (k220 d18) · out −75°" />
  </AbsoluteFill>
);
const DScatter: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      <ScatterAssemble at={transAt('scatter')} words={['الكلمات', 'تتجمع', 'في', 'مكانها']} size={120} color={S.palette.onDark} />
      <Label t="ScatterAssemble · whole words · 1 f stagger" dark />
    </AbsoluteFill>
  );
};
const DImplode: React.FC = () => {
  const f = useF();
  const at = transAt('implode');
  return (
    <AbsoluteFill>
      <Backdrop name="dark" />
      {f >= at + 17 ? <AbsoluteFill style={{opacity: clamp((f - at - 17) / 8)}}><SceneB /></AbsoluteFill> : null}
      <ImplodeFlash at={at}>
        <SceneA />
      </ImplodeFlash>
      <Label t="ImplodeFlash · tilt 10 f · pull 7 f · 2 f flash" dark />
    </AbsoluteFill>
  );
};
const DSmear: React.FC = () => (
  <AbsoluteFill>
    <VerticalSmear at={transAt('smear')} from={<SceneA />} to={<SceneB />} />
    <Label t="VerticalSmear · 8 f inQuad → next from below" dark />
  </AbsoluteFill>
);

const DEMOS: Record<string, React.FC> = {
  springs: DSprings,
  easings: DEasings,
  bars: DBars,
  words: DWords,
  carryCut: DCarry,
  moBlur: DMoBlur,
  focusPull: DFocus,
  beat: DBeat,
  typeWord: DTypeWord,
  typeLatin: DTypeLatin,
  typeMask: DTypeMask,
  typeDelete: DTypeDelete,
  rig: DRig,
  cardWall: DCardWall,
  dropCounter: DDrop,
  slotCounter: DSlot,
  liveTail: DLive,
  shock: DShock,
  impact: DImpact,
  glint: DGlint,
  atmosphere: DAtmo,
  spotlight: DSpot,
  glass: DGlass,
  goo: DGoo,
  lens: DLens,
  sticker: DSticker,
  handwrite: DHand,
  paperSway: DSway,
  colorState: DColor,
  conveyor: DConveyor,
  focusRail: DRail,
  chrome: DChrome,
  homography: DHomo,
  parabola: DParabola,
  whipZoom: DWhip,
  logScale: DLogScale,
  crt: DCRT,
  zoomIris: DZoomIris,
  lightBar: DLightBar,
  zoomDefocus: DZoomDefocus,
  flood: DFlood,
  shapeMatch: DShapeMatch,
  pixel: DPixel,
  glitch: DGlitch,
  torn: DTorn,
  scissors: DScissors,
  sheet: DSheet,
  roll: DRoll,
  swing: DSwing,
  scatter: DScatter,
  implode: DImplode,
  smear: DSmear,
};

/** a 2×2 tile: a full stage at half scale; tile 0 sits at the reading-start corner (top-right in RTL) */
const Tile: React.FC<{i: number; children: React.ReactNode}> = ({i, children}) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const left = (DIR === 'rtl' ? 1 - col : col) * (W / 2);
  return (
    <div style={{position: 'absolute', left, top: row * 540, width: 960, height: 540, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.5)', transformOrigin: '0 0', overflow: 'hidden'}}>{children}</div>
    </div>
  );
};
const Screen: React.FC<{i: number}> = ({i}) => {
  const S = useStyle();
  const sc = SCREENS[i];
  return (
    <AbsoluteFill style={{background: S.palette.dark}}>
      {sc.tiles.map((t, k) => {
        const D = DEMOS[t];
        return (
          <Tile key={t} i={k}>
            <D />
          </Tile>
        );
      })}
      <div style={{position: 'absolute', left: 959, top: 0, width: 2, height: 1080, background: S.palette.dark}} />
      <div style={{position: 'absolute', left: 0, top: 539, width: 1920, height: 2, background: S.palette.dark}} />
      <div style={{position: 'absolute', left: 960, top: 540, transform: 'translate(-50%, -50%)', padding: '8px 18px 10px', borderRadius: 10, background: S.palette.dark, color: S.palette.onDark, fontFamily: mono, fontSize: 22, whiteSpace: 'nowrap', direction: 'ltr'}}>
        {String(i + 1).padStart(2, '0')}/{SCREENS.length} · {sc.title}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── finale: the grammar composed (full frame, 2 bars) ───────── */
const Mark: React.FC<{s: number; op?: number}> = ({s, op = 1}) => {
  const S = useStyle();
  return (
    <div style={{position: 'absolute', left: 960 - 170, top: 470 - 170, width: 340, height: 340, transform: `scale(${s.toFixed(4)})`, opacity: op}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 70, background: S.palette.onDark, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 90, top: 90, width: 160, height: 160, borderRadius: 80, background: S.palette.accent}} />
        <Glint at={FIN.glint} dur={16} />
      </div>
    </div>
  );
};
const Finale: React.FC = () => {
  const S = useStyle();
  const f = useF();
  const words = ['حركة', 'تبدأ', 'مسرعة', 'وتنساب'];
  const cc = carryCut(f, FIN.cut, {y: -560, s: 0.12}, [20, 16]);
  // a camera that travels the whole finale (never parks): ~160 px and +30 % over 4 s, velocity-continuous
  const keys = [
    {f: 0, x: 900, y: 560, s: 1.02},
    {f: 120, x: 1060, y: 520, s: 1.2},
    {f: 240, x: 990, y: 545, s: 1.34},
  ];
  const sh = impactShake(f, FIN.hit, 8);
  return (
    <AbsoluteFill style={{background: S.palette.dark}}>
      <AbsoluteFill style={{transform: `translate(${sh.dx}px, ${sh.dy}px)`}}>
        <Rig keys={keys} layered push={1.5}>
          <DepthStack>
            <Plane z={-2} parallax={0.3} sharp>
              <div style={{position: 'absolute', left: -240, top: -200, width: 2400, height: 1480}}>
                <Atmosphere embers={26} vignette={0} />
              </div>
            </Plane>
            <Plane z={-1} parallax={0.55} blur={7} dim={0.45}>
              {Array.from({length: 24}, (_, i) => (
                <div key={i} style={{position: 'absolute', left: -200 + (i % 6) * 420, top: -60 + Math.floor(i / 6) * 330, width: 330, height: 230, borderRadius: 26, background: alpha(S.palette.onDark, 0.16)}} />
              ))}
            </Plane>
            <Plane z={0}>
              {cc.showOut ? (
                <PoseLayer pose={cc.out}>
                  <KLine words={words.map((t, i) => ({t, at: FIN.words[i]}))} y={540} size={124} entry="spring" color={S.palette.onDark} weight={S.type.key} accent={false} />
                </PoseLayer>
              ) : (
                <PoseLayer pose={cc.in}>
                  <Mark s={finaleSlam(f)} />
                  <KLine words={[{t: 'علامة', at: FIN.hit + 6}]} y={800} size={96} entry="spring" color={S.palette.onDark} weight={S.type.key} accent={false} />
                </PoseLayer>
              )}
            </Plane>
            <Plane z={1} parallax={1.5} blur={14}>
              <div style={{position: 'absolute', left: 180, top: 760, width: 320, height: 320, borderRadius: 160, background: alpha(S.palette.accent, 0.7)}} />
              <div style={{position: 'absolute', left: 1620, top: 90, width: 220, height: 220, borderRadius: 110, background: alpha(S.palette.accent, 0.5)}} />
            </Plane>
          </DepthStack>
        </Rig>
      </AbsoluteFill>
      <ShockRing at={FIN.hit} x={960} y={470} r={360} chroma stroke={4} />
      <Sparks at={FIN.hit} x={960} y={470} n={28} />
      <Flash p={clamp((f - FIN.hit) / 2)} frames={2} color="#FFFFFF" peak={0.7} />
      <MetronomeHUD grid={G} x={70} y={1010} size={20} label="finale · 2 bars" color={alpha(S.palette.onDark, 0.7)} />
    </AbsoluteFill>
  );
};

export const GrammarGallery: React.FC = () => {
  const S = useStyle();
  return (
    <AbsoluteFill style={{background: S.palette.dark}}>
      <FontGate>
        {SCREENS.map((s, i) => (
          <Sequence key={s.id} name={s.id} from={screenStart(i)} durationInFrames={SCREEN}>
            <Screen i={i} />
          </Sequence>
        ))}
        <Sequence name="finale" from={FINALE_AT} durationInFrames={FINALE}>
          <Finale />
        </Sequence>
      </FontGate>
    </AbsoluteFill>
  );
};
