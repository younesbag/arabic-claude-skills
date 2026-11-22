/* S9–S12 (R06 B9–B12, f1020–1470 @30): the matrix glitch resolves into the QUEUE panel (a follow-up types and
   joins the queue) → CRT line flash on the beat (a time-skip label decodes in the dark, silence) → the RESULT panel
   glitches in with a PR chip → zoom-fade into the SESSIONS table (camera starts close, reframes out while rows
   multiply 1→8, a CLI chip slides in) → glitch into the REPO panel where a stamp slams (scale 1.4→1, rotate,
   spring {300,20}, RGB fringe). */
import React from 'react';
import {measure} from '../../../engine/core';
import {alpha, clamp, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {Plane, useT06} from '../ctx';
import {QUEUE, REPO, TABLE} from '../layout';
import type {QueueContent, RepoContent, TableContent} from '../params';
import {uiType} from '../timing';
import {Box, Chip, SendBtn, Spinner, StatusPill, Tx} from '../ui';

export const QueueScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono, sans} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: QueueContent}).content;
  const P = QUEUE.panel;
  const I = QUEUE.input;
  const done = f >= ev.reveal;
  const typed = uiType(c.input, f - ev.inputAt);
  const sent = f >= ev.sent;
  const beatPh = ((f - plan.offsetF) / plan.beatLen) % 1;
  const caret = (!sent && f >= ev.inputAt && !typed.done) || beatPh < 0.5;
  const queued = sent ? [...c.queued, c.input] : c.queued;
  const popK = sent ? springP(f, ev.sent, {stiffness: 400, damping: 22, mass: 1}) : 0;
  const prK = done ? springP(f, ev.reveal + 8, {stiffness: 400, damping: 20, mass: 1}) : 0;
  const bph = (((f - plan.offsetF) / plan.beatLen) % 1 + 1) % 1;
  const beatPulse = done ? Math.exp((-bph * plan.beatLen) / 10) : 0;
  return (
    <Box r={P} fill={pal.surface} dots>
      {!done ? (
        <>
          <Spinner x={38} y={50} size={22} rot={f * 6} />
          <Tx x={58} y={50} size={21} w={500}>
            {c.status}
          </Tx>
          <Tx x={58} y={84} size={16} mono w={400} color={pal.inkMute}>
            {c.statusSub}
          </Tx>
          <Tx x={32} y={148} size={16} mono w={400} color={pal.inkSoft}>
            {`${queued.length} queued`}
          </Tx>
          {queued.map((q, i) => {
            const isNew = i === c.queued.length;
            const o = isNew ? clamp(popK * 1.5) : 1;
            return (
              <div key={q} style={{opacity: o, transform: isNew ? `translateY(${(1 - popK) * 14}px)` : undefined}}>
                <Tx x={34} y={188 + i * 38} size={18} mono w={600} color={pal.accent}>
                  {i + 1}
                </Tx>
                <Tx x={66} y={188 + i * 38} size={19} w={500}>
                  {q}
                </Tx>
              </div>
            );
          })}
        </>
      ) : (
        <>
          {c.done.map((d, i) => (
            <React.Fragment key={d}>
              {i === 2 ? <div style={{position: 'absolute', left: 22, top: 44 + i * 36 - 16, width: 560, height: 32, background: alpha(pal.accent, 0.12), borderLeft: `3px solid ${pal.accent}`}} /> : null}
              <Tx x={34} y={46 + i * 36} size={18} w={600} color={pal.accent}>
                {i === 2 ? '●' : '✓'}
              </Tx>
              <Tx x={60} y={46 + i * 36} size={19} w={500} color={i === 2 ? pal.ink : pal.inkSoft}>
                {d}
              </Tx>
            </React.Fragment>
          ))}
          <Tx x={32} y={178} size={16} mono w={400} color={pal.inkSoft}>
            {`queue done · ${c.queued.length + 1} of ${c.queued.length + 1}`}
          </Tx>
          {[...c.queued, c.input].map((q, i) => (
            <Tx key={q} x={66} y={216 + i * 36} size={18} w={400} color={pal.inkMute} style={{textDecoration: 'line-through'}}>
              {q}
            </Tx>
          ))}
          <div style={{position: 'absolute', left: QUEUE.pr.x - P.x, top: QUEUE.pr.y - P.y, height: QUEUE.pr.h, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 8, border: `1.5px solid ${pal.accent}`, background: alpha(pal.accent, 0.08), boxShadow: `0 0 ${(18 * prK + 14 * beatPulse).toFixed(1)}px ${alpha(pal.accent, 0.35 + 0.3 * beatPulse)}`, opacity: clamp(prK * 1.5), transform: `scale(${0.9 + 0.1 * prK})`, transformOrigin: 'right center', fontFamily: `'${mono}'`, fontSize: 16, color: pal.ink, whiteSpace: 'pre'}}>
            <span style={{color: pal.accent}}>⑂</span>
            {c.pr}
            <span style={{color: pal.inkMute}}>{`· ${c.prSub}`}</span>
          </div>
        </>
      )}
      {/* input box */}
      <Box r={{x: I.x - P.x, y: I.y - P.y, w: I.w, h: I.h, r: 12}} fill={pal.surface2} border={alpha(pal.accent, done ? 0.25 : 0.55)}>
        <Tx x={26} y={42} size={20} w={500} color={!done && f >= ev.inputAt && !sent ? pal.ink : pal.inkMute}>
          {!done && f >= ev.inputAt && !sent ? typed.shown : c.placeholder}
        </Tx>
        {!done && caret ? <div style={{position: 'absolute', left: 26 + (f >= ev.inputAt && !sent ? measure(typed.shown, 20, 500, sans) : 0) + 2, top: 26, width: 2.5, height: 30, background: pal.accent}} /> : null}
        <Tx x={26} y={I.h - 30} size={16} w={500} color={pal.inkSoft}>
          {c.model.replace(/ · [^·]*$/, ' · ')}
          <span style={{color: pal.accent}}>{c.model.split(' · ').slice(-1)[0]}</span>
        </Tx>
        <SendBtn x={I.w - 54} y={I.h - 50} size={32} press={f >= ev.sent - 2 && f < ev.sent + 4 ? 1 : 0} />
      </Box>
    </Box>
  );
};

export const TableScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: TableContent}).content;
  const W = TABLE.win;
  const rowAt = (i: number) => (i === 0 ? -1e9 : ev.multiply + 6 * i);
  const visible = c.rows.filter((_, i) => f >= rowAt(i)).length;
  const colX = [70, 900, 1170, 1410];
  const cliK = EG.outExpo(clamp((f - ev.cli) / 14));
  const cli = uiType(c.cli, f - ev.cli - 6, 0.9);
  return (
    <>
      <Box r={W} fill={pal.surface}>
        {c.tabs.map((t, i) => {
          const n = i === 2 ? 0 : visible;
          const x = 40 + i * 210;
          return (
            <React.Fragment key={t}>
              {i === 0 ? <div style={{position: 'absolute', left: x - 14, top: 22, width: 196, height: 44, borderRadius: 8, background: alpha(pal.ink, 0.07), border: `1.5px solid ${pal.line}`}} /> : null}
              <Tx x={x} y={46} size={19} w={500} color={i === 0 ? pal.ink : pal.inkSoft}>
                {t} <span style={{color: pal.inkMute}}>{n}</span>
              </Tx>
            </React.Fragment>
          );
        })}
        <div style={{position: 'absolute', left: 0, top: 88, width: W.w, height: 1.5, background: pal.line}} />
        {c.columns.map((col, i) => (
          <Tx key={col} x={colX[i]} y={124} size={15} mono w={500} color={pal.inkMute} track={0.16}>
            {col}
          </Tx>
        ))}
        {c.rows.map((r, i) => {
          const at = rowAt(i);
          if (f < at) return null;
          const k = i === 0 ? 1 : EG.outExpo(clamp((f - at) / 10));
          const hl = i === 0 ? 0 : 1 - clamp((f - at) / 26);
          const y = TABLE.rowY0 - W.y + i * TABLE.pitch;
          return (
            <div key={r.title} style={{position: 'absolute', left: 0, top: 0, opacity: k, transform: `translateY(${(1 - k) * -10}px)`}}>
              <div style={{position: 'absolute', left: 16, top: y - 28, width: W.w - 32, height: 56, borderRadius: 8, background: alpha(pal.accent, 0.1 * hl)}} />
              <div style={{position: 'absolute', left: 30, top: y - 13, width: 26, height: 26, borderRadius: 13, border: `1.5px solid ${pal.inkMute}`}} />
              <Tx x={colX[0]} y={y - 8} size={21} w={500}>
                {r.title}
              </Tx>
              <Tx x={colX[0]} y={y + 17} size={15} mono w={400} color={pal.inkMute}>
                {r.sub}
              </Tx>
              <Tx x={colX[1]} y={y} size={18} mono w={400} color={pal.inkSoft}>
                {`</> ${r.repo}`}
              </Tx>
              <StatusPill x={colX[2]} y={y + 2} label={r.status} size={15} />
              <Tx x={colX[3]} y={y} size={16} mono w={400} color={pal.inkMute}>
                just now
              </Tx>
            </div>
          );
        })}
      </Box>
      {f >= ev.cli ? (
        <Plane p={1.2}>
        <div style={{position: 'absolute', left: TABLE.cli.x + (1 - cliK) * 120, top: TABLE.cli.y, width: TABLE.cli.w, height: TABLE.cli.h, borderRadius: 10, background: '#0B0E0F', border: `1.5px solid ${pal.line}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)', opacity: cliK, display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: `'${mono}'`, fontSize: 17, color: pal.inkSoft, whiteSpace: 'pre'}}>
          <span style={{color: pal.accent}}>{cli.shown.slice(0, 2)}</span>
          {cli.shown.slice(2)}
        </div>
        </Plane>
      ) : null}
    </>
  );
};

export const RepoScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono} = useT06();
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: RepoContent}).content;
  const P = REPO.panel;
  // stamp slam: 1.4 → 1 on spring {300, 20}, rotate −9° → −4°, fringe copies for 10 f (R06 f1375–1385)
  // the stamp: fades in LARGE (build-up 9 f), slams down accelerating (5 f), lands ON the hinge with a squash,
  // a shake and a chromatic fringe (R06 f1373–1385)
  const ts = f - ev.stamp;
  let sScale = 1;
  let stampO = 0;
  let rot = -4;
  let sBlur = 0;
  if (ts >= -14 && ts < -5) {
    const q = (ts + 14) / 9;
    sScale = lerp(3.4, 2.9, EG.outQuad(q));
    stampO = 0.5 * q;
    rot = -12;
    sBlur = 5;
  } else if (ts >= -5 && ts < 0) {
    const q = (ts + 5) / 5;
    sScale = lerp(2.9, 1, EG.inQuad(q));
    stampO = lerp(0.5, 1, q);
    rot = lerp(-12, -4, q);
    sBlur = 5 * (1 - q);
  } else if (ts >= 0) {
    sScale = 1 - 0.07 * Math.exp(-ts / 4) * Math.cos(ts * 0.9);
    stampO = 1;
    rot = -4 + 1.5 * Math.exp(-ts / 5) * Math.sin(ts * 0.8);
  }
  const shake = ts >= 0 && ts < 18 ? {x: 7 * Math.exp(-ts / 4) * Math.sin(ts * 2.1), y: 4 * Math.exp(-ts / 4) * Math.cos(ts * 2.7)} : {x: 0, y: 0};
  const fr = ts >= 0 ? 10 * Math.exp(-ts / 5) : ts >= -5 ? 4 : 0;
  const glow = ts >= 0 ? 0.5 + 0.5 * Math.exp(-ts / 14) : 0.3;
  const optK = (at: number) => EG.outExpo(clamp((f - at) / 12));
  const stampEl = (color: string, dx: number, o: number, blend?: React.CSSProperties['mixBlendMode']) => (
    <div
      style={{
        position: 'absolute',
        left: REPO.stamp.x + dx,
        top: REPO.stamp.y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sScale})`,
        padding: '8px 22px',
        border: `3.5px solid ${color}`,
        borderRadius: 8,
        fontFamily: `'${mono}'`,
        fontSize: 52,
        fontWeight: 600,
        letterSpacing: '0.04em',
        color,
        whiteSpace: 'pre',
        opacity: o,
        mixBlendMode: blend,
        filter: sBlur > 0.3 ? `blur(${sBlur.toFixed(1)}px)` : undefined,
        boxShadow: color === pal.accent ? `0 0 ${24 * glow}px ${alpha(pal.accent, 0.55)}, inset 0 0 ${14 * glow}px ${alpha(pal.accent, 0.35)}` : undefined,
        textShadow: color === pal.accent ? `0 0 ${14 * glow}px ${alpha(pal.accent, 0.7)}` : undefined,
        background: color === pal.accent ? alpha(pal.bg, 0.55) : undefined,
      }}
    >
      {c.stamp}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${shake.x.toFixed(2)}px, ${shake.y.toFixed(2)}px)`}}>
      <Box r={P} fill={pal.surface}>
        <Tx x={40} y={42} size={16} mono w={500} color={pal.inkSoft}>
          ▣
        </Tx>
        <Tx x={70} y={42} size={21} w={600}>
          {c.name}
        </Tx>
        <Chip x={78 + c.name.length * 11.5} y={42} size={14} label={c.badge} style={{height: 24, top: 30}} />
        <Tx x={P.w - 36} y={42} size={15} mono w={400} color={pal.inkMute} align="right">
          {c.meta}
        </Tx>
        <div style={{position: 'absolute', left: 0, top: 76, width: P.w, height: 1.5, background: pal.line}} />
        {c.tree.map(([name, note], i) => (
          <React.Fragment key={name + i}>
            {f < sc.start + 6 + i * 5 ? null : (
              <>
            <Tx x={44} y={122 + i * 38} size={20} mono w={500} color={name.trim().endsWith('/') ? pal.accent : pal.inkSoft}>
              {name}
            </Tx>
            {note ? (
              <Tx x={280} y={122 + i * 38} size={17} mono w={400} color={pal.inkMute}>
                {note}
              </Tx>
            ) : null}
              </>
            )}
          </React.Fragment>
        ))}
        <div style={{position: 'absolute', left: 580, top: 92, width: 1.5, height: P.h - 110, background: pal.line}} />
      </Box>
      <Plane p={1.1}>
      {c.options.map((o, i) => {
        const r = i === 0 ? REPO.opt1 : REPO.opt2;
        const q = optK(i === 0 ? ev.opt1 : ev.opt2);
        if (q <= 0) return null;
        return (
          <div key={o.title} style={{position: 'absolute', left: 0, top: 0, opacity: q, transform: `translateY(${(1 - q) * 16}px)`}}>
            <Box r={r} fill={i === 1 ? alpha(pal.accent, 0.06) : pal.surface2} border={i === 1 ? alpha(pal.accent, 0.7) : pal.line}>
              <Tx x={26} y={36} size={21} w={600} color={i === 1 ? pal.accent : pal.ink}>
                {o.title}
              </Tx>
              {o.lines.map((l, j) => (
                <Tx key={l} x={26} y={72 + j * 32} size={l.startsWith('$') ? 17 : 18} mono={l.startsWith('$')} w={400} color={pal.inkSoft}>
                  {l}
                </Tx>
              ))}
            </Box>
          </div>
        );
      })}
      </Plane>
      {stampO > 0 ? (
        <Plane p={1.25}>
          {fr > 0.3 ? stampEl(pal.fringeA, -fr, 0.75 * stampO, 'screen') : null}
          {fr > 0.3 ? stampEl(pal.fringeB, fr, 0.75 * stampO, 'screen') : null}
          {stampEl(pal.accent, 0, stampO)}
        </Plane>
      ) : null}
    </div>
  );
};
