/* Shot 2 (R01 S02, f88-192): the product UI card pushed in on a slow-in / long-tail S-curve (0.89 -> 1.0 over 100 f,
   slowInTail = bezier(0.63, 0.13, 0, 0.78)) while three labelled cursors act on it: one DRAGS a bar up (the bar
   follows the cursor), one selects a row, one parks on the header. The scene leaves by exit-accelerate (pan up) + a
   white flood (plan.exit 'both'). `image` = a real UI capture instead of the rebuilt placeholder UI. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ambientPush} from '../../../engine/grammar/ambient';
import {EG} from '../../../engine/grammar/easings';
import {useShot, useT01} from '../ctx';
import type {Scene} from '../params';
import {TM} from '../plan';
import {CHART_BOTTOM, CursorMark, H, MOCK, UiMock, W, barX, barShare, cursorPos, q} from '../ui';

export const UiShot: React.FC<{s: Extract<Scene, {kind: 'ui'}>}> = ({s}) => {
  const f = useCurrentFrame();
  const {P, sg, rtl} = useT01();
  const {a, pal} = useShot();
  const l = f - a;
  const T = TM.ui;
  const zoom = 0.89 + 0.11 * EG.slowInTail(q(l, 0, T.zoomDur));
  const s2 = zoom * ambientPush(l, T.zoomDur, 2);
  const dragP = EG.inOutQuad(q(l, T.dragAt, T.dragDur));
  const drag = {idx: 3, p: dragP};
  const hot = l >= T.clickAt + 14 ? 1 : -1;
  const cx = W / 2 - MOCK.w / 2;
  const cy = H / 2 - MOCK.h / 2 + 10;
  const px = (x: number) => cx + x;
  const py = (y: number) => cy + y;
  // bar 3 top follows the drag; cursor 0 rides it
  const topY = (share: number) => py(CHART_BOTTOM - (MOCK.chartH * share));
  const bx = px(barX(drag.idx, rtl));
  const c0to: [number, number] = [bx, topY(barShare(drag.idx, {idx: 3, p: 0})) + 6];
  const c1to: [number, number] = [px(MOCK.w * 0.5 - sg * 60), py(CHART_BOTTOM + 28 + (MOCK.rowH + 8) * 1 + MOCK.rowH / 2)];
  const c2to: [number, number] = [px(MOCK.w * 0.5 + sg * 320), py(MOCK.head / 2)];
  const targets = [c0to, c1to, c2to];
  const froms: [number, number][] = [
    [W / 2 - sg * 0.62 * W, H * 0.15],
    [W / 2 + sg * 0.62 * W, H * 0.85],
    [W / 2 + sg * 0.3 * W, -80],
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s2.toFixed(4)})`}}>
        <div style={{position: 'absolute', left: cx, top: cy}}>
          <UiMock title={s.title} rows={s.rows} f={l} drag={drag} hot={hot} image={s.image} demo={P.demoLabel} pal={pal} />
        </div>
        {P.cursors.slice(0, 3).map((c, i) => {
          const p = cursorPos(f, a + T.cursorAt[i], froms[i], targets[i], T.cursorDur, i + 4);
          const dy = i === 0 ? -MOCK.chartH * (barShare(3, drag) - barShare(3, {idx: 3, p: 0})) : 0;
          return <CursorMark key={i} x={p.x} y={p.y + dy} name={c.name} color={c.color} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
