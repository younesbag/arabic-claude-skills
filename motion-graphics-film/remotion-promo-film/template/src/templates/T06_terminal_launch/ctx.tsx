/* T06 context: the props, the plan and resolved tokens for every component of the template (no prop drilling). */
import React, {createContext, useContext} from 'react';
import type {T06Palette, T06Props} from './params';
import type {Plan, Placed} from './plan';

export type T06Ctx = {p: T06Props; plan: Plan; pal: T06Palette; mono: string; sans: string; rtl: boolean};
const Ctx = createContext<T06Ctx | null>(null);
export const T06Provider: React.FC<{value: T06Ctx; children: React.ReactNode}> = ({value, children}) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useT06 = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('T06 components must render inside <T06Provider>');
  return c;
};
/** the placed scene of a given index (scene components receive their index) */
export const useScene = (idx: number): Placed => useT06().plan.scenes[idx];

/** the live camera of the scene being drawn and its reference pose (the scene's base) — for <Plane> parallax */
export type CamLive = {c: {x: number; y: number; s: number}; base: {x: number; y: number; s: number}};
const CamCtx = createContext<CamLive | null>(null);
export const CamProvider: React.FC<{value: CamLive; children: React.ReactNode}> = ({value, children}) => <CamCtx.Provider value={value}>{children}</CamCtx.Provider>;
/** a depth plane: p > 1 = nearer (moves more under the camera), p < 1 = farther; `blur` defocuses it */
export const Plane: React.FC<{p: number; blur?: number; children: React.ReactNode}> = ({p, blur = 0, children}) => {
  const cam = useContext(CamCtx);
  if (!cam || (p === 1 && blur <= 0)) return <>{children}</>;
  const dx = cam.c.x - cam.base.x;
  const dy = cam.c.y - cam.base.y;
  const k = Math.pow(cam.c.s / cam.base.s, p - 1);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${cam.c.x}px ${cam.c.y}px`, transform: `translate(${(-dx * (p - 1)).toFixed(2)}px, ${(-dy * (p - 1)).toFixed(2)}px) scale(${k.toFixed(5)})`, filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
      {children}
    </div>
  );
};
