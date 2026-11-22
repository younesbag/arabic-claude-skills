# Product truth & brand

## Brand identity (`src/brand.ts`) — facts, not style
- Colours from the logo SVG and the live site's CSS tokens (open the site, read computed styles). Record them raw
  in `BRAND_COLORS`; the style bible then maps them to roles in `src/style.ts` (it may add neutrals and tints, but
  never invents a brand hue).
- Fonts: the brand's font if licensed for video; otherwise a licensed family chosen in the style bible
  (`styles.md` lists Arabic/Latin options per family). Put woff2 files in `public/fonts`, list every weight in
  `brand.ts`, add a probe string per script to `FONT_PROBES`.
- Logo: the real SVG in `public/brand/`, rendered with `<Img src={staticFile('brand/logo.svg')}>` (or inlined
  paths if you animate its parts). Never redraw a logo from memory.
- Contrast is checked on the real backgrounds of your style (`contrast()` in `core.tsx`): body ≥ 4.5:1, ≥ 60 px
  text ≥ 3:1.

## UI truth (`docs/SOURCES.md`)
- Inventory every string that will look like product UI: page titles, labels, button text, card titles, list
  items. For each: the file/URL/DB row it comes from. If it isn't in the product, it doesn't go in the film.
- Rebuild screens as live layers (`src/engine/ui.tsx` scaffolds, restyled with the product's real tokens) — crisp at
  any camera scale, animatable, honest. Screenshots are layout references only; stretched captures look soft and
  can show private data.
- Illustrative styles (flat, collage, isometric…) may depict the product abstractly, but every label, number and
  claim inside the illustration is still sourced, and nothing implies a feature the product lacks.
- Demo accounts / placeholder data: a visible `<DemoTag/>` while on screen.
- The CTA uses the product's exact landing-page label and URL.
- Real recordings keep their date/disclosure; never "update" a number without re-querying its source.
- Never show private data (emails, names, tokens, customer rows). Blur is not enough — rebuild with demo data.
