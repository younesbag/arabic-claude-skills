# Phase 1 — Discovery (output: `docs/landing/BRIEF.md`)

You cannot design what you do not understand. Spend real effort here; it is the cheapest phase and it decides
everything after it.

## 1. Read before you ask
In this order, and note what you found in BRIEF.md:
1. The repo / existing site: current landing page, product screens, brand files (logo SVG, colours, fonts), README,
   pricing source, analytics events, checkout flow, any `CLAUDE.md`/`AGENTS.md`/design docs, locked-copy rules.
2. The live site, if any (screenshot it with `scripts/shot.mjs --sections` at 1440 and 390).
3. Anything the user attached: briefs, decks, competitor/reference URLs, screenshots, videos.
4. The product itself: what does the user actually DO for the customer, step by step? (If there is an app, its
   logged-in UI is your best source of an authentic visual language — reuse its tokens where they exist.)

## 2. What BRIEF.md must answer (fill `templates/BRIEF.md`)
- **Business in one sentence** — who it serves, what changes for them, how.
- **Name and its meaning** — etymology, literal meaning, sound, script (Arabic/Latin), logo construction.
  (Illustration: a clinic named «نَبْض», "pulse" → the page became a living ECG trace — see 2-concept §2.)
- **Mechanism** — the 3–5 steps by which the product produces its outcome. This is where hero stories come from.
- **The customer's before → after** — concrete, in their words if possible.
- **Audience** — who reads the page, on what device (Gulf audiences: mostly phones), language/register
  (e.g., Gulf dialect for marketing vs MSA inside the product), trust level, what they fear.
- **Offer & conversion** — the one primary action (buy / book / sign up / WhatsApp), price, guarantee, the secondary
  action, and which existing code/flow performs it (must stay untouched).
- **Copy status** — locked (existing/approved → design only) or draft (you write; user approves).
- **Assets inventory** — real photos, screenshots, videos, logos, testimonials, numbers that can be proven.
  Missing assets are listed as a need (with the exact shot description) — never faked.
- **References** — sites the user admires and what exactly they admire in each (layout? motion? type? colour?).
- **Constraints** — stack, hosting, performance budget, accessibility, legal claims, dark mode expectations,
  brand rules, things that must not change.

## 3. Domain empathy pass
Write 5 bullet "truths" about this market that a generic designer would miss (e.g., Gulf buyers often decide on a
phone at night; trust comes from a real face and a guarantee; WhatsApp is a primary channel; Arabic numerals vs
Eastern Arabic in UI; RTL reading direction means "forward" = left). These truths must visibly influence later
decisions — reference them by number in CONCEPT.md and DESIGN.md.

## 4. The one question (only if needed)
If — after reading everything — you still lack something that changes the design, ask ONE bundled question:
context in one line, the options with their cost, your recommendation. Typical legitimate unknowns: the primary
conversion action; whether existing copy is locked; whether a brand colour is fixed. Never ask about things you can
read, infer or decide (fonts, layout, animation ideas are YOUR job).
