/* T08 context: the props, the plan (timing), the font family and the reading direction, shared by every shot.
   Fonts come from the props (FontFace + delayRender): children render only once every file is loaded (a missing file
   is logged and skipped, so a wrong path degrades to the system face instead of failing the render), so any
   measure() in a shot is exact. The engine style (what Handwrite/TypeLine/HueGlow read) is built from the palette. */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {StyleProvider} from '../../engine/style-context';
import {NEUTRAL, Style} from '../../style';
import type {FontFam, T08Props} from './params';
import {Plan, makePlan} from './plan';

export type T08Ctx = {
  P: T08Props;
  plan: Plan;
  sans: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, −1 RTL — every horizontal move/entry is multiplied by it (mirrored in RTL) */
  sg: 1 | -1;
};

const Ctx = createContext<T08Ctx | null>(null);
export const useT08 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T08 shots must render inside <T08Provider>');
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
            console.warn(`T08: font file missing or unreadable (${fl.file}) — falling back`, e);
          });
        fontJobs.set(key, job);
      }
      return job;
    }),
  );
let fontsReady = false;

/** the engine style built from the palette (light canvas, no grain, one saturated accent) */
export const styleOf = (P: T08Props): Style => ({
  ...NEUTRAL,
  name: 'T08 soft_launch',
  energy: 'balanced',
  palette: {bg: P.palette.bg, surface: P.palette.surface, ink: P.palette.ink, inkSoft: P.palette.inkSoft, accent: P.palette.accent, accent2: P.palette.object, onAccent: P.palette.onAccent, line: P.palette.line, dark: P.palette.ink, onDark: '#FFFFFF'},
  accentRamp: [],
  type: {...NEUTRAL.type, family: P.fonts.sans.family, displayFamily: P.fonts.sans.family, rest: 400, key: 500, light: 400},
  motion: {...NEUTRAL.motion, stepped: 1, push: 0},
  texture: {grain: 0, vignette: 0, shadow: 'soft'},
});

export const T08Provider: React.FC<{P: T08Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T08 fonts')));
  useEffect(() => {
    if (fontsReady) return;
    loadFam(P.fonts.sans)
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
  const value = useMemo<T08Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P.bpm, P.offsetF), sans: P.fonts.sans.family, rtl, sg: rtl ? -1 : 1};
  }, [P]);
  const style = useMemo(() => styleOf(P), [P]);
  return (
    <StyleProvider style={style}>
      <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>
    </StyleProvider>
  );
};
