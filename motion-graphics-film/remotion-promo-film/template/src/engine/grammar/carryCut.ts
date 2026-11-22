/* a3 · Velocity-carried cuts. The outgoing shot ACCELERATES out in its last frames (ease-in) and the incoming shot
   ENTERS MOVING in the same direction (ease-out) with the same speed at the cut — the eye reads one motion across
   the boundary (R01 SM2: 8–11 accelerating frames @30 → 16–22 @60; entry 16 f outExpo, blur 14 → 0). Our films
   parked both sides (rest-to-rest) and cut between two still frames. Pure module: poses are data; render them with
   poseStyle() or <PoseLayer> (grammar/optics.tsx, directional blur). */
import type {CSSProperties} from 'react';
import {Ease, clamp} from '../ease';
import {EG, slope, slopeIn, slopeOut} from './easings';

/** tx/ty px, s scale, rz deg, blur px (σ), op opacity, vx/vy px per frame (for directional blur) */
export type Pose = {tx: number; ty: number; s: number; rz: number; blur: number; op: number; vx: number; vy: number};
export const REST: Pose = {tx: 0, ty: 0, s: 1, rz: 0, blur: 0, op: 1, vx: 0, vy: 0};

export type ExitOpts = {n?: number; dx?: number; dy?: number; ds?: number; drz?: number; blur?: number; fade?: number; e?: Ease};
export type EnterOpts = {n?: number; dx?: number; dy?: number; ds?: number; drz?: number; blur?: number; e?: Ease};

/** outgoing: over the last `n` frames before `cutAt` the layer accelerates along (dx, dy) (+ds scale, +drz deg),
 *  blur grows with its speed, opacity drops by `fade`. At f ≥ cutAt the caller stops rendering it. */
export const exitAccel = (f: number, cutAt: number, o: ExitOpts = {}): Pose => {
  const {n = 20, dx = 0, dy = -180, ds = 0.08, drz = 0, blur = 6, fade = 0.6, e = EG.inCubic} = o;
  const q = clamp((f - (cutAt - n)) / Math.max(1, n));
  if (q <= 0) return REST;
  const k = e(q);
  const vn = slope(e, q) / Math.max(1e-6, slopeOut(e)); // 0 → 1 at the cut
  const sp = slope(e, q) / Math.max(1, n);
  return {tx: dx * k, ty: dy * k, s: 1 + ds * k, rz: drz * k, blur: blur * vn, op: 1 - fade * k, vx: dx * sp, vy: dy * sp};
};

/** incoming: from `cutAt` the layer starts displaced by −(dx, dy) and decelerates into place over `n` frames
 *  (outExpo), blur `blur` → 0 with its speed. (dx, dy) is the DIRECTION OF MOTION, same sign as the exit's. */
export const enterMoving = (f: number, cutAt: number, o: EnterOpts = {}): Pose => {
  const {n = 16, dx = 0, dy = -260, ds = 0, drz = 0, blur = 14, e = EG.outExpo} = o;
  const q = clamp((f - cutAt) / Math.max(1, n));
  if (q >= 1) return REST;
  const r = 1 - e(q);
  const vn = slope(e, q) / Math.max(1e-6, slopeIn(e)); // 1 at the cut → 0
  const sp = slope(e, q) / Math.max(1, n);
  return {tx: -dx * r, ty: -dy * r, s: 1 - ds * r, rz: -drz * r, blur: blur * vn, op: 1, vx: dx * sp, vy: dy * sp};
};

/** a velocity-matched pair: the incoming start velocity equals the outgoing end velocity (px/f, scale/f, deg/f),
 *  so the incoming travel is scaled by k = (slopeOut(eOut)/nOut)·(nIn/slopeIn(eIn)) (≈ 0.35 for inCubic 20 f →
 *  outExpo 16 f). `vector` = the outgoing travel over its n frames. */
export const carryCut = (
  f: number,
  cutAt: number,
  vector: {x?: number; y?: number; s?: number; rz?: number},
  n: [number, number] = [20, 16],
  o: {blurOut?: number; blurIn?: number; fade?: number; eOut?: Ease; eIn?: Ease} = {},
) => {
  const {blurOut = 6, blurIn = 14, fade = 0.6, eOut = EG.inCubic, eIn = EG.outExpo} = o;
  const k = (slopeOut(eOut) / Math.max(1, n[0])) * (Math.max(1, n[1]) / Math.max(1e-6, slopeIn(eIn)));
  const {x = 0, y = 0, s = 0, rz = 0} = vector;
  return {
    out: exitAccel(f, cutAt, {n: n[0], dx: x, dy: y, ds: s, drz: rz, blur: blurOut, fade, e: eOut}),
    in: enterMoving(f, cutAt, {n: n[1], dx: x * k, dy: y * k, ds: s * k, drz: rz * k, blur: blurIn, e: eIn}),
    /** incoming travel as a share of the outgoing one */
    k,
    /** true on the frames the outgoing layer should render */
    showOut: f < cutAt,
  };
};

/** CSS for a pose (isotropic blur). For a directional streak use <PoseLayer> from grammar/optics.tsx. */
export const poseStyle = (p: Pose, origin = '50% 50%'): CSSProperties => ({
  transform: `translate(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px) rotate(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`,
  transformOrigin: origin,
  filter: p.blur > 0.2 ? `blur(${p.blur.toFixed(2)}px)` : undefined,
  opacity: p.op,
});
