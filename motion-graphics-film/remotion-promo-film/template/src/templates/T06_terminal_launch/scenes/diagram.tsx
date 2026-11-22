/* S5 DIAGRAM (R06 B4–B5, f300–520 @30): the whip lands in this world zoomed on runner row 2; an 8 f cross-morph,
   the camera pulls back while the core tile pixel-flips; the other rows slide in, dotted connectors draw on with
   travelling squares, the SESSION EVENTS table types row by row on the caption cadence, the camera reframes on an
   overdamped spring {120,30,0.5} to include it, badges pop. Exit = the next scene's glitch. */
import React from 'react';
import {alpha, clamp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {Plane, useT06} from '../ctx';
import {PixelMark} from '../glyphs';
import {DIAG} from '../layout';
import {Link, sCurve} from '../links';
import type {DiagramContent} from '../params';
import {shownAt, typeSchedule} from '../timing';
import {Box, Spinner, Tx} from '../ui';

export const DiagramScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: DiagramContent}).content;
  const t = DIAG.tile;
  // pixel flip: the mark rotates 90° on the pixel grid (quantised to twos), R06 f324–331
  const fq = clamp((f - ev.flip) / 16);
  const rot = f >= ev.flip && fq < 1 ? (Math.PI / 2) * EG.inOutCubic(Math.floor(fq * 8) / 8) : 0;
  const rowIn = (i: number) => (i === 1 ? 1 : EG.outExpo(clamp((f - (ev.rows + (i === 0 ? 0 : 5))) / 12)));
  const tileLinks = [390, 448, 506];
  const linkQ = (i: number) => EG.inOutCubic(clamp((f - (ev.links + i * 4)) / 22));
  const labelO = clamp((f - (ev.links + 8)) / 10);
  const tableTitle = typeSchedule(c.tableTitle);
  const tableRowAt = (i: number) => ev.table + 16 + i * 17;
  const ph = (((f - plan.offsetF) / plan.beatLen) % 1 + 1) % 1;
  const pulse = f >= ev.links ? Math.exp((-ph * plan.beatLen) / 9) : 0;
  return (
    <>
      <div style={{position: 'absolute', left: t.x - 220, top: t.y - 170, width: t.w + 440, height: t.h + 340, background: `radial-gradient(closest-side, ${alpha(pal.accent, 0.1 + 0.1 * pulse)}, transparent)`}} />
      {/* runner rows (a nearer plane) */}
      <Plane p={1.07}>
      {c.rows.map((r, i) => {
        const k = rowIn(i);
        const y = DIAG.rowYs[i];
        return (
          <div key={r.name} style={{position: 'absolute', left: 0, top: 0, opacity: k, transform: `translateX(${(1 - k) * -26}px)`}}>
            <Box r={{x: DIAG.rowX - 28, y: y - 30, w: 60, h: 60, r: 6}} fill={pal.surface2}>
              {i === 1 ? (
                <Spinner x={30} y={30} size={30} rot={f * 6} />
              ) : (
                <Tx x={30} y={33} size={22} mono w={600} align="center" color={pal.ink}>
                  {i === 0 ? '>_' : '{}'}
                </Tx>
              )}
            </Box>
            <Tx x={DIAG.rowTextX} y={y - 12} size={30} w={600}>
              {r.name}
            </Tx>
            <Tx x={DIAG.rowTextX} y={y + 24} size={20} mono w={400} color={pal.inkSoft}>
              {r.sub}
            </Tx>
          </div>
        );
      })}
      </Plane>
      {/* connectors: rows → tile, tile → table */}
      {c.rows.map((_, i) => (
        <Link key={i} d={sCurve(DIAG.rowTextX + 260, DIAG.rowYs[i] - 6, t.x - 6, tileLinks[i])} draw={linkQ(i)} f={f} t0={ev.links + 10} period={64} dots={1} seed={i} />
      ))}
      <Link d={sCurve(t.x + t.w + 26, t.y + 70, DIAG.tableX - 30, DIAG.tableY + 40, 0.6)} draw={clamp((f - ev.table) / 18)} f={f} t0={ev.table + 10} period={58} dots={1} seed={3} />
      {/* the core tile */}
      <PixelMark x={t.x} y={t.y} w={t.w} h={t.h} rot={rot} />
      <div style={{opacity: labelO, transform: `translateY(${(1 - labelO) * 10}px)`}}>
        <Tx x={t.x + t.w / 2} y={t.y + t.h + 52} size={30} w={600} align="center">
          {c.coreTitle}
        </Tx>
        <Tx x={t.x + t.w / 2} y={t.y + t.h + 90} size={20} mono w={400} align="center" color={pal.inkSoft}>
          {c.coreSub}
        </Tx>
      </div>
      {/* SESSION EVENTS: title + rows typing on the caption cadence (a farther plane) */}
      <Plane p={0.93}>
      {f >= ev.table ? (
        <Tx x={DIAG.tableX} y={DIAG.tableY} size={20} mono w={500} color={pal.inkSoft} track={0.22}>
          {tableTitle.units.slice(0, shownAt(tableTitle, f - ev.table)).join('')}
        </Tx>
      ) : null}
      {c.events.map(([key, val], i) => {
        const at = tableRowAt(i);
        if (f < at) return null;
        const sk = typeSchedule(key);
        const sv = typeSchedule(val);
        const nk = shownAt(sk, f - at);
        const nv = shownAt(sv, f - at - 6);
        const y = DIAG.tableY + 54 + i * DIAG.tablePitch;
        return (
          <React.Fragment key={i}>
            <Tx x={DIAG.tableX} y={y} size={23} mono w={500} color={pal.accent}>
              {sk.units.slice(0, nk).join('')}
            </Tx>
            <Tx x={DIAG.tableValX} y={y} size={23} mono w={400} color={pal.ink}>
              {sv.units.slice(0, nv).join('')}
            </Tx>
          </React.Fragment>
        );
      })}
      </Plane>
      {/* badges (the nearest plane) */}
      <Plane p={1.14}>
      {c.badges.map((b, i) => {
        const at = ev.badges + i * 6;
        const k = f >= at ? springP(f, at, {stiffness: 400, damping: 22, mass: 1}) : 0;
        if (k <= 0) return null;
        const widths = c.badges.map((x) => 40 + x.length * 13.4);
        const totalW = widths.reduce((a, bb) => a + bb, 0) + 24 * (c.badges.length - 1);
        let x = 960 + 20 - totalW / 2;
        for (let j = 0; j < i; j++) x += widths[j] + 24;
        const [label, tick] = b.split('✓');
        return (
          <div key={b} style={{position: 'absolute', left: x, top: DIAG.badgesY - 26, width: widths[i], height: 52, borderRadius: 6, border: `1.5px solid ${pal.line}`, background: pal.surface2, opacity: clamp(k * 2), transform: `scale(${0.85 + 0.15 * k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: `'${mono}'`, fontSize: 21, color: pal.ink, whiteSpace: 'pre'}}>
            {label}
            {b.includes('✓') ? <span style={{color: pal.accent}}>{`✓${tick ?? ''}`}</span> : null}
          </div>
        );
      })}
      </Plane>
    </>
  );
};
