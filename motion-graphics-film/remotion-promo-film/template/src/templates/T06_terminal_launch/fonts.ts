/* T06 fonts: IBM Plex Mono (captions, terminal, metadata — 0.6 em advance = R06's 36 px at 60 px) and IBM Plex Sans
   Arabic (UI titles; Latin + Arabic subsets, so Arabic captions fall back to it inside the mono stack).
   All OFL (public/fonts/OFL-IBM-Plex.txt). Registered once at module load; core FontGate waits for them through the
   T06 style (type.family / monoFamily). */
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const T06_MONO = 'IBM Plex Mono';
export const T06_SANS = 'IBM Plex Sans Arabic';

const AR_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
const LAT_RANGE = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2190-21FF, U+2212, U+2215, U+2713, U+25A0-25FF, U+2733, U+FEFF, U+FFFD';

let done = false;
export const loadT06Fonts = () => {
  if (done) return;
  done = true;
  for (const w of ['400', '500', '600']) loadFont({family: T06_MONO, url: staticFile(`fonts/ibm-plex-mono-latin-${w}.woff2`), weight: w});
  for (const w of ['400', '500', '600', '700']) {
    loadFont({family: T06_SANS, url: staticFile(`fonts/ibm-plex-sans-arabic-arabic-${w}.woff2`), weight: w, unicodeRange: AR_RANGE});
    loadFont({family: T06_SANS, url: staticFile(`fonts/ibm-plex-sans-arabic-latin-${w}.woff2`), weight: w, unicodeRange: LAT_RANGE});
  }
};
