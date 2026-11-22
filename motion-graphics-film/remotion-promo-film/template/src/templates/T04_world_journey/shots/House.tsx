/* S11–S13 · Ch.05 the system, the rewrite + regrade, the device (f1100–1544, one dollhouse plate).
   S11 flow: dotted flow lines between four nodes animate (dash offset loops) with dots travelling along them while the
      dollhouse pushes +9.2 % over 93 f, linear.
   S12 rewrite + regrade: (the strike + highlighter + new line are in Chrome.tsx) the day → night grade — an indigo
      MULTIPLY layer + warm SCREEN lights at the windows — runs 44 f cubic.in.
   S13 device: the plate defocuses (focus pull, dim) and a phone RISES on {st 250 d 30 m 0.5} (42 f), ROTATES to landscape
      (19 f expo.inOut, +9 % settle bump); KPI tiles count up with the chart draw (the curve itself is the SHARED top layer,
      Shared.tsx, so it can leave this scene). Portrait and landscape UI cross-fade at the rotation midpoint. */
import React from 'react';
import {alpha, clamp, lerp} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {SPRING, impactPulse, springP} from '../../../engine/grammar/springs';
import {houseCam} from '../cams';
import {useT04} from '../ctx';
import {DEV, H, Layer, Pill, W, World, num, q} from '../ui';

const PW = 480;
const PH = 980;

export const House: React.FC<{f: number}> = ({f}) => {
  const {P, plan, sans, mono, rtl, sg} = useT04();
  const win = plan.scene.house;
  if (f < win.from || f >= win.to) return null;
  const {t, m, has} = plan;
  const pal = P.palette;
  const plate = P.plates.house;
  const dir = rtl ? 'rtl' : 'ltr';
  const op = q(f, win.from, win.xin);
  const cam = houseCam(f, plan, plate.focus, sg);
  const pts = plate.pts ?? [];
  const nodes = pts.slice(0, 4);
  const lights = pts.slice(4, 8);
  const g = has.system ? m.grade(f) : 0;
  const devOn = f >= t.device;
  const focus = devOn ? EG.cubicOut(q(f, t.device, 24)) : 0;

  // ── phone (S13)
  const enter = m.phone(f); // 0 → 1 on the entry spring
  const e = m.rotate(f);
  const bump = impactPulse(f, t.rotate + 19, 0.09, 0, 16);
  const sc = (1 + (DEV.s - 1) * e) * bump;
  const rot = 90 * e * sg;
  const offY = (1 - enter) * 780;
  const cp = EG.sineInOut(q(f, t.chart, 80));
  const portraitOp = 1 - clamp((e - 0.35) / 0.25);
  const landOp = clamp((e - 0.55) / 0.25);

  return (
    <>
      <World plate={plate} name="house" pal={pal} cam={cam} blur={12 * focus} dim={0.18 * focus} opacity={op}>
        {/* S11 flow lines + travelling dots */}
        {has.system && nodes.length === 4 && f >= t.flow ? (
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - q(f, t.device - 10, 10)}}>
            {[0, 1, 2].map((i) => {
              const a = nodes[i];
              const b = nodes[i + 1];
              const at = t.flow + i * 14;
              const o = q(f, at, 10);
              return (
                <g key={i} opacity={o}>
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={pal.ink} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 14" strokeDashoffset={-(f - t.flow) * 0.9} />
                  {[0, 1, 2].map((k) => {
                    const u = (((f - t.flow) * 0.011 + k / 3 + i * 0.17) % 1 + 1) % 1;
                    return <circle key={k} cx={lerp(a[0], b[0], u)} cy={lerp(a[1], b[1], u)} r={9} fill={pal.amber} stroke={pal.ink} strokeWidth={2} />;
                  })}
                </g>
              );
            })}
            {nodes.map((n, i) => {
              const k = springP(f, t.flow + i * 14, SPRING.POP);
              return <circle key={i} cx={n[0]} cy={n[1]} r={16 * k} fill={pal.card} stroke={pal.ink} strokeWidth={4} />;
            })}
          </svg>
        ) : null}
        {has.system && f >= t.flow
          ? nodes.map((n, i) => (
              <div key={i} style={{position: 'absolute', left: n[0], top: n[1] - 54, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * springP(f, t.flow + i * 14, SPRING.POP)).toFixed(3)})`, opacity: q(f, t.flow + i * 14, 6) * (1 - q(f, t.device - 10, 10))}}>
                <Pill text={P.flow.nodes[i]} font={sans} size={26} pal={pal} dir={dir} />
              </div>
            ))
          : null}

        {/* S12 regrade: multiply tint + screen lights */}
        {g > 0 ? (
          <>
            <Layer style={{background: pal.night, mixBlendMode: 'multiply', opacity: 0.6 * g}} />
            {lights.map((p, i) => (
              <div key={i} style={{position: 'absolute', left: p[0] - 90, top: p[1] - 90, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(pal.warm, 0.95)}, ${alpha(pal.warm, 0)} 68%)`, mixBlendMode: 'screen', opacity: g}} />
            ))}
          </>
        ) : null}
      </World>

      {/* S13 phone (screen space) */}
      {devOn && enter > 0.001 ? (
        <Layer style={{opacity: op * (1 - q(f, t.shape, 12)), pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: DEV.cx - PW / 2, top: DEV.cy - PH / 2 + offY, width: PW, height: PH, transform: `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`, transformOrigin: '50% 50%', borderRadius: 70, background: pal.dark, boxShadow: `0 40px 100px rgba(0,0,0,0.38), inset 0 0 0 6px ${alpha(pal.card, 0.14)}`}}>
            <div style={{position: 'absolute', inset: 18, borderRadius: 54, background: pal.card, overflow: 'visible'}}>
              {/* portrait UI */}
              <div style={{position: 'absolute', inset: 0, opacity: portraitOp, padding: '70px 36px', direction: dir}}>
                <div style={{fontFamily: sans, fontWeight: 800, fontSize: 40, color: pal.ink}}>{P.device.title}</div>
                {[0.9, 0.6, 0.75].map((w, i) => (
                  <div key={i} style={{height: 26, width: `${w * 100}%`, borderRadius: 13, background: alpha(pal.ink, 0.12), marginTop: 34}} />
                ))}
              </div>
              {/* landscape UI: a 944×444 upright box centred in the (rotating) body, counter-rotated */}
              <div style={{position: 'absolute', left: (PW - 36 - DEV.w) / 2, top: (PH - 36 - DEV.h) / 2, width: DEV.w, height: DEV.h, transform: `rotate(${(-rot).toFixed(2)}deg)`, opacity: landOp, direction: dir}}>
                <div style={{position: 'absolute', top: 26, [rtl ? 'right' : 'left']: 45, fontFamily: sans, fontWeight: 800, fontSize: 34, color: pal.ink}}>{P.device.title}</div>
                <div style={{position: 'absolute', top: 96, left: 45, right: 45, display: 'flex', gap: 22, direction: dir}}>
                  {P.device.kpis.slice(0, 3).map((k, i) => (
                    <div key={i} style={{flex: 1, height: 110, borderRadius: 18, background: alpha(pal.ink, 0.06), border: `1.5px solid ${pal.line}`, padding: '14px 18px', boxSizing: 'border-box'}}>
                      <div style={{fontFamily: sans, fontWeight: 500, fontSize: 20, color: pal.inkSoft, whiteSpace: 'nowrap'}}>{k.label}</div>
                      <div style={{fontFamily: mono, fontWeight: 700, fontSize: 44, color: pal.ink, direction: 'ltr', textAlign: rtl ? 'right' : 'left', fontVariantNumeric: 'tabular-nums'}}>{num(k.to * cp, rtl, k.decimals ?? 0)}</div>
                    </div>
                  ))}
                </div>
                {/* chart frame (the curve is the shared top layer) */}
                <div style={{position: 'absolute', left: 45, top: 254, width: 854, height: 158, borderRadius: 14, border: `1.5px solid ${pal.line}`, background: alpha(pal.bg, 0.6)}}>
                  <span style={{position: 'absolute', top: 8, [rtl ? 'right' : 'left']: 14, fontFamily: sans, fontWeight: 500, fontSize: 18, color: pal.inkSoft}}>{P.device.chartLabel}</span>
                </div>
                {P.demoLabel ? <div style={{position: 'absolute', bottom: 8, [rtl ? 'right' : 'left']: 45, fontFamily: sans, fontSize: 16, color: pal.inkSoft}}>{P.demoLabel}</div> : null}
              </div>
            </div>
          </div>
        </Layer>
      ) : null}
    </>
  );
};
