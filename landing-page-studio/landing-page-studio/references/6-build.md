# Phase 6 — Build

## 1. Stack decision (Phase 0)
- **Existing app** (Next.js/React, Vue, etc.): build inside it, reuse its fonts/tokens/components, keep its routing and
  analytics. New page as its own route first (`/v2`), switch the home route only when the user approves.
- **Nothing exists**: a single static site is fine and fast — `index.html` + `styles.css` + `main.js` (+ `assets/`),
  served with any static server (`npx serve`, `python -m http.server`). Use Next.js only if the user wants an app.
- Tailwind v4 is welcome; a scoped stylesheet for the signature system is normal (state machines, keyframes with
  per-element delays and SVG styling exceed utilities). Put that CSS in one file, commented.
- Check free disk space before installing anything (`df -h` / `Get-PSDrive`); a full disk silently kills builds.
- Long-running servers: start in the background with an explicit long timeout and restart them after rebuilds
  (a production server keeps serving the OLD build until restarted; kill the port owner first).

## 2. Structure
- One component/file per section; the signature stage in its own client component with its geometry generated in
  code (arrays → SVG), timings derived from structure, and no React state for continuous values (write CSS
  variables on the element via rAF).
- The page root sets the font variables and the scoped CSS; the hero `<h1>` is server-rendered text (it is the LCP
  element) and animates `translate` only (no opacity) so LCP is not delayed.
- Images: `next/image` or `<img width height loading>` with explicit sizes; LCP image `fetchpriority="high"`.

## 3. Implementation rules that bite (from production)
- **CSS variables declared in Tailwind `@theme inline` are NOT runtime variables.** `var(--font-display)` in your own
  CSS resolves to nothing and headings silently fall back to the body font. Use the real variables (from next/font)
  or the utility class, and verify the rendered font (audit.mjs reports it).
- **Unlayered CSS beats every utility.** Your scoped stylesheet is unlayered; a `display:` there overrides
  `hidden md:block` on the same element. Do responsive show/hide for those elements inside the same stylesheet.
- **`translate` collisions** (Tailwind v4): animation of `translate` overrides `-translate-*` positioning. Wrapper +
  child.
- **`fixed` inside a parent with `transform`, `filter` or `backdrop-filter`** becomes relative to that parent —
  overlays and drawers must be siblings of such parents.
- **`isolation: isolate` + negative z-index** paints backgrounds over absolute images — order layers by DOM instead.
- **Sticky, not pinned.** Use `position: sticky` for stacked/pinned effects; JS pinning (GSAP pin) creates huge CLS.
- **`<ol>`/`<ul>` may contain only `<li>`** — decorative rails go outside the list.
- **Text over images** needs a declared background colour on its wrapper (for contrast tools) AND a measured scrim.
- **Closed `<details>`** content and text under fixed headers are not visible — do not "fix" contrast there.
- **Focus rings ≥ 3:1** against BOTH surfaces they appear on (light-surface ring colour ≠ dark-surface ring colour).
- **Touch targets** ≥ 24 px always (44 preferred) — inline text links get `inline-flex min-h-11 items-center`.
- **Escape sequences** (`\u00A0`, `\uFEFF`) written through file-writing tools may be decoded into invisible
  characters; insert them via a script that builds the backslash, or as JSX expressions `{"\u00A0"}`, then grep for
  the raw characters (U+00A0, U+FEFF) to be sure.

## 4. Analytics & business logic
Copy existing event calls verbatim; new decorative elements get no events unless the user asks. Block analytics in
every automated check (the bundled scripts do). Never fire production analytics from localhost/previews — if the
existing code does not guard, note it for the user.
