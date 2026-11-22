/* T03 type: a heavy geometric display family for the hook / wordmark / numbers (Cairo, OFL, variable 200–1000,
   Arabic + Latin), and a CONTRAST face for the one accent word per line (R03: italic serif; Arabic has no italic,
   so the Arabic accent is a Naskh — Amiri, OFL — against the heavy Kufi-like Cairo). Files: public/fonts/t03/
   (licences next to them). Swap families by editing FAMILY + the files; keep one heavy + one contrast face. */
import {loadFont} from '@remotion/fonts';
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const AR = 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E, U+2010-2011, U+204F, U+2E41';
const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

export const FAMILY = {
  /** heavy display + UI text (weights 200–1000) */
  display: 'T03 Cairo',
  /** Latin contrast face (italic serif) */
  accentLatin: 'T03 Serif',
  /** Arabic contrast face (Naskh) */
  accentArabic: 'T03 Naskh',
} as const;

let loaded = false;
export const loadT03Fonts = () => {
  if (loaded) return;
  loaded = true;
  loadFont({family: FAMILY.display, url: staticFile('fonts/t03/cairo-arabic-var.woff2'), weight: '200 1000', unicodeRange: AR});
  loadFont({family: FAMILY.display, url: staticFile('fonts/t03/cairo-latin-var.woff2'), weight: '200 1000', unicodeRange: LAT});
  loadFont({family: FAMILY.accentLatin, url: staticFile('fonts/t03/notoserif-italic-latin.woff2'), weight: '400', style: 'italic', unicodeRange: LAT});
  loadFont({family: FAMILY.accentArabic, url: staticFile('fonts/t03/amiri-arabic-400.woff2'), weight: '400', unicodeRange: AR});
  loadFont({family: FAMILY.accentArabic, url: staticFile('fonts/t03/amiri-arabic-700.woff2'), weight: '700', unicodeRange: AR});
};

const PROBES = ['ابتثجح أبجد هوز', 'Brand 0123 Ag'];
let ready = false;
const canvasCtx: {c: CanvasRenderingContext2D | null} = {c: null};
const cache = new Map<string, number>();

/** blocks the render until every T03 face is loaded — measure() is valid only inside */
export const T03FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ok, setOk] = useState(ready);
  const [handle] = useState(() => (ready ? null : delayRender('T03 fonts')));
  useEffect(() => {
    if (ready) return;
    const loads: Promise<unknown>[] = [];
    for (const probe of PROBES) {
      for (const w of [400, 500, 600, 700, 800, 900, 1000]) loads.push(document.fonts.load(`${w} 64px "${FAMILY.display}"`, probe));
      loads.push(document.fonts.load(`italic 400 64px "${FAMILY.accentLatin}"`, probe));
      loads.push(document.fonts.load(`400 64px "${FAMILY.accentArabic}"`, probe), document.fonts.load(`700 64px "${FAMILY.accentArabic}"`, probe));
    }
    Promise.all(loads)
      .then(() => document.fonts.ready)
      .then(() => {
        ready = true;
        cache.clear();
        setOk(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        if (handle !== null) continueRender(handle);
      });
  }, [handle]);
  return ok ? <>{children}</> : null;
};

/** rendered width of a string in a T03 face (canvas, cached) */
export const measureT03 = (text: string, size: number, weight: number, family: string = FAMILY.display, italic = false) => {
  const key = `${family}|${weight}|${size}|${italic}|${text}`;
  let w = cache.get(key);
  if (w === undefined) {
    if (!canvasCtx.c) canvasCtx.c = document.createElement('canvas').getContext('2d');
    canvasCtx.c!.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${family}"`;
    w = canvasCtx.c!.measureText(text).width;
    cache.set(key, w);
  }
  return w;
};
