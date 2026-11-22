/* S1–S2 · the question over the world (f0–184): a wide plate drifts (−4 % scale, 1.3° roll, sine.inOut over 139 f)
   while a dotted trajectory from a sun glyph to the target roof RETRACTS; then the FLY-THROUGH — the headline words
   go to camera on 3D planes (Chrome.tsx) while the plate flies ×2.5 into the target (29 f). Overlays live in the
   plate's world, so they stay stuck to it under the camera. */
import React from 'react';
import {alpha} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {wideCam} from '../cams';
import {useT04} from '../ctx';
import {DottedCurve, World, centroid, q, quadCurve} from '../ui';

export const Wide: React.FC<{f: number}> = ({f}) => {
  const {P, plan} = useT04();
  const win = plan.scene.wide;
  if (f >= win.to) return null;
  const {t} = plan;
  const pal = P.palette;
  const plate = P.plates.wide;
  const cam = wideCam(f, plan, plate.focus);
  const sun = plate.sun ?? [1560, 140];
  const roof = centroid(plate.quad);
  const pts = quadCurve(sun, [sun[0] - (sun[0] - roof[0]) * 0.25, sun[1] + (roof[1] - sun[1]) * 0.85], roof, 42);
  const hide = Math.floor(EG.inOutQuad(q(f, t.traj0, 80)) * pts.length);
  return (
    <World plate={plate} name="wide" pal={pal} cam={cam}>
      <DottedCurve pts={pts} hide={hide} color={pal.amber} r={5} every={2} />
      {/* sun glyph: disc + 8 rays, fixed on the plate */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <circle cx={sun[0]} cy={sun[1]} r={26} fill={pal.amber} />
        {Array.from({length: 8}, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={sun[0] + Math.cos(a) * 40} y1={sun[1] + Math.sin(a) * 40} x2={sun[0] + Math.cos(a) * 58} y2={sun[1] + Math.sin(a) * 58} stroke={alpha(pal.amber, 0.9)} strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
    </World>
  );
};
