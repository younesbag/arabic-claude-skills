# Art-directed assets: the user's real photos, optional Codex images, optional paid Veo video

Hand-drawn SVG is the ceiling-killer for anything organic (food, people, places, materials): it reads as clip-art and
the whole page reads as slop, however good the layout. Rule: **organic subjects get real photos (the user's) or
generated, art-directed imagery; SVG is only for geometric/diagrammatic layers** (lines, rings, charts, UI, dimension
marks) drawn ON TOP of imagery.

## 0. Which path you are on (decide in Phase 0, write it in ART.md)
| Path | When | What the hero and sections use |
|---|---|---|
| **A. Real assets** | the user has photos/video/screenshots | their assets, art-directed (crop, grade, frame); generated images only for textures/scenes that are not proof |
| **B. Codex images** (optional) | Codex CLI signed in with ChatGPT works | art-directed stills and cut-outs (sections 1-4); layered-depth or still-based archetypes |
| **C. No image tool, no assets** | Codex missing/failing and no real photos | archetypes that need no organic imagery: living object (code-drawn), kinetic typography, interactive toy (10-wow §1); write the exact shot list for the user in BRIEF.md |
| **+ Veo video** (optional, PAID, off by default) | ONLY when the user approved video and a budget in this request | §5 — on top of path A or B, never instead of the honesty rules |

Tell the user in one line which path you are on and why. Never fall back to clip-art on any path.

Tool: `scripts/codex-image.mjs` — runs Codex's built-in image generator on the user's ChatGPT/Codex subscription
(no API key, no per-call billing to the user's API account). ~1 min per image; run several in parallel (separate
processes). Verify every output (the script prints width/height/alpha).

```bash
node <skill>/scripts/codex-image.mjs --out public/img/hero-scene.png --size 1536x1024 "<brief>"
node <skill>/scripts/codex-image.mjs --out public/img/tomato.png --size 1024x1024 --transparent "<brief>"
node <skill>/scripts/codex-image.mjs --out public/img/v2.png --ref public/img/hero-scene.png "<edit brief>"
```
Install/sign-in: the Codex CLI from OpenAI's docs, then run `codex` once and choose "Sign in with ChatGPT". Image
generation through the CLI worked in tests on 2026-10-05 with a ChatGPT sign-in; availability depends on the user's
plan and Codex version. If Codex is not installed, not signed in, or returns no image: tell the user once and switch to
path A or C — never to clip-art.
<!-- source: https://learn.chatgpt.com/docs/codex/cli (install + Sign in with ChatGPT), checked 2026-10-05 -->

## 1. Art direction first (write `docs/landing/ART.md` before generating)
- **One photographic world**: light (time of day, direction, hardness), palette (3–5 hex values from DESIGN.md),
  lens feel (overhead flat-lay / 35mm reportage / macro), materials and surfaces, grain/finish. Every prompt repeats
  this block verbatim so images match.
- **Shot list**: per section, the image's job (what it proves or makes felt), framing, aspect, whether it is a scene
  (full-bleed background) or an **object cut-out** (transparent PNG to animate: falls, assembles, follows the cursor,
  rotates on scroll), and the safe area where text will sit.
- **Honesty**: generated images illustrate; they never pose as documentary proof (no fake customers, fake farms,
  fake team, fake screenshots, fake certificates, fake testimonials). Real proof still comes from the user —
  list it in BRIEF.md.
- **Numbers in media = numbers in copy.** If the copy says "8 tents", "3 courses" or "12 seats", count them in every
  generated image and video frame before using it (a real cold test produced footage with 9 tents beside copy saying
  8). Regenerate, crop, or change the copy with the user — never leave the contradiction.

## 2. Prompt shape (works well with the Codex/GPT image model)
`[Scene] what and where · [Subject] the hero element and its state · [Light & palette] from ART.md · [Composition]
camera, angle, negative space for text on the reading-start side (right in RTL) · [Use] "website hero background" or
"isolated cut-out object for animation" · [Constraints] no text, no logos, no watermarks, no people's faces unless
required, realistic proportions`. Avoid booster words ("stunning, 8k, masterpiece"). Name hex colours. One change per
iteration when editing (`--ref`).

## 3. Using images in motion (where the wow comes from)
- **Cut-out choreography**: transparent objects animated with transform only — gather into a heap, orbit, stack,
  drop into a box on scroll, react to cursor with spring physics. Give each a contact shadow layer.
- **Layered parallax scene**: generate the scene and 2–3 cut-out foreground objects with the same light; separate
  depths move at different scroll speeds (CSS scroll-driven `translate` or a single rAF loop with transforms).
- **Scrubbed sequence**: 6–12 frames of the same scene in different states (generate with `--ref` from frame 1)
  cross-faded on a pinned stage as the user scrolls (e.g., field at dawn → picking → box packed → on the doorstep).
- **Mask reveals**: images revealed through the concept's shape (a circle, a route line, a ledger column) via
  `clip-path` animated on scroll.

## 4. Delivery
Convert to WebP/AVIF (`sharp`, `squoosh`, or `cwebp` if available; else keep PNG and note it), 2 sizes (mobile ≤ 900px
wide, desktop ≤ 1920px), explicit width/height, `loading="lazy"` except the LCP image (`fetchpriority="high"`).
Cut-outs ≤ 600px rendered size → export at 2× that. Budget: total image weight on first load ≤ 600 KB on mobile.

## 5. Video footage with Google Veo (`scripts/veo-video.mjs`) — PAID, OFF by default, needs the user's approval
Footage can turn a "good" hero into a cinematic one (the archetype in 10-wow §1), but it is a **paid API** with no
free tier (Gemini API key, `GEMINI_API_KEY` in env or `--env-file`). Default: **do not use it.** Generate only when the
user approved video AND a budget in this request; state the estimate before each call; the script refuses to call
without `--approved` and an explicit `--max-usd`, which is the TOTAL budget (it sums `.veo-cost.jsonl` in the
output folder and refuses a call that would exceed it — pass the user's whole budget, never a per-clip figure). Prices on 2026-10-05 (per generated second, billed only on
success): Lite 720p $0.05 / 1080p $0.08 · Fast 720p $0.10 / 1080p $0.12 · Standard $0.40 — e.g. one 8 s Lite clip
≈ $0.40, three Fast clips (8+6+6 s) ≈ $2.00. Lite has a small daily quota (429 after ~10) — fall back to
`--model fast` only within the approved budget. Re-check prices/model ids in the docs before relying on them.
<!-- source: https://ai.google.dev/gemini-api/docs/pricing (Veo 3.1 rows; free tier: not available), checked 2026-10-05 -->

**Without approval (the default):** the cinematic feel comes from a Codex still or a real photo — layered-depth
parallax (2–3 cut-out layers), a slow CSS scale/pan on the still (≤ 1.06, transform only, stops under reduced
motion), or a scroll-driven mask reveal. Critics score these honestly; footage is a lever, not a requirement.

```bash
# 1) the first frame is a Codex still from ART.md (same light/palette as the rest of the page)
node <skill>/scripts/codex-image.mjs --out media/hero-frame.png --size 1536x1024 "<scene brief, empty top-centre for type>"
# 2) animate it: one slow camera move + one natural motion; muted web encode, poster, seamless loop, scrub copy
node <skill>/scripts/veo-video.mjs --out public/media/hero.mp4 --image media/hero-frame.png --model lite \
     --seconds 8 --loop xfade --scrub --env-file .env.local --approved --max-usd 0.5 "<motion brief>"
# preview the request and cost without calling the API (no key, no charge):
node <skill>/scripts/veo-video.mjs --out public/media/hero.mp4 --image media/hero-frame.png --dry "<motion brief>"
```
- **Always image-to-video** from an art-directed still: text-to-video drifts off the page's palette. The script
  cover-crops the frame to the exact aspect (otherwise Veo bakes black bars into the clip).
- **Motion brief** = one camera move (slow push-in / lateral drift / crane up) + one or two natural motions (steam,
  water, leaves, light shifting, fabric) + "nothing else moves, no text, no people entering frame, no cuts". Calm
  motion loops; busy motion reads as stock footage.
- **Loops**: `--loop xfade` (default choice: tail cross-fades into the head, seam invisible, clip 1 s shorter) ·
  `pingpong` (forward + reverse; only for symmetric motion like water/clouds) · `interp` (same first/last frame,
  Fast/Standard only — returned 400 in a 2026-10-05 test; prefer xfade).
- **Outputs**: `hero.mp4` (no audio, H.264, faststart; ≈ 0.4 MB for 3 s, ≈ 1.5–3 MB for 8 s 720p) ·
  `hero-poster.jpg` (first frame = LCP image, reduced-motion and no-JS state) · `hero-scrub.mp4` (all-intra, for
  scroll-scrubbed sections) · `hero-raw.mp4` and `.veo-cost.jsonl` (keep out of the deploy; add to .gitignore or a
  non-public folder).
- **Check before using**: extract 4 frames (`ffmpeg -i hero.mp4 -vf "select='not(mod(n,24))',scale=320:-1,tile=4x1"
  -frames:v 1 strip.jpg`) and look for warped hands/faces, text artefacts, black bars, a visible loop seam (compare
  the first and last frame). Regenerate with a narrower motion brief rather than shipping an artefact.
- **Mobile**: a separate `--aspect 9:16` clip when the composition does not survive a centre crop; otherwise the same
  clip with `object-position` tuned. Under Save-Data or narrow bandwidth, show the poster only.
