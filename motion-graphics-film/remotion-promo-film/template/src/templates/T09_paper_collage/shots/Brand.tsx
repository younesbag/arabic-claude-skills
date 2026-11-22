/* Scenes 6–7 · the brand beat (revealed by the tear; frames tear → rulePan). R09 S5 "logo slam inside a doodle": a
   hand-drawn chalk ellipse draws itself over 90 f (constant speed, points jittered ±3 px, line boil every 3 f), four
   sparkle crosses pop at its corners, then the logo SLAMS in at 2.1× → 0.97 → 1 (stepped) with 16 radial burst lines
   (0.5 → 1.3 in 12 f, on ones). The ground is the watercolour paper; it is also the ground of the breath sheet and the
   end card, so the last two scenes read as one material. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {mix, clamp} from '../../../engine/ease';
import {Doodle, PaperBG} from '../../../engine/grammar/paper';
import {useStepped} from '../../../engine/style-context';
import {useT09} from '../ctx';
import {ELLIPSE_DUR} from '../plan';
import {Burst, Cut, Ones, Sparkle} from '../ui';
import {Wordmark} from './Wordmark';

/** the watercolour ground (same seed everywhere: brand scene, breath sheet, end card) */
export const WaterBG: React.FC = () => {
  const {P} = useT09();
  return <PaperBG kind="watercolour" seed={11} tint={P.palette.water} style={{background: mix(P.palette.water, '#FFFFFF', 0.55)}} />;
};

const ellipse = (cx: number, cy: number, rx: number, ry: number, n = 18) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2 * 1.02;
    pts.push([cx + Math.cos(a) * rx * (1 + 0.02 * Math.sin(i * 2.3)), cy + Math.sin(a) * ry * (1 + 0.03 * Math.cos(i * 1.7))]);
  }
  return pts;
};

export const Brand: React.FC = () => {
  const {P, plan} = useT09();
  const {t, m} = plan;
  const fs = useStepped();
  const cx = 960;
  const cy = 540;
  const corners: [number, number][] = [[cx - 500, cy - 250], [cx + 500, cy - 240], [cx - 480, cy + 260], [cx + 510, cy + 250]];
  return (
    <AbsoluteFill>
      <WaterBG />
      <Doodle pts={ellipse(cx, cy, 590, 300)} p={clamp((fs - t.ellipse) / ELLIPSE_DUR)} jitter={3} boil={3} seed={6} stroke="#FFFFFF" width={10} />
      <Ones>
        {corners.map(([x, y], i) => (
          <Sparkle key={i} at={t.ellipse + 40 + i * 12} cx={x} cy={y} size={64} />
        ))}
      </Ones>
      {fs >= t.logo ? (
        <Cut cx={cx} cy={cy} w={800} h={300} s={m.slam(fs, t.logo)} border={10} shadow={10}>
          <Wordmark size={210} />
        </Cut>
      ) : null}
      <Ones>
        <Burst at={t.logo} cx={cx} cy={cy} r0={430} r1={560} />
      </Ones>
    </AbsoluteFill>
  );
};
