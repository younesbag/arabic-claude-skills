/* Chapter 7 · SEARCH (f703-839). A search field RISES IN from below through a vertical smear (f703-712, the same
   whip as chapter 6's exit); a key-cast chip narrates the keys (it mirrors what is typed — R02 SM8); typing runs at
   1 unit / 3 f (Arabic: whole words); a results panel GROWS out of the field's bottom edge (size spring, f742) with
   rows staggered 5 f; a highlight bar moves down, down, up (each on an 8th, chip shows the arrow); RETURN flashes the
   row; then field + panel COLLAPSE into a thin pill at the top (f811-820) — the notification chapter 8 turns into a
   card. Arrow/return glyphs are drawn SVG (no font dependence). */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {alpha, hasArabic, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {typeClock} from '../../../engine/grammar/typing';
import {useT02} from '../ctx';
import {SP} from '../plan';
import {Box, BoxView, CX, CY, Glyph, VSmear, blurCss, box, lerpBox, q} from '../ui';

const FIELD_Y = CY - 150;
export const FIELD: Box = box(CX, FIELD_Y, 820, 96, 48, 0);
const RES: Box = box(CX, CY + 72, 820, 340, 44, 0);
const RES0: Box = box(CX, FIELD_Y + 58, 820, 24, 12, 0);
/** the thin pill at the top that chapter 8 turns into the first notification card */
export const TOP_Y = CY - 290;
export const PILL_TOP: Box = box(CX, TOP_Y, 200, 34, 17, 0);

const Key: React.FC<{kind: 'text' | 'down' | 'up' | 'enter'; label?: string; at: number; dur: number; y: number}> = ({kind, label, at, dur, y}) => {
  const f = useCurrentFrame();
  const {pal, mono} = useT02();
  if (f < at || f > at + dur + 10) return null;
  const k = springP(f, at, 'POP');
  const out = q(f, at + dur, 10);
  const col = pal.onDark;
  const arrow =
    kind === 'down' ? <path d="M12 5v13m0 0l-5-5m5 5l5-5" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /> : kind === 'up' ? <path d="M12 19V6m0 0l-5 5m5-5l5 5" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M19 6v6H6m0 0l4-4m-4 4l4 4" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <div style={{position: 'absolute', left: CX, top: y, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * k).toFixed(4)})`, opacity: Math.min(1, k * 3) * (1 - out), display: 'flex', alignItems: 'center', gap: 10, padding: '10px 26px', borderRadius: 16, background: alpha(pal.dark, 0.85), color: col, fontFamily: mono, fontWeight: 600, fontSize: 28, direction: 'ltr', whiteSpace: 'nowrap'}}>
      {kind !== 'text' ? (
        <svg width={30} height={30} viewBox="0 0 24 24">
          {arrow}
        </svg>
      ) : null}
      {label ? <span>{label}</span> : null}
    </div>
  );
};

export const Search: React.FC = () => {
  const f = useCurrentFrame();
  const {P, plan, pal, body, rtl} = useT02();
  const t = plan.t;
  if (f < t.fieldIn || f >= t.drops[0]) return null;
  const S = P.states.search;
  const qi = EG.outExpo(q(f, t.fieldIn, 10));
  const col = springP(f, t.notif, SP.tiles);
  const fieldB = col > 0 ? lerpBox(FIELD, PILL_TOP, col) : box(CX, FIELD_Y + 320 * (1 - qi), FIELD.w, FIELD.h, 48, 0);
  const pg = springP(f, t.panel, SP.size);
  const resB = f >= t.notif ? lerpBox(RES, box(CX, TOP_Y, 200, 34, 17, 0), col) : lerpBox(RES0, RES, pg);
  const contentOp = 1 - q(f, t.notif, 5);
  const tc = typeClock(S.query, f, t.typing, {mode: hasArabic(S.query) ? 'word' : 'grapheme', cps: 20, every: 6});
  const caretOn = Math.floor((f - t.fieldIn) / 16) % 2 === 0;
  // highlight row
  const rowY = (i: number) => RES.y - RES.h / 2 + 16 + i * 104 + 46;
  const seq = [0, 1, 2, 1];
  let hy = rowY(0);
  let hi = 0;
  t.hl.forEach((hf, k) => {
    if (f >= hf) {
      hy = lerp(rowY(seq[k]), rowY(seq[k + 1]), springP(f, hf, SP.hop));
      hi = seq[k + 1];
    }
  });
  const flash = f >= t.enter ? 1 - q(f, t.enter, 10) : 0;
  const smearS = 38 * (1 - qi);
  return (
    <>
      <VSmear s={smearS}>
        <BoxView b={fieldB} op={Math.min(1, qi * 3)}>
          <div style={{position: 'absolute', left: FIELD.x - FIELD.w / 2, top: FIELD_Y - 48, width: FIELD.w, height: 96, display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', boxSizing: 'border-box', direction: rtl ? 'rtl' : 'ltr', opacity: contentOp}}>
            <Glyph name="search" size={38} color={pal.inkSoft} />
            <div style={{fontFamily: body, fontWeight: 500, fontSize: 40, color: pal.ink, lineHeight: 1.4, whiteSpace: 'nowrap'}}>
              {tc.shown}
              <span style={{display: 'inline-block', width: 4, height: 40, marginInlineStart: 4, verticalAlign: 'middle', background: pal.accents[0], opacity: caretOn && f < t.enter ? 1 : 0}} />
            </div>
          </div>
        </BoxView>
      </VSmear>
      {f >= t.panel ? (
        <BoxView b={resB}>
          <div style={{position: 'absolute', left: RES.x - RES.w / 2 + 16, width: RES.w - 32, top: hy - 46 - flash * 0, height: 92, borderRadius: 26, background: alpha(pal.accents[0], 0.18 + 0.2 * flash), boxShadow: `inset 0 0 0 2px ${alpha(pal.accents[0], 0.55 + 0.4 * flash)}`, opacity: q(f, t.panel + 10, 6) * contentOp, transform: `scale(${1 + 0.02 * flash})`}} />
          {S.results.slice(0, 3).map((r, i) => {
            const k = EG.cubicOut(q(f, t.panel + 6 + i * 5, 10)) * contentOp;
            return (
              <div key={i} style={{position: 'absolute', left: RES.x - RES.w / 2 + 16, width: RES.w - 32, top: rowY(i) - 46, height: 92, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', boxSizing: 'border-box', direction: rtl ? 'rtl' : 'ltr', opacity: k, filter: blurCss((1 - k) * 8), transform: `translateY(${((1 - k) * 12).toFixed(2)}px)`}}>
                <div style={{width: 52, height: 52, borderRadius: 16, flex: 'none', background: i === hi ? pal.accents[0] : alpha(pal.ink, 0.14)}} />
                <div>
                  <div style={{fontFamily: body, fontWeight: 700, fontSize: 30, color: pal.ink, lineHeight: 1.4}}>{r.title}</div>
                  <div style={{fontFamily: body, fontWeight: 500, fontSize: 22, color: pal.inkSoft, lineHeight: 1.4}}>{r.sub}</div>
                </div>
              </div>
            );
          })}
        </BoxView>
      ) : null}
      <Key kind="text" label={S.key} at={t.fieldIn + 3} dur={12} y={CY + 300} />
      <Key kind="text" label={tc.shown.trim().toUpperCase()} at={t.typing} dur={Math.max(12, tc.units.length * (hasArabic(S.query) ? 6 : 3))} y={CY + 300} />
      <Key kind="down" at={t.hl[0]} dur={10} y={CY + 300} />
      <Key kind="down" at={t.hl[1]} dur={10} y={CY + 300} />
      <Key kind="up" at={t.hl[2]} dur={10} y={CY + 300} />
      <Key kind="enter" label="Return" at={t.enter} dur={10} y={CY + 300} />
    </>
  );
};
