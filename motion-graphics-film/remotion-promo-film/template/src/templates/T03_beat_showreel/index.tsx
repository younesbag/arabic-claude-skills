/* T03 beat_showreel — R03's dark kinetic promo TECHNIQUE as a parameterised composition (no brand, copy or
   palette of the reference). 32 beats (8 bars): hook → drop/ignition → wall + pop-out → composer → calendar → 3D
   floor + bars → slot stats → end card. Everything is a pure function of the frame and of the props; the beat sheet
   is timeline.ts, the motion is motion.ts, the gate declarations are plan.ts. references/templates.md › T03. */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, CalculateMetadataFunction, useCurrentFrame} from 'remotion';
import {clamp, lerp} from '../../engine/ease';
import {StyleProvider} from '../../engine/style-context';
import {NEUTRAL, Style} from '../../style';
import {FAMILY, T03FontGate, loadT03Fonts} from './fonts';
import {T03Params, T03_AR_SAMPLE, T03_REBUILD, validateT03} from './params';
import {S1Hook} from './shots/S1Hook';
import {S2Ignite} from './shots/S2Ignite';
import {S3Wall} from './shots/S3Wall';
import {S5Calendar} from './shots/S5Calendar';
import {S7Stats} from './shots/S7Stats';
import {S8End} from './shots/S8End';
import {buildTimeline} from './timeline';
import {Atmos, T03Provider, srcOf, useT03} from './ui';

loadT03Fonts();

/** the engine style the grammar components read (CRT line, rings, sparks…) — built from the template palette */
const styleOf = (p: T03Params): Style => ({
  ...NEUTRAL,
  name: 'T03 beat_showreel',
  energy: 'high',
  palette: {bg: p.palette.bg, surface: p.palette.surface, ink: p.palette.ink, inkSoft: p.palette.inkSoft, accent: p.palette.accent, accent2: p.palette.climax, onAccent: '#FFFFFF', line: p.palette.line, dark: p.palette.bg, onDark: p.palette.ink},
  accentRamp: [],
  type: {...NEUTRAL.type, family: FAMILY.display, displayFamily: FAMILY.display},
  texture: {grain: 0, vignette: 0.5, shadow: 'soft'},
});

/** atmosphere keyframes per act: nebula strength and where it glows (R03: faint in the hook, low in the logo hold,
 *  strong red smoke over the bars and stats, warm glow behind the end card) */
const atmosAt = (T: ReturnType<typeof buildTimeline>, f: number) => {
  const E = T.E;
  const keys: [number, number, number, number][] = [
    // frame, glow, cx, cy
    [0, 0.75, 0.3, 0.45],
    [E.crt, 0.75, 0.3, 0.45],
    [E.drop, 0.35, 0.5, 0.5],
    [E.whip, 0.45, 0.4, 0.5],
    [E.iris, 0.6, 0.5, 0.45],
    [E.cal, 0.7, 0.5, 0.15],
    [E.tilt, 1.15, 0.5, 0.25],
    [E.white, 1.35, 0.45, 0.35],
    [E.flash, 1.1, 0.4, 0.45],
    [T.total, 1.0, 0.5, 0.35],
  ];
  let i = 0;
  while (i < keys.length - 2 && f >= keys[i + 1][0]) i++;
  const [f0, g0, x0, y0] = keys[i];
  const [f1, g1, x1, y1] = keys[i + 1];
  const u = clamp((f - f0) / Math.max(1, f1 - f0));
  return {glow: lerp(g0, g1, u), cx: lerp(x0, x1, u), cy: lerp(y0, y1, u)};
};

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const {p, T} = useT03();
  const a = atmosAt(T, f);
  const embers = f >= T.E.drop && f < T.E.iris ? 0 : f >= T.E.white ? 22 : 10;
  return (
    <AbsoluteFill style={{background: p.palette.bg, overflow: 'hidden'}}>
      <Atmos f={f} glow={a.glow} cx={a.cx} cy={a.cy} embers={embers} />
      <S1Hook />
      <S2Ignite />
      <S3Wall />
      <S5Calendar />
      <S7Stats />
      <S8End />
      {p.music ? <Audio src={srcOf(p.music)} /> : null}
    </AbsoluteFill>
  );
};

export const T03BeatShowreel: React.FC<T03Params> = (props) => {
  const p = validateT03(props);
  const T = useMemo(() => buildTimeline({bpm: p.bpm, offsetF: p.offsetF}), [p.bpm, p.offsetF]);
  const value = useMemo(() => ({p, T, P: p.palette, rtl: p.dir === 'rtl'}), [p, T]);
  const style = useMemo(() => styleOf(p), [p]);
  return (
    <StyleProvider style={style}>
      <T03Provider value={value}>
        <T03FontGate>
          <Film />
        </T03FontGate>
      </T03Provider>
    </StyleProvider>
  );
};

/** duration follows the grid: 32 beats at the given BPM */
export const calculateT03Metadata: CalculateMetadataFunction<T03Params> = ({props}) => ({durationInFrames: buildTimeline({bpm: props.bpm, offsetF: props.offsetF}).total});

export const T03_META = {
  id: 'T03',
  name: 'beat_showreel',
  fps: 60,
  width: 1920,
  height: 1080,
  component: T03BeatShowreel,
  defaultParams: T03_AR_SAMPLE,
  rebuildParams: T03_REBUILD,
  calculateMetadata: calculateT03Metadata,
  targets: 'src/templates/T03_beat_showreel/targets.json',
  plan: 'src/templates/T03_beat_showreel/plan.ts',
};
