# Phase 5 — The wow plan (mandatory): every section gets its own moment

The definition, which is the bar: **sections that are not alike, each with a distinctive, impressive
animation or interactive motion.** A beautiful hero over a column of fade-up cards is slop. A page passes only when a
visitor scrolling through can name a different "moment" in most sections.

Full research catalogs (open when choosing): `wow/catalog-libs.md` (47 mechanisms from award sites 2025–26, 9
families, recipes + parameters + a11y + RTL) and `wow/catalog-refs.md` (section-variety principles and 24 mechanisms
ranked by impact per effort). This file is the method.

## 1. Choose the hero ARCHETYPE (not always "object beside text")
| Archetype | The wow | Needs | Fits |
|---|---|---|---|
| **Cinematic footage** | full-bleed video/loop, minimal centred type, glass chrome, cursor parallax on the footage | the user's real video, or paid Veo footage ONLY with explicit approval + budget (otherwise use the layered depth scene) | travel, hospitality, food, lifestyle, places |
| **Living object** | one object drawn/assembled in code, tied to the CTA | a concept that is geometric/diagrammatic | software, services, process businesses |
| **3D object** | a WebGL model that reacts to cursor and travels with scroll | a modelled/generated asset, budget L | physical products |
| **Kinetic typography** | giant type that fills/masks/reveals with scroll | a strong short promise | brands, agencies, manifestos |
| **Layered depth scene** | generated scene split into 3–4 depth layers moving at different speeds | Codex images with matching light | anything with a place or material |
| **Interactive toy** | the visitor plays with the product's core idea (slider, configurator, calculator) | a mechanic that can be simulated | tools, finance, calculators |
Write the choice and why in STORYBOARD.md. Centred heroes and glass UI are allowed when footage/scene is the hero
(the glass gets a solid fallback under `prefers-reduced-transparency`).

### Cinematic footage — the recipe (and how to go beyond it)
Footage from the user, or from `scripts/veo-video.mjs` when approved (9-assets §5), first frame art-directed. Values to start from:
- `<video autoplay muted loop playsinline preload="metadata" poster="hero-poster.jpg">`, `object-fit: cover`,
  fixed or absolute inset 0, `scale: 1.08` so cursor parallax never shows an edge. The poster is the LCP element
  (`fetchpriority="high"` on a preload link); the video starts after first paint.
- **Cursor parallax** (fine pointers only): target = (pointer − centre) / centre × 20 px; each frame
  `x += (target − x) × 0.06` in one rAF loop that sleeps when the hero is off screen (IntersectionObserver) and
  pauses the video too. Type layer moves the opposite way at 0.25× for depth.
- **Readability without a grey veil**: a gradient scrim only behind the type (e.g. radial at the type's centre,
  45–55% of the page's dark token) + text-shadow 0 1px 24px at low alpha; contrast is measured by audit.mjs on the
  poster frame AND a mid-loop frame.
- **Type**: minimal — one display line (+ one short line), centred or anchored to the footage's empty area that ART.md
  reserved. Headline enters with a masked line rise (words/lines only in Arabic), 900 ms, after the poster paints.
- **Glass chrome**: `background: rgba(255,255,255,.08)`, `backdrop-filter: blur(14px) saturate(140%)`, 1 px inset
  highlight `inset 0 1px 0 rgba(255,255,255,.18)`, hairline border via gradient mask; solid fill under
  `prefers-reduced-transparency`; pill or the page's radius token.
- **Reduced motion / Save-Data / no JS**: poster only, no parallax; the page is complete without the video.
- **Beyond the stock recipe** (this is what makes it ours, not a template): bind the footage to the concept — a
  geometric layer from the concept drawn ON the footage (a route line over the landscape, a measured ring over the
  object, a ledger column sliding in), the CTA coupled to that layer (hover draws the route to the button), and the
  footage reused later as a scroll-scrubbed section (`hero-scrub.mp4`, pinned, `currentTime` = progress) so the hero
  world returns. A centred title on a pretty loop alone scores ≤ 7 on dimension 11.

## 2. Section moments (write `docs/landing/SECTIONS.md` from `templates/SECTIONS.md`)
For every section: its claim · its mechanism (name from the catalogs) · trigger (load / scroll-scrub / pin / time loop /
hover / drag / input) · medium (photo, video, 3D, UI, type, data, diagram) · scale (full-bleed / inset / giant type /
dense grid / single object) · colour field · cost (S/M/L).
Rules (from what award sites actually do):
1. One mechanism per section; **never the same mechanism or the same trigger twice in a row**; ≥ 70% of sections have
   a moment beyond a plain reveal.
2. Change at least two of {background field, scale, medium, layout axis, what the visitor does} at every boundary.
3. At most two expensive sections (long pin, WebGL, scrubbed sequence); follow each with a calm one. Pins only for a real
   sequence, 2–3 viewports, with a visible progress cue; desktop pins become stacked/auto-advance on mobile.
4. The motion must carry the section's claim in one sentence ("the x-ray shows we see your yard").
5. One thread holds the variety together (the concept's object, one illustration style, one sheet shape).
6. Every moment has a reduced-motion state that shows the final content, and nothing hijacks native scroll speed.

### Proven high impact-per-effort moments (recipes in the catalogs)
sheet-over-sheet stacking (outgoing section sinks and dims) · hero scroll-morph (hero insets to a rounded card, object
flies out) · pinned 3-step story with snapped camera · scroll-read word highlight (dim → full; words only in Arabic) ·
fill-reveal over a dim copy · masked line rise (lines only) · clip-path window that opens to full-bleed media ·
background/theme change per section · scroll-scrubbed frame sequence or video (`ffmpeg -g 1` for scrubbable video) ·
opposite-side card reveal · path draw on enter · particles along a diagram path (canvas 2D, rAF only in view) ·
live value calculator (visitor's own numbers) · auto-advancing tabs with a dwell bar · direction-aware marquee (one per
page) · the real product UI rebuilt in HTML with looping demos · wireframe/x-ray layer over footage · count-up of BIG
paired numbers once · cut-out objects that assemble/fall/orbit (generated transparent PNGs).

## 3. Arabic / RTL rules for motion (tested)
- **Never split Arabic into characters** (`inline-block` per letter breaks joining into isolated forms; words even
  wrap mid-word). Split by **words or lines** only: `SplitText.create(el, { type: "words,lines", mask: "lines",
  autoSplit: true })`. No typewriter, no character scramble on Arabic; glyph effects = clip/gradient/blur over the word;
  numbers = odometer.
- Horizontal motion uses a `--dir` variable (1 LTR, −1 RTL); inputs and flows enter from the reading-start side.

## 4. Spec before code (the "prompt-grade" spec)
Before building each moment, write its spec at the precision of a production prompt — exact values, not adjectives:
fonts and weights, px sizes with `clamp()`, colours as hex/rgba, radii, the element tree, every animation with
property · from → to · duration · delay · easing · trigger, parallax factors and lerp constants, breakpoints and the
mobile variant, reduced-motion state. Template: `templates/HERO-SPEC.md` (use it for the hero and for each expensive
section). A critic reviews the spec BEFORE implementation — taste lives in these numbers.

## 5. Libraries (verified 2025–26)
GSAP and all its plugins (ScrollTrigger, SplitText, Flip, MorphSVG…) are free. CSS scroll-driven animations ship in
Chrome 115+ and Safari 26 (not Firefox by default → `@supports` fallback). Same-document View Transitions work in all
major browsers since Oct 2025. Lenis smooth scroll is optional and must keep native speed. three.js/OGL only for an
L-cost moment. Prefer CSS/IO for S moments; GSAP for scrubbed/pinned choreography.

## 6. Slop patterns (reject in critique)
the same fade-up on every block · Arabic character splitting · scroll-hijack on a sales page · long pins where nothing
changes · parallax on everything · a 3D model spinning with no story · gradient blobs + glass cards as decoration ·
loaders > 1.5 s · marquees/looping media without pause (WCAG 2.2.2) · counting up tiny numbers or prices · custom
cursors that lag · bouncy easing on serious businesses · animating width/height/top or big blur filters · tilted fake
screenshot mockups instead of the real UI.
