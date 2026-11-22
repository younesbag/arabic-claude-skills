/* T07 context: the props, the plan (timing), the font families and the reading direction, shared by every shot.
   Fonts come from the props (FontFace + delayRender): children render only once every file is loaded, so any
   measure() in a shot is exact and a film can swap families without touching brand.ts. */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {FontFam, T07Props} from './params';
import {Plan, makePlan} from './plan';

export type T07Ctx = {
  P: T07Props;
  plan: Plan;
  sans: string;
  serif: string;
  mono: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, −1 RTL — every horizontal move/entry is multiplied by it (mirrored in RTL) */
  sg: 1 | -1;
};

const Ctx = createContext<T07Ctx | null>(null);
export const useT07 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T07 shots must render inside <T07Provider>');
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
        job = face.load().then((x) => {
          (document.fonts as unknown as {add: (f: FontFace) => void}).add(x);
        });
        fontJobs.set(key, job);
      }
      return job;
    }),
  );
let fontsReady = false;

export const T07Provider: React.FC<{P: T07Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T07 fonts')));
  useEffect(() => {
    if (fontsReady) return;
    Promise.all([loadFam(P.fonts.sans), loadFam(P.fonts.serif), loadFam(P.fonts.mono)])
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [P.fonts, handle]);
  const value = useMemo<T07Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P.bpm, P.offsetF), sans: P.fonts.sans.family, serif: P.fonts.serif.family, mono: P.fonts.mono.family, rtl, sg: rtl ? -1 : 1};
  }, [P]);
  return <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>;
};
