/* S3–S5 · the target, then data painted onto the world, then the build (f150–560, one plate, one camera).
   S3 target: outline draws in 10 f + a light band sweeps the quad 8 f.
   S4 Ch.01 data-on-world: a homography grid (matrix3d from the quad's 4 corners) fills as a WAVEFRONT (66 f) from the
      sun side, then evolves slowly; clock pill ticking from the frame; legend bar; "best" callout POPs.
   S5 Ch.02 build: setback boundary dash draws (20 f), panel outlines stagger 3.5 f in reading order, fill as a
      staircase that accelerates (expo.in), skipped cells stay dashed, ONE specular glint (16 f) sweeps the array.
   The camera is near-still (creep +0.45 %/s): only overlays move (R04 hierarchy: 1 camera move + 1 overlay process). */
import React from 'react';
import {alpha, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springTo} from '../../../engine/grammar/springs';
import {stagger} from '../../../engine/grammar/stagger';
import {targetCam} from '../cams';
import {CHROME} from '../Chrome';
import {useT04} from '../ctx';
import {At, DashDraw, Layer, OutlineDraw, Pill, QuadGrid, QuadSweep, World, centroid, clockText, insetQuad, parseClock, polyPath, q, quadPt, rampAt} from '../ui';

const COLS = 16;
const ROWS = 8;
const PC = 6;
const PR = 3;

export const Target: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl, sg} = useT04();
  const win = plan.scene.target;
  if (f < win.from || f >= win.to) return null;
  const {t, m} = plan;
  const pal = P.palette;
  const plate = P.plates.target;
  const qd = plate.quad;
  const op = q(f, win.from, win.xin);
  const {cam, blur} = targetCam(f, plan, plate.focus);
  const dir = rtl ? 'rtl' : 'ltr';

  const outP = EG.cubicOut(q(f, t.outline, 10));
  const sweepP = q(f, t.sweep, 8);
  const gridOp = 1 - q(f, t.buildIn, 12);
  const cen = centroid(qd);
  const topY = Math.min(qd[0][1], qd[1][1]);

  // ── S4 data grid: wavefront from the sun side, then a slow evolution
  const sunU = rtl ? 0.92 : 0.08;
  const evo = EG.sineInOut(q(f, t.grid + 50, 140));
  const minutes = lerp(parseClock(P.data.clock[0]), parseClock(P.data.clock[1]), q(f, t.grid, t.buildIn - t.grid));
  const calloutPt = quadPt(qd, rtl ? 0.32 : 0.68, 0.32);

  // ── S5 build: panels inside the inset quad
  const inner = insetQuad(qd, 0.09);
  const N = PC * PR;
  const skipped = new Set([7, 13]);
  const skipPt = quadPt(inner, ((rtl ? PC - 1 - 1 : 1) + 0.5) / PC, (1 + 0.5) / PR);

  return (
    <>
      <World plate={plate} name="target" pal={pal} cam={cam} blur={blur} opacity={op}>
        {/* S3 outline + light sweep */}
        <OutlineDraw d={polyPath(qd)} p={outP} color={pal.amber} width={7} glow={14} o={1 - 0.4 * q(f, t.grid, 20)} />
        <QuadSweep quad={qd} p={sweepP} color={pal.highlight} strength={0.8} />

        {/* S4 data-on-world */}
        {f >= t.grid && gridOp > 0 ? (
          <>
            <QuadGrid
              quad={qd}
              cols={COLS}
              rows={ROWS}
              cell={30}
              gap={3}
              radius={5}
              render={(i, j) => {
                const u = i / (COLS - 1);
                const v = j / (ROWS - 1);
                const dist = Math.hypot(u - sunU, (v - 0.5) * 0.6);
                const fill = EG.outExpo(q(f, t.grid + dist * 66 * 0.7, 22));
                if (fill < 0.02) return null;
                const base = 0.5 + 0.5 * Math.sin(i * 0.9 + j * 0.55);
                const drift = 0.5 + 0.5 * Math.sin(i * 0.55 - j * 0.8 + (f - t.grid) / 48);
                return {fill: rampAt(pal.heat, lerp(base, drift, evo) * fill), op: 0.86 * fill * gridOp};
              }}
            />
            <At x={cen[0]} y={topY - 64} style={{opacity: gridOp}}>
              <Pill text={clockText(minutes, rtl)} font={mono} size={30} pal={pal} dir="ltr" />
            </At>
            {f >= t.callout ? (
              <At x={calloutPt[0]} y={calloutPt[1] - 20} t={`scale(${m.callout(f).toFixed(4)})`} style={{opacity: Math.min(1, (f - t.callout) / 3) * gridOp}}>
                <Pill text={P.data.callout} font={sans} size={30} pal={pal} dir={dir} fill={pal.amber} color={pal.dark} border="transparent" weight={700} />
              </At>
            ) : null}
          </>
        ) : null}

        {/* S5 build: boundary, stagger, staircase fill, skipped cells, glint */}
        {f >= t.boundary ? <DashDraw d={polyPath(insetQuad(qd, 0.035))} p={EG.cubicOut(q(f, t.boundary, 20))} color={pal.accent} width={5} dash="16 12" o={1 - q(f, t.isolate - 6, 12)} /> : null}
        {f >= t.panels ? (
          <>
            <QuadGrid
              quad={inner}
              cols={PC}
              rows={PR}
              cell={60}
              gap={8}
              radius={6}
              render={(i, j) => {
                const col = rtl ? PC - 1 - i : i; // reading order runs from the start edge
                const idx = j * PC + col;
                const at = t.panels + stagger(idx, 3.5);
                if (f < at) return null;
                const sk = skipped.has(idx);
                const fillAt = t.fillA + EG.inExpo(idx / (N - 1)) * (t.fillB - t.fillA);
                const fo = sk ? 0 : q(f, fillAt, 8);
                return {fill: alpha(pal.dark, 0.92 * fo), op: 1 - q(f, t.isolate - 6, 12), scale: springTo(f, at, 0.8, 1, SPRING.SNAP), stroke: sk ? alpha(pal.accent, 0.9) : alpha(pal.ink, 0.85), dash: sk};
              }}
            />
            {f >= t.panels + 30 ? (
              <At x={skipPt[0]} y={skipPt[1]} style={{opacity: q(f, t.panels + 30, 8) * (1 - q(f, t.isolate - 6, 12))}}>
                <Pill text={P.build.skipped} font={sans} size={24} pal={pal} dir={dir} />
              </At>
            ) : null}
            <QuadSweep quad={inner} p={q(f, t.glint, 16)} color="#ffffff" strength={0.75} />
          </>
        ) : null}
      </World>

      {/* legend bar (fixed on screen, reading-start bottom) */}
      {f >= t.grid && gridOp > 0 ? (
        <Layer style={{opacity: op * gridOp * q(f, t.grid, 8), pointerEvents: 'none'}}>
          <div style={{position: 'absolute', ...(rtl ? {right: CHROME.margin} : {left: CHROME.margin}), top: 900, width: 420, direction: dir}}>
            <div style={{height: 16, borderRadius: 8, background: `linear-gradient(${rtl ? 'to left' : 'to right'}, ${pal.heat.join(', ')})`, border: `1.5px solid ${pal.line}`}} />
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: mono, fontSize: 22, fontWeight: 500, color: pal.inkSoft, textShadow: `0 0 10px ${alpha(pal.bg, 0.9)}`}}>
              <span>{P.data.legend[0]}</span>
              <span>{P.data.legend[1]}</span>
            </div>
          </div>
        </Layer>
      ) : null}
    </>
  );
};
