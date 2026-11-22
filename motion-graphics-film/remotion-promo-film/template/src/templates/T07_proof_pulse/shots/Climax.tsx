/* Act 2 climax (R07 B14 / S11, f776–868). The last item dissolves into the climax item, which first sits DIM (grey
   text, faint border); the scene dims to 55 % in 18 f while a spotlight cone falls on it from top-centre. On the
   beat: a 2-f climax-colour flash (screen, .35) + ring, the border and glow turn to the climax colour, the text lights
   up, the badge pops on POP (d20 k400) with rays, a perspective stage floor lights under the card and 60+ confetti
   pieces burst from the card's lower corners and rain from above (g .25 px/f², 6–12°/f, seeded). Star glints on the
   corners keep the hold alive; the card pulls back −1 %/s. The climax colour appears NOWHERE else in the film. */
import React from 'react';
import {alpha, clamp, lerp, mix, rnd} from '../../../engine/ease';
import {EG} from '../../../engine/grammar/easings';
import {springP} from '../../../engine/grammar/springs';
import {useT07} from '../ctx';
import {At, H, ItemCardView, Layer, Ring, SparkBurst, Star, W, blurCss, q} from '../ui';

const CX = W / 2;
const CY = 490;

export const Climax: React.FC<{f: number}> = ({f}) => {
  const {P, plan, serif, rtl} = useT07();
  const {t, m} = plan;
  if (f < t.best - 4 || f > t.compat + 6) return null;
  const pal = P.palette;
  const inK = EG.cubicOut(q(f, t.best - 2, 8));
  const out = EG.cubicOut(q(f, t.compat - 3, 8));
  const lit = f >= t.gold;
  const spot = EG.cubicOut(q(f, t.spot, 18));
  const s = (1 + 0.04 * (1 - inK)) * (1 + 0.035 * EG.inOutQuad(q(f, t.spot, t.gold - t.spot))) * m.push(f, t.gold + 2, -1.2) * (1 + 0.06 * out);
  // the card slips out of focus as the spotlight finds it, and lands sharp just before the flash (R07 f789-797)
  const spotBlur = f >= t.spot + 4 && f < t.gold ? 3.5 * Math.sin(Math.PI * q(f, t.spot + 4, 16)) : 0;
  const border = lit ? pal.climax : alpha(pal.ink, 0.12);
  const warm = EG.inOutQuad(q(f, t.spot, t.gold - t.spot));
  const textC = lit ? pal.ink : mix(mix(pal.inkMute, pal.inkSoft, 0.2), pal.inkSoft, warm);
  const hlC = lit ? pal.accent : mix(pal.inkMute, pal.accent, 0.2 + 0.4 * warm);
  const badge = springP(f, t.gold + 2, 'POP');
  const floor = EG.cubicOut(q(f, t.gold + 1, 10));
  return (
    <Layer style={{opacity: inK * (1 - out), filter: blurCss(10 * (1 - inK) + 16 * out + spotBlur)}}>
      {/* dim + spotlight cone + lamp */}
      <Layer style={{background: `rgba(0,0,0,${(0.45 * spot).toFixed(3)})`}} />
      <Layer style={{opacity: spot * (lit ? 0.75 : 1), mixBlendMode: 'screen', filter: 'blur(14px)'}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="t07cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.42} />
              <stop offset="0.55" stopColor="#ffffff" stopOpacity={0.22} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <polygon points={`${CX - 70},-10 ${CX + 70},-10 ${CX + 420 + 160 * spot},${CY + 40} ${CX - 420 - 160 * spot},${CY + 40}`} fill="url(#t07cone)" />
        </svg>
      </Layer>
      <Layer style={{opacity: spot, background: 'radial-gradient(260px 120px at 50% 0%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)'}} />
      {/* stage floor (perspective runway) */}
      {floor > 0 ? <Floor k={floor} f={f} /> : null}
      {/* the card */}
      <At x={CX} y={CY} t={`scale(${s.toFixed(4)})`}>
        <ItemCardView it={P.best} size={70} outline={border} glow={lit ? 2.2 : 0.1} textColor={textC} hlColor={hlC} style={{minWidth: 1560, background: lit ? undefined : alpha(pal.surface, 0.8)}}>
          {f >= t.gold + 2 ? (
            <div
              style={{
                position: 'absolute',
                top: -34,
                [rtl ? 'right' : 'left']: '40%',
                transform: `scale(${(0.3 + 0.7 * badge).toFixed(4)})`,
                transformOrigin: '50% 60%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 22px 8px 16px',
                borderRadius: 999,
                background: `linear-gradient(180deg, ${mix(pal.climax, '#ffffff', 0.3)}, ${pal.climax})`,
                boxShadow: `0 0 26px ${alpha(pal.climax, 0.8)}`,
                color: mix(pal.climax, '#000000', 0.78),
                fontFamily: serif,
                fontStyle: rtl ? 'normal' : 'italic',
                fontSize: 40,
                whiteSpace: 'nowrap',
                direction: rtl ? 'rtl' : 'ltr',
              }}
            >
              <svg width={28} height={28} viewBox="0 0 24 24">
                <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill={mix(pal.climax, '#000000', 0.7)} />
              </svg>
              {P.best.badge}
            </div>
          ) : null}
        </ItemCardView>
      </At>
      {/* the climax flash + rings + rays */}
      {/* 2-f flash, then the light it leaves decays over 10 f (a hard on/off reads as two cuts) */}
      {f >= t.gold - 1 && f < t.gold + 14 ? <Layer style={{background: `radial-gradient(80% 80% at 50% ${CY}px, ${alpha(pal.climax, f < t.gold ? 0.22 : 0.5 * Math.pow(0.72, f - t.gold))}, ${alpha(pal.climax, f < t.gold ? 0.07 : 0.16 * Math.pow(0.72, f - t.gold))})`, mixBlendMode: 'screen'}} /> : null}
      <Ring f={f} at={t.gold} x={CX} y={CY} r0={120} r1={900} dur={16} stroke={5} color={pal.climax} glow={30} />
      <SparkBurst f={f} at={t.gold + 3} x={CX + (rtl ? 180 : -180)} y={CY - 150} n={10} seed={11} color={mix(pal.climax, '#ffffff', 0.4)} speed={[8, 16]} life={[6, 12]} spread={[-80, 80]} width={2.5} />
      <Confetti f={f} at={t.gold + 5} />
      <Star f={f} at={t.gold + 20} x={CX + 700} y={CY - 110} size={110} dur={20} color="#ffffff" />
      <Star f={f} at={t.gold + 35} x={CX - 690} y={CY + 100} size={90} dur={20} color="#ffffff" />
      <Star f={f} at={t.gold + 47} x={CX + 650} y={CY + 130} size={100} dur={20} color="#ffffff" />
    </Layer>
  );
};

/** a lit perspective floor under the climax card (a stage, not a carpet gag) */
const Floor: React.FC<{k: number; f: number}> = ({k, f}) => {
  const {P} = useT07();
  const pal = P.palette;
  const yTop = 800;
  const lines = Array.from({length: 7}, (_, i) => i);
  return (
    <Layer style={{opacity: k}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="t07floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(pal.accentDeep, '#ffffff', 0.08)} />
            <stop offset="1" stopColor={mix(pal.accentDeep, '#000000', 0.3)} />
          </linearGradient>
        </defs>
        <polygon points={`${CX - 330},${yTop} ${CX + 330},${yTop} ${CX + 820},${H} ${CX - 820},${H}`} fill="url(#t07floor)" />
        <polygon points={`${CX - 330},${yTop} ${CX + 330},${yTop} ${CX + 340},${yTop + 6} ${CX - 340},${yTop + 6}`} fill={alpha(pal.climax, 0.5)} />
        {lines.map((i) => {
          const u = ((i + (f % 40) / 40) / lines.length) ** 2;
          const y = lerp(yTop, H, u);
          const hw = lerp(330, 820, u);
          return <line key={i} x1={CX - hw} y1={y} x2={CX + hw} y2={y} stroke={alpha('#ffffff', 0.05 + 0.05 * u)} strokeWidth={1.5} />;
        })}
      </svg>
      <Layer style={{background: `radial-gradient(620px 200px at 50% ${yTop + 30}px, ${alpha(pal.climax, 0.3)}, rgba(0,0,0,0) 70%)`}} />
    </Layer>
  );
};

/** confetti: two bursts from the card's lower corners + a rain from above (seeded, gravity, rotation) */
const Confetti: React.FC<{f: number; at: number}> = ({f, at}) => {
  const {P} = useT07();
  const pal = P.palette;
  const tt = f - at;
  if (tt < 0) return null;
  const cols = [pal.climax, pal.climax, mix(pal.climax, '#ffffff', 0.45), pal.climax, pal.accent, pal.ink];
  const pieces: React.ReactNode[] = [];
  const N = 200;
  for (let i = 0; i < N; i++) {
    const burst = i < 90;
    let x: number;
    let y: number;
    if (burst) {
      const side = i % 2 ? 1 : -1;
      const a = (-90 + side * (18 + 42 * rnd(i * 7 + 1))) * (Math.PI / 180);
      const sp = 20 + 22 * rnd(i * 5 + 2);
      const drag = 0.95;
      const d = (1 - Math.pow(drag, tt)) / (1 - drag);
      x = CX + side * 640 + Math.cos(a) * sp * d;
      y = CY + 150 + Math.sin(a) * sp * d + 0.5 * 0.25 * tt * tt;
    } else {
      const delay = rnd(i * 3 + 9) * 24;
      const u = Math.max(0, tt - delay);
      x = rnd(i * 11 + 4) * W + Math.sin(u * 0.08 + i) * 24;
      y = 150 - 520 * rnd(i * 13 + 6) + 3.5 * u + 0.5 * 0.06 * u * u;
      if (tt < delay) continue;
    }
    if (y > H + 40) continue;
    const rot = (6 + 6 * rnd(i * 19 + 3)) * tt * (i % 2 ? 1 : -1);
    const w = 14 + 10 * rnd(i * 2 + 5);
    pieces.push(<div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.45, borderRadius: 2, background: cols[i % cols.length], transform: `rotate(${rot.toFixed(1)}deg) scaleY(${Math.cos(tt * 0.22 + i).toFixed(3)})`, boxShadow: `0 0 6px ${alpha(pal.climax, 0.5)}`}} />);
  }
  return <Layer style={{opacity: 1 - clamp((tt - 60) / 20)}}>{pieces}</Layer>;
};
