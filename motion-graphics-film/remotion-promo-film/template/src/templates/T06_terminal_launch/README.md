# T06 — terminal launch (technique of R06, content of your own)

A dark, one-accent dev-tool launch told by a **typed caption narrator** on a fixed layer, while a virtual camera
re-frames the UI stage underneath, and every boundary is a designed event from one transition family:
**CRT line · glyph scramble-decode · whip-zoom morph · pixel teleport · RGB edge-halo + matrix glitch**.
Structural hinges sit on the beat grid (±1 f), micro-events stay free, and hard 300–350 ms silences precede the
reveals. No voice-over by design (the captions ARE the narration). Source analysis: `motion-refs/analysis/R06/SPEC.md`.

Files: `params.ts` (props + neutral placeholders) · `plan.ts` (beat layout, events, cameras, captions, glitches,
silences, cue sheet — pure) · `timing.ts` (typing clock, camera evaluator) · `layout.ts` (world rects) ·
`index.tsx` (composition: ground → stage under cameras → screen FX → caption layer → grain → fade) ·
`caption.tsx` · `fx.tsx` · `glyphs.tsx` · `links.tsx` · `ui.tsx` · `scenes/*` · `rebuild.plan.ts` (declarations
for the gate) · `score.py` (synthetic score + SFX + −14 LUFS mix on the grid) · `check.py` (T06 numeric targets) ·
`targets.json`.

## Use
```bash
# 1 fill props (params.ts types) — scenes, captions, UI content rebuilt from REAL screens, palette, logo, url
# 2 declarations → cue sheet → audio (or a licensed / ElevenLabs track at the same BPM; set `music`)
node tools/export-beats.mjs --entry src/templates/T06_terminal_launch/rebuild.plan.ts --out out/t06_beats.json
python src/templates/T06_terminal_launch/score.py --beats out/t06_beats.json --out public/T06/mix.wav
# 3 picture (silent) + mux
node tools/render.mjs out/t06.mp4 --comp T06            # or T06-Rebuild / T06-Full
ffmpeg -i out/t06.mp4 -i public/T06/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/t06_av.mp4
# 4 gates
python tools/signature.py out/t06_av.mp4 --beats out/t06_beats.json --targets src/templates/T06_terminal_launch/targets.json --out out/t06_sig.json
python src/templates/T06_terminal_launch/check.py --beats out/t06_beats.json --video out/t06_av.mp4 --signature out/t06_sig.json --targets src/templates/T06_terminal_launch/targets.json
```
For your own film, copy `rebuild.plan.ts` to a `film.plan.ts` that builds YOUR props (so the declared hinges/cues
are the ones you render), and register a composition with those props.

## Props (`T06Props`)
| prop | meaning |
|---|---|
| `bpm`, `offsetF` | the music grid (R06 112.3 BPM, beat 32.06 f @60). Scene lengths are in **beats**; every hinge lands on one |
| `dir` | `'ltr'` caption layer lower-left; `'rtl'` lower-right (6 % W from the right), Arabic captions type by whole words |
| `palette` | `bg glow surface surface2 line ink inkSoft inkMute accent onAccent fringeA fringeB danger` — ONE accent; the fringe pair appears only inside glitches |
| `fonts` | `{mono, sans}` families (files in `fonts.ts`; default IBM Plex Mono + IBM Plex Sans Arabic, OFL) |
| `productName`, `wordmark`, `wordmarkBrightFrom` | the boot/end lockup; `'pixel'` dot-matrix (Latin only), `'text'` live shaped text (Arabic), `'auto'` |
| `logo` | `{kind:'mark'}` placeholder or `{kind:'path', d, viewBox}` your mark (drawn on the accent tile) |
| `urlPrefix`, `url`, `subline` | end card: `$ open https://…` typed on the caption cadence + a small subline |
| `demoLabel` | label for rebuilt UI with demo data |
| `music` | mixed track under `public/` (the `-Rebuild` comp plays it in Studio) or `null` |
| `captionSize` | 60 px (0.6 em mono advance = R06's 36 px) |
| `scenes[]` | ordered `{kind, beats, caption?: {l1, l2?, at?, l2At?}, content}`; kinds below. `*word*` = accent keyword |

Scene kinds and their built-in choreography (beats from the scene start; `E` = scene end):
| kind | enters by | inside (hinges **bold**) | min beats |
|---|---|---|---|
| `boot` | — | caret blinks on the beat; name types (0.75); glyph cloud (1.75); decode L→R (2.5); **drop** glitch + icon snap (`drop`, default 4) | 6 |
| `app` | **CRT line**: collapse on beat 0, line widens (spring k250 d16 m0.5), lifts, **panel opens on beat 1** | prompt types; **snap ×1.51 / 16 f on beat 4**; chip click + scramble swap (5); send + reframe spring (7); log lines; **whip ×3.6 / 10 f landing on E** | 10 |
| `diagram` | whip match-cut: the target row stays sharp in the blurred whip (DOF), 8 f cross-morph into the same glyph, pull-back from ×3.3, pixel-flip | rows, dotted connectors + travelling squares (1), events table types (2), reframe spring (3), badges (5) | 8 |
| `teleport` | **zoom-out chroma glitch** peak on beat 0 | menu click (1–2), **pixel flood on 3** → flight 60–84 f → reveal 22 f → re-centre → accelerating exit (E−56) ; **silence E−21…E** | 10 |
| `hero` | **reveal on beat 0** (continuous world) | char-built sphere decodes and turns, fan-out links, cards with progress; lateral parallax pan (2.25) | 6 |
| `queue` | **character-cell dissolve under the matrix field** (attack 22, release 60) | follow-up types + joins the queue; **CRT line flash on 3** + time-skip label; silence; **result glitches in on 4** | 7 |
| `table` | **zoom-fade** on beat 0 (camera starts ×1.45) | CLI chip slides in; rows multiply 1→8 (stagger 6 f) with reframe (1) | 4 |
| `repo` | **3D swing glitch** on beat 0 | tree types in; **stamp slam on 1** (×3 → 1, spring k620 c30 + impact, fringe) ; options | 5 |
| `end` | **outro CRT collapse on 0**, the line flickers through the silence, **the lockup glitch-decodes out of the line on 1** | url types (2), glint (3.5), subline decodes (4), fade 60 f cubic-in | 8 |

Holds are never parked: every camera pushes ≈ 0.9 %/s and drifts (`sway`, screen px, faded out before a whip), the
ground dot grid rides the camera (parallax 0.6), worlds are split into `<Plane p>` depth planes (ctx.tsx) so the drift
reads as parallax, per-frame grain, and each hold has one live element (spinner, travelling dots, turning sphere,
progress bars, beat-pulsed chip, typed tree). Blind judges scored "camera mostly locked off" and "parks" hardest.
Glitch boundaries are built from silhouettes UNDER the content (never a blended content layer — that strobed).

## Beat sheet — the acceptance rebuild (112.3 BPM, 60 fps, 2116 f = 35.3 s)
| beat | frame | hinge / event |
|---|---|---|
| 0–4 | 0–128 | intro (quiet pad + plucks); `$ ▮` → name types f24 → glyph cloud f56 → decode f80 |
| **4** | 128 | DROP: glitch + icon snap (kick/sub enter, crash) |
| **6 / 7** | 192 / 224 | CRT collapse / panel open |
| **10** | 321 | snap zoom ×1.51 (caption #1 starts +2 f) |
| **16** | 513 | whip ×3.6 lands → diagram |
| **26** | 833 | glitch → split view |
| **29** | 930 | pixel flood → flight → reveal 1068 |
| **36** | 1154 | hero reveal (silence 1133–1154) |
| **42** | 1346 | matrix glitch → queue |
| **45 / 46** | 1443 / 1475 | line flash / result reveal (silence 1457–1475) |
| **49** | 1571 | zoom-fade → table |
| **53 / 54** | 1699 / 1731 | glitch → repo / stamp slam |
| **58 / 59** | 1859 / 1891 | outro collapse / logo decode (silence 1873–1891) |
| 66 | 2116 | end (fade 2056–2116) |

## No-VO audio cue sheet (generated by `plan.ts` → `out/t06_beats.json` → `score.py`)
| cue | when | sound |
|---|---|---|
| `tick` | every typed caption/prompt/url unit (22.5 /s) | tiny key click, −20 dB |
| `chatter` | glyph cloud → decode, chip swap, hero decode, flash label | random square bleeps |
| `drop` + `glitch` | boot drop | impact + bit-crushed burst; the groove starts |
| `crtOff` / `crtOn` | CRT collapses / opens | descending / rising zap |
| `swish` | snap zoom, connectors, zoom-fade | short filtered-noise swell |
| `whoosh` | whip landing | swell peaking ON the landing + low thump |
| `click` | chip, menu, send | UI click |
| `flood` + `sparkle` | teleport flood / flight | low whomp + scattered high pings |
| `riser` | 1–1.1 s ending at each silence | swept noise + rising tone |
| `impact` | every reveal after a silence | sub boom + air |
| `stamp` | stamp slam | thud + knock |
| `pop` | badges, cards, rows, options | soft pop |
| `outro` | logo → end | pad + ticking pulse, fade with the picture |
Music: 112.3 BPM four-on-the-floor from the drop, sub-heavy (≈ 75 % < 80 Hz), clap 2/4, 16th hats, a noise crash on
every bar downbeat, pads sidechained to the kick, **hard silences** (music + SFX = 0) for the plan's `silences`.
Mix −14 LUFS, TP ≤ −1.5 dBTP, LRA ≈ 2 LU, centroid ≈ 2.9 kHz, > 6 kHz share ≈ 0.23.
**Sourcing ladder:** (1) ElevenLabs Music: "dark minimal electronic, 112.3 BPM, 4/4, sub-heavy four-on-the-floor,
quiet 4-beat intro then drop at 2.14 s, bright noise crash on each bar, no vocals, 35 s" + ElevenLabs SFX per cue
family above (estimate credits; only within the user's authorised spend) — then cut the silences at the plan's
frames; (2) a licensed track the user picks (`tools/music_analyze.py` → `bpm/offsetF`, then rebuild the plan);
(3) `score.py` (this folder) — ORIGINAL + SYNTHETIC, label it as such.

## Arabic (dir: 'rtl')
Captions lower-right; Arabic types **whole words** (1 / 8 f) — the shaped word appears at once, never letters;
keywords via `*…*`; the caret sits left of the text; wordmark `'text'` mode decodes with a right→left mask of the
full shaped name (the glyph cloud is Latin noise, never Arabic letters); pixel effects only on Latin/brand marks;
Latin runs inside Arabic lines render in the mono stack (use `bidi()` for UI strings).

## Not copied from R06
Name, pixel wordmark, cloud mascot, screens and copy, harness product names/logos, the licence stamp text, the lime
+ magenta/cyan pairing. The rebuild uses an aqua accent (hue +98°) and a violet/amber fringe pair.
