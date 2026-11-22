# Phase 5 — Composition, conversion and copy

## 1. Default narrative (adapt to the business; keep the order logic)
1. **Hero** — promise (h1) · one-line mechanism · primary CTA (+ price line + guarantee) · secondary "see it first"
   text link · the signature object. Max four text blocks.
2. **Affirm / problem** — the reader's situation in their words; one strong key sentence as a marked callout.
3. **What you get first** — concrete examples (expandable rows with real facts: time, tools, cost).
4. **How it works** — the mechanism in 3–5 steps (the same beats as the hero story) + real product screenshots.
5. **The first week / timeline** — what happens after buying; a ruler or path with the last station as "value".
6. **Proof** — real artefacts: product video, the owner/team, real samples, testimonials (one marquee max).
7. **Membership / ongoing value** (if recurring) — deep-ground band.
8. **Alternatives** — theirs (dashed/flat) vs this business (raised, accent).
9. **Fit / not fit.** 10. **Pricing + guarantee.** 11. **FAQ.** 12. **Close** — the callback object + CTA.
Every section uses a different layout family (3-design-language §6). Deep-ground sections ≤ 4, never two in a row.

## 2. Navigation
A header with the logo, 3–6 anchor links to the main sections (desktop), a login link if the product has one, and the
primary CTA; on mobile a menu button with the same links. A landing without navigation reads as a funnel trap to many
buyers (a blind judge marked it down).

## 3. CTA discipline
- One primary action label, used identically everywhere (hero, nav, sticky bar on mobile, close).
- One primary CTA visible per screen: the nav CTA hides (with `inert`, collapsed width) while the hero or close CTA is
  on screen — observe the BUTTON itself with a top rootMargin equal to the header height, not its wrapper.
- Mobile: a sticky bottom bar with the same CTA after the hero; it hides over the close section and the footer.
- Pricing cards carry their own buy buttons; secondary actions are text links, never equal-weight buttons.

## 4. Proof and assets
- Real screenshots sit in a consistent frame (the concept's artefact frame). Big documents on mobile are a crop
  window (overflow-hidden, image at 200–250% anchored to the reading start) with a zoom affordance — never a
  thumbnail you cannot read.
- Videos: poster as an `<img>` layer over the `<video>` that hides on `playing` (Chrome paints frame 0, often black,
  and ignores `poster` once data loads); autoplay only muted and only in the hero; `preload="none"` elsewhere.
- Missing assets: list them with an exact shot description in `VERIFY.md`; never fake a UI with divs.

## 5. Copy (only when the user has no approved copy)
Promise-first headline (what the customer gets, when), no fear-mongering, no hype verbs. Arabic: write in the
register the audience speaks (Gulf dialect vs MSA — follow BRIEF); keep sentences short; numbers provable. Mark all
written copy "draft — user to approve" in DESIGN.md. If the copy is locked, you may change punctuation only if the
user allowed it; otherwise not a character.

## 6. Things that must never change silently
Checkout/payment calls, form field names and order, analytics event names/props/placements, URLs/slugs, anchor ids,
legal text, the logo. Port behaviours that lived on the old page (e.g., "returned from checkout cancelled" handling,
query-string notices) when you replace a page — read the old page's effects before deleting its route.
