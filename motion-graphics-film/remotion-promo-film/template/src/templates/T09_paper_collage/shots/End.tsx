/* Scene 14 · the end card (frames end → total). R09 B14 on the empty watercolour left by the breath: the logo SLAMS in
   (2.1× → 0.97 → 1, stepped) with radial burst lines and tape strips, the character slides in bottom-start (wave pose),
   three step pills pop ONE PER BEAT, a "done" tag + check, the CTA pill and a seal pop, the URL with a hand-drawn
   underline, a group of avatars peeks from the bottom-end corner, a hand pointer taps the CTA (6 f press) and confetti
   bursts on ones. Everything idles on a ±1.5° / ±4 px sway at 0.5 Hz (stepped) — and there is NO fade-to-nothing: the film
   ends alive on the card. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {clamp, lerp} from '../../../engine/ease';
import {sway} from '../../../engine/grammar/ambient';
import {EG} from '../../../engine/grammar/easings';
import {Confetti} from '../../../engine/grammar/fx';
import {Doodle, Tape} from '../../../engine/grammar/paper';
import {useStepped} from '../../../engine/style-context';
import {useT09} from '../ctx';
import {Avatar, Burst, Char, Cut, Hand, Ones, Pill} from '../ui';
import {WaterBG} from './Brand';
import {Wordmark} from './Wordmark';

export const End: React.FC = () => {
  const {P, plan, sg, rtl, X, display} = useT09();
  const {t, m, b} = plan;
  const fs = useStepped();
  const pal = P.palette;
  const sw = (seed: number) => sway(fs, seed, 1.5, 4, 0.5, 1);
  const pillCol = [pal.c2, pal.c1, pal.c3];
  const swL = sw(1);
  const swH = sw(2);
  // the hand: rises from below the frame to the CTA, taps for 6 f
  const hq = EG.cubicOut(clamp((fs - t.handIn) / 24));
  const tipX = 960 + 40 * sg;
  const tipY = 905;
  const hx = lerp(W * 0.78, tipX, hq);
  const hy = lerp(H + 90, tipY, hq);
  const tapping = fs >= t.tap && fs < t.tap + 6;
  const ctaPress = tapping ? 0.94 : 1;
  const arrow = rtl ? '←' : '→';
  const underline = [0, 0.25, 0.5, 0.75, 1].map((k, i) => [960 - 210 + 420 * k, 1036 + (i % 2 ? 6 : -2)] as [number, number]);
  return (
    <AbsoluteFill>
      <WaterBG />
      {/* the logo slam + burst + tape */}
      <Cut cx={960} cy={290} w={760} h={280} s={fs >= t.end ? m.slam(fs, t.end) : 0} dx={swL.dx * 0.5} dy={swL.dy * 0.5} rot={swL.rz * 0.4} border={10} shadow={10}>
        <Wordmark size={200} />
      </Cut>
      {fs >= t.end + 8 ? (
        <>
          <Tape x={960 - 340} y={170} rot={-12} seed={2} />
          <Tape x={960 + 340} y={172} rot={11} seed={4} />
        </>
      ) : null}
      <Ones>
        <Burst at={t.end} cx={960} cy={290} r0={400} r1={540} />
      </Ones>
      {/* the character slides in bottom-start */}
      {fs >= t.hero2 ? (
        <Cut cx={X(230)} cy={880} w={300} h={553} dx={-sg * 420 * m.slide(fs, t.hero2) + swH.dx} dy={swH.dy} rot={swH.rz}>
          <Char pose="wave" />
        </Cut>
      ) : null}
      {/* three step pills, one per beat */}
      {P.steps.map((label, i) => {
        const at = b(39 + i);
        if (fs < at) return null;
        const s = sw(10 + i);
        return (
          <Cut key={i} cx={960} cy={520 + i * 122} w={560} h={100} s={m.pop(fs, at)} rot={(i % 2 ? 1 : -1) * 2 + s.rz} dx={s.dx} dy={s.dy}>
            <Pill text={label} bg={pillCol[i]} size={44} />
          </Cut>
        );
      })}
      {fs >= t.done ? (
        <>
          <Cut cx={960 + sg * 370} cy={752} w={190} h={84} s={m.pop(fs, t.done)} rot={8}>
            <Pill text={P.done} bg={pal.loud} color={pal.ink} size={40} />
          </Cut>
          <Cut cx={960 + sg * 250} cy={752} w={78} h={78} s={m.pop(fs, t.done + 15)} border={6}>
            <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: pal.success}} />
            <svg width={78} height={78} viewBox="0 0 78 78" style={{position: 'absolute', inset: 0}}>
              <polyline points="20,40 34,54 58,26" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Cut>
        </>
      ) : null}
      {/* CTA + seal + URL */}
      {fs >= t.cta ? (
        <Cut cx={960} cy={900} w={760} h={118} s={m.pop(fs, t.cta) * ctaPress} rot={sw(20).rz * 0.5} dx={sw(20).dx} dy={sw(20).dy}>
          <Pill text={`${P.cta.label} ${arrow}`} bg={pal.c3} size={46} display />
        </Cut>
      ) : null}
      {fs >= t.seal ? (
        <Cut cx={960 + sg * 430} cy={800} w={176} h={176} s={m.pop(fs, t.seal)} rot={12 + sw(21).rz} dx={sw(21).dx} dy={sw(21).dy}>
          <Pill text={P.seal} bg={pal.loud} color={pal.ink} size={40} />
        </Cut>
      ) : null}
      {fs >= t.url ? (
        <>
          <div style={{position: 'absolute', left: 960 - 360, top: 990, width: 720, textAlign: 'center', fontFamily: display, fontSize: 60, fontWeight: 800, lineHeight: 1.3, color: pal.ink, direction: 'ltr', transform: `scale(${m.pop(fs, t.url).toFixed(3)})`}}>{P.cta.url}</div>
          <Doodle pts={underline} p={clamp((fs - t.url - 6) / 20)} jitter={2} seed={8} stroke={pal.c3} width={7} />
        </>
      ) : null}
      {/* avatars peek from the bottom-end corner */}
      {P.card.avatars.map((name, i) => {
        const at = t.avatars + i * 8;
        if (fs < at) return null;
        const s = sw(30 + i);
        return (
          <Cut key={i} cx={X(1560 + i * 120)} cy={H - 20 + (i % 2) * 12} w={130} h={130} s={m.pop(fs, at)} dx={s.dx} dy={s.dy} border={7}>
            <Avatar name={name} hue={i + 1} d={130} />
          </Cut>
        );
      })}
      {/* the hand pointer taps the CTA */}
      {fs >= t.handIn ? (
        <div style={{position: 'absolute', left: hx - 42, top: hy - 2, transform: `scale(${(tapping ? 0.9 : 1).toFixed(2)})`, transformOrigin: '42px 2px', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.22))'}}>
          <Hand />
        </div>
      ) : null}
      <Ones>
        <Confetti at={t.tap} x={960} y={640} n={90} seed={9} colors={[pal.c1, pal.c2, pal.c3, pal.alarm, pal.loud]} />
      </Ones>
    </AbsoluteFill>
  );
};
