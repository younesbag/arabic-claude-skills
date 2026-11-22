/* T02 context: props, the plan (timing), fonts, reading direction. Fonts come from the props (FontFace + delayRender):
   children render only once every file is loaded, so measure() in a chapter is exact. */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {FontFam, Palette, T02Props} from './params';
import {Plan, makePlan} from './plan';

export type T02Ctx = {
  P: T02Props;
  plan: Plan;
  pal: Palette;
  disp: string;
  body: string;
  mono: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, -1 RTL — every horizontal move/entry is multiplied by it (mirrored in RTL) */
  sg: 1 | -1;
};
const Ctx = createContext<T02Ctx | null>(null);
export const useT02 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T02 chapters must render inside <T02Provider>');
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

export const T02Provider: React.FC<{P: T02Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T02 fonts')));
  useEffect(() => {
    if (fontsReady) return;
    Promise.all([loadFam(P.fonts.display), loadFam(P.fonts.body), loadFam(P.fonts.mono)])
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [P.fonts, handle]);
  const value = useMemo<T02Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P.bpm, P.offsetF), pal: P.palette, disp: P.fonts.display.family, body: P.fonts.body.family, mono: P.fonts.mono.family, rtl, sg: rtl ? -1 : 1};
  }, [P]);
  return <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>;
};
