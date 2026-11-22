# Phase 4 — The signature hero animation (output: `docs/landing/STORYBOARD.md`, then code)

## 1. Storyboard first
Fill `templates/STORYBOARD.md`: each beat = what appears/changes · start time · duration · easing · what it means.
Budget: **setup ≤ 0.4 s, build ≤ 1.6 s, climax at ≈ 1.6–2.0 s, rest by ≤ 2.8 s.** One idle hint, finite
(≤ 8 cycles or ≤ 12 s total; WCAG 2.2.2), then stillness. Pointer-follow parallax (fine pointers only) is allowed as
the only endless response because it only reacts to input.

Motion vocabulary — choose per concept, keep it consistent:
- **Draw then fill** (lines draw via `stroke-dashoffset` on `pathLength="1"`, then fill fades) — drafting, plans,
  charts, routes, signatures. No falling, no bouncing.
- **Assemble** (elements fly/settle) — only for the climax object, with a spring overshoot (`cubic-bezier(.34,1.5,.64,1)`).
- **Flow** (things move along a path) — logistics, money, data.
- **Reveal/mask** (clip-path from the reading start side) — documents, photography.
Only ONE object moves with physical weight: the climax. Everything else draws, fades or slides ≤ 20 px.

## 2. Engineering rules (each one cost a real defect)
1. **Final state is the base.** Write the finished picture in plain CSS; animations use `animation-fill-mode: both`
   from an empty first keyframe. No-JS and `prefers-reduced-motion: reduce` therefore show the finished object.
2. **Play when seen, not when CSS parses.** An inline script (before the hero markup) adds a class to `<html>`
   (e.g. `js`) and a CSS rule pauses the hero animations until a `data-play` attribute appears:
   `.js .stage:not([data-play]) * { animation-play-state: paused }`. An IntersectionObserver (threshold ≈ 0.45)
   sets `data-play` after `document.fonts.ready` + two `requestAnimationFrame`s. Add a 4 s fallback timer that sets
   `data-play` anyway. Without this, phones (where the object sits below the fold) see a finished picture and desktop
   users miss the first third of the build.
3. **Timings from one source.** Each element gets `style="--d: 0.84s"`; CSS uses `animation-delay: var(--d)`. Generate
   delays in code from the object's structure (row/column/order), not by hand.
4. **transform/opacity/stroke only.** Never animate layout properties. SVG elements need `transform-box: fill-box`
   + `transform-origin` for scale/rotate. Use `vector-effect: non-scaling-stroke` so lines stay crisp when scaled.
5. **Separate positioning from entrance motion.** An entrance that animates `translate` (Tailwind v4 writes
   `-translate-*` into the same `translate` property) overrides the element's positioning. Position on a wrapper,
   animate the child.
6. **No scroll listeners.** Use IntersectionObserver, CSS scroll-driven animations (`animation-timeline: view()` /
   `scroll()` inside `@supports`), or nothing.
7. **Reduced motion** — one global rule turns animations/transitions off; verify nothing stays invisible (audit.mjs).

## 3. The CTA coupling (the move that makes the hero feel alive)
The primary button must change the object — but the FORM of the coupling comes from the concept, not from a reference site.
Choose one and justify it in STORYBOARD.md: the object previews the outcome (a ghost of the next unit), the object
reacts physically (it tilts, pours, opens, lights), a value changes (a counter, a balance, a date fills), the button
itself becomes part of the object, or a connector line. A blind judge called a cold-test page "structurally derivative"
of its reference site because it reused that site's connector-wire and hero split — the concept was original, the
grammar was not.
- CSS only: `#hero:has(.cta:hover, .cta:focus-visible) .next-unit { … }` and `:has(.cta[data-state=on])` on press.
- A connector line between object and button: an absolutely positioned SVG overlay sized to the hero; JS measures the
  start point (object's edge — never the middle of the object) and the button's edge with `getBoundingClientRect`
  on mount + ResizeObserver; the path routes through the **empty gutter** between visual and text (never across
  letters — verify by sampling `document.elementsFromPoint` along the path: no h1/p/a hits). Draw it with
  `stroke-dashoffset` on hover/focus; `pointer-events: none`; hide below the breakpoint where layout stacks.
- Pair the connector with a 4–6 px under-stroke in the ground colour so near-misses read as a clean break.

## 4. Scale and placement
Pick the hero COMPOSITION from the concept, and do not default to "text on the reading-start side + object bleeding
off the end edge" (the most common default): alternatives — object centred behind the headline (text sits on it), full-bleed object
with a text panel, object under a centred headline, a horizontal strip the headline reads along, a cut-away/section
view, the object as the page's top edge. Write why the chosen composition fits the object.

- Desktop: the object is a stage — ≈ 45–55% of the viewport width, vertically centred on the text block, allowed to
  bleed off the end edge (`overflow-x: clip` on the hero, NOT `overflow: hidden`, so shadows/frames crossing the
  hero's bottom are not cut). Keep ≥ 72 px between the object's nearest line and the text column at 1280 — measure.
- Mobile: the object goes under the CTA (CTA above the fold on 360×640 is non-negotiable), full-bleed, and its story
  plays when it enters the viewport.
- Material: give the object depth without photorealism — an age/position ramp in lightness, a seeded ±1–3% tonal
  jitter, a thin contact shadow, slightly sharper corners than UI cards, one radial light falloff over the whole
  object so it reads as ONE lit object, not a grid of UI tiles.

## 5. The closing callback
The last section shows the hero object in its "after" state (a close-up crop is stronger than repeating the full
object): the story resolves. Clip and soften crop edges with a mask (`mask-image` gradients) so it reads as a
deliberate crop, not a clipping bug, and give it `pointer-events: none` + `overflow: hidden` so it never covers
links.
