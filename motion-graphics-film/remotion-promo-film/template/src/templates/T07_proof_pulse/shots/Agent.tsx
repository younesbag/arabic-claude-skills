/* Act 1 — the calm UI act (R07 B4–B7, f147–404). S4: every layer defocuses 0 → 16 px in 6 f and the tool panel
   zooms up out of the blur (0.35 → 1 on d18 k160, blur 16 → 0) with a success pulse ring on the connected badge.
   The prompt types at 1.5 chars/f (R07 90 cps) in a bubble that grows from the reading-start edge; send = accent
   outline flash (6 f). Two tool calls: accordion 8 f → args → progress 47 f on the measured `progress` bezier with a
   live counter → check pop + ring (8 f) → collapse 8 f to one result line. The panel pushes slowly (+0.9 %/s) and
   dissolves forward (zoom-through blur) into the filter wall. */
import React from 'react';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {typeClock} from '../../../engine/grammar/typing';
import {useT07} from '../ctx';
import type {ToolCall} from '../params';
import {At, Layer, Mark, Ring, W, blurCss, q} from '../ui';

/* the panel is designed in an 860 x 524 space and drawn at K = 1.65 (R07's UI reads at about 2x desktop scale:
   prompt ~41 px, code ~28 px on 1080p); on screen it spans 13-87 % W, 10-90 % H */
const K = 1.65;
const PW = 860;
const PH = 524;
const PY = 540;
const HEAD = 50;
const LINE = 22;
const ROW = 38;

const heights = (tc: ToolCall) => {
  const code = tc.args.length * LINE + 24;
  return {full: HEAD + code + 10 + ROW + 14, collapsed: HEAD + ROW + 4, code};
};

type ToolT = {appear: number; exp: number; bar: number; check: number; col: number};

const ToolCard: React.FC<{f: number; tc: ToolCall; T: ToolT; top: number}> = ({f, tc, T, top}) => {
  const {P, mono, sans, rtl} = useT07();
  const pal = P.palette;
  if (f < T.appear) return null;
  const hs = heights(tc);
  const open = EG.cubicOut(q(f, T.exp, 8));
  const close = EG.cubicOut(q(f, T.col, 8));
  const h = f < T.col ? lerp(HEAD, hs.full, open) : lerp(hs.full, hs.collapsed, close);
  const appear = EG.cubicOut(q(f, T.appear, 6));
  const prog = EG.progress(q(f, T.bar, 47));
  const n = Math.round(tc.total * prog);
  const checked = f >= T.check;
  const pop = springP(f, T.check, 'POP');
  const spin = (f * 14) % 360;
  const codeOp = 1 - close;
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        right: 24,
        top,
        height: h,
        overflow: 'hidden',
        borderRadius: 10,
        background: mix(pal.surface, '#ffffff', 0.025),
        border: `1.5px solid ${alpha(pal.ink, 0.07)}`,
        opacity: appear,
        transform: `translateY(${(10 * (1 - appear)).toFixed(2)}px)`,
        direction: rtl ? 'rtl' : 'ltr',
      }}
    >
      {/* header */}
      <div style={{height: HEAD, display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px', fontFamily: mono, fontSize: 17}}>
        <div style={{width: 17, height: 17, flex: 'none', transform: 'translateY(-1px)'}}>
          <Mark size={17} />
        </div>
        <span style={{color: pal.inkMute, direction: 'ltr'}}>{tc.ns}</span>
        <span style={{color: pal.ink, fontWeight: 500, direction: 'ltr', marginInlineStart: 8}}>{tc.name}</span>
        <div style={{flex: 1}} />
        <div style={{position: 'relative', width: 22, height: 22}}>
          {!checked ? (
            <svg width={22} height={22} viewBox="0 0 26 26" style={{transform: `rotate(${spin}deg)`}}>
              <circle cx="13" cy="13" r="9" fill="none" stroke={alpha(pal.accent, 0.25)} strokeWidth="2.5" />
              <path d="M13 4a9 9 0 0 1 9 9" fill="none" stroke={pal.accent} strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width={22} height={22} viewBox="0 0 26 26" style={{transform: `scale(${(0.4 + 0.6 * pop).toFixed(3)})`}}>
              <circle cx="13" cy="13" r="11" fill={pal.success} />
              <path d="M8 13.4l3.4 3.2 6.6-7" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
      {/* args */}
      <div style={{margin: '0 16px', height: hs.code * (1 - close), overflow: 'hidden', boxSizing: 'border-box', padding: `${12 * (1 - close)}px 16px`, borderRadius: 8, background: pal.surface2, fontFamily: mono, fontSize: 15, lineHeight: `${LINE}px`, whiteSpace: 'pre', direction: 'ltr', opacity: codeOp}}>
        {tc.args.map((l, i) => (
          <div key={i}>{codeLine(l, pal.code, pal.inkSoft, pal.inkMute)}</div>
        ))}
      </div>
      {/* progress → result */}
      <div style={{height: ROW, margin: `${10 * (1 - close)}px 16px 0`, display: 'flex', alignItems: 'center', gap: 12, fontFamily: sans, fontSize: 16, color: pal.inkSoft}}>
        {!checked ? (
          <>
            <div style={{width: 230, height: 5, borderRadius: 3, background: alpha(pal.ink, 0.09), overflow: 'hidden', direction: rtl ? 'rtl' : 'ltr'}}>
              <div style={{width: `${(prog * 100).toFixed(2)}%`, height: '100%', borderRadius: 3, background: `linear-gradient(90deg, ${pal.accentDeep}, ${pal.accent})`, boxShadow: `0 0 10px ${alpha(pal.accent, 0.7)}`}} />
            </div>
            <span style={{opacity: f >= T.bar - 4 ? 1 : 0}}>
              {tc.progress} <span style={{direction: 'ltr', unicodeBidi: 'isolate'}}>{f >= T.bar ? n : 0}</span>
            </span>
          </>
        ) : (
          <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: EG.cubicOut(q(f, T.check, 5))}}>
            <div style={{width: 9, height: 9, borderRadius: '50%', background: pal.success, boxShadow: `0 0 8px ${alpha(pal.success, 0.8)}`}} />
            <span style={{color: pal.ink}}>{tc.result}</span>
          </div>
        )}
      </div>
    </div>
  );
};

/** minimal JSON/CLI colouring: strings → code colour, keys/flags → soft, punctuation → mute */
export const codeLine = (l: string, str: string, soft: string, mute: string) => {
  const parts = l.split(/("[^"]*")/g);
  return parts.map((p, i) =>
    p.startsWith('"') ? (
      <span key={i} style={{color: str}}>
        {p}
      </span>
    ) : (
      <span key={i} style={{color: /^[\s{}[\],:]*$/.test(p) ? mute : soft}}>
        {p}
      </span>
    ),
  );
};

export const Agent: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, rtl} = useT07();
  const {t, m} = plan;
  if (f < t.panel || f > t.filter + 14) return null;
  const pal = P.palette;
  const A = P.agent;
  const s = m.panelScale(f) * m.push(f, t.panel + 20, 2.2);
  const inBlur = 16 * (1 - EG.cubicOut(q(f, t.panel + 3, 15)));
  const inOp = EG.cubicOut(q(f, t.panel + 3, 5));
  // zoom-through dissolve into the filter wall
  const out = EG.inQuad(q(f, t.filter, 10));
  const outS = 1 + 0.08 * out;
  // prompt
  const tc = typeClock(A.prompt, f, t.type, {mode: /[؀-ۿ]/.test(A.prompt) ? 'word' : 'grapheme', cps: 90, every: 6});
  const bubbleIn = springP(f, t.panel + 16, 'SNAP');
  const sendFlash = f >= t.send && f < t.send + 6 ? 1 - (f - t.send) / 6 : 0;
  const caretOn = !tc.done || Math.floor(f / 16) % 2 === 0;
  // tool timings
  const T1: ToolT = {appear: t.tool1, exp: t.exp1, bar: t.bar1, check: t.check1, col: t.col1};
  const T2: ToolT = {appear: t.tool2, exp: t.exp2, bar: t.bar2, check: t.check2, col: 1e9};
  const h1 = heights(A.tools[0]);
  const h1now = f < T1.col ? lerp(HEAD, h1.full, EG.cubicOut(q(f, T1.exp, 8))) : lerp(h1.full, h1.collapsed, EG.cubicOut(q(f, T1.col, 8)));
  const scroll = 38 * EG.inOutCubic(q(f, t.exp2 - 2, 18));
  const top1 = 160 - scroll;
  const top2 = top1 + h1now + 12;
  const badgeX = rtl ? 110 : PW - 110;
  return (
    <Layer style={{opacity: inOp * (1 - out), filter: blurCss(inBlur + 14 * out)}}>
      <At x={W / 2} y={PY} t={`scale(${(s * outS * K).toFixed(4)})`}>
        <div style={{position: 'relative', width: PW, height: PH}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 16, background: `linear-gradient(180deg, ${mix(pal.surface, '#ffffff', 0.04)}, ${pal.surface} 30%)`, border: `1px solid ${alpha(pal.ink, 0.1)}`, boxShadow: '0 40px 90px rgba(0,0,0,0.7)', overflow: 'hidden', fontFamily: sans, direction: rtl ? 'rtl' : 'ltr'}}>
          {/* header */}
          <div style={{height: 56, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 10, borderBottom: `1px solid ${alpha(pal.ink, 0.06)}`}}>
            <div style={{width: 17, height: 17, borderRadius: 5, border: `1.5px solid ${pal.inkMute}`, boxSizing: 'border-box'}} />
            <div style={{fontSize: 21, fontWeight: 500, color: pal.ink}}>{A.title}</div>
            <div style={{flex: 1}} />
            <div style={{display: 'flex', alignItems: 'center', gap: 7, padding: '4px 11px', borderRadius: 999, background: alpha(pal.success, 0.12), border: `1px solid ${alpha(pal.success, 0.4)}`, fontSize: 13, fontWeight: 500, color: mix(pal.success, '#ffffff', 0.35)}}>
              <div style={{width: 7, height: 7, borderRadius: '50%', background: pal.success, boxShadow: `0 0 8px ${pal.success}`}} />
              <Mark size={13} />
              {A.badge}
            </div>
          </div>
          {/* prompt bubble — grows from the reading-start edge of its row */}
          <div style={{position: 'absolute', top: 88 - scroll, [rtl ? 'left' : 'right']: 24, maxWidth: PW - 150, display: 'flex', justifyContent: 'flex-end'}}>
            <div
              style={{
                position: 'relative',
                padding: '10px 16px',
                borderRadius: 11,
                background: mix(pal.surface, '#ffffff', 0.075),
                border: `1.5px solid ${sendFlash > 0 ? alpha(pal.accent, 0.4 + 0.6 * sendFlash) : alpha(pal.ink, 0.08)}`,
                boxShadow: sendFlash > 0 ? `0 0 ${18 * sendFlash}px ${alpha(pal.accent, 0.8 * sendFlash)}` : undefined,
                fontSize: 24,
                color: pal.ink,
                whiteSpace: 'pre',
                transform: `scale(${(0.85 + 0.15 * bubbleIn).toFixed(4)})`,
                transformOrigin: rtl ? '0% 50%' : '100% 50%',
                opacity: Math.min(1, bubbleIn * 2),
              }}
            >
              {/* sized by the full prompt (R07: a fixed pill; the text types from the reading-start edge) */}
              <span style={{visibility: 'hidden'}}>{A.prompt}</span>
              <span style={{position: 'absolute', [rtl ? 'right' : 'left']: 16, top: 10}}>
                {tc.shown}
                <span style={{display: 'inline-block', width: 2, height: 25, verticalAlign: 'middle', marginInlineStart: 2, background: pal.accent, opacity: caretOn && f < t.send ? 1 : 0}} />
              </span>
            </div>
          </div>
          <ToolCard f={f} tc={A.tools[0]} T={T1} top={top1} />
          <ToolCard f={f} tc={A.tools[1]} T={T2} top={top2} />
        </div>
          {/* check rings (8 f) + badge pulse (R07 f157–168), panel-local */}
          <Ring f={f} at={t.panel + 10} x={badgeX} y={28} r0={6} r1={34} dur={12} stroke={3} color={pal.success} glow={10} />
          <Ring f={f} at={t.panel + 14} x={badgeX} y={28} r0={6} r1={28} dur={12} stroke={2} color={pal.success} glow={8} o={0.6} />
          <Ring f={f} at={t.check1} x={rtl ? 24 + 27 : PW - 24 - 27} y={top1 + HEAD / 2} r0={8} r1={34} dur={12} stroke={2.5} color={pal.success} glow={8} />
          <Ring f={f} at={t.check2} x={rtl ? 24 + 27 : PW - 24 - 27} y={top2 + HEAD / 2} r0={8} r1={34} dur={12} stroke={2.5} color={pal.success} glow={8} />
        </div>
      </At>
      <DemoLabel />
    </Layer>
  );
};

const DemoLabel: React.FC = () => {
  const {P, sans, rtl} = useT07();
  if (!P.demoLabel) return null;
  return <div style={{position: 'absolute', bottom: 22, [rtl ? 'right' : 'left']: 40, fontFamily: sans, fontSize: 18, color: alpha(P.palette.ink, 0.55)}}>{P.demoLabel}</div>;
};

