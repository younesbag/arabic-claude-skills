/* S6–S7 TELEPORT (R06 B6–B7, f520–704 @30) and S8 HERO (B8, f704–1020): a split view LOCAL | REMOTE, a cursor opens
   the thread's menu and picks "move"; the panel FLOODS with the accent as a pixel dissolve (8 f), breaks into
   squares that fly to the remote slot (per-column delay 0–24 f, 60–84 f sine in-out, the pack compresses mid-flight
   and fills the target left→right), the accent fades to reveal the moved panel (22 f); the camera re-centres on it,
   then an ACCELERATING exit reframe (inQuart, 94 f) carries the panel to its slot in the hero world — silence —
   the char-built hero graphic decodes in with dotted fan-out lines to cards with progress bars. One continuous world. */
import React from 'react';
import {alpha, clamp, lerp, mix, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {Plane, useT06} from '../ctx';
import {asciiSphere, noiseRow} from '../glyphs';
import {HERO, Rect, TELE} from '../layout';
import {Link, vCurve} from '../links';
import type {HeroContent, TeleportContent} from '../params';
import {Box, DiffLine, Pointer, StatusPill, Tx} from '../ui';
import {camAtF} from '../timing';

/** the thread panel drawn at rect r (content laid out at 760 px width and scaled to r.w) */
export const ThreadPanel: React.FC<{r: Rect; c: {threadTitle: string; threadLines: string[]; diff: [string, string][]; footer: string[]}; o?: number; hot?: boolean}> = ({r, c, o = 1, hot}) => {
  const {pal} = useT06();
  const s = r.w / 760;
  return (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: 760, height: r.h / s, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o}}>
      <Box r={{x: 0, y: 0, w: 760, h: r.h / s, r: 12}} fill={pal.surface} border={hot ? alpha(pal.accent, 0.5) : undefined}>
        <Tx x={26} y={40} size={22} w={600}>
          {c.threadTitle}
        </Tx>
        <Tx x={712} y={38} size={24} w={700} color={pal.inkSoft} align="center">
          ⋯
        </Tx>
        <div style={{position: 'absolute', left: 0, top: 70, width: 760, height: 1.5, background: pal.line}} />
        <Tx x={26} y={104} size={16} mono w={400} color={pal.inkMute}>
          {c.threadLines[0]}
        </Tx>
        <Tx x={26} y={140} size={19} w={500}>
          {c.threadLines[1]}
        </Tx>
        {c.diff.map(([sg, t], i) => (
          <DiffLine key={i} x={26} y={188 + i * 36} w={708} sign={sg} text={t} size={17} />
        ))}
        <Tx x={26} y={284} size={17} mono w={400} color={pal.inkSoft}>
          $ run tests <span style={{color: pal.accent}}>✓ 43 pass</span> · 0 fail
        </Tx>
        <div style={{position: 'absolute', left: 0, top: r.h / s - 58, width: 760, height: 1.5, background: pal.line}} />
        {c.footer.map((t, i) => (
          <Tx key={t} x={26 + i * 190} y={r.h / s - 28} size={15} mono w={400} color={i === 1 ? pal.inkSoft : pal.inkMute}>
            {i === 1 ? '◎ ' : ''}
            {t}
          </Tx>
        ))}
      </Box>
    </div>
  );
};

const dashed = (r: Rect, color: string, o = 1) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, border: `1.5px dashed ${color}`, opacity: o}} />
);

export const TeleportScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: TeleportContent}).content;
  const A = TELE.a;
  const B0 = TELE.b;
  const cols = TELE.cols;
  const rows = TELE.rows;
  // exit: B travels to the hero slot, accelerating (R06 exit reframe expo.in 47 f @30)
  const xq = EG.inQuart(clamp((f - ev.exit) / (sc.end - ev.exit)));
  const B: Rect = {x: lerp(B0.x, TELE.heroSlot.x, xq), y: lerp(B0.y, TELE.heroSlot.y, xq), w: lerp(B0.w, TELE.heroSlot.w, xq), h: lerp(B0.h, TELE.heroSlot.h, xq), r: 12};
  const sideO = 1 - clamp((f - ev.exit) / 30);
  const flooded = f >= ev.flood + 8;
  const landedAll = ev.landed;
  const reveal = clamp((f - landedAll) / 22);
  const cwA = A.w / cols;
  const chA = A.h / rows;
  const cwB = B0.w / cols;
  const chB = B0.h / rows;
  const rects: React.ReactNode[] = [];
  if (f >= ev.flood && f < landedAll + 22) {
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const r1 = rnd(i * 13.1 + j * 7.7 + 1);
        if (f < ev.flight) {
          // pixel-dissolve flood from the top-left corner (R06: lime area 0.4 → 19.4 % in 4 f @30)
          const d = 7 * (0.62 * (i / cols) + 0.38 * (j / rows)) + r1 * 1.6;
          if (f >= ev.flood + d) rects.push(<rect key={`${i}-${j}`} x={A.x + i * cwA} y={A.y + j * chA} width={cwA + 0.5} height={chA + 0.5} fill={pal.accent} />);
          continue;
        }
        // R06: a loose, scattered pack (trailing stragglers, varied speeds) that re-forms left → right in B
        // a comet: the columns nearest B leave first (the head), the pack arcs together, stragglers trail
        const delay = 30 * (1 - i / (cols - 1)) + 4 * rnd(j * 3.3 + i);
        const T = lerp(58, 74, r1);
        const pos = (tt: number) => {
          const q = EG.inOutCubic(clamp((tt - ev.flight - delay) / T));
          const sn = Math.sin(Math.PI * q);
          const ox = lerp(i * cwA + cwA / 2 - A.w / 2, i * cwB + cwB / 2 - B0.w / 2, q) * (1 - 0.35 * sn) + (rnd(i * 2.7 + j * 4.1) - 0.5) * 50 * sn;
          const oy = lerp(j * chA + chA / 2 - A.h / 2, j * chB + chB / 2 - B0.h / 2, q) * (1 - 0.22 * sn) + (rnd(i * 5.1 + j * 9.7) - 0.5) * 70 * sn - 80 * sn;
          return {q, sn, x: lerp(A.x + A.w / 2, B0.x + B0.w / 2, q) + ox, y: lerp(A.y + A.h / 2, B0.y + B0.h / 2, q) + oy};
        };
        const P1 = pos(f);
        const P0 = pos(f - 1);
        const size = lerp(cwA, cwB, P1.q) * (1 - 0.4 * P1.sn) * (0.8 + 0.2 * rnd(i + j * 31));
        const streak = Math.min(70, Math.max(0, P1.x - P0.x) * 1.5);
        const o = P1.q >= 1 ? 1 - reveal : P1.q > 0 ? 0.92 : 1;
        if (o <= 0) continue;
        rects.push(<rect key={`${i}-${j}`} x={P1.x - size / 2 - streak} y={P1.y - size / 2} width={size + streak + 0.5} height={size * (chA / cwA) + 0.5} fill={pal.accent} opacity={o} />);
      }
  }
  // menu + cursor
  const menuX = A.x + A.w - 262;
  const menuY = A.y + 60;
  const itemY = (k: number) => menuY + 14 + k * 40 + 20;
  const menuO = f >= ev.menu + 2 ? clamp((f - ev.menu - 2) / 5) * (1 - clamp((f - ev.pick - 6) / 5)) : 0;
  const menuK = f >= ev.menu + 2 ? springP(f, ev.menu + 2, {stiffness: 380, damping: 26, mass: 1}) : 0;
  const dots = {x: A.x + A.w - 48, y: A.y + 40};
  const item = {x: menuX + 80, y: itemY(c.pick)};
  const p0 = {x: 860, y: 880};
  let cx = p0.x;
  let cy = p0.y;
  if (f < ev.menu + 10) {
    const q = EG.snapDrift(clamp((f - ev.cursor) / Math.max(8, ev.menu - 4 - ev.cursor)));
    cx = lerp(p0.x, dots.x, q);
    cy = lerp(p0.y, dots.y, q);
  } else {
    const q = EG.snapDrift(clamp((f - (ev.menu + 10)) / Math.max(8, ev.pick - 6 - ev.menu - 10)));
    cx = lerp(dots.x, item.x, q);
    cy = lerp(dots.y, item.y, q);
  }
  const press = (at: number) => (f >= at && f < at + 6 ? 1 - Math.abs(f - at - 2) / 3 : 0);
  const curO = clamp((f - ev.cursor) / 6) * (1 - clamp((f - ev.pick - 12) / 8));
  const hover = f >= ev.pick - 10 && f < ev.pick + 6;
  return (
    <>
      <div style={{opacity: sideO}}>
        <Plane p={1.08}>
        <Tx x={A.x + 4} y={TELE.labelY} size={17} mono w={500} color={pal.inkMute} track={0.14}>
          ◇ {c.leftLabel}
        </Tx>
        <Tx x={B0.x + 4} y={TELE.labelY} size={17} mono w={500} color={pal.accent} track={0.14}>
          ◇ {c.rightLabel}
        </Tx>
        <Tx x={A.x + A.w - 4} y={A.y + A.h + 30} size={15} mono w={400} color={pal.inkMute} align="right">
          conversation + history
        </Tx>
        <Tx x={B0.x + B0.w - 4} y={B0.y + B0.h + 30} size={15} mono w={400} color={pal.inkMute} align="right">
          conversation + history · remote vm
        </Tx>
        </Plane>
        {flooded ? dashed(A, pal.line) : null}
      </div>
      {!flooded ? <ThreadPanel r={A} c={c} /> : null}
      {f < landedAll ? dashed(B0, alpha(pal.accent, 0.35)) : null}
      {f >= landedAll ? <ThreadPanel r={B} c={c} hot /> : null}
      {rects.length ? (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: `drop-shadow(0 0 10px ${alpha(pal.accent, 0.45)})`}}>
          {rects}
        </svg>
      ) : null}
      {menuO > 0 ? (
        <div style={{position: 'absolute', left: menuX, top: menuY, width: 250, height: 14 + 40 * c.menu.length + 10, borderRadius: 10, background: pal.surface2, border: `1.5px solid ${pal.line}`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', opacity: menuO, transform: `scale(${0.92 + 0.08 * menuK})`, transformOrigin: 'top right'}}>
          {c.menu.map((m, k) => (
            <React.Fragment key={m}>
              {k === c.pick && hover ? <div style={{position: 'absolute', left: 8, top: 14 + k * 40, width: 234, height: 38, borderRadius: 6, background: alpha(pal.accent, 0.14)}} /> : null}
              <Tx x={22} y={14 + k * 40 + 22} size={18} w={500} color={k === c.pick && hover ? pal.accent : pal.inkSoft}>
                {k === c.pick ? '⇪  ' : '    '}
                {m}
              </Tx>
            </React.Fragment>
          ))}
        </div>
      ) : null}
      {curO > 0 ? <Pointer x={cx} y={cy} press={Math.max(press(ev.menu), press(ev.pick))} o={curO} /> : null}
      {/* the moved panel's accent veil (the reveal) */}
      {f >= landedAll && reveal < 1 ? <div style={{position: 'absolute', left: B0.x, top: B0.y, width: B0.w, height: B0.h, borderRadius: 12, background: pal.accent, opacity: 0.85 * (1 - EG.outQuad(reveal))}} /> : null}
    </>
  );
};

/* ───────── HERO ───────── */
export const HeroScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: HeroContent}).content;
  const prev = plan.scenes[idx - 1];
  const tc = prev && prev.kind === 'teleport' ? (prev.spec as {content: TeleportContent}).content : null;
  const S = sc.start;
  const cols = 58;
  const rows = 32;
  const adv = 9;
  const pitch = 16.3;
  // parallax planes for the lateral pan: the thread panel is near (1.4), the sphere far (0.7), cards at 1
  const camX = camAtF(sc.cam, f).x - sc.cam.base.x;
  const nearDx = -camX * 0.4;
  const farDx = camX * 0.3;
  const sp0 = HERO.sphere;
  const sp = {...sp0, x: sp0.x + farDx};
  const left = sp.x - (cols * adv) / 2;
  const top = sp.y - (rows * pitch) / 2;
  const grid = asciiSphere(cols, rows, f, (f - S) * 0.045);
  const rv = EG.cubicOut(clamp((f - S) / 30));
  // brighter, glowing char-graphic (R06's ASCII cloud reads as a lit object, not a texture)
  const lv = [alpha(pal.inkSoft, 0.55), alpha(pal.accent, 0.62), alpha(pal.accent, 0.9), mix(pal.accent, '#FFFFFF', 0.4)];
  const lines: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) {
    const byLv = ['', '', '', ''];
    for (let i = 0; i < cols; i++) {
      const cell = grid[j][i];
      const seen = rnd(i * 13.7 + j * 7.1) < rv;
      const settle = S + 8 + rnd(i * 3.9 + j * 11.3) * 30;
      let ch = cell.ch;
      if (ch !== ' ' && f < settle) ch = noiseRow(1, i * 31 + j, f, 2, 1);
      for (let L = 0; L < 4; L++) byLv[L] += seen && ch !== ' ' && cell.lv === L ? ch : ' ';
    }
    byLv.forEach((s, L) => {
      if (s.trim())
        lines.push(
          <text key={`${j}-${L}`} x={0} y={(j + 0.8) * pitch} fill={lv[L]} xmlSpace="preserve" style={{whiteSpace: 'pre'}}>
            {s}
          </text>,
        );
    });
  }
  return (
    <>
      {tc ? <ThreadPanel r={{...TELE.heroSlot, x: TELE.heroSlot.x + nearDx}} c={tc} hot /> : null}
      <div style={{position: 'absolute', left: sp.x - 330, top: sp.y - 300, width: 660, height: 600, background: `radial-gradient(closest-side, ${alpha(pal.accent, 0.13 * rv)}, transparent)`}} />
      <svg width={cols * adv + 20} height={rows * pitch + 20} style={{position: 'absolute', left, top, overflow: 'visible', filter: `drop-shadow(0 0 6px ${alpha(pal.accent, 0.45)})`}} fontFamily={`'${mono}'`} fontSize={15} fontWeight={600}>
        {lines}
      </svg>
      {HERO.cardXs.map((x, i) => (
        <Link key={i} d={vCurve(sp.x + (i - 1.5) * 26, sp.y + sp.r - 6, x + HERO.cardW / 2, HERO.cardY - 8)} draw={EG.inOutCubic(clamp((f - ev.fan - i * 3) / 22))} f={f} t0={ev.fan + 18} period={52} dots={1} seed={i} />
      ))}
      {c.cards.map((cd, i) => {
        const at = ev.cards + i * 6;
        const k = f >= at ? springP(f, at, {stiffness: 250, damping: 20, mass: 1}) : 0;
        if (k <= 0.001) return null;
        const prog = clamp((f - at - 10) / (300 + i * 70));
        const x = HERO.cardXs[i];
        return (
          <div key={cd.id} style={{position: 'absolute', left: 0, top: 0, opacity: clamp(k * 1.6), transform: `translateY(${(1 - k) * 26}px)`}}>
            <Box r={{x, y: HERO.cardY, w: HERO.cardW, h: HERO.cardH, r: 10}} fill={pal.surface}>
              <div style={{position: 'absolute', left: 16, top: 20, width: 9, height: 9, background: pal.accent}} />
              <Tx x={34} y={27} size={16} mono w={500}>
                {cd.id}
              </Tx>
              <StatusPill x={HERO.cardW - 108} y={27} label={cd.status} size={14} />
              <Tx x={16} y={66} size={18} w={500} color={pal.inkSoft}>
                {cd.title}
              </Tx>
              <div style={{position: 'absolute', left: 16, top: 98, width: HERO.cardW - 32, height: 6, borderRadius: 3, background: pal.line}} />
              <div style={{position: 'absolute', left: 16, top: 98, width: (HERO.cardW - 32) * (0.12 + 0.8 * EG.progress(prog)), height: 6, borderRadius: 3, background: pal.accent, boxShadow: `0 0 8px ${alpha(pal.accent, 0.5)}`}} />
            </Box>
          </div>
        );
      })}
    </>
  );
};
