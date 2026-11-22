/* T09 context: the props, the plan (timing), the three font families and the reading direction, shared by every shot.
   Fonts come from the props (FontFace + delayRender; a missing file is logged and skipped — fallback face — so a wrong path
   never fails a render). The engine style (what Sticker/Handwrite/Doodle/Stamp/PaperBG/Confetti read) is built from the
   palette, and it carries the film's cut-out step: style.motion.stepped = props.step (every engine component animates "on
   twos/threes"). Particles wrap themselves in <Ones> (ui.tsx) to run on ones. */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {StyleProvider} from '../../engine/style-context';
import {NEUTRAL, Style} from '../../style';
import type {FontFam, T09Props} from './params';
import {Plan, makePlan} from './plan';

export type T09Ctx = {
  P: T09Props;
  plan: Plan;
  hand: string;
  display: string;
  ui: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, −1 RTL (reading direction on screen) */
  sg: 1 | -1;
  /** mirror an LTR design x (character column left, annotations right) for an RTL film */
  X: (x: number) => number;
};

const Ctx = createContext<T09Ctx | null>(null);
export const useT09 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T09 shots must render inside <T09Provider>');
  return c;
};

const fontJobs = new Map<string, Promise<void>>();
const loadFam = (fam: FontFam) =>
  Promise.all(
    fam.files.map((fl) => {
      const key = `${fam.family}|${fl.w}|${fl.file}`;
      let job = fontJobs.get(key);
      if (!job) {
        const face = new FontFace(fam.family, `url('${staticFile(fl.file)}') format('woff2')`, {weight: fl.w, unicodeRange: fl.range});
        job = face
          .load()
          .then((x) => {
            (document.fonts as unknown as {add: (f: FontFace) => void}).add(x);
          })
          .catch((e) => {
            console.warn(`T09: font file missing or unreadable (${fl.file}) — falling back`, e);
          });
        fontJobs.set(key, job);
      }
      return job;
    }),
  );
let fontsReady = false;

export const styleOf = (P: T09Props): Style => ({
  ...NEUTRAL,
  name: 'T09 paper_collage',
  energy: 'high',
  palette: {bg: P.palette.paper, surface: P.palette.sticker, ink: P.palette.ink, inkSoft: P.palette.inkSoft, accent: P.palette.c3, accent2: P.palette.c2, onAccent: '#FFFFFF', line: P.palette.paper2, dark: P.palette.ink, onDark: '#FFFFFF'},
  accentRamp: [],
  type: {...NEUTRAL.type, family: P.fonts.ui.family, displayFamily: P.fonts.display.family, rest: 500, key: 700, light: 400},
  // R09: cut-outs on 2s/3s @30 (= 4/6 @60), no camera zoom, no motion blur (paper does not blur)
  motion: {...NEUTRAL.motion, stepped: P.step, cameraBlur: 0, drift: 0, breathing: 0, push: 0},
  texture: {grain: 0, vignette: 0, shadow: 'paper'},
});

export const T09Provider: React.FC<{P: T09Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T09 fonts')));
  useEffect(() => {
    if (fontsReady) return;
    Promise.all([loadFam(P.fonts.hand), loadFam(P.fonts.display), loadFam(P.fonts.ui)])
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        setReady(true);
        if (handle !== null) continueRender(handle);
      });
  }, [P.fonts, handle]);
  const value = useMemo<T09Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P.bpm, P.offsetF, P.step), hand: P.fonts.hand.family, display: P.fonts.display.family, ui: P.fonts.ui.family, rtl, sg: rtl ? -1 : 1, X: (x: number) => (rtl ? 1920 - x : x)};
  }, [P]);
  const style = useMemo(() => styleOf(P), [P]);
  return (
    <StyleProvider style={style}>
      <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>
    </StyleProvider>
  );
};
