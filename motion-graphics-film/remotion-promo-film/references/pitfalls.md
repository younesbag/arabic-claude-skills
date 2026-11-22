# Pitfalls — read before building shots and before every master.

Items 1–40 each cost a review round in the calibration film; they hold in every style. Items 41–52 are the known
ways a template-driven film loses its own identity or its finish when the style changes.

## Voice
1. **Patching phrases from other generations** → the listener hears "the voice changes" even when pitch (±1.5 st),
   spectrum (±1 dB/oct), pauses and gaps match and a reviewer passes it. One take; in-take repair or a new take.
2. Search windows that START inside a previous word pull its tail into the edit (80 ms −24 dB blip) → start search
   windows in silence; print the 5 ms envelope at every edit.
3. A 90 ms silence-run test missed a 90 ms gap → the edit ran into the next word (stutter). Use 40 ms for ends.
4. Pitch-shifting a patch 3 st with formant preservation still sounds processed; time-stretch ≤ 10 %.
5. A fixed expander over-dries one span and under-dries another → compare like with like (the same phrase's gaps).
6. Prompted whisper hallucinates on edited audio → unprompted for checks.
7. Takes at 44.1 kHz mixed with 48 kHz → resample everything to 48 kHz first.
8. ASR context bias («معك» for «معه» when «اشترك» follows; «اكتب» for «تكتب») → verify in local windows and on the
   dry voice before "fixing" anything.
9. A syllable merged into the next consonant («يتطوّر» → «يطّوّر») is not fixed by EQ: restore the syllable in-take.

## Picture
10. Multi-sample `CameraMotionBlur` (8 samples) ghosts on fast moves → velocity-derived Gaussian blur, 3 px/frame
    dead zone, applied as a filter on the camera layer.
11. Breathing zoom applied to the current frame but not the previous one → constant fake velocity → every hold soft.
12. Two-layer colour crossfade on a settling word → ink dips to ~75 % → flicker; alone on white it scans as blank.
13. SVG texture rows `text-anchor="end"` + `direction="rtl"` at x = w − 20 → only a 1–2-letter column shows.
14. A bottom colour wash lifts std above the blank-frame threshold → measure structure in the top 70 % too.
15. Station B's content fading in AFTER the whip ends → 6 background-only frames mid-shot. It rides in with the whip.
16. A chip/pill "fill" transition's last frame is a flat colour → fade the next shot's field in on the fill.
17. Punch blur at full strength → the spoken item unreadable for 3 frames → blur × 0.3 during reads; land the item
    before the punch.
18. A rolling stack slides under the header above it → hide items above d ≈ −1.6.
19. A punch crops the far word of a line / pushes a header to 55 px from the edge → compute extremes in world coords.
20. Proof UI too small to read at the scale shown → macro on the caret; never shrink text to fit.
21. A dive compressed into the last 6 frames doesn't register → ½ s ease-in.
22. CSS animations / timers / an independent GSAP ticker → nondeterministic renders. Frame math only.
23. Measuring text before fonts load → wrong widths → reflow jumps. `FontGate` + `measure()` after it.
24. JPEG frames for the master soften fine type → PNG frames, CRF 12.
25. Judging sharpness or blur on a draft → only on PNG renders.
26. Any timing change after the master → the picture is stale; re-render.

## Audio
27. Typing/impact transients on a key word's onset mask consonants → move 50–80 ms, cut tails.
28. A click under the spoken CTA masks its last word → no click there; dip the music under the CTA.
29. Generated music ignores the requested length/structure → analyse and cut on bars (both timelines).
30. Hundreds of SFX → mush. One per visual cause.

## Tools & environment
31. ElevenLabs schema-less MCP tools: strings instead of numbers/booleans/arrays → "Error calling tool". Real
    types; also real argument NAMES (`prompt` not `text`) and enum values (`node_type: "tts"` not `"speech"`) —
    `elevenlabs.md` › Route A. When every generation call fails the same way (even `estimate_only`) while list
    calls still work, that's a route-level outage: stop after 2 attempts and fall back
    (`elevenlabs.md` › Wholesale failure mode, › Fallback ladder), don't loop chasing a fixed call.
32. Music generations may not appear in "assets" → capture the Download link in the page (anchor-click intercept)
    and curl the FULL signed URL (every query parameter is signed).
33. Browser JS tool ≈ 45 s timeout → one generation/run per call; poll.
34. Windows: PowerShell mangles Arabic in files and console → Edit/Write tools, Python with
    `PYTHONIOENCODING=utf-8`; bash heredocs break on quotes → Write tool.
35. Renders leave temp dirs → render.mjs cleans `remotion-*` temp folders.
36. Files > 30 MB may not reach a phone viewer → deliver a 720p copy too.

## Process
37. "Done" on an encode → decode, look (1 fps contact sheets), measure, review, listen.
38. Reviewing only drafts → the master gets its own gate run and review round.
39. A metric chased with decoration → energy must come from meaning (the story's beat), not ornaments.
40. Claims typed from memory → every number/claim/UI string from its live source, recorded in docs.

## Style system
41. Shots built before `docs/STYLE.md` exists → the film inherits the template's look. Bible first, then shots.
42. Re-skinning the Gallery or the case study (new colours, same devices) → "same film, different paint"; the
    reviewer scores originality down. Change devices, type system, transitions and camera language, not only hue.
43. Arabic letter-spacing or per-letter Arabic animation → broken joins. Animate words/lines; track Latin only.
44. Velocity blur on stepped (on-twos) animation → smeared stop-motion. Stepped styles set `cameraBlur 0`.
45. Large smooth gradients without grain → banding in H.264. Add grain 2–6 %.
46. Hairlines under 2 px (line-art under 3 px) → shimmer and vanish in the encode.
47. More than 3 flashes per second, or large saturated-red flashes → photosensitivity risk. Never.
48. Mixed stroke widths, corner radii or illustration conventions → clip-art look. One shape language per film.
49. Skipping style frames → whole shots animated on layouts that fail as posters; fix layout before motion.
50. "Calm" built as static → dead frames. Calm styles still move every moment (drift, breathing, slow reveals) and
    progress every beat.
51. A full drive mid-render (two test productions hit it: one lost its last fix, one rendered with 0.2 GB left) →
    `tools/doctor.py` reports free space; keep ≥ 5 GB before a master; delete stale `out/draft*` renders first.
52. Judging a snap-and-hold or flat style by "high" pixel-motion numbers → false "dead" verdicts. Pixel profiles
    gate only "high"; other styles are judged on still runs, beat floors and the hook's idea rate.

## First session
53. "Copy the template" left ambiguous between a named sub-folder and the current folder → the agent and the brief
    disagreed on where the project lives. One rule, stated once: `engine.md` › Setup.
54. Windows `tar.exe` mangles non-ASCII names when unzipping the skill itself → `python -m zipfile -e <zip> <dest>`
    (`engine.md` › Setup).
55. Writing a template `docs/*.md` file straight off → the Write tool refuses to overwrite a file it hasn't seen
    you read in this session, one refusal per doc. `Read` each template doc once before your first `Write`/`Edit`.
56. `mix(a, b, t)` (`engine/ease.ts`) used to only accept `#rrggbb` and return `rgb(...)`; nesting
    `mix(mix(a, b, t), c, u)` silently produced `NaN` channels → an invisible fill, no thrown error, cost a whole
    draft round before anyone noticed the card had vanished in stills. Fixed: `mix`/`mixA`/`alpha`/`contrast` now
    all read hex (#rgb/#rgba/#rrggbb/#rrggbbaa), rgb()/rgba(), hsl()/hsla() and `transparent`/`white`/`black`
    (via `rgbaOf`) including each other's own output, so nesting is safe. The flip side: `alpha()`, `mixA()`,
    `mix()` and `contrast()` now THROW on anything else — `var(--x)`, `currentColor`, other CSS names (`red`),
    `oklch()`/`lab()` — naming the bad value; that render error is the fix working, not an engine bug (it used to
    go silently black/`NaN`). Pass a palette value from `STYLE`, not a CSS variable or keyword.
57. `take_eval.py` (whisper, medium model, CPU) takes ≈ 20 minutes PER TAKE — don't assume a multi-minute run has
    hung; it prints progress as it goes.

## Second-round cold tests (C, D)
58. **A component with a `KLine` (or anything reading `useCurrentFrame`/`useStepped`) reused in ANOTHER shot
    re-types.** `KLine` animates from the frame of the `Sequence` it is rendered in, not from the `f` you pass it.
    Test D re-used the d5 panel in the end shot for a match cut; its `at` values were still relative to d5's start,
    so inside the end shot (local frame 0 again) every word typed on a second time — a major (a "broken match").
    Fix pattern: every `at` inside a reusable component is computed as `ws(line, i) − B`, where `B` is a prop =
    the start frame of the shot that is RENDERING it (`SHOT[thisShot][0]`), never of the shot it came from — in
    the follow-on shot the `at`s go negative and the words are simply there. For a panel that should not move at all
    in the new shot, Remotion's `<Freeze frame={n}>` around it also works. Check the first frames of the new shot in
    stills.
59. **The energy floor fails on type-only beats, however big the type** — a whole 88 px word entry or a veiled
    full-frame glyph rain ≈ 0.3 on the 160×90 proxy; camera moves and large area changes clear 0.8
    (`craft.md` › 7 table). Plan the story action on the board; probe one beat with `tools/energy_probe.py`
    instead of re-rendering whole drafts (test D spent ~1 h on five drafts here).
60. **Pronunciation hints in the display text** («أبنيهْ», «<الكلمة>ْ،», «شُغُل») leak into the subtitles and the screen.
    Hints go in the line's `say` (`voice.md` › Respell); `text` stays the display text.
61. **Posters on "low motion" frames** caught half-typed lines (a type-on-voice line moves few pixels while it
    builds) and skipped the hook. `deliver.py` now requires complete (after the last onset + entry) AND settled
    (≥ 0.3 s still) frames and always includes a hook frame; re-pick with `--posters-only` without re-encoding.
62. **ElevenLabs outage = no music/SFX either.** The voice ladder alone leaves the score undefined in an unattended
    session → the audio ladder (`audio.md`) ends in `tools/synth_audio.py` (original, labelled SYNTHETIC).
63. **Reviewer placeholders.** A long tool run cut off mid-review left "KW_PLACEHOLDER"/"ASR_PLACEHOLDER" in the
    saved report twice → grep the report before accepting it (`review-loop.md` › 4).

## Motion grammar (wave 0, 2026-09-28)
64. **Remotion's `spring()` starts from rest** — its peak velocity comes 3–4 f in, so a "snappy" spring entry is
    not front-loaded (a finale built on it measured 0.14 front-loaded bursts vs 0.25–0.72 in the references). A snap
    that must START moving uses `snapSpringTo` (initial velocity) or `E.snapDrift`; the 'spring' text entry does.
65. **A signature on a catalogue or a 4 s clip is not a film statistic.** The Grammar gallery holds after every tile
    lands (near-still 46 %) and a continuous camera raises the d30 baseline so attack/front-loading read like R04
    (a journey film). Gate a film with its template's targets on the whole cut; use `grammar_gallery` only for the
    gallery.
66. **`RGBSplit`/glitch on an opaque ground** turned a dark-grey scene pure black for its 41 f — the channel copies
    now blend inside an isolated transparent group. Any screen/multiply trick: isolate it, never paint a ground.
