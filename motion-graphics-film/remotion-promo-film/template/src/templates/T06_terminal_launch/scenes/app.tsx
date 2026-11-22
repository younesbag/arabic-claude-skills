/* S3 APP (R06 B3, f131–300 @30): the product panel opened from the CRT line — the prompt types, the camera
   SNAPS ×1.51 onto it on a beat, a cursor clicks the location chip which scramble-swaps (RGB fringe) and a note line
   decodes; on "send" the layout springs into the thread view while the camera reframes out, log lines append, and
   the camera WHIPS ×3.6 into the log title row landing on the bar (the diagram takes over from that zoom). */
import React from 'react';
import {measure} from '../../../engine/core';
import {alpha, clamp, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT06} from '../ctx';
import {scrambleText} from '../glyphs';
import {APP, Rect} from '../layout';
import type {AppContent} from '../params';
import {REFRAME} from '../plan';
import {uiType} from '../timing';
import {Box, Chip, DiffLine, Down, Led, Pointer, SendBtn, Spinner, Star, Tx} from '../ui';

const lerpRect = (a: Rect, b: Rect, k: number): Rect => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r, b.r, k)});

/** the log title row — also drawn SHARP over the blurred layer during the whip (R06 B4 depth-of-field look) */
export const LogTitle: React.FC<{title: string; f: number}> = ({title, f}) => {
  const {pal} = useT06();
  const [head, ...rest] = title.split(' · ');
  return (
    <>
      <Spinner x={APP.logX + 12} y={APP.logY} size={26} rot={f * 6} />
      <Led x={APP.logX + 36} y={APP.logY} size={14} />
      <Tx x={APP.logX + 62} y={APP.logY} size={24} w={600}>
        {head}
        <span style={{color: pal.inkSoft, fontWeight: 500}}>{` · ${rest.join(' · ')}`}</span>
      </Tx>
    </>
  );
};

export const AppFocus: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan} = useT06();
  const c = (plan.scenes[idx].spec as {content: AppContent}).content;
  return <LogTitle title={c.logTitle} f={f} />;
};

export const AppScene: React.FC<{idx: number; f: number}> = ({idx, f}) => {
  const {plan, pal, mono, sans} = useT06();
  const measureSafe = (t: string, size: number) => measure(t, size, 500, sans);
  const sc = plan.scenes[idx];
  const ev = sc.ev;
  const c = (sc.spec as {content: AppContent}).content;
  const win = APP.win;
  // send: layout spring (R06 reframe spring) from the new-thread box to the thread view
  const k = f >= ev.send ? Math.min(1.02, springP(f, ev.send, REFRAME)) : 0;
  const box = lerpRect(APP.box, APP.boxThread, k);
  const typed = uiType(c.prompt, f - ev.promptAt);
  const typing = f >= ev.promptAt && !typed.done;
  const beatPh = ((f - plan.offsetF) / plan.beatLen) % 1;
  const caretOn = typing || beatPh < 0.5;
  // chip swap: scramble "Local" → "Remote" with an RGB fringe, border turns accent
  const swapQ = clamp((f - (ev.click + 2)) / 18);
  const swapped = f >= ev.click + 2;
  const chipLabel = !swapped ? c.chipBefore : swapQ >= 1 ? c.chipAfter : scrambleText(c.chipAfter.padEnd(Math.max(c.chipAfter.length, c.chipBefore.length)), f, (i) => ev.click + 6 + i * 2.2, 5);
  const fr = swapped && swapQ < 1 ? (1 - swapQ) * 7 : 0;
  const chipsY = lerp(APP.chipsY, APP.boxThread.y + APP.boxThread.h + 34, k);
  const noteO = f >= ev.click + 14 ? 1 - clamp((f - ev.send) / 4) : 0;
  const note = f >= ev.click + 14 ? scrambleText(c.chipNote, f, (i) => ev.click + 14 + i * 0.75, 9) : '';
  const logO = (i: number) => clamp((f - (ev.log0 + i * 12)) / 8);
  const logDy = (i: number) => (1 - EG.outExpo(clamp((f - (ev.log0 + i * 12)) / 10))) * 14;
  // cursor: glides to the chip (snapDrift), presses on the click frame
  const cur0 = {x: 1180, y: 760};
  const chipX = 882;
  const tgt = {x: chipX + 44, y: APP.chipsY + 4};
  const cq = EG.snapDrift(clamp((f - (ev.click - 26)) / 22));
  const press = f >= ev.click && f < ev.click + 6 ? 1 - Math.abs(f - ev.click - 2) / 3 : 0;
  const curO = clamp((f - (ev.click - 28)) / 5) * (1 - clamp((f - (ev.click + 22)) / 8));
  return (
    <>
      <Box r={win} fill={pal.surface}>
        <div style={{position: 'absolute', left: 0, top: 0, width: APP.sidebarW, height: win.h, background: alpha('#000000', 0.22), borderRight: `1.5px solid ${pal.line}`}} />
      </Box>
      {/* sidebar */}
      <Tx x={win.x + 30} y={win.y + 48} size={19} w={600}>
        ✎  {c.newThread}
      </Tx>
      <Tx x={win.x + 30} y={win.y + 104} size={14} mono color={pal.inkMute} track={0.18}>
        THREADS
      </Tx>
      {c.sidebar.map((t, i) => (
        <React.Fragment key={t}>
          {i === 0 && k > 0.3 ? <div style={{position: 'absolute', left: win.x + 16, top: win.y + 124, width: APP.sidebarW - 32, height: 36, borderRadius: 8, background: alpha(pal.ink, 0.07)}} /> : null}
          <Tx x={win.x + 30} y={win.y + 146 + i * 42} size={17} w={500} color={i === 0 && k > 0.3 ? pal.ink : pal.inkSoft}>
            {t}
          </Tx>
        </React.Fragment>
      ))}
      <Tx x={win.x + 30} y={win.y + win.h - 34} size={16} mono color={pal.inkMute}>
        ⚙ settings
      </Tx>
      {/* main crumbs */}
      <Tx x={win.x + APP.sidebarW + 34} y={win.y + 34} size={15} mono color={pal.inkMute}>
        {`${c.repoChip} / ${k > 0.3 ? c.sidebar[0] : 'new thread'}`}
      </Tx>
      <div style={{position: 'absolute', left: win.x + APP.sidebarW, top: win.y + 62, width: win.w - APP.sidebarW, height: 1.5, background: pal.line}} />
      {/* user bubble + log (thread view) */}
      {k > 0 ? (
        <Box r={APP.bubble} fill={pal.surface2} style={{opacity: clamp((f - ev.send - 8) / 8), transform: `translateY(${(1 - clamp((f - ev.send - 8) / 10)) * 12}px)`}}>
          <Tx x={20} y={30} size={19} w={500}>
            {c.prompt}
          </Tx>
        </Box>
      ) : null}
      {f >= ev.log0 ? (
        <div style={{position: 'absolute', left: 0, top: 0}}>
          <div style={{opacity: logO(0), transform: `translateY(${logDy(0)}px)`}}>
            <LogTitle title={c.logTitle} f={f} />
          </div>
          {c.logLines.map((l, i) => (
            <div key={l} style={{opacity: logO(i + 1), transform: `translateY(${logDy(i + 1)}px)`}}>
              <Tx x={APP.logX + 36} y={APP.logY + (i + 1) * APP.logPitch} size={l.startsWith('→') ? 19 : 21} mono={l.startsWith('→')} w={l.startsWith('→') ? 400 : 500} color={l.startsWith('→') ? pal.inkSoft : pal.ink}>
                {l}
              </Tx>
            </div>
          ))}
          {c.diff.map(([s, t], i) => (
            <div key={t} style={{opacity: logO(c.logLines.length + 1 + i), transform: `translateY(${logDy(c.logLines.length + 1 + i)}px)`}}>
              <DiffLine x={APP.logX + 36} y={APP.logY + (c.logLines.length + 1.2) * APP.logPitch + i * 36} w={860} sign={s} text={t} />
            </div>
          ))}
        </div>
      ) : null}
      {/* the prompt box (new thread → thread view) */}
      <Box r={box} fill={pal.surface2} border={alpha(pal.accent, 0.55 - 0.3 * k)} style={{boxShadow: `0 0 0 1px ${alpha(pal.accent, 0.12)}, 0 24px 60px rgba(0,0,0,0.5)`}}>
        {k < 0.5 ? (
          <div style={{opacity: 1 - clamp(k * 3)}}>
            <Tx x={30} y={44} size={26} w={500} color={typed.n > 0 && f >= ev.promptAt ? pal.ink : pal.inkMute}>
              {f >= ev.promptAt ? typed.shown : c.placeholder}
            </Tx>
          </div>
        ) : (
          <div style={{opacity: clamp((k - 0.5) * 3)}}>
            <Tx x={30} y={38} size={20} w={500} color={pal.inkMute}>
              Ask for a follow-up
            </Tx>
          </div>
        )}
        {k < 0.5 && caretOn ? (
          <div style={{position: 'absolute', left: 30 + (f >= ev.promptAt ? measureSafe(typed.shown, 26) : measureSafe(c.placeholder, 26)) + 3, top: 26, width: 2.5, height: 32, background: pal.accent}} />
        ) : null}
        <Tx x={28} y={box.h - 30} size={22} w={400} color={pal.inkSoft}>
          +
        </Tx>
        <Chip x={62} y={box.h - 30} size={16} label={c.model} icon={<Star size={16} />} style={{border: 'none', background: 'transparent', padding: 0}} />
        <SendBtn x={box.w - 58} y={box.h - 52} size={36} press={f >= ev.send && f < ev.send + 6 ? 1 : 0} />
      </Box>
      {/* chips row + note */}
      <Chip x={APP.box.x + 6} y={chipsY} size={18} label={<>{c.repoChip} <Down /></>} icon={<span style={{fontFamily: `'${mono}'`, fontSize: 15}}>▣</span>} />
      <div style={{position: 'absolute', left: 0, top: 0}}>
        {fr > 0.2 ? (
          <>
            <Chip x={chipX - fr} y={chipsY} size={18} label={chipLabel} style={{background: 'transparent', color: pal.fringeA, border: 'none', mixBlendMode: 'screen', opacity: 0.8}} />
            <Chip x={chipX + fr} y={chipsY} size={18} label={chipLabel} style={{background: 'transparent', color: pal.fringeB, border: 'none', mixBlendMode: 'screen', opacity: 0.8}} />
          </>
        ) : null}
        <Chip x={chipX} y={chipsY} size={18} on={swapped} label={<>{chipLabel} <Down /></>} icon={<span style={{fontFamily: `'${mono}'`, fontSize: 15}}>▭</span>} />
      </div>
      <Tx x={APP.box.x + APP.box.w - 8} y={chipsY} size={17} w={500} color={pal.inkMute} align="right">
        {c.access} ▾
      </Tx>
      {noteO > 0 ? (
        <Tx x={APP.box.x + 8} y={APP.noteY} size={17} mono color={pal.inkSoft} o={noteO}>
          {note}
        </Tx>
      ) : null}
      {curO > 0 ? <Pointer x={lerp(cur0.x, tgt.x, cq)} y={lerp(cur0.y, tgt.y, cq)} press={press} o={curO} /> : null}
    </>
  );
};
