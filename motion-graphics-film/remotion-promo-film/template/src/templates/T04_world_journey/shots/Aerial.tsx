/* S14–S17 · the aerial (f1544–1968, one plate; plates cross-fade 16 f under the shared curve — Shared.tsx).
   S15–S16 fly-over: the camera flies ×2.08 + 17.6 %W in 46 f (flyover bezier), roofs highlight one after another
      (stagger 5 f, a label pops on each), each roof then receives its panel layout (tiles stagger 2 f); line 2 of the
      headline arrives word by word (Chrome.tsx); then a drift ×1.34 linear over 55 f.
   S17 form: the roof gets a 3D outline (drawn here), which FLIES into the card's plan view (Shared.tsx, 34 f); a card
      slides in from the reading-END side in 15 f, an address types (whole words in Arabic), a "found" chip pops, the
      button presses (squash) and confirms, and the card COLLAPSES (15 f, accelerating) to the check badge that the
      shared layer turns into the coin. The plate is dimmed behind the card. */
import React from 'react';
import {alpha, lerp, mix} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {pressSquash} from '../../../engine/grammar/misc';
import {SPRING, springP} from '../../../engine/grammar/springs';
import {stagger} from '../../../engine/grammar/stagger';
import {typeClock} from '../../../engine/grammar/typing';
import {aerialCam} from '../cams';
import {useT04} from '../ctx';
import {At, Layer, OutlineDraw, Pill, QuadGrid, World, centroid, insetQuad, polyPath, q} from '../ui';

export const CARD = {w: 620, h: 780, cy: 540} as const;

/** the plan-view rectangle inside the card, in SCREEN px, for a card centred at cx */
export const planRect = (cx: number) => ({x: cx - CARD.w / 2 + 44, y: CARD.cy - CARD.h / 2 + 400, w: CARD.w - 88, h: 250});

export const Aerial: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl, sg} = useT04();
  const win = plan.scene.aerial;
  if (f < win.from || f >= win.to) return null;
  const {t, has} = plan;
  const pal = P.palette;
  const plate = P.plates.aerial;
  const dir = rtl ? 'rtl' : 'ltr';
  const op = q(f, win.from, win.xin);
  const cam = aerialCam(f, plan, plate.focus, sg);
  const marks = (plate.marks ?? []).slice(0, 5);
  const formOn = has.form && f >= t.formIn;
  const dim = has.form ? 0.16 * q(f, t.formIn, 15) : 0;

  return (
    <>
      <World plate={plate} name="aerial" pal={pal} cam={cam} dim={dim} opacity={op}>
        {has.fly
          ? marks.map((mq, i) => {
              const at = t.marks + i * 5;
              if (f < at) return null;
              const k = springP(f, at, SPRING.SNAP);
              const c = centroid(mq);
              const lay = t.layouts + i * 5;
              return (
                <React.Fragment key={i}>
                  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                    <path d={polyPath(mq)} fill={alpha(pal.highlight, 0.62 * Math.min(1, k))} stroke={pal.amber} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, k)} />
                  </svg>
                  {f >= lay ? (
                    <QuadGrid
                      quad={insetQuad(mq, 0.12)}
                      cols={3}
                      rows={2}
                      cell={60}
                      gap={8}
                      radius={6}
                      render={(ci, cj) => {
                        const idx = cj * 3 + (rtl ? 2 - ci : ci);
                        const a = lay + stagger(idx, 2);
                        return f < a ? null : {fill: pal.dark, op: Math.min(1, (f - a) / 5), scale: lerp(0.7, 1, EG.cubicOut(q(f, a, 8)))};
                      }}
                    />
                  ) : null}
                  <div style={{position: 'absolute', left: c[0], top: c[1] - 64, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * k).toFixed(3)})`, opacity: Math.min(1, k)}}>
                    <Pill text={P.fly.labels[i] ?? ''} font={sans} size={26} pal={pal} dir={dir} fill={pal.amber} color={pal.dark} border="transparent" weight={700} />
                  </div>
                </React.Fragment>
              );
            })
          : null}
        {/* S17 the roof's outline (it leaves for the card in Shared.tsx at outlineFly) */}
        {has.form && f >= t.found - 14 && f < t.outlineFly ? <OutlineDraw d={polyPath(plate.quad)} p={EG.cubicOut(q(f, t.found - 14, 14))} color={pal.amber} width={8} glow={16} /> : null}
      </World>
      {formOn ? <FormCard f={f} /> : null}
    </>
  );
};

const FormCard: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl, sg} = useT04();
  const {t} = plan;
  const pal = P.palette;
  const dir = rtl ? 'rtl' : 'ltr';
  const c = EG.inCubic(q(f, t.collapse, 15));
  if (f >= t.collapse + 15) return null;
  const inQ = EG.cubicOut(q(f, t.formIn, 15));
  const cx0 = 960 + sg * 520;
  const cx = lerp(cx0 + sg * 760 * (1 - inQ), 960, c);
  const w = lerp(CARD.w, 150, c);
  const h = lerp(CARD.h, 150, c);
  const body = 1 - q(f, t.collapse, 6);
  const tc = typeClock(P.form.address, f, t.type, {mode: rtl ? 'word' : 'grapheme', every: 7, cps: 22.5});
  const press = pressSquash(f, t.press);
  const confirmed = f >= t.confirm;
  const pr = planRect(cx0);
  const cardX = cx0 - CARD.w / 2;
  const blink = Math.floor(f / 16) % 2 === 0;
  return (
    <Layer style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: cx - w / 2, top: CARD.cy - h / 2, width: w, height: h, borderRadius: lerp(34, 75, c), background: mix(pal.card, pal.success, c), border: `1.5px solid ${pal.line}`, boxShadow: '0 30px 90px rgba(0,0,0,0.25)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.h, opacity: body, direction: dir}}>
          <div style={{position: 'absolute', top: 44, left: 44, right: 44, fontFamily: sans, fontWeight: 800, fontSize: 42, color: pal.ink}}>{P.form.title}</div>
          <div style={{position: 'absolute', top: 120, left: 44, right: 44, fontFamily: sans, fontWeight: 500, fontSize: 24, color: pal.inkSoft}}>{P.form.field}</div>
          <div style={{position: 'absolute', top: 160, left: 44, right: 44, height: 78, borderRadius: 18, border: `2px solid ${pal.line}`, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 22px', fontFamily: sans, fontWeight: 500, fontSize: 30, color: pal.ink, whiteSpace: 'nowrap'}}>
            <span>{tc.shown}</span>
            {!tc.done || blink ? <span style={{display: 'inline-block', width: 3, height: 36, background: pal.accent, margin: '0 6px'}} /> : null}
          </div>
          {f >= t.found ? (
            <div style={{position: 'absolute', top: 254, [rtl ? 'right' : 'left']: 44, transform: `scale(${(0.6 + 0.4 * springP(f, t.found, SPRING.POP)).toFixed(3)})`, opacity: Math.min(1, (f - t.found) / 3)}}>
              <Pill text={P.form.found} font={sans} size={26} pal={pal} dir={dir} fill={pal.amber} color={pal.dark} border="transparent" weight={700} />
            </div>
          ) : null}
          {/* plan view (the outline lands here — Shared.tsx) */}
          <div style={{position: 'absolute', left: pr.x - cardX, top: pr.y - (CARD.cy - CARD.h / 2), width: pr.w, height: pr.h, borderRadius: 16, border: `1.5px dashed ${pal.line}`, background: alpha(pal.bg, 0.7)}}>
            <span style={{position: 'absolute', top: 8, [rtl ? 'right' : 'left']: 14, fontFamily: mono, fontSize: 18, color: pal.inkSoft}}>{P.form.plan}</span>
          </div>
          <div style={{position: 'absolute', left: 44, right: 44, top: CARD.h - 118, height: 74, borderRadius: 999, background: confirmed ? pal.success : pal.dark, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: sans, fontWeight: 700, fontSize: 30, transform: `scale(${press.toFixed(4)})`}}>{confirmed ? P.form.confirm : P.form.button}</div>
        </div>
      </div>
      {/* the layout arrives in the plan once the outline has landed */}
      {f >= t.outlineFly + 34 && body > 0 ? (
        <At x={pr.x + pr.w / 2 - (cx0 - cx)} y={pr.y + pr.h / 2} style={{opacity: body}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 62px)', gap: 8, direction: dir}}>
            {Array.from({length: 6}, (_, i) => {
              const a = t.outlineFly + 34 + stagger(i, 2);
              return <div key={i} style={{width: 62, height: 62, borderRadius: 8, background: pal.dark, opacity: Math.min(1, Math.max(0, (f - a) / 5)), transform: `scale(${lerp(0.7, 1, EG.cubicOut(q(f, a, 8))).toFixed(3)})`}} />;
            })}
          </div>
        </At>
      ) : null}
    </Layer>
  );
};
