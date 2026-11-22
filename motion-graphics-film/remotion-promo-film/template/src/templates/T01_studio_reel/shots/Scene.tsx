/* The scene shell: one scene = one [start, end) window on the beat grid. It owns
   - the CUT: exit-accelerate (last 20 f, ease-in along the scene's vector, directional blur) -> enter-moving
     (first 16 f of the next scene, same vector scaled to the same speed, blur 14 -> 0) — the eye reads one motion;
     a 'flood' exit closes with a white circle instead (6 f inExpo), the next scene opens out of the white;
   - the ground + the depth planes (bokeh back plane, defocused front plane) and a tiny ambient push, so the camera
     is never parked (R01: camera moving in 76 % of frames, longest still 0.2 s).
   Everything is a function of the global frame; a scene simply is not rendered outside its window. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {alpha} from '../../../engine/ease';
import {ambientPush} from '../../../engine/grammar/ambient';
import {REST, carryCut, Pose} from '../../../engine/grammar/carryCut';
import {EG} from '../../../engine/grammar/easings';
import {PoseLayer} from '../../../engine/grammar/optics';
import {ColourFlood} from '../../../engine/grammar/transitions/ColourFlood';
import {ShotProvider, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {Depth, H, W, q} from '../ui';
import {ButtonShot} from './ButtonShot';
import {FormShot} from './FormShot';
import {Headline} from './Headline';
import {IconsShot} from './IconsShot';
import {LogoShot} from './LogoShot';
import {ManifestoShot} from './ManifestoShot';
import {NumberShot} from './NumberShot';
import {ObjectShot} from './ObjectShot';
import {PromptShot} from './PromptShot';
import {ShapeShot} from './ShapeShot';
import {SwapShot} from './SwapShot';
import {UiShot} from './UiShot';

const Kind: React.FC<{scene: Scene}> = ({scene}) => {
  switch (scene.kind) {
    case 'headline':
      return <Headline s={scene} />;
    case 'ui':
      return <UiShot s={scene} />;
    case 'number':
      return <NumberShot s={scene} />;
    case 'shape':
      return <ShapeShot s={scene} />;
    case 'form':
      return <FormShot s={scene} />;
    case 'swap':
      return <SwapShot s={scene} />;
    case 'icons':
      return <IconsShot s={scene} />;
    case 'prompt':
      return <PromptShot s={scene} />;
    case 'object':
      return <ObjectShot s={scene} />;
    case 'manifesto':
      return <ManifestoShot s={scene} />;
    case 'button':
      return <ButtonShot s={scene} />;
    case 'logo':
      return <LogoShot s={scene} />;
  }
};

export const SceneShell: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const {P, plan} = useT01();
  const a = plan.starts[i];
  const b = plan.ends[i];
  if (f < a || f >= b) return null;
  const l = f - a;
  const scene = P.scenes[i];
  const pal = P.palettes[Math.min(scene.art ?? 0, P.palettes.length - 1)];
  const last = i === plan.n - 1;
  const ex = plan.exit[i];
  const prevEx = i > 0 ? plan.exit[i - 1] : 'carry';
  let pose: Pose = REST;
  if (!last && ex !== 'flood') pose = carryCut(f, b, plan.carry[i], [TM.cut.out, TM.cut.in]).out;
  if (i > 0 && prevEx !== 'flood' && f < a + TM.cut.in) pose = carryCut(f, a, plan.carry[i - 1], [TM.cut.out, TM.cut.in]).in;
  const amb = ambientPush(l, 0, 1.2);
  return (
    <AbsoluteFill>
      <ShotProvider value={{i, a, b, L: b - a, pal, scene}}>
        <PoseLayer pose={pose}>
          <div style={{position: 'absolute', left: -600, top: -600, right: -600, bottom: -600, background: pal.bg}} />
          <AbsoluteFill style={{background: `radial-gradient(70% 60% at 25% 15%, ${alpha(pal.accent, 0.14)}, rgba(0,0,0,0) 70%)`}} />
          <Depth f={f} seed={i + 1} pal={pal} />
          <AbsoluteFill style={{transform: `scale(${amb.toFixed(5)})`}}>
            <Kind scene={scene} />
          </AbsoluteFill>
        </PoseLayer>
        {!last && (ex === 'flood' || ex === 'both') ? (
          <ColourFlood at={b - TM.flood} x={W / 2} y={H / 2} r0={60} color="#FFFFFF" dur={TM.flood}>
            {null}
          </ColourFlood>
        ) : null}
        {i > 0 && prevEx !== 'carry' && l < 8 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: 1 - EG.outExpo(q(l, 0, 8))}} /> : null}
      </ShotProvider>
    </AbsoluteFill>
  );
};
