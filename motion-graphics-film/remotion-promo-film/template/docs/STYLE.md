# Style bible — <film>

Written BEFORE any shot (`references/creative-direction.md`). Every field concrete: hex, px, frames @60, names.
Then transcribe it into `src/style.ts` and set `ENERGY` / `HOLDS` in `src/film/grid.ts`.

## 1. Concept
<one sentence a designer could draw from>

## 2. Family & feel
Family: <from references/styles.md> · borrowed device (max one, with reason): <…>
Feels: <3 adjectives> · Never feels: <3 anti-adjectives>
Why this family for this brand/message/audience: <2–3 lines; the candidates you rejected and why>
Originality check: not the Gallery's neutral look; not the case study's look. Differences from the case study (if
same family): <≥ 3 of palette logic / type system / transition vocabulary / camera language / texture>

## 3. Palette roles (from the brand's real colours)
| Role | Hex | Source / derivation | Text on it (contrast) |
|---|---|---|---|
| bg | | | ink … : 1 |
| surface | | | |
| ink | | | |
| inkSoft | | | |
| accent | | | onAccent … : 1 |
| accent2 | | | |
| onAccent | | | |
| line | | | |
| dark | | | onDark … : 1 |
| onDark | | | |
Accent ramp for fresh words: <3 hex or "none">

## 4. Type
Families: Arabic <family, licence> · Latin <family, licence> · display <if different>
Weights: rest <…> · key <…> · light <…> · case <…> · tracking <Latin only> · line-height <≥ 1.3 Arabic>
Scale at 1080p (on screen): display <px> · title <px> · body <px> · caption <px> · max words per screen <n>

## 5. Shape, depth, texture
Geometry <geometric / organic / hand-cut> · radius <px> · stroke <px> · depth <flat / soft shadow / long / paper /
glass / 3D> · shadow spec <offset, blur, opacity> · texture <grain amount / paper / halftone / none>

## 6. Motion signature
| Parameter | Value |
|---|---|
| enter / exit frames | |
| easing enter / exit / move / settle | |
| overshoot % | |
| stagger frames | |
| text entry / exit | |
| accent ramp frames | |
| camera | locked / drifting / aggressive; velocity blur on/off (`cameraBlur`) |
| stepped | 1 smooth / 2 on twos / 3 |
| during holds | <what keeps moving> |

## 7. Transition vocabulary
| Kind | When it is used |
|---|---|
| | |
Flash allowance: <frames, default 0>

## 8. Energy
Profile: <calm / balanced / high> · curve over the beats: <e.g. 2-3-3-1-2-3-1>

## 9. Sound palette
Music: <tempo, instrumentation, or none> · SFX materials: <…> · mix intent: <…>

## 10. Signature moves (only this film)
1. <…>
2. <…>
3. <…>

## 11. Do / Don't
Do: <5 specific rules>
Don't: <5 specific rules>
