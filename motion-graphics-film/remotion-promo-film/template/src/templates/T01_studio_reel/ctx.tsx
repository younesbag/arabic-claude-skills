/* T01 context: props, the plan (timing), fonts, reading direction — and the per-scene shot context. Fonts come from
   the props (FontFace + delayRender): children render only once every file is loaded, so measure() is exact. */
import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {FontFam, Palette, Scene, T01Props} from './params';
import {Plan, makePlan} from './plan';

export type T01Ctx = {
  P: T01Props;
  plan: Plan;
  disp: string;
  body: string;
  mono: string;
  rtl: boolean;
  /** horizontal sign: +1 LTR, -1 RTL — every horizontal move/entry is multiplied by it (mirrored in RTL) */
  sg: 1 | -1;
};
const Ctx = createContext<T01Ctx | null>(null);
export const useT01 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T01 shots must render inside <T01Provider>');
  return c;
};

/** the scene being rendered: index, [a, b) global frames, length, its palette and props */
export type ShotCtx = {i: number; a: number; b: number; L: number; pal: Palette; scene: Scene};
const ShotC = createContext<ShotCtx | null>(null);
export const ShotProvider = ShotC.Provider;
export const useShot = () => {
  const c = useContext(ShotC);
  if (!c) throw new Error('T01 shot hooks need <ShotProvider>');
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

export const T01Provider: React.FC<{P: T01Props; children: React.ReactNode}> = ({P, children}) => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('T01 fonts')));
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
  const value = useMemo<T01Ctx>(() => {
    const rtl = P.dir === 'rtl';
    return {P, plan: makePlan(P), disp: P.fonts.display.family, body: P.fonts.body.family, mono: P.fonts.mono.family, rtl, sg: rtl ? -1 : 1};
  }, [P]);
  return <Ctx.Provider value={value}>{ready ? children : null}</Ctx.Provider>;
};
