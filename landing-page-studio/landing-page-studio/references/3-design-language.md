# Phase 3 — Design language (output: `docs/landing/DESIGN.md`)

Write the language as a spec BEFORE components. Every value in markup must exist here.

## 1. Read of the page + dials
One line: "Reading this as: <page kind> for <audience>, with a <vibe> language derived from <concept>."
Dials (1–10): DESIGN_VARIANCE (symmetry ↔ asymmetry), MOTION_INTENSITY, VISUAL_DENSITY. Typical landing: 7 / 7 / 4.
Trust-critical (finance, health): 5 / 5 / 4.

## 2. Tokens (semantic, max four colour roles + neutrals)
| Role | Purpose | Rule |
|---|---|---|
| `ground-deep` | the "sheet"/stage colour for heroic moments | ≤ 4 sections on the page use it |
| `paper` / `surface` / `white` | reading surfaces | warm or cool — one family only |
| `ink` / `ink-2` / `ink-3` | headings / body / secondary | ink-3 on paper ≥ 4.5:1 measured |
| `accent` | "you / value / here" — the concept's highlight | never for body text on light unless ≥ 4.5:1 |
| `action` | the purchase/primary CTA surface | only on CTAs; nothing else competes with it |
| `danger` | errors only | — |
If the product has an existing design system, reuse its tokens and fonts verbatim (the landing and product should
feel like one object). Define light-mode tokens; add dark tokens only if the product has dark mode or the brief asks.
Every (text, surface) pair you plan to use goes in a table with its measured contrast — check BOTH themes if dark exists.

## 3. Typography
- Pick faces for the script first. Arabic display: Noto Kufi Arabic, Readex Pro, IBM Plex Sans Arabic (bold), Cairo
  (if softer), Tajawal (light UI); Arabic text: IBM Plex Sans Arabic, Noto Sans Arabic. Latin runs inside Arabic need a
  matching Latin face (or the Arabic face's Latin set). Load via `next/font` or self-hosted `@font-face` with swap.
  Never rely on a font you did not load (the system fallback renders and nobody notices — measure it, §7).
- **Scale (max five text steps + display):** e.g. 13 · 15 · 17 · 20 · 26, H2 28/40, H1 34/48/56 (mobile/tablet/desktop).
  Prices and big numerals are display steps. Half-pixel sizes are banned.
- Arabic: line-height ≥ 1.35 headings (1.4+ for Kufi), ≥ 1.85 body; no letter-spacing; no italics; emphasis by weight
  or colour. Reading measure ≤ ~75 characters: in Arabic `ch` lies (it measures the Latin zero) — cap with `em`
  (≈ 30–34em at 17px). `text-wrap: balance` on headings, `pretty` on paragraphs. Bind short phrases that must not
  split ("خلال ٢٤ ساعة", a number and its unit) with a no-break space inserted as an escape (`{"\u00A0"}` in JSX), never
  with a `nowrap` span inside a balanced block (it disables balancing in Chromium).

## 4. Shape, depth, texture
- One radius system: cards 14–20, controls 10–12, pills full — written once, used everywhere.
- Shadows tinted to the ground, light; one large shadow for the single hero frame. Interaction raises a hairline, not
  a drop shadow.
- Texture belongs to the concept (a grid for a blueprint, paper fibre for a ledger, a halftone for print) and appears
  on the deep ground only.

## 5. Signature patterns (from the concept's motif inventory)
Define as named components: section opener (replaces generic "eyebrow" — e.g., a mark + label), list/step marker,
framed artefact (how screenshots/videos sit: a frame + crop marks / a ticket / a polaroid…), progress indicator,
the closing callback. Each must be explainable by the concept in one sentence.

## 6. Layout families (assign one per section; no family twice)
Split stage (text + object) · centred statement · numbered work-orders (expandable rows) · sticky title + scrolling
cards · horizontal ruler/timeline · bento of real artefacts · deep-ground band with columns · comparison cards
(theirs dashed vs ours raised) · marquee (max one per page) · two-card fit/not-fit · pricing hierarchy · Q&A list
(full-width hairlines) · centred close + callback object. Mobile collapse rule written per section.

## 7. RTL / bidi rules (Arabic sites)
Logical properties only (`ms/me/ps/pe/start/end`). "Forward" in RTL is toward the LEFT — progress, arrows and build
direction start at the right (the text side). Latin brand names inside Arabic: wrap in `<bdi>` or `dir="ltr"` spans.
Numerals: follow the locked copy; generated indices may use Eastern Arabic digits rendered in a face that HAS them
(many monospace Latin faces do not → fallback renders spaced digits).
