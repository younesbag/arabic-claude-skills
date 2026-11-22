/* T04 · the camera of every plate (pure). One camera state per plate, in the plate's 1920×1080 world: look at
   (x, y), zoom s, roll rz. Every move is R04's measured one (SPEC §2/§4); moves overlap the next (the outgoing
   camera keeps travelling while the incoming plate fades in) so the film never parks. `sg` mirrors horizontal
   travel for RTL. Reads only the plan frames `t`. */
import {E, clamp, lerp} from '../../engine/ease';
import {ambientPush} from '../../engine/grammar/ambient';
import {EG, logScale} from '../../engine/grammar/easings';
import type {CamState} from '../../engine/grammar/rig';
import type {Pt} from './params';
import type {Plan} from './plan';

const W = 1920;
const cs = (x: number, y: number, s: number, rz = 0): CamState => ({x, y, s, rx: 0, ry: 0, rz});
const q = (f: number, a: number, dur: number) => clamp((f - a) / Math.max(1, dur));

/** S1–S2: drift −4 % + 1.3° roll over 139 f (sine.inOut), then the fly-through ×2.5 into the target (29 f, flyover) */
export const wideCam = (f: number, p: Plan, focus: Pt): CamState => {
  const {t} = p;
  const d = EG.sineInOut(q(f, 0, t.flyA));
  const base = lerp(1.06, 1.06 * 0.96, d);
  const e = EG.flyover(q(f, t.flyA, t.flyB - t.flyA));
  return cs(lerp(960, focus[0], e), lerp(540, focus[1], e), base * Math.exp(Math.log(2.5) * e), 1.3 * d * (1 - e));
};

/** S4–S5: arrives from the fly-through (×1.32 → 1, outExpo 30 f), then a near-still hold that creeps +0.3 %/s
 *  (R04: hold push +0.3 % over 1.95 s). Also returns the arrival blur (px). */
export const targetCam = (f: number, p: Plan, focus: Pt) => {
  const from = p.scene.target.from;
  const e = EG.outExpo(q(f, from, 30));
  return {cam: cs(lerp(focus[0], 960, e), lerp(focus[1], 540, e), lerp(1.32, 1, e) * ambientPush(f, from + 30, 0.45)), blur: 8 * (1 - e) * (1 - e)};
};

/** the macro plate (S8): dive ×1.2 → 5.3 in 35 f sine.inOut onto the focus, lateral glide −105 %W over 89 f (linear),
 *  pull-back ×0.28 in 39 f quad.out with +48 %W lateral onto the next plate. */
export const macroCam = (f: number, p: Plan, focus: Pt, sg: 1 | -1): CamState => {
  const {t} = p;
  const dive = logScale(f, t.dive, t.dive + 35, 1.2, 5.3, E.sineInOut);
  const pb = EG.outQuad(q(f, t.pull, 39));
  const s = dive * Math.pow(0.28, pb);
  const glide = ((sg * 1.05 * W) / 5.3) * q(f, t.glide, 89);
  const pull = -(sg * 0.48 * W * pb) / Math.max(1, s);
  return cs(focus[0] + glide + pull, focus[1], s);
};

/** the plate the pull-back lands on (steps, or the house when steps is skipped): ×1.28 → 1 over 39 f, then a slow
 *  linear push (+3 % over the chapter) */
export const arriveCam = (f: number, p: Plan, focus: Pt, sg: 1 | -1, holdFrom: number): CamState => {
  const e = EG.quartOut(q(f, p.t.pull, 39));
  return cs(lerp(focus[0] - sg * 120, focus[0], e), focus[1], lerp(1.28, 1, e) * (1 + 0.03 * q(f, holdFrom, 200)));
};

/** S11: the dollhouse pushes +9.2 % over 93 f, linear (R04 f1212–1305) on top of a slow ambient creep */
export const houseCam = (f: number, p: Plan, focus: Pt, sg: 1 | -1): CamState => {
  const base = arriveCam(f, p, focus, sg, p.scene.house.from);
  return cs(base.x, base.y, base.s * (1 + 0.092 * q(f, p.t.push0, 93)) * (f > p.t.push0 + 93 ? ambientPush(f, p.t.push0 + 93, 0.5) : 1));
};

/** S14–S17: still while the chart becomes the arc, then the aerial fly-over ×2.08 + 17.6 %W in 46 f (flyover),
 *  drift ×1.34 linear over 55 f with −36.6 %W (sine.inOut, 50 f), then a slow creep behind the form card */
export const aerialCam = (f: number, p: Plan, focus: Pt, sg: 1 | -1): CamState => {
  const {t} = p;
  const e = p.has.fly ? EG.flyover(q(f, t.fly1, 46)) : 0;
  let s = Math.exp(Math.log(2.08) * e);
  let x = focus[0] + (sg * 0.176 * W * e) / s;
  if (p.has.fly) {
    const dr = 1 + 0.34 * q(f, t.drift, 55);
    x -= (sg * 0.366 * W * EG.sineInOut(q(f, t.drift, 50))) / (s * dr);
    s *= dr;
  }
  return cs(x, focus[1], s * ambientPush(f, p.has.fly ? t.drift + 55 : t.shape, 0.8));
};
