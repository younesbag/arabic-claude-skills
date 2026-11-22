/* Text textures for "type filled with material" shots (a giant word woven from real lines of the product's world —
   the reference trick of «RESEARCH» filled with document text). Built as SVG data URIs; texture only, never read
   as copy, so system fonts are fine here.
   PAID LESSON: every row must run PAST BOTH tile edges (several lines joined, text-anchor="middle"). With
   x = w − 20, text-anchor="end" and direction="rtl" each line's END sat at the tile edge and only ~20 px of it
   showed — a stray column of 1–2 letters inside the glyphs that looks like a rendering glitch on the poster. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** `color` is required (pass a style palette role, e.g. useStyle().palette.ink) — the engine has no default colour. */
export const textTexture = (lines: string[], opts: {color: string; w?: number; h?: number; size?: number; bg?: string; lh?: number; dir?: 'rtl' | 'ltr'}) => {
  const {w = 1400, h = 900, size = 30, color, bg = 'transparent', lh = 1.55, dir = 'rtl'} = opts;
  const rows = Math.ceil(h / (size * lh)) + 1;
  let body = '';
  for (let r = 0; r < rows; r++) {
    const t = Array.from({length: 8}, (_, k) => lines[(r * 3 + k) % lines.length]).join('  ·  ');
    const o = 0.55 + ((r * 37) % 10) / 22;
    body += `<text x="${w / 2}" y="${(r + 1) * size * lh}" font-size="${size}" fill="${color}" fill-opacity="${o.toFixed(2)}" text-anchor="middle" direction="${dir}" font-family="Segoe UI, Tahoma, Arial" font-weight="600">${esc(t)}</text>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${bg}"/>${body}</svg>`;
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
};
