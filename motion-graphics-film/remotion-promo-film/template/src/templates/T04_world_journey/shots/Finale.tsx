/* S18–S20 · the mark build, the iris and the living end card (f1968–2400).
   S18 mark build: the check badge becomes a token (fill green → amber, the check fades) that ROLLS up (540°, outExpo);
      three slats fly in from the reading-start side (stagger 6 f, outExpo 26 f) and stack beneath it — the mark is
      assembled from story objects. (A brand mark passed as `logo.mark` path replaces the placeholder with a 12 f cross-fade.)
   S19 iris: an accent disc grows from the token, radius accelerating (inQuad) over 38 f to full frame; the end card is
      REVEALED inside it (clip-path circle), no cut.
   S20 end card: lockup + tagline + CTA on the accent ground; the whole card keeps pushing +0.9 % over 4.7 s (linear —
      it never freezes; R04's hold pushed 0.9 % across 4.9 s), ONE shine on the CTA; the demo label at the foot. */
import React from 'react';
import {alpha, clamp, lerp, mix} from '../../../engine/ease';
import {Glint} from '../../../engine/grammar/fx';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, springP} from '../../../engine/grammar/springs';
import {stagger} from '../../../engine/grammar/stagger';
import {useT04} from '../ctx';
import {CheckBadge, H, Layer, MARK_PLACEHOLDER, W, blurCss, q} from '../ui';
import {BADGE} from './Shared';

const TOKEN_Y = 400;
const BARS: {w: number; y: number}[] = [
  {w: 400, y: 520},
  {w: 320, y: 578},
  {w: 240, y: 636},
];

const Glyph: React.FC<{d: string; size: number; fill: string}> = ({d, size, fill}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <path d={d} fill={fill} fillRule="evenodd" />
  </svg>
);

export const Finale: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl, sg} = useT04();
  const win = plan.scene.finale;
  if (f < win.from) return null;
  const {t, m, has} = plan;
  const pal = P.palette;
  const op = q(f, win.from, win.xin);
  const custom = P.logo.mark !== 'placeholder';

  // ── S18 badge → token → mark
  const badgeK = has.form ? 1 : springP(f, t.mark, SPRING.POP);
  const toAmber = q(f, t.mark + 4, 14);
  const roll = EG.outExpo(q(f, t.mark + 10, 30));
  const tokenY = lerp(BADGE.y, TOKEN_Y, roll);
  const tokenSize = lerp(BADGE.size, 140, roll);
  const checkO = 1 - q(f, t.mark + 4, 10);
  const assemblyO = custom ? 1 - q(f, t.slats + 44, 12) : 1;
  const realO = custom ? q(f, t.slats + 44, 12) : 0;
  const stageO = 1 - q(f, t.iris + 10, 10);

  // ── S19 iris
  const r = 1300 * m.iris(f);
  // ── S20 end card living hold
  const push = m.endPush(f);

  return (
    <>
      <Layer style={{background: pal.bg, opacity: op}} />
      {f < t.iris + 20 ? (
        <Layer style={{opacity: stageO}}>
          {/* token (badge → amber disc) */}
          <div style={{position: 'absolute', left: BADGE.x - tokenSize / 2, top: tokenY - tokenSize / 2, width: tokenSize, height: tokenSize, transform: `scale(${Math.min(1.15, badgeK).toFixed(4)}) rotate(${(540 * sg * roll).toFixed(1)}deg)`, opacity: assemblyO}}>
            <svg width={tokenSize} height={tokenSize} viewBox="0 0 100 100" style={{display: 'block'}}>
              <circle cx="50" cy="50" r="48" fill={mix(pal.success, pal.amber, toAmber)} />
              <path d="M28 52 L44 67 L73 36" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={checkO} />
            </svg>
          </div>
          {/* slats */}
          {BARS.map((b, i) => {
            const at = t.slats + stagger(i, 6);
            if (f < at) return null;
            const e = EG.outExpo(q(f, at, 26));
            return <div key={i} style={{position: 'absolute', left: W / 2 - b.w / 2 - sg * 900 * (1 - e), top: b.y - 18, width: b.w, height: 36, borderRadius: 18, background: pal.amber, opacity: Math.min(1, (f - at) / 4) * assemblyO}} />;
          })}
          {custom ? (
            <div style={{position: 'absolute', left: W / 2 - 170, top: 320, opacity: realO}}>
              <Glyph d={P.logo.mark} size={340} fill={pal.amber} />
            </div>
          ) : null}
        </Layer>
      ) : null}

      {/* the end card, revealed by the iris */}
      {f >= t.iris ? (
        <Layer style={{clipPath: `circle(${r.toFixed(1)}px at ${W / 2}px ${TOKEN_Y}px)`, background: pal.amber}}>
          <Layer style={{transform: `scale(${push.toFixed(5)})`, transformOrigin: '50% 45%'}}>
            <div style={{position: 'absolute', left: 0, top: 250, width: W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, direction: rtl ? 'rtl' : 'ltr'}}>
              <Glyph d={custom ? P.logo.mark : MARK_PLACEHOLDER} size={150} fill={pal.dark} />
              <div style={{fontFamily: sans, fontWeight: 800, fontSize: 124, color: pal.dark, lineHeight: 1.2, whiteSpace: 'nowrap', letterSpacing: rtl ? 0 : '-0.02em', opacity: q(f, t.iris + 18, 8), filter: blurCss(10 * (1 - q(f, t.iris + 18, 12)))}}>{P.logo.wordmark}</div>
            </div>
            <div style={{position: 'absolute', left: 0, top: 470, width: W, display: 'flex', justifyContent: 'center', gap: 18, direction: rtl ? 'rtl' : 'ltr'}}>
              {P.tagline.split(' ').map((w, i) => {
                const a = t.iris + 26 + stagger(i, 3);
                const k = EG.cubicOut(q(f, a, 8));
                return <span key={i} style={{fontFamily: sans, fontWeight: 500, fontSize: 58, color: pal.dark, opacity: k, transform: `translateY(${(10 * (1 - k)).toFixed(1)}px)`, filter: blurCss(8 * (1 - k)), whiteSpace: 'nowrap'}}>{w}</span>;
              })}
            </div>
            <div style={{position: 'absolute', left: W / 2, top: 700, transform: `translate(-50%, -50%) scale(${lerp(0.5, 1, springP(f, t.iris + 34, SPRING.POP)).toFixed(4)})`, opacity: clamp((f - t.iris - 34) / 3)}}>
              <div style={{position: 'relative', overflow: 'hidden', padding: '26px 84px 30px', borderRadius: 999, background: pal.dark, color: pal.amber, fontFamily: sans, fontWeight: 700, fontSize: 44, whiteSpace: 'nowrap', direction: rtl ? 'rtl' : 'ltr'}}>
                {P.cta.label}
                <Glint at={t.shine} dur={15} angle={115} strength={0.5} color="#ffffff" />
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, top: 790, width: W, textAlign: 'center', fontFamily: mono, fontWeight: 500, fontSize: 32, color: alpha(pal.dark, 0.85), direction: 'ltr', opacity: q(f, t.iris + 40, 8)}}>{P.cta.url}</div>
          </Layer>
          {P.demoLabel ? <div style={{position: 'absolute', left: 0, top: H - 70, width: W, textAlign: 'center', fontFamily: sans, fontSize: 22, color: alpha(pal.dark, 0.7), direction: rtl ? 'rtl' : 'ltr'}}>{P.demoLabel}</div> : null}
        </Layer>
      ) : null}
    </>
  );
};
