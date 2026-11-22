> Research catalog (captured 2026-10-05). The `shots/...` and `arabic-split/...` paths below are provenance notes from the original research capture; they are NOT shipped with this skill — do not try to open them. URLs are live public sources; re-check anything version- or date-sensitive before relying on it.

# Wow-motion catalog for landing pages (2025–2026 award sites)

Research date: 2026-10-05. Folder: `research-libs/` (paths below are relative to it).
Use: pick **one motion idea per section** for any business, and implement it with budgets, a11y and RTL rules.

## 0. Evidence base

### Live sites captured (wheel-scrolled in headless Edge, 1440×900, 700px per step; probe = libs detected at runtime)
| # | Site (award) | Contact sheet | Probe highlights |
|---|---|---|---|
| 1 | landonorris.com — Awwwards **Site of the Year 2025**, OFF+BRAND (Webflow, GSAP, WebGL) | `shots/landonorris/sheet.jpg` | three r174, Lenis, 21 canvases, Rive runtime, 4 sticky els |
| 2 | iyo.ai — SOTD 2026-04-02 (3D configurator, exploded view, GPGPU particles) | `shots/iyo/sheet.jpg` | three r178, Lenis, Webflow; homepage = fixed WebGL stage, scroll drives particle pattern |
| 3 | oryzo.ai — Lusion, SOTD 2026-04-13 / SOTM Apr 2026 | `shots/oryzo/sheet.jpg`, mobile `shots/oryzo-mobile/sheet.jpg` | three r178 "modified by Lusion", 56,691px page, 2 sticky els |
| 4 | terminal-industries.com — REJOUICE, SOTM Sep 2025 (B2B SaaS) | `shots/terminal/sheet.jpg` | Nuxt, Lenis, 4 videos, 5 sticky els, no WebGL |
| 5 | animejs.com — SOTM May 2025 (dev product) | `shots/animejs/sheet.jpg` | three r172, 1 WebGL canvas, 21,142px |
| 6 | apple.com/airpods-pro (AirPods Pro 3) | `shots/airpods/sheet.jpg`, reduced-motion `shots/reduced-sheet.jpg` (bottom row) | **CSS scroll-timelines in stylesheet = true**, 12 sticky els, 16 videos, no GSAP/WebGL |
| 7 | linear.app (SaaS) | `shots/linear/sheet.jpg` | CSS scroll-timelines + view-transition CSS, no GSAP, no canvas |
| 8 | madewithgsap.com (SOTM nominee Apr 2025) | `shots/madewithgsap/sheet.jpg` | GSAP **3.15.0** + ScrollTrigger (4 pin-spacers), Lenis, Matter.js, 23 videos |
| 9 | palmer-dinnerware.com — UNCOMMON, SOTD (food/tableware e-com) | `shots/palmer/sheet.jpg` | GSAP 3.15.0 + ScrollTrigger, Lenis 1.1.5, CSS scroll-timeline + view-transition, draggable canvas (scrollHeight = 900, no page scroll) |
| 10 | igloo.inc — abeto, SOTY 2024 | `shots/igloo/sheet.jpg` | three r165, **scrollHeight 900** = wheel fully hijacked into a 3D camera path |
| 11 | opalcamera.com/opal-tadpole (SOTY 2024 site, now redirects to Opal "the table", 2026-06) | `shots/opal-tadpole/sheet.jpg` | Next.js, 1 canvas; scanline/dithered giant wordmark footer |
| 12 | larevoltosa.es — Waka, SOTD (food & drink) | `shots/revoltosa/sheet.jpg` | **capture failed**: stuck on brand-red loader + cookie bar (`lenis-stopped`); cited from Awwwards element list only |

Probe caveat: `window.gsap` is false on Lando/Oryzo even though Awwwards lists GSAP — bundled libraries do not show on `window`. Probe = lower bound.

### Written sources (verified this session)
- Awwwards SOTY list: https://www.awwwards.com/websites/sites_of_the_year/ (2025: Lando Norris, Messenger) · SOTM list: https://www.awwwards.com/websites/sites_of_the_month/
- iyO case study (exploded view, configurator, perf numbers): https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html
- Razorpay Sprint26 case study (Rive, 100+ scroll/click triggers, walking-shopper narrative): https://www.awwwards.com/razorpay-sprint26-the-future-of-payments.html
- More Nutrition case study (scroll frame-sequence on canvas, SOTD 2025-11-03): https://www.awwwards.com/more-nutrition-you-deserve-more.html
- Element lists: Fluid Glass https://www.awwwards.com/sites/fluid-glass · Palmer https://www.awwwards.com/sites/palmer · La Revoltosa https://www.awwwards.com/sites/la-revoltosa · Oryzo https://www.awwwards.com/sites/oryzo-ai · Messenger https://www.awwwards.com/sites/messenger
- GSAP 100% free incl. SplitText/MorphSVG/DrawSVG/ScrollSmoother (Webflow): https://gsap.com/blog/3-13/ , https://blog.codepen.io/2025/05/05/chris-corner-gsap-more-like-freesap/ ; `gsap-trial` deprecated. Live sites ship 3.15.0 (Palmer, madewithgsap probes).
- SplitText v3.13+ docs (aria auto, mask, autoSplit, prepareText, wordDelimiter): https://gsap.com/docs/v3/Plugins/SplitText/
- CSS scroll-driven animations: Chrome 115+, **Safari 26 (2025-09-15)**, Firefox not by default → MDN "Limited availability": https://webstatus.dev/features/scroll-driven-animations , https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/ , https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline , demos https://scroll-driven-animations.style/
- View Transitions: same-document **Baseline 2025-10-14** (Firefox 144): https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available ; cross-document Chrome 126+: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- Codrops: hub https://tympanus.net/codrops/demos/ · Sticky Grid Scroll (2026-03) https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/ · Layered/Telescope zoom (2025-10) https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/ · 3D scroll-driven text (2025-11) https://tympanus.net/codrops/2025/11/04/creating-3d-scroll-driven-text-animations-with-css-and-gsap/ · Cinematic 3D scroll (2025-11) https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/ · 3D image rotations (2026-06) https://tympanus.net/codrops/2026/06/18/exploring-3d-image-rotations-on-scroll/ · Elastic grid (2025-06) https://tympanus.net/codrops/2025/06/03/elastic-grid-scroll-creating-lag-based-layout-animations-with-gsap-scrollsmoother/ · Scroll-revealed WebGL gallery (2026-02) https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/
- **Arabic split test (this session)**: `arabic-split/test.html` → `arabic-split/1300x620-00.png`.

### Arabic split-text warning (proven here, not assumed)
`arabic-split/1300x620-00.png`: row 1 plain, row 2 words as `inline-block` → **joined correctly**; row 3 chars as plain `inline` spans → joined (but inline spans cannot take transforms); row 4 chars as `inline-block` (what SplitText/any char splitter produces so it can transform) → **every letter in isolated form, a word such as "متجر" even wraps mid-word**. Rule: Arabic text is split by **words or lines only** (`SplitText.create(el,{type:"words,lines", mask:"lines"})`), never `chars`; no character scramble/typewriter-by-letter; animate glyph-level effects with a mask/clip over the whole word (clip-path wipe, gradient fill, blur) instead.

---

## 1. Global rules every mechanism below obeys

- **Compositor-only properties** for anything that runs per frame: `transform`, `opacity`; `clip-path`/`mask`/`filter: blur` only on bounded elements (they repaint). Never animate `top/left/width/height/margin`.
- **Tooling ladder** (cheapest that works): CSS `position: sticky` + CSS scroll-driven animations (`animation-timeline: view()/scroll()`, wrapped in `@supports`) → IntersectionObserver + Web Animations API → GSAP 3.13+ (free, all plugins) ScrollTrigger/SplitText/DrawSVG/MorphSVG/Flip → three.js/OGL/R3F only when the object must be 3D or a shader. Apple and Linear ship CSS scroll timelines in production (probes); Palmer mixes GSAP + CSS timelines.
- **Native scroll stays native**: no wheel-jacking on a landing page (Igloo's `scrollHeight: 900` model is for experience sites, not funnels). If Lenis is used: default `lerp ≈ 0.1`, `syncTouch: false` (touch keeps native momentum), anchor links + keyboard (Space/PageDown/Home/End) must still work, and Lenis off under reduced motion.
- **Reduced motion** (`prefers-reduced-motion: reduce`): scrubbed sequences jump to an informative still, autoplay video becomes a poster. Evidence: Apple AirPods hero swaps the video for a still product shot under `--reduced` (`shots/reduced-sheet.jpg` bottom-left vs `shots/airpods/sheet.jpg` s00). Counter-example: Lando still runs a pixel-block wipe under reduced motion (`shots/reduced-sheet.jpg` top-right) — don't copy.
- **WCAG 2.2.2 Pause/Stop/Hide**: anything auto-moving > 5 s beside content (marquees, looping video, ambient shaders with motion) needs a visible pause control. Apple puts a pause button on hero video and carousels (`shots/airpods/sheet.jpg` s00 top-right, s02). WCAG 2.3.1: no > 3 flashes/s (glitch/strobe effects).
- **Pins**: pin length = content beats × 80–120vh; > 400vh only if something new happens every viewport. Always show progress (Anime.js shows a tick progress bar during its pinned 3D section — `shots/animejs/sheet.jpg` s01–s07 bottom-right).
- **Budgets per page**: ≤ 1 continuous WebGL context; DPR capped at 1.5 (iyO cut shader work ~44% by lowering pixel ratio on retina; particles drop to ¼ on old phones — case study); first-view JS for motion ≤ ~80 KB gz (GSAP core+ScrollTrigger ≈ 45 KB gz, three.js ≈ 150 KB+ gz — lazy-load 3D after LCP); LCP element is real HTML text/image, never the canvas; 3D models Draco/Meshopt glTF ≤ 2–3 MB, loaded on idle/intersection.
- **RTL**: logical properties; horizontal sequences flow right→left (sign of translateX flips; ScrollTrigger horizontal `x: () => +(track.scrollWidth - innerWidth)` instead of negative); marquees run toward the reading end; arrows/progress bars mirror; numbers via `Intl.NumberFormat('ar', …)` if the brand uses Arabic-Indic digits.

Effort scale: **S** ≤ ½ day · **M** 1–3 days · **L** 1–2 weeks (asset-heavy or shader work).

---

## 2. Catalog (47 entries in 9 families, about 40 distinct; D1, D5, E4, F5, H3, I2, I3 are short variants)

Format per entry — **Sees** / **Trigger** / **Recipe** / **Params** / **Perf** / **A11y** / **RTL** / **Effort** / **Examples**.

### A. Scroll storytelling & pinning

**A1. Pinned stage, scroll advances time** — the canonical "wow" container.
- Sees: section freezes; scrolling plays a choreographed scene (grid opens, product assembles, copy lands), then releases.
- Trigger: scroll progress through a tall wrapper.
- Recipe: `<section style="height:300vh"><div class="stage" style="position:sticky;top:0;height:100svh">…`. CSS path: children `animation: x linear both; animation-timeline: view(); animation-range: contain 0% contain 100%` (timeline on the tall wrapper via `view-timeline-name` + `timeline-scope`). GSAP path: one master timeline, `ScrollTrigger({trigger:wrapper,start:"top top",end:"bottom bottom",scrub:1})`. Write it as a **phase map** (Codrops Sticky Grid: 0–45% enter, 45–90% expand, 90–95% copy, 95–100% settle).
- Params: 250–400vh; `scrub: 1` (≈1 s catch-up) or `true`; easing `none` on the scrub, eases inside sub-tweens (`power2.inOut`).
- Perf: transforms only; one stage at a time; kill off-screen timelines.
- A11y: reduced motion → stage renders final state, wrapper height `auto`. Content must also exist as readable DOM text.
- RTL: mirror any x offsets.
- Effort: M.
- Examples: https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/ · apple.com/airpods-pro (`shots/airpods/sheet.jpg` s09–s12: sticky earbud rotates/goes x-ray while copy changes) · animejs.com (`shots/animejs/sheet.jpg` s01–s08).

**A2. One persistent hero object across sections (the through-line)**
- Sees: the product (coaster, engine, device) stays on screen while sections change around it; it rotates, flips, is picked up by a hand, changes material.
- Trigger: scroll; each DOM section is a "keyframe anchor" for the object's pose.
- Recipe: fixed full-viewport canvas behind normal DOM sections; per section store `{pos, rot, scale, material}`; ScrollTrigger per section tweens a shared state object; renderer reads it each frame. Non-3D variant: a `position:fixed` PNG/WebP sequence or layered image with CSS transforms.
- Params: pose tweens 0.8–1.2 viewport each; `ease: "power2.inOut"`; hold ≥ 0.5 viewport per pose so text can be read.
- Perf: single scene; pause render loop when tab hidden/out of range; mobile keeps it (Oryzo mobile still renders the WebGL coaster, `shots/oryzo-mobile/sheet.jpg`) but at lower DPR.
- A11y: object is decorative → `aria-hidden`; reduced motion → static per-section renders.
- RTL: object sits on the inline-start or center; copy on the other side flips.
- Effort: L (M with pre-rendered stills).
- Examples: oryzo.ai (`shots/oryzo/sheet.jpg` s00–s12) · animejs.com (engine model across 8 frames).

**A3. Scroll-scrubbed frame sequence / video scrub**
- Sees: cinematic product rotation/assembly that runs forward/backward with the finger.
- Trigger: scroll progress of a pinned stage.
- Recipe: 60–150 pre-rendered frames (AVIF/WebP) drawn to `<canvas>` with `drawImage` from progress (More Nutrition: swapping `<img src>` lagged on fast scroll; canvas fixed it). Alternative: `<video muted playsinline>` encoded all-keyframe (`ffmpeg -g 1`) and set `currentTime` on rAF.
- Params: 24–30 frames per 100vh; frames ≤ 60 KB each (≈ 5 MB total, lazy after LCP); preload first 10 eagerly.
- Perf: decode via `createImageBitmap`; never scrub a long-GOP MP4 (stutters).
- A11y: reduced → show the single most informative frame.
- RTL: none (imagery), unless rotation direction implies reading order.
- Effort: M (needs renders).
- Examples: https://www.awwwards.com/more-nutrition-you-deserve-more.html · apple.com/airpods-pro.

**A4. Exploded view on scroll**
- Sees: product separates into its parts along an axis; hover a part → it floats forward with a label.
- Trigger: scroll (separation) + hover (focus part).
- Recipe: glTF with parts as separate meshes, each with a target offset along Z; `offset = t * part.distance`; raycast hover → small forward nudge + DOM hotspot. 2D variant: 4–8 transparent PNG layers with `translateY` + leader lines (SVG) to labels.
- Params: full separation over 150–250vh; hover nudge 0.25 s `power2.out`.
- Perf: decimated CAD (iyO retopologised the real CAD and baked detail to textures, Draco-compressed glTF).
- A11y: labels exist as a DOM list (parts + one-line function) for screen readers.
- RTL: labels on the inline-end side flip with leader lines.
- Effort: L (2D variant M).
- Examples: iyO product page (case study) · animejs.com (blueprint exploded engine with callout lines, `shots/animejs/sheet.jpg` s03–s07).

**A5. Horizontal track inside vertical scroll**
- Sees: a strip of products/steps slides sideways while you scroll down.
- Trigger: scroll.
- Recipe: sticky stage + `translateX` by progress (CSS `animation-timeline: view()` on wrapper, or GSAP `x` with `pin`, `scrub:1`, `end: () => "+=" + track.scrollWidth`). Add a visible progress line.
- Params: wrapper height = track width; snap optional (`snap: 1/(n-1)`, 0.3 s).
- Perf: `will-change: transform` on the track only.
- A11y: native horizontal scroll fallback (`overflow-x:auto; scroll-snap-type:x mandatory`) under reduced motion; keyboard can reach every card.
- RTL: track moves the opposite way (start at right).
- Effort: S–M.
- Examples: Palmer "Horizontal scroll product page" (Awwwards element list) · https://scroll-driven-animations.style/ ("Horizontal Scroll Section").

**A6. Stacking cards**
- Sees: cards pile on top of each other, the previous shrinks/darkens.
- Trigger: scroll.
- Recipe: each card `position:sticky; top: calc(10vh + var(--i)*24px)`; previous card `scale` 1→0.92 + `filter: brightness(.7)` via `animation-timeline: view()`.
- Params: 100vh per card; scale range 1→0.9.
- Perf: cheap (CSS only).
- A11y: no info lost when static.
- RTL: none.
- Effort: S.
- Examples: https://scroll-driven-animations.style/ ("Stacking Cards") · Codrops "On-Scroll 3D Stack Motion Effect" (hub).

**A7. Narrative walk / camera dolly through a world**
- Sees: scrolling moves a camera through a 3D place (igloo built from ice blocks, a shopper walking down a street collecting products).
- Trigger: scroll mapped to a camera spline.
- Recipe: `CatmullRomCurve3` camera path, `t = progress`, sections are stops on the curve; DOM copy overlays per stop. Razorpay Sprint26: six verticals = six beats of one walk.
- Params: 1 beat per 100–150vh; damp camera (`lerp 0.08`).
- Perf: heaviest item in this catalog; needs LOD + baked lighting; give mobile a pre-rendered video path.
- A11y: must keep native scroll + full DOM content (Igloo blocks the page: `scrollHeight 900`, `shots/igloo/sheet.jpg`) — for a sales page keep sections real.
- RTL: path direction can follow reading direction.
- Effort: L.
- Examples: igloo.inc · https://www.awwwards.com/razorpay-sprint26-the-future-of-payments.html.

**A8. Layered / telescope zoom**
- Sees: you dive *into* an image; layers (foreground frame, mid, background) scale at different rates, the next section is inside the last.
- Trigger: scroll with pin.
- Recipe: 3–5 absolutely positioned layers, each `scale` from 1→N with staggered start; `pin:true, scrub:true, start:"top top", end:"bottom top"`.
- Params: final scale 3–8 on the front layer; 150–200vh.
- Perf: large scaled images → use correctly sized sources; avoid blur during zoom.
- A11y: reduced → crossfade.
- RTL: none.
- Effort: S–M.
- Examples: https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/ · Sobha Privy Collection "Zoom on scroll" (Awwwards).

### B. Typography in motion

**B1. Masked line rise**
- Sees: each line slides up from behind an invisible edge.
- Trigger: enter viewport (once).
- Recipe: `SplitText.create(h,{type:"lines",mask:"lines",autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:110,duration:.9,ease:"expo.out",stagger:.08})})` or CSS: wrap lines server-side, `overflow:clip`, `@starting-style`/IO toggles class.
- Params: 0.7–1.0 s, `expo.out`/`cubic-bezier(.16,1,.3,1)`, stagger 0.06–0.1.
- Perf: trivial.
- A11y: SplitText `aria:"auto"` keeps the label; reduced → instant.
- RTL: lines/words OK for Arabic; set `autoSplit:true` (Arabic webfonts load late → line reflow).
- Effort: S.
- Examples: ubiquitous; Fluid Glass, Terminal headlines.

**B2. Scroll-read highlight (word-by-word fill)**
- Sees: a big manifesto paragraph whose words turn from dim to full color as you scroll.
- Trigger: scroll progress of the paragraph.
- Recipe: split words; each word `opacity .2→1` (or color) with `animation-timeline: view(); animation-range: entry 20% cover 50%` and per-word delay via `--i` (SplitText `propIndex:true`); or GSAP `stagger` with `scrub`.
- Params: paragraph pinned 100–150vh or unpinned with range `cover 10%–60%`.
- Perf: CSS-only possible; up to ~150 words.
- A11y: text is readable at the dim state? Ensure dim state ≥ 3:1 contrast or complete before reading position.
- RTL: words → safe.
- Effort: S.
- Examples: landonorris.com manifesto ("REDEFINING LIMITS…", lime highlights, `shots/landonorris/sheet.jpg` s02–s03) · terminal-industries.com feature copy fading grey→black (`shots/terminal/sheet.jpg` s09–s12).

**B3. Giant kinetic marquee (velocity-reactive)**
- Sees: oversized headline loops horizontally behind/around a portrait; speeds up or reverses with scroll velocity.
- Trigger: always + scroll velocity.
- Recipe: duplicated track, CSS `@keyframes` translateX loop; JS adds `ScrollTrigger.getVelocity()` → `timeScale` (clamped 1–4, decays 0.5 s).
- Params: 25–40 s per loop at rest; text 12–20vw.
- Perf: one composited layer per row.
- A11y: WCAG 2.2.2 → pause control or stop after 5 s when not decorative; duplicate copy `aria-hidden`.
- RTL: loop toward inline-end; Arabic display weight with generous line-height (diacritics).
- Effort: S.
- Examples: landonorris.com hero ("HOME WIN BRITISH GP", `shots/landonorris/sheet.jpg` s01).

**B4. Decode / assemble headline**
- Sees: a numeric claim assembles from scattered glyphs ("119 effects today. New one every week.").
- Trigger: pinned scroll.
- Recipe (Latin): char split, chars start with random x/y/opacity, scrub to 0. **Arabic alternative**: words fall/slide in, number rolls (odometer), or a clip-path wipe across each whole word.
- Params: 100–150vh pin; stagger by random.
- Perf: ≤ 60 chars.
- A11y: aria label on the heading; reduced → static.
- RTL: char variant forbidden for Arabic (see warning).
- Effort: S.
- Examples: madewithgsap.com (`shots/madewithgsap/sheet.jpg` s06–s09).

**B5. Blur-to-sharp word entrance**
- Sees: words resolve out of a soft blur ("Powered by A…" → "AI").
- Trigger: enter/scroll.
- Recipe: words `filter: blur(12px); opacity:0 → blur(0); 1`, stagger 0.05.
- Params: 0.6 s, `power2.out`.
- Perf: blur repaints → only on ≤ 1 headline at a time.
- A11y: fine; reduced → opacity only.
- RTL: word-level → OK for Arabic.
- Effort: S.
- Examples: oryzo.ai (`shots/oryzo/sheet.jpg` s05).

**B6. 3D text ring / cylinder on scroll**
- Sees: a phrase wraps around a cylinder or circle and rotates as you scroll.
- Trigger: scroll with pin.
- Recipe: CSS 3D: each word `rotateY(i*step) translateZ(r)`, parent `rotateY` by progress; or three.js text on a curve.
- Params: `pin`, `end:"+=2000svh"`, `scrub:2` (Codrops tutorial).
- Perf: ≤ 30 words in CSS 3D.
- A11y: real heading elsewhere or `aria-label`.
- RTL: per-word only for Arabic; reverse rotation direction.
- Effort: M.
- Examples: https://tympanus.net/codrops/2025/11/04/creating-3d-scroll-driven-text-animations-with-css-and-gsap/.

**B7. Signature / stroke draw**
- Sees: a handwritten signature or path draws itself over a photo.
- Trigger: load or enter.
- Recipe: SVG path `stroke-dasharray = length`, `stroke-dashoffset` length→0 (CSS) or GSAP DrawSVG (free).
- Params: 1.2–2 s, `power1.inOut`.
- Perf: trivial.
- A11y: decorative → `aria-hidden`.
- RTL: Arabic calligraphy signature draws right→left (author the path in writing order).
- Effort: S.
- Examples: landonorris.com (lime signature over portrait, `shots/landonorris/sheet.jpg` s01–s02).

**B8. Giant wordmark footer with dither/scanline fill**
- Sees: brand name fills the footer edge to edge, textured with halftone/scanlines that shimmer or react to cursor.
- Trigger: enter + pointer.
- Recipe: SVG text/wordmark as mask over a small shader (dither/noise) or CSS `repeating-linear-gradient` scanlines with `background-clip:text`.
- Params: 18–30vw type; shader at DPR 1.
- Perf: shader only when in view.
- A11y: decorative; keep real footer links above.
- RTL: Arabic wordmark OK (it's a single outlined shape).
- Effort: S (CSS) / M (shader).
- Examples: Opal (`shots/opal-tadpole/sheet.jpg` s04–s12) · Codrops "Dithering Shader" (hub, 2025-06-04) · iyO "Procedural WebGL Shader Footer" (Awwwards).

### C. Image & media effects

**C1. Clip-path mask wipe / expanding window**
- Sees: an image opens from a slit/rounded window to full bleed; or a mask wipes one section into the next.
- Trigger: scroll.
- Recipe: `clip-path: inset(40% 30% round 24px) → inset(0 0 round 0)` with `animation-timeline: view(); animation-range: entry 0% cover 50%`.
- Params: 100–150vh.
- Perf: OK on a single element.
- A11y: none lost.
- RTL: start the wipe from the inline-start side.
- Effort: S.
- Examples: Fluid Glass "Mask wipe transition on scroll" https://www.awwwards.com/sites/fluid-glass · https://scroll-driven-animations.style/ ("Image Reveal Effects").

**C2. Depth collage + parallax**
- Sees: scattered photos at different sizes drift at different speeds while the background changes tone.
- Trigger: scroll.
- Recipe: absolutely placed images with `--depth` (0.2–1); `translateY(calc(var(--p) * var(--depth) * -30vh))` via scroll timeline; background color tween on section.
- Params: max offset 20–40vh; 4–8 images.
- Perf: images sized correctly; `content-visibility` outside.
- A11y: alt text; reduced → static grid.
- RTL: mirror placement.
- Effort: S.
- Examples: landonorris.com (`shots/landonorris/sheet.jpg` s04–s07, dark→olive→paper ground).

**C3. X-ray / wireframe overlay on real footage**
- Sees: a real photo/video of the customer's world gets an animated wireframe or scan layer — "this is what our system sees".
- Trigger: autoplay or scroll.
- Recipe: video + aligned SVG/Lottie/Rive line overlay (`mix-blend-mode: screen`), or a pre-composited video. Terminal: truck footage → wireframe trailers → top-down yard with tracked assets and labels ("ASSIGN TO SPOT 11").
- Params: overlay draws in 0.8–1.2 s, labels type in.
- Perf: video ≤ 2–4 MB, poster for LCP.
- A11y: pause control; captions not needed if silent but key claim stated in text.
- RTL: labels in Arabic, overlay positions mirror only if the scene does.
- Effort: M.
- Examples: terminal-industries.com (`shots/terminal/sheet.jpg` s01, s09–s12) · Apple x-ray earbud (`shots/airpods/sheet.jpg` s11–s12).

**C4. Pixel / block mosaic transition**
- Sees: one scene dissolves into the next through chunky blocks.
- Trigger: section change.
- Recipe: grid of divs (or shader with step(noise)) toggled by staggered random order, 0.6 s total.
- Params: 8×6–16×10 blocks.
- Perf: shader version cheapest.
- A11y: WCAG 2.3.1 — no rapid flashing; respect reduced motion (Lando doesn't, `shots/reduced-sheet.jpg` top-right).
- RTL: none.
- Effort: S–M.
- Examples: landonorris.com.

**C5. WebGL hover distortion / ripple on images**
- Sees: images ripple, bulge or RGB-split under the cursor; on scroll, images bend with velocity.
- Trigger: pointer / scroll velocity.
- Recipe: DOM images mirrored as planes in one fixed canvas (OGL/three), fragment shader displaces UVs by `uMouse`, `uVelocity`.
- Params: strength 0.02–0.08 UV; damping 0.1.
- Perf: one canvas for all images; skip on touch.
- A11y: images remain `<img>` with alt; canvas `aria-hidden`.
- RTL: none.
- Effort: M.
- Examples: Codrops "Animated WebGL Shaders with GSAP" (2025-10-08) and "Scroll-Revealed WebGL Gallery" (2026-02) URLs in §0.

**C6. Infinite draggable canvas of products**
- Sees: products scattered on an endless surface you drag in any direction; switch to grid view; filter morphs the field.
- Trigger: drag / wheel / filter click.
- Recipe: wrapper transformed by inertial pointer (GSAP Draggable + InertiaPlugin, both free) with modulo tiling; view switch via Flip plugin or View Transitions.
- Params: inertia throw resistance ~ 2000; tile ≥ 2× viewport.
- Perf: virtualize tiles; images lazy.
- A11y: grid view is the accessible default for keyboard/screen readers; visible "drag to explore" hint.
- RTL: none (2D field).
- Effort: M.
- Examples: palmer-dinnerware.com (`shots/palmer/sheet.jpg`; "Draggable canvas products gallery", "Canvas experience to grid view switch") · Codrops "Palmer's Draggable Product Grid" (hub, 2025-09-01).

### D. 3D / WebGL objects

**D1. Hero product in 3D with scroll choreography** — see A2; adds lighting/material moments (cork texture turning, rim light). Effort L. Examples: oryzo.ai.

**D2. 360° configurator / color switch**
- Sees: rotate the product, pick a colorway; the gallery re-renders in that color.
- Trigger: drag + click.
- Recipe: `<model-viewer>` or three.js + OrbitControls (damping), materials swapped by variant; static render slider for non-WebGL fallback.
- Params: auto-rotate 0.3 rad/s until interaction; color change crossfade 0.3 s.
- Perf: one model ≤ 3 MB; KTX2 textures.
- A11y: variant buttons are real `<button aria-pressed>`; rotation not required to buy.
- RTL: panel on inline-start/end flips.
- Effort: M–L.
- Examples: iyO store (case study) · Messenger "Character Configuration" (Awwwards).

**D3. Particle field that forms a meaningful shape**
- Sees: tens of thousands of particles drifting into the product, a logo or a physical pattern (Chladni sound figures for an audio device).
- Trigger: scroll / time / pointer.
- Recipe: GPGPU (FBO ping-pong) positions; target positions sampled from a mesh/SVG; `uProgress` blends noise→target.
- Params: 30k–250k particles desktop, ¼ on low tier; DPR ≤ 1.5.
- Perf: tiered quality (iyO), pause off-screen.
- A11y: decorative; the claim is in DOM text beside it ("We make agentic computers you can talk to").
- RTL: none.
- Effort: L.
- Examples: iyo.ai (`shots/iyo/sheet.jpg`) · Oryzo footer particles (Awwwards).

**D4. Render-style switch (photoreal ↔ blueprint line art)**
- Sees: the 3D object flips into technical line drawing with callouts, then back.
- Trigger: scroll section boundary.
- Recipe: edges/hidden-line shader or `EdgesGeometry` overlay, crossfade material uniforms; callout lines are DOM/SVG anchored to projected 3D points.
- Params: switch 0.6 s; callouts stagger 0.05.
- Perf: same scene, two materials.
- A11y: callout text real DOM.
- RTL: callouts flip side.
- Effort: M (with existing model).
- Examples: animejs.com (`shots/animejs/sheet.jpg` s02→s03–s07).

**D5. Low-poly / toy 3D world as navigation** — character walks between sections (Messenger, Bruno Simon). Effort L; only for brands whose product *is* play. Examples: https://www.awwwards.com/sites/messenger.

### E. Cursor & hover physics

**E1. Magnetic CTA + custom cursor label**
- Sees: buttons pull toward the cursor; cursor shows a word ("Drag", "Play").
- Trigger: pointer within 80–120px.
- Recipe: `gsap.quickTo(btn,"x",{duration:.4,ease:"power3"})` with offset × 0.3; cursor label only over specific targets, native cursor kept.
- Perf: rAF-throttled pointer handler.
- A11y: off on `(pointer: coarse)` and reduced motion; never hide the native cursor globally.
- RTL: none.
- Effort: S.
- Examples: common on SOTD agency sites (Fluid Glass, Palmer "Drag to explore" hint `shots/palmer/sheet.jpg`).

**E2. Image / object trail behind the cursor**
- Sees: product images or brand objects spawn along the pointer path and fall with gravity.
- Trigger: pointer move.
- Recipe: pool of 10–20 elements recycled; GSAP physics2D or simple velocity integration.
- Params: spawn every 80–120px of travel; life 0.8–1.2 s.
- Perf: pooled DOM.
- A11y: decorative, off on touch/reduced.
- RTL: none.
- Effort: S.
- Examples: Codrops "Gravity-Based Mouse Trail with GSAP" (hub, 2026-05-20).

**E3. Physics-dropped cards / tags**
- Sees: feature tags fall into a container and pile up; you can fling them.
- Trigger: enter viewport + drag.
- Recipe: Matter.js bodies synced to DOM transforms (madewithgsap loads `matter-js@0.20.0`).
- Params: 6–15 bodies; restitution 0.3–0.5.
- Perf: stop engine when out of view.
- A11y: same items listed as plain text.
- RTL: Arabic labels fine (word-level).
- Effort: S–M.
- Examples: madewithgsap.com (`shots/madewithgsap/sheet.jpg` s10 card + probe).

**E4. 3D tilt cards with light sheen**
- Sees: cards tilt toward the pointer with a moving highlight.
- Recipe: `rotateX/rotateY` ±8° from pointer, radial-gradient sheen via CSS vars.
- Effort: S. Examples: Codrops "Interactive 3D Cards in Webflow with Three.js" (hub, 2025-05-31). Off on touch.

### F. Interactive toys & configurators (the "play with it" section)

**F1. Live value calculator**
- Sees: visitor types their own numbers (gates, shifts, wage) and a big savings figure updates live with category breakdown → CTA.
- Trigger: input.
- Recipe: real `<form>` inputs/sliders; number tween 0.4 s on change (`gsap.to(obj,{val, onUpdate})` or `Intl.NumberFormat`); the email ask comes *after* the number.
- Perf: trivial.
- A11y: labelled inputs, result in `aria-live="polite"`.
- RTL: Arabic-Indic digits optional; currency placement per locale.
- Effort: S–M (formula must be defensible).
- Examples: terminal-industries.com "What's your yard costing you?" (`shots/terminal/sheet.jpg` s06–s07).

**F2. Product UI rebuilt live in the DOM**
- Sees: the actual product interface, crisp at any zoom, with micro-simulations (a message typed, an issue moving columns, a diff appearing).
- Trigger: enter view; loops gently.
- Recipe: HTML/CSS recreation (not screenshots), WAAPI sequences per vignette, IO to start/stop.
- Params: each vignette 4–8 s loop with pause control.
- Perf: no canvas; pause off-screen.
- A11y: vignette `aria-hidden`, a sentence describes it; pause.
- RTL: rebuild the UI in RTL — a strong signal for Arabic audiences.
- Effort: M.
- Examples: linear.app (`shots/linear/sheet.jpg` s04–s09).

**F3. Live code / API playground stage**
- Sees: a fixed circular "stage" where each section runs a different live demo next to its code snippet.
- Recipe: one stage element, sections swap the running demo via ScrollTrigger `onEnter`.
- Effort: M. Examples: animejs.com (`shots/animejs/sheet.jpg` s09–s12). For non-dev businesses the equivalent is "try the product" (A/B toggle, before/after slider).

**F4. State-machine illustrations (Rive)**
- Sees: illustrations that react: a card unfolds when scrolled into, a pipeline assembles, an agent flow runs on click.
- Recipe: Rive runtime (WASM) with state-machine inputs driven by ScrollTrigger progress / clicks; Lottie/dotLottie for simpler linear clips.
- Params: one Rive canvas per viewport; inputs as numbers 0–100 for scroll.
- Perf: Razorpay shipped 100+ triggers stay fast thanks to WASM runtime (case study); still lazy-init per section.
- A11y: text equivalent beside; pause loops.
- RTL: author mirrored artboards or flip with `scaleX(-1)` only when no text inside.
- Effort: M (needs Rive design).
- Examples: https://www.awwwards.com/razorpay-sprint26-the-future-of-payments.html · Lando (Rive runtime detected in probe).

**F5. Before/after or "drag the claim" slider**
- Sees: drag a handle to compare without/with the product.
- Recipe: `clip-path: inset(0 calc(100% - var(--x)) 0 0)` + `<input type="range">` for keyboard.
- Effort: S. RTL: handle starts from the right. (Generic, no single award example; pairs with C1.)

### G. Transitions between sections

**G1. Ground/theme shift per section**
- Sees: page background and text color glide between brand color, dark and paper as sections enter.
- Recipe: CSS vars on `<body>` set by IO or `animation-timeline: view()` on each section; transition 0.6 s.
- Effort: S. Examples: landonorris.com (lime loader → dark → olive → paper → dark, `shots/landonorris/sheet.jpg`) · oryzo.ai (rainbow "AI" glow frame appears only for the AI claim, `shots/oryzo/sheet.jpg` s08–s10).

**G2. Shaped section edges / notched panels**
- Sees: sections and cards with custom notches, tabs or arcs (not rectangles), sometimes clip-animated on enter.
- Recipe: SVG `clip-path: path()` or `mask` per breakpoint; animate inset on enter.
- Effort: S. Examples: terminal-industries.com (notched cards and section edge, `shots/terminal/sheet.jpg` s03, s06–s07) · Codrops "On Scroll Clipped Sections" (hub).

**G3. Curtain / slide-over**
- Sees: next section slides over the pinned previous one (or previous scales down behind).
- Recipe: previous `position:sticky; top:0`, next has higher z-index and its own background; optional scale 1→0.95 on previous via scroll timeline.
- Effort: S. Examples: https://scroll-driven-animations.style/ ("Cover Card to Fixed Header"); common across SOTDs.

**G4. Shared-element transitions (gallery → detail, grid ↔ canvas)**
- Sees: a thumbnail morphs into the hero of the next view instead of a page cut.
- Recipe: View Transitions API — same-document `document.startViewTransition()` (Baseline since 2025-10-14), cross-document `@view-transition { navigation: auto }` (Chrome 126+); `view-transition-name` on the shared image; GSAP Flip as fallback.
- Params: 0.4–0.6 s, `cubic-bezier(.2,.8,.2,1)`.
- Perf: snapshot-based, cheap.
- A11y: reduced → `::view-transition-group(*){animation:none}`.
- RTL: slide directions flip.
- Effort: S.
- Examples: Palmer (view-transition CSS detected, "Canvas experience to grid view switch") · linear.app (view-transition CSS detected).

### H. Data & number reveals

**H1. Paired big-number comparison**
- Sees: two oversized figures ("2x more", "4x more") with thin rules, counting up once.
- Recipe: IO once → tween 0→value 1.2 s `power3.out`; final value server-rendered in HTML (so no-JS and screen readers see the true number).
- Params: count only numbers ≥ 10 or multipliers; never count currency below 100.
- Effort: S. RTL: digits per locale, unit position per Arabic grammar.
- Examples: apple.com/airpods-pro (`shots/airpods/sheet.jpg` s06–s07).

**H2. Path-drawn data / route line**
- Sees: a route, timeline or trend line draws itself, with labels popping at nodes.
- Recipe: SVG path DrawSVG (free) scrubbed by scroll; node labels via `stagger` at path progress points (`MotionPathPlugin.getRelativePosition`).
- Effort: S–M. RTL: draw right→left for timelines.
- Examples: terminal-industries.com route lines with labels (`shots/terminal/sheet.jpg` s12).

**H3. Odometer roll** — digits as vertical reels (`translateY(-n*1em)`), good Arabic alternative to char-scramble for numbers. Effort S.

### I. Ambient & generative backgrounds

**I1. Animated shader gradient / aura**
- Sees: slow living color field or an edge glow that signals a mode ("AI").
- Recipe: small fragment shader (noise-warped gradient) at DPR 0.5–1, or CSS `@property` animated conic/radial gradients.
- Perf: shader paused off-screen; CSS version for mobile.
- A11y: motion slow (< 0.1 Hz), pause control if prominent.
- Effort: S–M. Examples: oryzo.ai glow frame (`shots/oryzo/sheet.jpg` s08–s10) · Codrops "Animated WebGL Shaders with GSAP" (hub).

**I2. Topographic / contour line field**
- Sees: faint contour lines across sections, subtly shifting.
- Recipe: static SVG or canvas noise isolines; slow parallax.
- Effort: S. Examples: landonorris.com backgrounds (`shots/landonorris/sheet.jpg` s04–s09).

**I3. Grain / noise overlay** — 2–4% opacity animated noise texture over imagery for a film feel (iyO's grain, `shots/iyo/sheet.jpg`). Effort S. Use a static PNG with `steps()` jitter, not a full-screen shader, on mobile.

**I4. Interactive footer field** — particles/shader that react to cursor at the very end (Oryzo "Footer Interactive Particles", iyO "Procedural WebGL Shader Footer"). Reward for reaching the bottom; Effort M; lazy-loaded.

---

## 3. Section-variety rules (what the award sites do between adjacent sections)

Observed across the captured sheets:
1. **Alternate pinned and free-flowing.** Terminal: pinned video hero → normal logo wall → normal cards → calculator → sticky feature list (`shots/terminal/sheet.jpg`). Never two long pins back to back.
2. **Change the ground.** Lando goes lime → dark → olive → paper → black; Apple goes white → photo-black → grey (`shots/landonorris`, `shots/airpods`). Adjacent sections differ in background value or hue.
3. **Change the scale.** A giant-type section is followed by a dense grid/collage, then a single object (Lando: manifesto → collage → ON/OFF TRACK split → helmet grid).
4. **Change the verb.** Scroll-watch → hover → drag → type → click (Terminal adds typing in the calculator; Palmer is drag; Anime.js is watch then read code). At most two consecutive "watch" sections.
5. **Change the medium.** Photo → 3D → product UI → video → data (Terminal: video → photo cards → numbers → wireframe footage). Same medium twice in a row only if the motion idea differs.
6. **One motion idea per section**, stated in a sentence ("the coaster turns to show its depth"). If you can't name it, it's decoration.
7. **One through-line object or motif** carries continuity so variety doesn't feel random (Oryzo coaster; Anime.js engine; Lando's lime + signature).
8. **Heavy/light rhythm.** After a WebGL or 300vh pin, give a calm, fast-reading section (logos, testimonial, plain copy).
9. **Change the layout axis.** Centered → split → horizontal track → grid → full-bleed. Two identical layouts in a row read as a template.
10. **Motion carries the claim.** Each mechanism shows the specific promise of that section (x-ray = "we see your yard"; exploded view = "here's what's inside"; calculator = "here's your number").

## 4. Slop patterns (motion that makes a page feel cheap)

1. The same fade-up (0.6 s, 40px) on every block: "AOS everywhere".
2. Char-split headings in Arabic (letters disconnect — `arabic-split/1300x620-00.png`), letter-by-letter typewriters, Latin "scramble" glyphs in an Arabic page.
3. Scroll hijacking: wheel → virtual scroll with long inertia, broken Space/PageDown/anchors; smooth-scroll lag on touch.
4. Pins that last 300–600vh where nothing changes for a full viewport; no progress indicator.
5. Parallax on everything at mismatched speeds; elements drifting off their baseline.
6. A 3D model that just spins in a hero with no story beat (the object has to *do* something per section).
7. Generic purple/blue gradient blobs and glassmorphism cards as "motion".
8. Loaders > 1.5 s with % counters before any content; LCP hidden behind an intro (Revoltosa capture stalled on a red loader: `shots/revoltosa/sheet.jpg`).
9. Infinite marquees and looping videos without a pause button (WCAG 2.2.2), autoplay with sound.
10. Counting up tiny numbers ("3 clients") or prices; numbers that show 0 to no-JS/screen readers.
11. Custom cursor that replaces the native one and lags behind it.
12. Bouncy/elastic easing on serious B2B/finance; one easing for everything.
13. Ignoring reduced motion, or "respecting" it by deleting content.
14. Janky properties: animating width/height/top, big `filter: blur()` layers, multiple WebGL canvases each with their own render loop.
15. Screenshot-of-the-app in a tilted mockup instead of a real (or rebuilt) interface.

## 5. Impact-per-effort top 12

| Rank | Mechanism | Impact | Effort | Why it ranks |
|---|---|---|---|---|
| 1 | A1 Pinned stage with phase map (CSS sticky + scroll timeline / ScrollTrigger) | very high | M | The single container behind most award "wow"; works with images only |
| 2 | B2 Scroll-read word highlight | high | S | CSS-only, Arabic-safe (words), turns copy into motion |
| 3 | F1 Live value calculator | very high (conversion) | S–M | The visitor's own number is the strongest proof; Terminal |
| 4 | C1 Clip-path mask wipe / expanding window | high | S | Cinematic entrance for any photo; one CSS rule |
| 5 | G1 Ground/theme shift per section | high | S | Instant section variety and rhythm |
| 6 | A3 Frame-sequence / video scrub of the product | very high | M | Apple/More Nutrition effect with renders or a phone video, no WebGL |
| 7 | B1 Masked line rise (words/lines) | medium-high | S | Premium baseline typography, RTL-safe |
| 8 | F2 Product UI rebuilt in DOM with micro-sims | high (SaaS) | M | Linear's credibility move; crisp, RTL-able |
| 9 | C3 X-ray / wireframe overlay on real footage | high | M | Shows "what our system sees" for any operational business |
| 10 | G4 View Transitions for grid→detail | medium-high | S | Baseline now; app-like feel for free |
| 11 | A5 Horizontal track (RTL-aware) | medium | S–M | Catalog/process sections with a different axis |
| 12 | H1/H2 Big-number pairs + path-drawn data | medium | S | Makes claims concrete; cheap |

Next tier when budget allows (L): A2 persistent 3D hero object, A4 exploded view, D2 configurator, D3 particle shape, A7 camera walk.

## 6. Uncertainties / not verified
- Revoltosa (food) not captured (loader + cookie bar; I did not click consent). Its mechanisms are cited from Awwwards' element list only.
- Opal Tadpole URL now serves a 2026 "the table" page; the SOTY 2024 product page itself was not captured.
- Cross-document View Transitions support outside Chromium not verified here (check https://www.bram.us/2025/10/17/view-transitions-feature-explorer/).
- `letter-spacing` on Arabic also disrupts joining in some engines — not tested here; avoid it on Arabic text.
- Library sizes (GSAP ≈ 45 KB gz core+ScrollTrigger, three.js ≥ 150 KB gz) are working estimates, not measured this session.
- Probe flags are lower bounds (bundled libs invisible on `window`).
