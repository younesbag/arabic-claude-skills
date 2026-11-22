/* a4 · Optics: per-OBJECT velocity blur, zoom blur, focus pulls, rack focus by scale, echo trails.
   The references blur what moves (R03 fast÷still sharpness 0.18, R01 0.59; R07/R08 blur on 18–19 % of frames) and
   pull focus on arrival (R01 SM6: sharpness ×140 over 18 f @30 as the 3D cursor lands). Ours blurred only the
   whole camera, behind a 3 px/f dead zone: objects moving under a locked camera stayed sharp (ours02 1.14 — fast
   frames SHARPER than still) — WHY_BETTER RC4. No dead zone for objects here; 180° shutter; cap 24 px.
   Target: blur-frame share 15–20 %, fast÷still sharpness ≤ 0.6 (≤ 0.3 in whip-heavy templates). */
import React, {CSSProperties, useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {Ease, clamp} from '../ease';
import type {Pose} from './carryCut';
import {EG} from './easings';

/** σ per px/frame for a 180° shutter (streak = ½ displacement, σ ≈ 0.35 × streak) */
export const K180 = 0.175;

const sid = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, '');

/** directional blur from an element's own velocity (px/f): σ along the motion, no dead zone, capped */
export const velocityBlur = (x0: number, y0: number, x1: number, y1: number, k = 0.35, cap = 24) => {
  const vx = x1 - x0;
  const vy = y1 - y0;
  const v = Math.hypot(vx, vy);
  const g = k * 0.5;
  return {v, sigma: Math.min(cap, g * v), sx: Math.min(cap, g * Math.abs(vx)), sy: Math.min(cap, g * Math.abs(vy)), angle: (Math.atan2(vy, vx) * 180) / Math.PI};
};

/** velocity of any frame function (value at f minus value at f−n, per frame) */
export const vel = (fn: (f: number) => number, f: number, n = 1) => (fn(f) - fn(f - n)) / Math.max(1, n);

/** zoom blur from the change of ln(scale) per frame (σ px) */
export const scaleBlur = (s0: number, s1: number, k = 900, cap = 24) => Math.min(cap, Math.abs(Math.log(s1) - Math.log(s0)) * k * K180);

/** focus pull: blur `from` px → 0 over `dur` frames, SHARP exactly on `arrive` (R01 SM6: 18 f @30 = 36 @60) */
export const focusPull = (f: number, arrive: number, dur = 36, from = 18, e: Ease = EG.inOutQuad) => from * (1 - e(clamp((f - (arrive - dur)) / Math.max(1, dur))));

/** rack focus tied to scale (R01 SM10): bigger than `sharpAt` = softer, at/under it = sharp */
export const blurFromScale = (s: number, sharpAt = 1, k = 10) => k * Math.max(0, Math.log(s / sharpAt));

/** wraps children in a directional motion blur from a velocity (px/f). 'auto' = axis-aligned when the motion is
 *  within 10° of horizontal/vertical, else a true directional streak (rotate → blur along x → rotate back). */
export const MoBlur: React.FC<{vx: number; vy: number; k?: number; cap?: number; mode?: 'auto' | 'axis' | 'iso'; children: React.ReactNode; style?: CSSProperties}> = ({vx, vy, k = 0.35, cap = 24, mode = 'auto', children, style}) => {
  const id = `mb${sid(useId())}`;
  const b = velocityBlur(0, 0, vx, vy, k, cap);
  const box: CSSProperties = {position: 'absolute', inset: 0, ...style};
  if (b.sigma < 0.2) return <div style={box}>{children}</div>;
  if (mode === 'iso') return <div style={{...box, filter: `blur(${b.sigma.toFixed(2)}px)`}}>{children}</div>;
  const a = ((b.angle % 180) + 180) % 180;
  const offAxis = Math.min(a, Math.abs(a - 90), Math.abs(180 - a));
  if (mode === 'axis' || offAxis <= 10) {
    return (
      <div style={{...box, filter: `url(#${id})`}}>
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${b.sx.toFixed(2)} ${b.sy.toFixed(2)}`} edgeMode="none" />
          </filter>
        </svg>
        {children}
      </div>
    );
  }
  return (
    <div style={{...box, transform: `rotate(${b.angle.toFixed(2)}deg)`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${b.sigma.toFixed(2)} 0`} edgeMode="none" />
        </filter>
      </svg>
      <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${(-b.angle).toFixed(2)}deg)`}}>{children}</div>
      </div>
    </div>
  );
};

/** renders a carryCut/exitAccel/enterMoving Pose with a DIRECTIONAL blur from its velocity (plus the pose's own blur
 *  as a floor) — the layer reads as one continuous motion across the cut */
export const PoseLayer: React.FC<{pose: Pose; origin?: string; children: React.ReactNode; style?: CSSProperties}> = ({pose, origin = '50% 50%', children, style}) => {
  const t = `translate(${pose.tx.toFixed(2)}px, ${pose.ty.toFixed(2)}px) rotate(${pose.rz.toFixed(3)}deg) scale(${pose.s.toFixed(4)})`;
  const iso = pose.blur > 0.2 && Math.hypot(pose.vx, pose.vy) < 1 ? `blur(${pose.blur.toFixed(2)}px)` : undefined;
  return (
    <AbsoluteFill style={{transform: t, transformOrigin: origin, opacity: pose.op, filter: iso, ...style}}>
      {iso ? children : (
        <MoBlur vx={pose.vx} vy={pose.vy} k={Math.max(0.35, pose.blur / Math.max(1, Math.hypot(pose.vx, pose.vy) * 0.5))}>
          {children}
        </MoBlur>
      )}
    </AbsoluteFill>
  );
};

/** a defocus wrapper (skips the filter when negligible) */
export const Defocus: React.FC<{px: number; children: React.ReactNode; style?: CSSProperties}> = ({px, children, style}) => (
  <div style={{position: 'absolute', inset: 0, filter: px > 0.15 ? `blur(${px.toFixed(2)}px)` : undefined, ...style}}>{children}</div>
);

/** trail / echo frames (R03 echo, R07 echo-smear): n copies BEHIND the element, offset along −(dx, dy) per copy,
 *  opacities .5/.35/.2/.1 — use for ≤ 12-frame whips; pass dx/dy = the per-frame velocity to follow the motion */
export const EchoTrail: React.FC<{n?: number; dx: number; dy: number; ops?: number[]; blend?: CSSProperties['mixBlendMode']; children: React.ReactNode}> = ({n = 4, dx, dy, ops = [0.5, 0.35, 0.2, 0.1], blend, children}) => {
  const copies: React.ReactNode[] = [];
  for (let i = n; i >= 1; i--) {
    const o = ops[i - 1] ?? ops[ops.length - 1] * Math.pow(0.6, i - ops.length);
    if (Math.hypot(dx, dy) * i < 0.5) continue;
    copies.push(
      <div key={i} style={{position: 'absolute', inset: 0, transform: `translate(${(-dx * i).toFixed(2)}px, ${(-dy * i).toFixed(2)}px)`, opacity: o, mixBlendMode: blend}}>
        {children}
      </div>,
    );
  }
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {copies}
      <div style={{position: 'absolute', inset: 0}}>{children}</div>
    </div>
  );
};

/** the optics targets measured on the references (for docs/tools) */
export const OPTICS = {blurFrameShare: [0.15, 0.2], fastStillSharpness: 0.6, whipSharpness: 0.3, focusPullFrames: 36} as const;
