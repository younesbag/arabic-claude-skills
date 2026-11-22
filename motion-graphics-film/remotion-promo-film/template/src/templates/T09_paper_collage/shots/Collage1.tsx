/* Scenes 1–5 · setup → problem → escalation (lite) → chaos → scissors (frames 0 → tear). ADDITIVE build (R09 S1): every
   beat adds a sticker at the next free slot of a hand-placed layout; nothing is removed before the paper transition —
   even the calm pose is replaced (pose swap), not tweened. Cut-outs run on the film's step (style.motion.stepped, R09
   "on twos/threes"); handwriting is whole words; the scissors cross a dashed guide and the engine ScissorsTear (index)
   tears THIS layer open along it. Layout is designed LTR (character column left, annotations right) and mirrored for RTL. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../brand';
import {clamp, lerp} from '../../../engine/ease';
import {sway} from '../../../engine/grammar/ambient';
import {EG} from '../../../engine/grammar/easings';
import {StepCounter} from '../../../engine/grammar/counters';
import {Doodle, Handwrite, PaperBG} from '../../../engine/grammar/paper';
import {useStepped} from '../../../engine/style-context';
import {useT09} from '../ctx';
import {BADGE_VALUES} from '../plan';
import {Bubble, Bulb, Char, Cut, Device, Dice, Scissors, Slip} from '../ui';

const DEV = {cx: 1056, cy: 560, w: 330, h: 620};

export const Collage1: React.FC = () => {
  const {P, plan, sg, rtl, X, hand, ui} = useT09();
  const {t, m, slips} = plan;
  const fs = useStepped();
  const pal = P.palette;
  const devCx = X(DEV.cx);
  const sHero = sway(fs, 1, 1.5, 4, 0.5, 1);
  const sDev = sway(fs, 2, 1.2, 3, 0.5, 1);
  const pose = fs >= t.s4 ? 'panic' : 'calm';
  const heroCx = X(250);
  const heroCy = 690;
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
  const annX = X(1440);
  const noteEnd = t.note + words(P.text.problem) * 6;
  const under = (ax: number, y: number, len: number) => [0, 0.25, 0.5, 0.75, 1].map((k, i) => [ax + sg * len * k, y + (i % 2 ? 8 : -2)] as [number, number]);
  const msgs = P.text.messages.slice(0, 3);
  // scissors: cross the dashed guide (y = H/2) from the reading-start edge in 18 f
  const sp = clamp((fs - t.scissors) / 18);
  const sx = rtl ? W - W * sp : W * sp;
  return (
    <AbsoluteFill>
      <PaperBG kind="white" seed={7} style={{background: pal.paper}} />
      {/* scene 1: the character slides in from the reading-start edge (SLIDE spring), the idea pops on a beat */}
      {fs >= t.hero ? <Cut cx={heroCx} cy={heroCy} w={380} h={700} dx={-sg * 520 * m.slide(fs, t.hero) + sHero.dx} dy={sHero.dy} rot={sHero.rz}><Char pose={pose} /></Cut> : null}
      {fs >= t.idea ? <Cut cx={X(300)} cy={250} w={150} h={170} s={m.pop(fs, t.idea)} rot={-8 + sHero.rz}><Bulb /></Cut> : null}
      <Handwrite text={P.text.idea} at={t.ideaNote} x={X(400)} y={248} size={60} every={6} color={pal.c3} font={hand} seed={3} />
      {/* scene 2: the device rises (RISE), the annotation writes on beside it, a scribble underlines it, a prop pops */}
      {fs >= t.s2 ? (
        <Cut cx={devCx} cy={DEV.cy} w={DEV.w} h={DEV.h} dy={700 * m.rise(fs, t.s2) + sDev.dy} dx={sDev.dx} rot={sDev.rz * 0.6}>
          <Device w={DEV.w} h={DEV.h}>
            {msgs.map((txt, i) => {
              const at = plan.e(14 + i);
              if (fs < at) return null;
              const k = m.pop(fs, at);
              return (
                <div key={i} style={{position: 'absolute', top: 96 + i * 76, [rtl ? 'right' : 'left']: i % 2 ? 24 : 34, transformOrigin: rtl ? '100% 50%' : '0% 50%', transform: `scale(${k.toFixed(3)})`, opacity: clamp(k * 3)}}>
                  <Bubble text={txt} alt={i % 2 === 1} />
                </div>
              );
            })}
            {P.demoLabel ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: ui, fontSize: 15, color: pal.inkSoft, direction: rtl ? 'rtl' : 'ltr'}}>{P.demoLabel}</div> : null}
          </Device>
        </Cut>
      ) : null}
      <Handwrite text={P.text.problem} at={t.note} x={annX} y={330} size={62} every={6} color={pal.c3} font={hand} seed={5} />
      <Doodle pts={under(annX, 384, 360)} p={clamp((fs - noteEnd) / 20)} jitter={3} seed={4} stroke={pal.c3} width={8} />
      {fs >= t.dice ? <Cut cx={X(1560)} cy={720} w={220} h={140} s={m.pop(fs, t.dice)} rot={-6 + sDev.rz}><Dice /></Cut> : null}
      {/* scene 4: replacement pose (above), the unread badge counts up in steps with a pulse, slips burst out of the device */}
      {fs >= t.badge0 ? (
        <>
          <Cut cx={devCx + 150 * sg} cy={DEV.cy - 300} w={104} h={104} s={m.pop(fs, t.badge0)}>
            <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: pal.alarm}} />
          </Cut>
          <StepCounter x={devCx + 150 * sg} y={DEV.cy - 300} size={44} color="#FFFFFF" weight={700} font={ui} values={BADGE_VALUES} at={t.badge0} every={10} ar={rtl} />
        </>
      ) : null}
      {fs >= t.s4 + 6 ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {[-1, 0, 1].map((k) => (
            <line key={k} x1={heroCx + k * 70} y1={heroCy - 262 - Math.abs(k) * 6} x2={heroCx + k * 104} y2={heroCy - 312 - Math.abs(k) * 6} stroke={pal.c3} strokeWidth={9} strokeLinecap="round" />
          ))}
        </svg>
      ) : null}
      {slips.map((sl) => {
        if (fs < sl.at) return null;
        const k = EG.outExpo(clamp((fs - sl.at) / 10));
        return (
          <Cut key={sl.at} cx={lerp(devCx, sl.x, k)} cy={lerp(DEV.cy, sl.y, k)} w={250} h={130} rot={sl.rot} s={m.pop(fs, sl.at)} border={6}>
            <Slip text={P.text.slips[sl.text % Math.max(1, P.text.slips.length)] ?? ''} />
          </Cut>
        );
      })}
      {t.q.map((at, i) => {
        if (fs < at) return null;
        const pos = [[540, 250], [1400, 190], [1290, 900], [640, 930]][i];
        return (
          <Cut key={i} cx={X(pos[0])} cy={pos[1]} w={130} h={170} s={m.pop(fs, at)} rot={(i % 2 ? 1 : -1) * 10}>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: P.fonts.display.family, fontSize: 150, fontWeight: 800, color: pal.c3, lineHeight: 1}}>{P.text.qmark}</div>
          </Cut>
        );
      })}
      <div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 5px ${pal.paper}) drop-shadow(0 0 5px ${pal.paper})`}}>
        <Handwrite text={P.text.chaos} at={t.chaosNote} x={annX} y={900} size={62} every={6} color={pal.ink} font={hand} seed={9} />
      </div>
      {/* scene 5: the scissors cross the dashed guide the tear will follow */}
      {fs >= t.scissors && fs < t.tear + 4 ? (
        <>
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <line x1={rtl ? W : 0} y1={H / 2} x2={sx} y2={H / 2} stroke={pal.ink} strokeWidth={5} strokeDasharray="20 16" strokeLinecap="round" />
          </svg>
          <div style={{position: 'absolute', left: sx - 20, top: H / 2 - 45, transform: `scaleX(${sg})`, transformOrigin: '20px 45px'}}>
            <Scissors open={Math.floor(fs / 6) % 2} />
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
