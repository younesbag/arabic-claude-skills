/* THE SHARED-ELEMENT LAYER (R04 SPEC §6.8): a graphic from one scene BECOMES an element of the next by living on a
   top layer outside both scenes while the scenes cross-fade underneath (0 hard cuts, ≥ 5 hand-offs).
   1. S13–S14 the chart curve: draws in the phone (80 f, glowing head), then — as the plates cross-fade 16 f — morphs
      point by point into the sun arc over the aerial, and hands over to the world.
   2. S17 the roof outline: leaves the plate (screen position computed under the live aerial camera) and FLIES into the
      card's plan view (34 f inOutCubic).
   3. the check badge between the card collapse and the mark build (13 f). */
import React from 'react';
import {alpha, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {aerialCam} from '../cams';
import {useT04} from '../ctx';
import {CheckBadge, H, Layer, W, chartPts, lerpQuad, polyPath, q, quadCurve, toScreen} from '../ui';
import type {Quad} from '../params';
import {planRect} from './Aerial';

export const BADGE = {x: 960, y: 540, size: 150} as const;

export const Shared: React.FC<{f: number}> = ({f}) => {
  const {P, plan, rtl, sg} = useT04();
  const {t, has} = plan;
  const pal = P.palette;
  const parts: React.ReactNode[] = [];

  // 1 · chart curve → sun arc
  if (f >= t.chart && f < t.arcOff + 8) {
    const N = 48;
    const a = chartPts(rtl, N);
    const ap = P.plates.aerial.pts ?? [];
    const arc = ap.length >= 3 ? quadCurve(ap[0], ap[1], ap[2], N) : a;
    const e = EG.sineInOut(q(f, t.shape, 16));
    const pts = a.map((p, i) => [lerp(p[0], arc[i][0], e), lerp(p[1], arc[i][1], e)] as [number, number]);
    const cp = EG.sineInOut(q(f, t.chart, 80));
    const k = cp * N;
    const i0 = Math.floor(k);
    const shown = pts.slice(0, i0 + 1);
    if (i0 < N) shown.push([lerp(pts[i0][0], pts[i0 + 1][0], k - i0), lerp(pts[i0][1], pts[i0 + 1][1], k - i0)]);
    const head = shown[shown.length - 1];
    const o = 1 - q(f, t.arcOff, 8);
    parts.push(
      <svg key="curve" width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
        <path d={polyPath(shown, false)} fill="none" stroke={pal.amber} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 12px ${alpha(pal.amber, 0.8)})`}} />
        <circle cx={head[0]} cy={head[1]} r={14} fill="#fff" stroke={pal.amber} strokeWidth={5} style={{filter: `drop-shadow(0 0 14px ${alpha(pal.amber, 0.95)})`}} />
      </svg>,
    );
  }

  // 2 · roof outline → card plan view
  if (has.form && f >= t.outlineFly && f < t.collapse + 6) {
    const cam = aerialCam(f, plan, P.plates.aerial.focus, sg);
    const src = P.plates.aerial.quad.map((p) => toScreen(p, cam)) as unknown as Quad;
    const r = planRect(960 + sg * 520);
    const dst: Quad = [
      [r.x + 20, r.y + 20],
      [r.x + r.w - 20, r.y + 20],
      [r.x + r.w - 20, r.y + r.h - 20],
      [r.x + 20, r.y + r.h - 20],
    ];
    const k = EG.inOutCubic(q(f, t.outlineFly, 34));
    const qd = lerpQuad(src, dst, k);
    parts.push(
      <svg key="roof" width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - q(f, t.collapse, 6)}}>
        <path d={polyPath(qd)} fill="none" stroke={pal.amber} strokeWidth={8} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 14px ${alpha(pal.amber, 0.85)})`}} />
      </svg>,
    );
  }

  // 3 · the badge between the collapse and the mark build
  if (has.form && f >= t.collapse + 15 && f < t.mark) {
    parts.push(
      <div key="badge" style={{position: 'absolute', left: BADGE.x - BADGE.size / 2, top: BADGE.y - BADGE.size / 2}}>
        <CheckBadge size={BADGE.size} fill={pal.success} />
      </div>,
    );
  }
  return <Layer style={{pointerEvents: 'none'}}>{parts}</Layer>;
};

