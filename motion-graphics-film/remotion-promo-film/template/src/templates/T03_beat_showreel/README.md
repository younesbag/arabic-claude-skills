# T03 · beat_showreel (technique of R03 — dark kinetic promo, 15 s, music only)

The full catalogue entry — when to use, props, beat sheet, audio cue sheet, acceptance — is
`references/templates.md › T03`. This folder:

| file | what |
|---|---|
| `index.tsx` | `T03BeatShowreel` composition + `T03_META` (registry) + `calculateT03Metadata` (duration = 32 beats) |
| `params.ts` | the props API (`T03Params`), `T03_REBUILD` (neutral English acceptance rebuild), `T03_AR_SAMPLE` (Arabic RTL), `validateT03` |
| `timeline.ts` | the beat sheet: every event as a beat position on `makeGrid(bpm, 60, offsetF)` |
| `motion.ts` | every measured motion function (shots render them, `plan.ts` declares them) |
| `ui.tsx` | context, atmosphere plane, blur layers, caption (sans + contrast accent), mark, cards, icons |
| `fonts.tsx` | Cairo (display, OFL), Noto Serif Italic (Latin accent, Apache-2.0), Amiri (Arabic accent, OFL) + font gate |
| `shots/` | S1Hook · S2Ignite · S3Wall (S3 + S4) · S5Calendar (S5 + S6) · S7Stats · S8End |
| `plan.ts` | gate declarations (hinges, tracks, transitions, type range) → `tools/export-beats.mjs` |
| `cues.ts` | the no-VO audio cue sheet on the same grid → `tools/export-grid-cues.mjs` → `tools/synth_grid.py` |
| `targets.json` | acceptance targets for `tools/signature.py` |

Compositions: `T03` (default = Arabic sample props) and `T03-Rebuild` (acceptance rebuild). Pipeline:

```bash
node tools/export-beats.mjs --entry src/templates/T03_beat_showreel/plan.ts --out out/t03_beats.json
node tools/export-grid-cues.mjs --entry src/templates/T03_beat_showreel/cues.ts --out out/t03_cues.json
python tools/synth_grid.py out/t03_cues.json --out audio/t03          # or ElevenLabs Music + SFX (templates.md)
node tools/render.mjs out/t03.mp4 --comp T03-Rebuild                   # silent picture
ffmpeg -i out/t03.mp4 -i audio/t03/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/t03a.mp4
python tools/signature.py out/t03a.mp4 --beats out/t03_beats.json --targets src/templates/T03_beat_showreel/targets.json
```
