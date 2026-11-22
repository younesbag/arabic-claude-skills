/* a10 · Depth stack. The references hold 3–5 planes in a typical frame (R03: dot grid, nebula, 3D wall, hero card,
   caption, particles; R07: sharp hero + blurred card wall + FX on top) and the back plane is NEVER fully sharp
   (R07 S1 12 → 3 px). Ours: 1–2 planes. Use inside <Rig layered> for parallax (each plane sees the camera scaled
   by its `parallax`), or standalone (static planes). */
import React, {CSSProperties} from 'react';
import {AbsoluteFill} from 'remotion';
import {W, H} from '../../brand';
import {alpha, clamp, lerp, rnd} from '../ease';
import {shadowOf, useStepped, useStyle} from '../style-context';
import {camVelocity, useRig, useVelocityFilter, worldTransform} from './rig';

export const DepthStack: React.FC<{children: React.ReactNode; style?: CSSProperties}> = ({children, style}) => <AbsoluteFill style={{overflow: 'hidden', ...style}}>{children}</AbsoluteFill>;

/** one plane: z orders it (and drives DOF), `parallax` scales the camera it sees (1 = world, < 1 far, > 1 near
 *  foreground), `blur` px (a back plane z < 0 keeps ≥ 3 px unless `sharp`), `dim` = brightness multiplier */
export const Plane: React.FC<{z?: number; parallax?: number; blur?: number; dim?: number; sharp?: boolean; children: React.ReactNode; style?: CSSProperties}> = ({
  z = 0,
  parallax = 1,
  blur = 0,
  dim = 1,
  sharp = false,
  children,
  style,
}) => {
  const rig = useRig();
  const p = parallax;
  const dof = rig?.dof ? Math.min(rig.dof.max ?? 14, ((rig.dof.max ?? 14) * Math.abs(z - rig.dof.focusZ)) / Math.max(0.01, rig.dof.range)) : 0;
  const b = Math.max(z < 0 && !sharp ? 3 : 0, blur + dof);
  const v = rig ? camVelocity(rig.c, rig.prev, p) : {vx: 0, vy: 0, vz: 0};
  const [velFilter, svg] = useVelocityFilter(v.vx, v.vy, v.vz, rig ? rig.blurK : 0, rig?.knee ?? 3);
  const filters = [b > 0.15 ? `blur(${b.toFixed(2)}px)` : '', dim !== 1 ? `brightness(${dim})` : '', velFilter ?? ''].filter(Boolean).join(' ');
  return (
    <AbsoluteFill style={{zIndex: Math.round(z * 10) + 100, filter: filters || undefined, ...style}}>
      {svg}
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transformStyle: 'preserve-3d', transform: rig ? worldTransform(rig.c, p) : undefined}}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** a wall of cards in 3D (R07 pull-back reveal wall; R03 tilted wall rotateY −28° rotateX 8° tz −600 blur 2 px).
 *  `blur` [from, to] over [at, at+dur]; `card(i)` renders a card's content (default: neutral UI placeholder lines) */
export const CardWall: React.FC<{
  n?: number;
  cols?: number;
  seed?: number;
  blur?: [number, number];
  at?: number;
  dur?: number;
  dim?: number;
  rotateY?: number;
  rotateX?: number;
  tz?: number;
  cardW?: number;
  cardH?: number;
  gap?: number;
  color?: string;
  card?: (i: number) => React.ReactNode;
  style?: CSSProperties;
}> = ({n = 40, cols = 8, seed = 1, blur = [12, 3], at = 0, dur = 40, dim = 0.55, rotateY = -28, rotateX = 8, tz = -600, cardW = 360, cardH = 230, gap = 36, color, card, style}) => {
  const S = useStyle();
  const f = useStepped();
  const q = clamp((f - at) / Math.max(1, dur));
  const b = lerp(blur[0], blur[1], 1 - Math.pow(1 - q, 3));
  const rows = Math.ceil(n / cols);
  const gw = cols * (cardW + gap) - gap;
  const gh = rows * (cardH + gap) - gap;
  const bg = color ?? S.palette.surface;
  return (
    <AbsoluteFill style={{perspective: 1400, overflow: 'hidden', filter: `blur(${b.toFixed(2)}px) brightness(${dim})`, ...style}}>
      <div style={{position: 'absolute', left: W / 2 - gw / 2, top: H / 2 - gh / 2, width: gw, height: gh, transformStyle: 'preserve-3d', transform: `translateZ(${tz}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`}}>
        {Array.from({length: n}, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const jitter = (rnd(seed * 31 + i) - 0.5) * 10;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: c * (cardW + gap),
                top: r * (cardH + gap) + jitter,
                width: cardW,
                height: cardH,
                borderRadius: S.shape.radius * 0.6,
                background: bg,
                boxShadow: shadowOf(S, 0.6),
                overflow: 'hidden',
              }}
            >
              {card ? card(i) : <CardLines i={i} seed={seed} />}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** neutral placeholder content for a wall card (grey UI lines) */
const CardLines: React.FC<{i: number; seed: number}> = ({i, seed}) => {
  const S = useStyle();
  const ln = alpha(S.palette.ink, 0.14);
  return (
    <div style={{position: 'absolute', inset: 24}}>
      <div style={{width: 44, height: 44, borderRadius: 22, background: alpha(S.palette.accent, 0.35)}} />
      {[0, 1, 2].map((k) => (
        <div key={k} style={{marginTop: 18, height: 14, borderRadius: 7, width: `${50 + 45 * rnd(seed * 7 + i * 3 + k)}%`, background: ln}} />
      ))}
    </div>
  );
};
