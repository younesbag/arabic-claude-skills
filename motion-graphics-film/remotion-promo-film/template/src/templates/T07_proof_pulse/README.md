# T07 · proof_pulse — dark cinematic product-UI proof film (technique of R07)

20 s @ 60 fps, 1920×1080, music-clocked (120 BPM default), **no voice-over**, Arabic RTL or LTR. Two acts: a calm
"the tool works" UI act, then a **pulse act where one proof item lands every 2 beats, each with a different
transition**, a spotlight climax, an implode → flash → logo slam finale and a CTA pop with shine. 0 hard cuts, 19
declared transition kinds, 3 flashes (stamp, climax, logo) — all on beats.

Compositions (Root → `templates/registry.ts`): **`T07`** (Arabic neutral placeholders = the starting point of a film)
and **`T07-Rebuild`** (the acceptance clone of R07's structure with neutral Latin placeholder content and a
hue-rotated palette).

## Files
| file | role |
|---|---|
| `params.ts` | `T07Props` (every string, colour, font, BPM, music), `T07_DEFAULTS` (Arabic RTL), `T07_REBUILD`, palettes, `words('plain *accent phrase*')` |
| `plan.ts` | THE timing: `makePlan(bpm, offsetF)` → `t` (every event frame, hinges on beats) + `m` (the R07-fitted springs: pull-back SOFT, card rise CARD, stamp STAMP+impactPulse, logo SLAM, CTA POP, `push`); `declarePlan()` declares hinges/tracks/transitions for the gate |
| `cues.ts` | the no-VO cue sheet (sections + one cue per event, a different timbre per item transition) derived from the plan |
| `ctx.tsx` | props/plan/fonts/direction context; loads the prop fonts (FontFace + delayRender) before anything renders |
| `ui.tsx` | `ItemCardView` (proof card, all sizes derive from the body size), `MiniCard`, `RichText` (highlight phrase, `\n` breaks, per-word style), `BloomLine`/`bloomStyle` (blur-bloom type), `Ring`, `Star`, `SparkBurst`, `Mark`, `At` (transform-only positioning) |
| `shots/` | `Background` (ground, glow, dot grid, embers) · `Hook` (source card pull-back, soft wall, question) · `Agent` (tool panel, prompt, 2 tool calls) · `Filter` (outlined wall, counter, kept morph) · `Items` (5 proofs + stamp + zoom-defocus/echo+light bar/swing/swing-out+scatter) · `Climax` (spotlight, flash, badge, floor, confetti) · `Compat` (headline, 3 code panels, sweep, implode) · `End` (flash, rings, logo slam, tagline, CTA + shine) |
| `targets.json` | acceptance numbers for `tools/signature.py --targets` |

## Props (T07Props)
`bpm` (100–140; structure = beats, micro-motion = fixed frames) · `offsetF` · `dir` · `palette` {bg, glow, surface,
surface2, line, ink, inkSoft, inkMute, accent, accentDeep, serif (contrast-face colour), climax (climax ONLY), success,
code, flash} · `fonts` {sans, serif, mono} (family + files under public/) · `source` {person, meta, body[], media
{wordmark, line: Word[]}, metrics[], accentMetric} · `wall: ItemCard[]` (cycled to 40) · `headline` {line1, line2:
Word[] — one accent word} · `agent` {title, badge, prompt, tools: [ToolCall, ToolCall]} · `filter` {values [from…to],
noun, kept} · `items: ItemCard ×5` (`{name, handle, avatar?, text, highlight?, image?}` — `image` = a real UI capture
instead of a rebuilt card; `\n` in text = line break) · `stamp` · `best` (ItemCard + badge) · `compat` {line: Word[],
panels ×3 {title, tag, code[]}} · `logo` {mark: svg/png path or 'placeholder', wordmark} · `tagline: Word[]` ·
`subline` · `cta` {label, url} · `demoLabel` (shown on rebuilt demo UI; truth rule) · `music` (file or null).

## Beat sheet (120 BPM, beat = 30 f)
| beat | frame | event (R07 frame) |
|---|---|---|
| — | 0 | source card on screen, settling from +3.5 % (mid-move open), pulling back −2.8 %/s |
| 1 | 22 / 28 / 29 | count turns accent · shock ring + star · pull-back 1 → 0.5 (SOFT), wall racks in 14 → 2 px from +13 f |
| 2 | 57 → 60 | line 1 blooms (op 2 f, blur 18 → 0 in 12 f, brightness 2.2 → 1, scaleX 1.12 → 1) |
| 3 | 88 / 90 / 93 | line 2 words, 2.5 f stagger, accent in the contrast face |
| 5 | 147 → 150 | everything defocuses (6 f), panel zooms up 0.35 → 1 (k160 d18), badge pulse |
| 5+20 | 170–208 | prompt types at 1.5 chars/f (whole words in Arabic), send flash 210 |
| 8 / 10 | 232–240 / 250–297 / 300 / 320 | tool 1 accordion · progress (R07 bezier) + counter · check + ring · collapse |
| 11 / 13 | 330–390 | tool 2 (content scrolls up 60 px) · check on beat 13 |
| 13.5–14.7 | 404–440 | panel zooms through into the outlined wall · counter drops in, counts down 24 f · noun → kept · survivors converge |
| 14.7 / 16 | 441 / 477 → 480 | item 1 rises (0.32 → 1.05 → 1, CARD) · STAMP slam 2.3× → 0.91 → 1.05 → 1, impact kit (glow, sparks, 4-f shake, ellipse) |
| 18 | 535 / 540 | zoom-defocus out (front-loaded blur 20) → item 2 in, ring + burst, words dim → white in reading order |
| 20 | 594 / 599 | echo-smear exit toward the reading start → light bar sweeps 30 → 91 % W quartOut 13 f, rings |
| 22 | 654 / 660 | item 4 swings in from a small edge-on sliver (80° → 0, 0.45 → 1, k220 d18), ring + burst |
| 24 | 716 / 720 | swing-out (recedes) → item 5 turns in edge-on, words scatter-assemble 1 f apart |
| 26 / 27 | 776–806 / 810 | dissolve to the climax item (dim), spotlight finds it → **climax flash 2 f** + ring, colour, badge POP, floor, confetti |
| 29 | 868–915 | compatibility headline blooms, 3 code panels slide up 14 f apart, line re-centres |
| 32 | 958 | accent outline sweep |
| 33.7 | 1012–1019 | implode: panels tilt + tumble, crescent glints, collapse to a glowing point |
| 34 | 1020 → 1022 | **warm flash** (2 f) + star · rings thrown off-frame in 5 f · logo SLAM 1.65 → 0.93 → 1 · sparks +9 f |
| 34–36 | 1033 / 1060 / 1071 → 1080 / 1086 | tagline blooms (3 f stagger) · subline · CTA POP peaks ON beat 36 · shine · URL · push +0.75 %/s, embers, a late second shine |

## Audio — no VO (cue sheet `cues.ts`)
120 BPM synth score: plucked minor stabs + 8th hats in the hook → noise riser INTO the panel → 16th sub/kick pulse,
16th hats, clap 2/4 through the UI and pulse acts → upward glides under both progress bars → one transient per proof
item, a different timbre per transition (impact · whoosh+ring · swoosh+zap · swoosh+ring · swoosh+flutter) → noise swell
into the climax hit + crackle → half-time groove under the compatibility beat → reversed swell into the implode, a hard
one-frame silence, the logo SLAM (sub impact) and a sub drone + pad + air to a 0.5 s fade. Mix: −14 LUFS, TP ≤ −1,
LRA ≤ 2, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %.
**Sourcing ladder** (references/templates.md): (1) ElevenLabs Music with the prompt "dark cinematic synth, 120 BPM, 4/4,
16th-note sub pulse from 2.6 s, noise swell into 13.5 s, silence then sub impact at 17.0 s, drone to 20 s, no vocals"
+ ElevenLabs SFX for the cue families — within the user's authorised spend only; (2) a licensed track the user picks
(`tools/music_analyze.py` → `bpm/offsetF`); (3) **`tools/cue_synth.py`** (free, deterministic, labelled SYNTHETIC).

## Run
```bash
node tools/export-beats.mjs --entry src/templates/T07_proof_pulse/plan.ts --out out/beats_t07.json
node tools/export-template-cues.mjs --entry src/templates/T07_proof_pulse/cues.ts --out out/cues_t07.json
node tools/render.mjs out/t07.mp4 --comp T07-Rebuild          # or --comp T07 (defaults) after filling params
python tools/cue_synth.py out/cues_t07.json out/t07_audio.wav --mux out/t07.mp4 out/t07_mix.mp4
python tools/signature.py out/t07_mix.mp4 --beats out/beats_t07.json --targets src/templates/T07_proof_pulse/targets.json
python tools/ab_sheet.py <R07.mp4> out/t07.mp4 out/ab.jpg --range 474:497        # dense A/B of a signature move
python tools/still_map.py out/t07.mp4 --ref <R07.mp4>                           # where the film is still, per second
```
On a machine where several renders run at once, give each its own temp dir (`TEMP`/`TMP`) — `render.mjs` wipes
`remotion-*` folders in the shared temp dir when it finishes and kills a concurrent render.

## Truth + Arabic
Items are REAL quotes with their authors (or real UI captures via `image`); counts are real; `demoLabel` on demo UI;
no invented numbers. Arabic: whole words only (typing, bloom, scatter), no letter-spacing, reading-order staggers run
right → left by construction, every horizontal move mirrors (`sg`), code stays LTR, Eastern Arabic numerals in the
counter. The contrast face (Amiri Naskh) replaces the Latin serif italic.

## Not copied from R07
The source brand's name/flame/wordmark, its author's post and avatars, real replies and people, the stamp wording, the
red-carpet/Oscar gag (the climax floor is a generic lit stage), X branding, the red/copper/gold pairing.

## Acceptance — round 1 (2026-09-29, clone `sandbox-T07/out/T07_clone_r1.mp4`, 1080p60 master + SYNTHETIC score)
**signature.py vs targets.json: 20/20 PASS.** Clone vs R07 (R07 run through the same full pass): near-still 31.6 / 32.6 %
· longest still 0.92 / 0.95 s · events 2.2 / 2.25 /s · flashes 3 at 8.0/13.48/17.0 s / 3 at 7.95/13.5/17.0 s · blur frames
16.5 / 18.2 % · attack 83 / 108.5 ms · front-loaded 0.43 / 0.33 · restarts 4.0 / 3.5 per 10 s · cuts 1 / 2 · one-frame cuts
0 / 0 · camera moving 0.60 / 0.52 · fast÷still sharpness 0.17 / 0.30 · hold push 1.62 / 0.73 %/s · declared hinges 18/18 on
the beat, 19 transition kinds, tracked overshoot median 9.2 % of travel · LUFS −14.1 / −14.2 · LRA 1.0 / 1.6 · TP −1.6 /
−3.3 dBTP · centroid 2567 / 1802 Hz · > 6 kHz 0.183 / 0.155.

**Blind judges (Opus, counterbalanced X/Y):**
| angle | judge 1: R07 · clone | judge 2: R07 · clone |
|---|---|---|
| timing/snap | 7.9 · 7.4 | 7.3 · 7.6 |
| easing/overshoot | 8.0 · 7.6 | 7.3 · 7.5 |
| transitions | 7.8 · **7.2** | 7.2 · 7.4 |
| depth/blur | 8.0 · **7.0** | 7.8 · 7.4 |
| rhythm | 7.6 · 7.4 | 7.0 · 7.8 |
| typography | 7.8 · 7.5 | 6.8 · 7.5 |
| polish | 7.4 · 7.2 | 6.8 · 7.3 |
| mean | 7.79 · 7.33 | 7.17 · 7.50 |
Judge 2 passes (clone ≥ R07 on 6/7 angles, depth −0.4). Judge 1 fails transitions (−0.6) and depth/blur (−1.0) →
**round 1 = NOT PASSED** (both judges must be within 0.5 on every angle). Rounds 2–3 were not run.
Clone defects both judges named (the round-2 list): the stage → compatibility join goes to an empty blue haze for
~10 f (f869–880); the stamp impact glow floods the whole frame for 5 f (f481–486, make it local); the edge-on sliver at
f720 is invisible (ring + flare only); "in one" collides while the scatter settles (f736–745); the crescent glints at
f1013–1016 read as white artifacts; judge 1 also: whole-frame defocus at f34–45 / f150–160 leaves nothing legible,
previous card double-exposed at f781, flat mix with an abrupt last-0.4 s fade. Clone strengths both named: AV sync
within ±1 f (R07's hits lag ≈ 3–4 f), living holds (0 frozen frames), crisp counter/stamp/CTA springs.
