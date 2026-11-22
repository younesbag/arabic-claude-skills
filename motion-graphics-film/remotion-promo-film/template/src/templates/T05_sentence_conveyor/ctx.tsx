/* T05 context: props, plan (timing), font family and reading direction, shared by every block.
   Fonts come from the props (FontFace + delayRender): children render only once every file is loaded, so every
   measure() in a shot is exact (token widths of every row are measured, never estimated). */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {FontFam, T05Props} from './params';
import {Plan, makePlan} from './plan';

export type T05Ctx = {
  P: T05Props;
  plan: Plan;
  sans: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, −1 RTL — every horizontal move/entry is multiplied by it (mirrored in RTL) */
  sg: 1 | -1;
};

const Ctx = createContext<T05Ctx | null>(null);
export const useT05 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T05 blocks must render inside <T05Provider>');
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

export const T05Provider: React.FC<{P: T05Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T05 fonts')));
  useEffect(() => {
    if (fontsReady) return;
    loadFam(P.fonts.sans)
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [P.fonts, handle]);
  const value = useMemo<T05Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P), sans: P.fonts.sans.family, rtl, sg: rtl ? -1 : 1};
  }, [P]);
  return <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>;
};
