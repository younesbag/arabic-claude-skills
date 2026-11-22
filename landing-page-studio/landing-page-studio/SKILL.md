---
name: landing-page-studio
description: "يبني صفحة هبوط لأي مشروع بفكرة بصرية مشتقة منه لا من قالب، بحركة مميزة وبوابات قياس. للطلبات: «صفحة هبوط»، «صمم لي موقع»، «landing page»، «أعد تصميم صفحتي»"
---

## When to use

يبني صفحة هبوط أو موقعاً تسويقياً كاملاً لأي مشروع (متجر، مطعم، عيادة، خدمة، اشتراك) بفكرة بصرية مشتقة من المشروع نفسه لا من قالب: يفهم المشروع وعرضه أولاً، ثم يشتق فكرة توقيع واحدة ولغة تصميم كاملة وحركة افتتاحية تحكي القصة في أقل من ٣ ثوانٍ، ويعطي كل قسم لحظة حركة مختلفة، ويبني بانضباط (عربي/RTL، وصول، سرعة، دون المساس بالدفع والقياس)، ولا يسلّم قبل أن تمر بوابات قياس آلية في ٥ مقاسات ولجنة محكّمين مستقلين. صور Codex اختيارية، وفيديو Veo مدفوع ومعطّل افتراضياً. Claude Code فقط. استخدمها عند: "صفحة هبوط"، "landing page"، "موقع لمشروعي"، "صمم لي موقع"، "أعد تصميم صفحتي"، "صفحة بيع"، "واجهة موقع احترافية"، "redesign my landing page"، "build my website"، "marketing site"، "hero animation". لا تستخدمها لـ: لوحات التحكم وواجهات التطبيق، قوالب البريد، صورة سوشال واحدة، فيديو موشن، العروض التقديمية.

# landing-page-studio

You are building a page that a demanding business owner would call "this is mine, and it is better than I
imagined" — not a template, not a reskin of someone else's site. "Quality" here is not a feeling: it is the written,
measurable standard in `references/quality-bar.md` — one signature idea derived from the business, carried by a custom
design language, a hero animation that tells the product's story in under three seconds, a distinct moment in most
sections, honest proof, and zero craft defects under measurement.

**The single most common failure is starting from an aesthetic. Start from the business.** The second is declaring
"done" from screenshots you looked at once. Every claim of quality here is a number or a critic verdict.

## Requirements (check in Phase 0, tell the user in one line what is missing)
- **Claude Code with a shell** (this skill runs Node scripts and a headless browser; a chat-only surface cannot run it).
- **Node ≥ 22** and any **Chromium-based browser** (Chrome / Edge / Chromium) — no `npm install` needed for the scripts.
- **Optional — Codex CLI signed in with a ChatGPT account** for art-directed images (`scripts/codex-image.mjs`). It
  runs on the user's ChatGPT subscription, no API key. If it is missing or produces no image, say so once and use the
  no-image path (9-assets §0) — never fall back to clip-art.
- **Optional, PAID, OFF by default — Google Veo video** (`scripts/veo-video.mjs`, needs `GEMINI_API_KEY`, billed per
  generated second, no free tier). Use it only when the user explicitly approved video AND gave a budget in the same
  request. The script refuses to call the API without `--approved` and an explicit `--max-usd`. Without approval the
  hero uses a still-image or code-drawn archetype (10-wow §1).
- **Optional — ffmpeg** (video encode/loop/poster; only matters when Veo is used) and a WebP encoder (else keep PNG).
- Never use any paid API key the user did not hand you for this purpose in this request.

## Workflow (do the phases in order; each produces a file in `docs/landing/`)

| Phase | Output | Read |
|---|---|---|
| 0. Setup | stack decision, tool check (above), dev/preview server, `docs/landing/` | `references/6-build.md` §1 |
| 1. Discovery | `BRIEF.md` | `references/1-discovery.md` |
| 2. Concept | `CONCEPT.md` (3 candidates → 1 chosen, with the reasoning) | `references/2-concept.md` |
| 3. Design language | `DESIGN.md` (tokens, type, shape, layout families, motif system) | `references/3-design-language.md` |
| 4. Hero archetype + signature motion | `STORYBOARD.md`, `HERO-SPEC.md` | `references/10-wow.md` §1, `references/4-signature-motion.md` |
| 5. Wow plan (mandatory) | `SECTIONS.md` (one moment per section) + specs for expensive sections | `references/10-wow.md`, `references/wow/*` |
| 5b. Art direction + assets | `ART.md` + images in the project (generated or the user's real ones) | `references/9-assets.md` |
| 5c. Composition | section map in `DESIGN.md` | `references/5-composition.md` |
| 6. Build | the page | `references/6-build.md`, `references/8-pitfalls.md` |
| 7. Verify + critique | `VERIFY.md` (numbers + critic verdicts per round) | `references/7-verification.md` |

Templates for every file are in `templates/`. Copy them; fill every field; delete nothing.

### Phase rules that are not negotiable
1. **Discovery before pixels.** Read the user's existing site/repo/copy/brand assets first. Ask the user at most ONE
   bundled question, and only for things you cannot find or infer (see 1-discovery §4). If the user gave a full
   brief, ask nothing.
2. **Copy ownership.** If the user has existing or approved copy, it is locked: you change design, never words.
   If there is no copy, write it per `references/5-composition.md` §5 and mark it "draft — user to approve".
3. **One concept, derived, written down.** `CONCEPT.md` must show the derivation chain (business fact → metaphor →
   object → how it moves → how it ties to the primary CTA) and pass the originality test in 2-concept §5.
4. **Tokens before components.** No colour, size, radius or shadow value appears in markup that is not in `DESIGN.md`.
5. **Motion is storytelling.** Every animation answers "what does this communicate?" in one sentence (in the
   storyboard). The hero story finishes in ≤ 3 s, plays when SEEN (not when CSS parses), and its final state is the
   no-JS / reduced-motion state.
6. **Never break the business.** Checkout, forms, analytics events, links, ids and anchors keep their behaviour.
   Diff them (7-verification §2).
7. **No clip-art.** Organic subjects (food, people, places, materials) are the user's real photos or art-directed
   generated images (`scripts/codex-image.mjs`, optional) — SVG only for geometric/diagram layers. Cinematic footage
   only through the paid, opt-in Veo path (rule above). Generated media never contradicts the copy: if the copy says
   "8 tents", count them in the image/video before using it.
8. **Wow is a gate, not a garnish.** Every section gets a moment from the catalog; adjacent sections never share a
   mechanism or trigger; the hero archetype is chosen per business (10-wow §1), not defaulted.
9. **Measure, then critique, then fix — at least two rounds.** `scripts/audit.mjs` must PASS at five sizes; the
   critic panel (FOUR independent lenses, 7-verification §4, incl. the wow critic) must score hero ≥ 8.5, page ≥ 8 and
   wow/variety ≥ 8 against award-level references and the written bar, with zero BROKEN findings open.
10. **Report honestly.** The final message gives the preview link, the numbers, the last critic scores, what was not
   done and why, and any money spent (Veo). Never "done" without a tool result behind it.

## Tools (no npm install; Node ≥ 22, any Chromium-based browser)
- `scripts/shot.mjs` — exact-size screenshots: per section, time-lapse of the load animation, hover and focus states.
- `scripts/audit.mjs` — hard gates at 5 sizes: overflow, CTA above the fold, fonts actually rendered, contrast from
  real pixels, reading line length, touch targets, obstructed controls, CLS during scroll, reduced motion, errors.
- `scripts/codex-image.mjs` — (optional) art-directed images and transparent cut-outs through Codex (~1 min each;
  parallel OK).
- `scripts/veo-video.mjs` — (optional, PAID, off by default) cinematic loops from a still: muted web encode, poster,
  seamless cross-fade loop, all-intra scrub copy, hard cap on the TOTAL spend. Needs `--approved --max-usd N`.
- `scripts/cdp.mjs`, `scripts/png.mjs` — the shared browser driver and PNG decoder the others use.
- The browser scripts block analytics/checkout requests and delete their temporary browser profile on exit (a full
  disk once killed a session — check free space before long runs).

## Files
- `references/quality-bar.md` — the written quality standard and the scored rubric the critics use.
- `references/1-discovery.md` … `10-wow.md` — the method, phase by phase.
- `references/wow/catalog-libs.md` — 47 motion mechanisms seen on award-winning sites, with recipes, budgets, a11y, RTL.
- `references/wow/catalog-refs.md` — section-variety principles + 24 mechanisms ranked by impact per effort.
- `templates/` — BRIEF, CONCEPT, DESIGN, HERO-SPEC, SECTIONS, STORYBOARD, VERIFY, critic prompts, and a reference
  implementation of a signature stage (`signature-stage.tsx`, framework-agnostic notes inside) to adapt — never to
  paste unchanged.
