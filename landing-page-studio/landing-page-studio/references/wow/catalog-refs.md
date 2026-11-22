# Section-level "wow": variety principles + 24 mechanisms ranked by impact per effort

Distilled (2026-10-05) from a section-by-section study of six public, motion-heavy sites — rylo.com, trajectory.ai,
weaveos.com, leoparpeix.com, corndel.com, koyeb.com — captured frame by frame. Site names are attribution for where
each mechanism was observed; the recipes below are generic re-implementations, not the sites' code. Do not copy any
site's assets, copy or exact composition — take the mechanism, derive the content from the client's business.

## 2. Section-variety principles (what separates 5/5 sites from 2/5)

1. **One mechanism per section, never the same one twice in a row.** Trajectory's sequence is clip-expand intro → scroll-morph hero → carousel → pinned camera → auto-tabs → parallax → marquee → footer reveal. Corndel uses one glow treatment everywhere and gets 2–3/5.
2. **Rotate the trigger type, not only the visual.** Alternate load, then scrub, then pin, then time-based loop, then hover. Two scrubbed sections in a row feel the same even when they look different.
3. **Change the colour field or the physical layer at every boundary.** Rylo makes each section a sheet that overlaps the previous one, with a big radius, a negative margin and the outgoing sheet dimmed. Trajectory and Koyeb alternate cream and navy, or light and dark. Leo alternates 3D world and flat editorial.
4. **Change scale deliberately.** Full-bleed, then inset card, then giant type, then dense grid, then a single object. The rhythm is wide → narrow → huge → small.
5. **Give each product idea its own visual metaphor, and make the motion carry the claim.** Weave's router literally turns grey prompt ribbons into orange model ribbons. Rylo's caption bubble crosses from the "they talk" card to the "you read" card. Trajectory's plane flies out of the hero ("in motion").
6. **Keep one cohesive thread so variety does not fragment the page.** Trajectory reuses one stipple illustration style. Leo reuses one character (the bee). Rylo reuses one sheet shape and radius. Weave reuses one mascot.
7. **Make 1–2 hero moments expensive and keep the rest cheap.** Each site has at most two heavy set-pieces (WebGL, a pinned scene, video camera moves). Everything else uses CSS sticky, marquees, card reveals and path draws.
8. **Pin only when there is a sequence to tell** (three steps, before→after). Pins run 2.2–3 viewports (weave `+=2.2vh`/`+=3vh`, trajectory 300vh) and are disabled below desktop (`md:sticky`, `matchMedia(min-width:1200px)`).
9. **The footer is a scene too.** Rylo, trajectory and koyeb all stage it: reveal-from-beneath parallax, an inset card over an illustration, a giant wordmark.

---

## 3. Catalog of reusable wow mechanisms (ranked by impact per effort)

Effort: S = under half a day in CSS/IO, M = 1–2 days, possibly GSAP, L = 3+ days, WebGL or custom assets.
Recipes are stack-agnostic first, then GSAP/WebGL if needed.
For RTL: mirror x-axes with `--dir: 1 | -1` (`html[dir=rtl] {--dir:-1}`) and multiply every horizontal translate by it. Use logical properties (`inset-inline-start`, `margin-inline`). Never mirror numbers, logos or code.

| Rank | Mechanism | Impact | Effort | Sites |
|---|---|---|---|---|
| 1 | Sheet-over-sheet stacking + outgoing dim | 5 | S | rylo (all sections) |
| 2 | Hero scroll-morph (full-bleed → inset card, headline re-layout, object exits) | 5 | M | trajectory, leo |
| 3 | Pinned 3-step story with snapped "camera" moves over one big visual | 5 | M | trajectory, weave |
| 4 | Process-metaphor machine (inputs transform into outputs, looping) | 5 | M–L | weave router, rylo talk→read |
| 5 | Char/word fill-reveal over a dim copy | 4 | S | leo, (rylo variant) |
| 6 | Masked line reveal (SplitText lines, yPercent 110→0) | 3 | S | leo, corndel (lib present) |
| 7 | Grid-cell intro that expands into the hero | 5 | M | trajectory |
| 8 | Card pair reveal from opposite sides (scrub) | 3 | S | rylo |
| 9 | Scroll-direction-aware marquee | 3 | S | rylo; plain marquees on koyeb, corndel, weave, trajectory |
| 10 | Path draw on enter (line across a photo or diagram) | 3 | S | rylo, weave chart |
| 11 | Particles travelling along diagram paths (canvas 2D) | 4 | M | weave |
| 12 | Auto-advancing tabs with dwell bar + per-tab Lottie/video | 4 | M | rylo, trajectory, koyeb |
| 13 | Scroll-spy list with expanding item + swapped image (sticky media) | 3 | S | corndel, rylo |
| 14 | Typewriter cycling keyword in the headline | 3 | S | koyeb |
| 15 | Footer reveal-from-beneath + giant wordmark | 3 | S | rylo, trajectory, weave, leo |
| 16 | Hover char-roll buttons | 2 | S | rylo, leo (AgencyLink) |
| 17 | Ambient gradient-video or "breathing" aura texture | 3 | S | corndel, koyeb |
| 18 | Nav morph (full bar → compact floating pill) | 2 | S | trajectory |
| 19 | Mascot or character that roams across sections (cursor/click) | 5 | L | leo (bee), weave (mascot, static) |
| 20 | Fixed WebGL world with DOM "windows" | 5 | L | leo |
| 21 | Shader object in the hero with a scroll exit path | 4 | L | trajectory (paper plane) |
| 22 | Parallax project columns with neighbour "peeks" | 3 | M | leo |
| 23 | Ownable shape language (asymmetric radius / notched corner) applied to frames | 2 | S | corndel, koyeb footer notch |
| 24 | Word-cycling card (scramble between roles) | 2 | S | leo |

### Mechanism details

**1. Sheet-over-sheet stacking + outgoing dim** (rylo `section-parallax`)
- *User sees:* each new section is a rounded sheet sliding over the last one. The covered sheet sinks slightly and darkens.
- *Trigger:* scroll-scrub.
- *Recipe (CSS):* sections get `position:relative; z-index:auto-incrementing; border-radius: var(--r-huge) var(--r-huge) 0 0; margin-top: calc(-1*var(--overlap))` (rylo uses `clamp(2.5rem,1.48rem+5.1vw,6.07rem)`). For the dim, put an `::after` overlay on each section with `animation: dim linear both; animation-timeline: view(); animation-range: exit 0% exit 100%`, keyframes `to{opacity:.75}` (black, i.e. rylo's opacity .25 for content), plus `translate: 0 20vh` on the inner wrapper with the same range.
- *GSAP:* `gsap.to(inner,{y:"20vh",ease:"none",scrollTrigger:{trigger:sec,start:sec.offsetHeight>innerHeight?"bottom bottom":"top top",end:"bottom top",scrub:true}})` + `to(overlay,{opacity:.25})`.
- *Perf/a11y:* transform/opacity only. Use the reduced-motion media query to drop the translate and keep the overlap. No CLS, because margins are static. On mobile, keep the overlap and shrink the radius.
- *RTL:* none needed.

**2. Hero scroll-morph** (trajectory `HeroSection`)
- *User sees:* the full-bleed hero shrinks into an inset rounded card, staggered headline lines slide together into one line, the hero object flies off along a path, and the CTA fades.
- *Trigger:* scrub, from hero top to hero bottom.
- *Recipe:* a hero wrapper with `animation-timeline: view(); animation-range: exit 0% exit 100%` animating `clip-path: inset(0 0 0 0 round 0)` to `inset(2.5rem round 2.5rem)` (trajectory: inset 0→40px over the first 50%). Line 2 gets `translate: calc(var(--dir)*-Xpx) 0`. The object gets `offset-path`/`translate`, with endpoints measured on resize. CTA: `opacity [0,.5]→[1,0]`, `y 0→250px`.
- *Motion/GSAP:* `useScroll({target,offset:["start start","end start"]})` + `useTransform`, or a ScrollTrigger timeline with `scrub:true`.
- *Perf/a11y:* animate `clip-path` (composited in Chromium) rather than width/height. Under reduced motion, show the end state statically. On mobile, use a smaller inset and skip the object path (trajectory switches values when `!isDesktop`).
- *RTL:* mirror the headline offsets and the flight direction with `--dir`.

**3. Pinned 3-step story with snapped camera** (trajectory `VisionSection`, weave `QualityScrollScene`/router)
- *User sees:* the section freezes. Left: steps 1/2/3 with a progress rule. Right: a big panel whose "camera" glides to a new subject at each step.
- *Trigger:* pin, with step-snapped transitions (not scrubbed frames).
- *Recipe (CSS + IO):* outer `height:300vh`, inner `position:sticky; top:0; height:100vh`. Compute `step = min(2, floor(3*progress))` from scroll, either with a ScrollTimeline or by reading `getBoundingClientRect` on scroll in rAF. Set `data-step`. The visual is ONE oversized image or looping video inside a `transform: translate(var(--x),var(--y)) scale(var(--s))` wrapper, with values per step, `transition: transform .9s cubic-bezier(.4,0,.2,1)`. The step text crossfades (`opacity`, `translateY ±24px`).
- *GSAP:* `scrollTrigger:{pin:true, start:"top <navH>", end:"+=3*innerHeight", scrub:.35, snap:{snapTo:[0,.5,1], duration:{min:.25,max:.7}}}`.
- *Perf/a11y:* load the video only when within 400px (`preload="none"` + IO). Under reduced motion, show a poster with no transition. Below md, drop the pin and auto-advance every 5s or stack the steps. Steps must be readable without the pin.
- *RTL:* put the text column on the right with logical grid placement. Mirror camera x targets.

**4. Process-metaphor machine** (weave router, rylo "They talk / You read")
- *User sees:* raw inputs (labelled grey ribbons, waveform, tickets) enter a device or seam and leave transformed (orange ribbons with model and cost, a text bubble). It loops continuously, and scroll repositions the device.
- *Trigger:* time loop, plus scroll for the staging.
- *Recipe (stack-agnostic):* SVG with `<path>` ribbons and `<textPath>` labels. Animate `stroke-dashoffset` and `startOffset` with CSS keyframes. Switch the colour at the device's midpoint with two masked copies, or by animating ribbon segments behind a clip. Cheapest version: a pre-rendered looping WebM/Lottie of the machine, with only the staging (position, scale, pitch) driven by scroll.
- *WebGL:* three.js line-art puck with ribbon meshes (weave). Scroll timeline calls `setPitch(0→1)` and `setParallax(1→0)` and FLIPs the canvas toward a target rect (x/y/scale from `getBoundingClientRect` centres).
- *Perf/a11y:* pause when off-screen (IO). Under reduced motion, show a single static frame mid-transformation. Keep the labels as real text for screen readers next to the graphic.
- *RTL:* flow direction is meaningful: inputs should enter from the reading-start side (right in RTL). Mirror the path, not the text.

**5. Char fill-reveal over a dim copy** (leo `webglSection`)
- *User sees:* a giant manifesto shown faint, then filled in char by char as you scroll.
- *Trigger:* scrub.
- *Recipe:* two stacked copies of the text, base `opacity:.2–.3` and reveal on top. Split the reveal layer into spans (`Intl.Segmenter` with `granularity:'grapheme'`, or words for Arabic). With CSS only: each span gets `animation: fill linear both; animation-timeline: view(); animation-range: entry calc(var(--i)*…)` and so on. Simpler: one `--p` custom property set from scroll, and each span uses `opacity: clamp(0, (var(--p)*N - var(--i)), 1)`.
- *GSAP:* `gsap.to(chars,{opacity:1,stagger:.02,ease:"none",scrollTrigger:{trigger,start:"top 75%",end:"bottom 40%",scrub:true}})`.
- *Perf/a11y:* `aria-label` holds the full sentence and the spans are `aria-hidden`. Under reduced motion, show the full text. Fine on mobile.
- *RTL:* **never split Arabic into characters**, because it breaks letter joining. Split by word only. The order is logical, so a stagger by index already runs right-to-left visually.

**6. Masked line reveal** (leo SplitText)
- *Recipe:* SplitText `{type:"lines", mask:"lines", autoSplit:true}`, `from(lines,{yPercent:110, duration:1.125, ease:CustomEase "0.4,0,0,1", stagger:.08})` on enter (`once`). Without GSAP: wrap lines manually or use `text-wrap: balance` blocks with `overflow:clip` and `translate:0 110%` → 0 on IO.
- *Perf:* re-split after fonts load (`document.fonts.ready`; SplitText warns about this).
- *RTL:* line splitting is safe in Arabic. Word or char splitting is not (see 5).
- *Effort:* S. *Impact:* 3.

**7. Grid-cell intro expanding into the hero** (trajectory)
- *User sees:* thin grid lines draw, the wordmark appears in one cell, and the cell grows to fill the screen, revealing the hero art.
- *Trigger:* load, ~3s total.
- *Recipe:* an overlay of absolutely positioned hairlines (`scaleX/scaleY 0→1`, staggered). The hero gets `clip-path: inset(top right bottom left)` set to that cell's rect, then transitions to `inset(0)` over ~.9s `cubic-bezier(.65,0,0,1)`. Remove the overlay after.
- *Perf/a11y:* never block the LCP image: render it underneath from the first paint and only clip it. Keep it under 2s and play it once per session (`sessionStorage`, in try/catch). Under reduced motion, skip it. Respect CLS by not reflowing.
- *Effort:* M. *Impact:* 5.

**8. Card pair from opposite sides** (rylo `card-reveal`)
- *Recipe:* `from(left,{xPercent:-50*dir}), from(right,{xPercent:50*dir})`, `ease:"power4.out"`, `scrub`, `start:"top bottom", end:"top 75%"`. In CSS: `animation-timeline:view(); animation-range: entry 0% entry 60%`.
- *Effort:* S. *Impact:* 3.

**9. Scroll-direction-aware marquee** (rylo `scroll-marquee`)
- *Recipe:* clone the list so it covers 2× the width. Use a CSS `@keyframes` loop with `animation-direction` flipped by a class on scroll direction, plus an additional `translate` driven by scroll progress (±5vw). Speed scales with viewport (rylo: ×.25 under 479px, ×.5 under 991px).
- *A11y:* clones get `aria-hidden`. Pause on hover/focus (corndel). Under reduced motion, show a static row.
- *RTL:* reverse the base direction.
- *Effort:* S. *Impact:* 3.

**10. Path draw on enter**
- *Recipe:* SVG path with `pathLength="1"`, `stroke-dasharray:1; stroke-dashoffset:1 → 0` on IO at `top 75%`, once (rylo). Scrub variant: `animation-timeline:view()`.
- *RTL:* mirror the SVG (`transform:scaleX(var(--dir))`) when the path has a reading direction.
- *Effort:* S. *Impact:* 3.

**11. Particles along diagram paths** (weave)
- *Recipe:* canvas 2D sized to DPR. Sample each SVG path into roughly 400 points with `getPointAtLength`. For each dot, keep `{path, pos, dir, speed(±jitter), size, color, alpha}`, advance `pos` with wraparound, and draw `arc()`. Run the rAF loop only while in view (IO with amount .1). The SVG lines and labels stay in the DOM.
- *Perf:* 100–300 dots is cheap. Under reduced motion, draw static dots.
- *Effort:* M. *Impact:* 4.

**12. Auto-advancing tabs + dwell bar + per-tab media**
- *Recipe:* tab list where the active tab shows a bar with `animation: dwell 7–10s linear forwards` (`scaleX 0→1`). On `animationend`, advance. Pause on hover/focus and when off-screen. Each tab lazy-loads its Lottie/video (rylo loads lottie only when the tab is active).
- *A11y:* real `role=tablist`, keyboard control, a pause button. Under reduced motion, no auto-advance and media shows its last frame.
- *Effort:* M. *Impact:* 4.

**13. Scroll-spy list + sticky media**
- *Recipe:* list items are the scroll anchors (one IO per item with `rootMargin:"-45% 0px -45% 0px"`). The active item expands (`grid-template-rows: 0fr→1fr`) and gets an indicator. A sticky image frame crossfades to that item's image.
- *Effort:* S. *Impact:* 3.

**14. Typewriter keyword cycle**
- *Recipe:* an async loop that types per char, holds about 5× the type delay, deletes, then moves to the next word. Add a blinking caret (`blink 1s steps`). Reserve width (`min-inline-size` = the longest word) to avoid CLS. Use `aria-live="off"` and a static sr-only full phrase.
- *RTL:* Arabic typing by grapheme works, but Arabic shaping changes as letters are added. Prefer word-level swap with a mask slide in Arabic.
- *Effort:* S. *Impact:* 3.

**15. Footer reveal-from-beneath**
- *Recipe:* footer inner `translate: 0 -25%` → 0 and a dim overlay fading out, over the footer's entry (`animation-range: entry 0% entry 100%`). End with a giant wordmark at about 20vw.
- *Effort:* S. *Impact:* 3.

**16. Hover char-roll**
- *Recipe:* each char is `display:inline-block; text-shadow:0 1.3em currentColor; transition: translate .6s var(--ease); transition-delay: calc(var(--i)*10ms)` and goes to `translate:0 -100%` on hover/focus-visible, inside `overflow:clip`.
- *RTL:* roll words, not chars, in Arabic.
- *Effort:* S. *Impact:* 2.

**17. Ambient gradient-video / breathing aura**
- *Recipe:* an 80–350KB looping muted MP4/WebM of liquid gradient inside cards (corndel), or a blurred blob with `scale 1→1.03` for 4.5s infinite. Pause off-screen. Under reduced motion, use a poster frame.
- *Effort:* S. *Impact:* 3.

**18. Nav morph**
- *Recipe:* after the hero (IO sentinel), switch to a centered pill (`max-inline-size`, radius, `backdrop-filter`) with a 300ms transition.
- *Effort:* S. *Impact:* 2.

**19. Roaming character** (leo bee, weave mascot)
- *Recipe:* cheapest is a transparent WebM/Lottie/Rive character in a fixed layer that eases toward anchors per section (IO), follows the cursor with a lerp of about .08, and reacts to click. Full version is a GLB in a fixed three.js canvas.
- *A11y/perf:* decorative (`aria-hidden`), pause off-tab, hidden on coarse pointers, disabled under reduced motion.
- *Effort:* L. *Impact:* 5 (memorability).

**20. Fixed WebGL world with DOM windows** (leo)
- *Recipe:* one fixed full-screen canvas. Sections are either opaque sheets or transparent "windows" where the 3D scene shows through. The camera path is keyed to scroll. Use KTX2 textures, Draco GLB, and a loader with a progress ring. Keep Lenis stopped until assets are ready.
- *Perf:* heavy (multiple MB). Needs a mobile fallback (pre-rendered video or stills).
- *Effort:* L. *Impact:* 5.

**21. Shader hero object with scroll exit** (trajectory)
- *Recipe:* small raw WebGL or OGL scene in the hero (one object, a trail), pointer tilt, and a scroll-driven exit path. Handle `webglcontextlost` by falling back to an image.
- *Effort:* L. *Impact:* 4.

**22. Parallax project columns with peeks** (leo)
- *Recipe:* a three-column grid `[narrow | wide | narrow]`. Side columns show crops of the previous and next items and move at ±20% speed (`translate` via `view()` timeline). The centre item is the focus.
- *Effort:* M. *Impact:* 3.

**23. Ownable shape language**
- *Recipe:* one signature radius or notch (corndel `30px 6px 30px 30px`, koyeb notched footer) applied to every media frame and card, with a glow (`box-shadow: 0 0 8px 4px coral, 0 0 16px 8px sky`) reserved for the active state.
- *RTL:* swap the corner with logical radius properties (`border-start-end-radius`).
- *Effort:* S. *Impact:* 2, but it is what makes the other mechanisms feel owned.

**24. Word-cycling card**
- *Recipe:* a small card that rolls between 2–3 role words every ~2.5s (scramble or roll), then becomes a thumbnail of the hero scene.
- *Effort:* S. *Impact:* 2.

### Cross-cutting implementation notes
- **Smooth scroll:** rylo and leo use Lenis (rylo: `lerp .165`, `wheelMultiplier 1.25`, `autoRaf:false` driven by the GSAP ticker). Stop Lenis during modals (rylo `scroll-controller` uses `data-scroll-lock`) and during loaders (leo). Optional: native scroll plus CSS scroll-driven animations is enough for mechanisms 1, 5, 8, 10 and 15.
- **Breakpoint gating:** weave wraps every pinned scene in `gsap.matchMedia({desktop:"(min-width:1200px)"})` and reverts with `clearProps`. Trajectory uses `md:sticky` only. Rule: pins and 3D are desktop-only. Mobile gets stacked steps or auto-advance.
- **Reduced motion:** rylo gates entrance animations with `motion-safe:`, trajectory uses `useReducedMotion` (poster, duration 0), and lottie jumps to its last frame. Every mechanism needs an end-state fallback.
- **Lazy heavy media:** video `preload="none"` plus an IO margin of 400px (trajectory). Lottie is fetched when its tab is active (rylo). Canvas loops pause off-screen (weave).
- **Easing vocabulary seen:** `cubic-bezier(.65,0,0,1)`, `cubic-bezier(.625,.05,0,1)`, `cubic-bezier(.4,0,.2,1)`, CustomEase `0.4,0,0,1`, `power4.out`, `easeInOutCubic`. Long ease-out curves give the premium feel. Scrub smoothing is `.35` (weave).
- **Browser support:** CSS `animation-timeline: view()/scroll()` is Chromium and Safari 26+. For Firefox, feature-detect (`CSS.supports('animation-timeline: view()')`) and fall back to IO classes or GSAP. Motion's `useScroll` does this automatically (the `window.ScrollTimeline` check in koyeb and trajectory).

## 4. Open questions / not verified
- Exact Lenis settings for corndel and leo, and the trajectory intro code: inferred from frames only.
- Whether the weave hero mascot moves on scroll: the hero `scrollTrigger` (`data-hero-copy`, `data-stage-row`, pitch/parallax) belongs to the router scene. Frames at 1440px showed the hero scrolling normally.
- Hover and cursor behaviours (leo bee following the cursor, rylo char-roll) were read from code and frames, not tested interactively.
- Mobile frames were not captured. Mobile behaviour is quoted from code gates only.
