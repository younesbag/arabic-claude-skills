# HERO-SPEC (also for each expensive section) — prompt-grade precision, no adjectives without numbers

## Archetype and why
<cinematic footage | living object | 3D object | kinetic type | layered depth | interactive toy> — because …

## Fonts
display: <family, weight, source> · body: … · latin runs: … · arabic digits: … (load method)

## Layers (z-order, bottom → top)
| z | Element | Position | Size | Content / asset | Notes |
|---|---|---|---|---|---|
| 0 | background media | fixed inset-0 | 100vw×100dvh, scale 1.08 | video URL / image | object-cover, playbackRate 1.25 |

## Typography
| Element | Text | Font | Size (clamp) | Line-height | Tracking | Colour |
|---|---|---|---|---|---|---|

## Chrome (nav, buttons, badges)
classes/values: radius, padding, glass recipe (background, blur, inset highlight, gradient border mask), hover, active

## Motion table
| Element | Property | From → To | Duration | Delay | Easing | Trigger |
|---|---|---|---|---|---|---|
| media | x/y | cursor-target ±20px, lerp 0.06 | rAF | — | lerp | mousemove (fine pointer only) |

## Interaction with the primary CTA
hover: … · focus: … · press: …

## Breakpoints & mobile
≤ 768: … · ≤ 400: … · fold check: CTA bottom ≤ 640 on 360×640

## Reduced motion / no-JS / reduced transparency
…

## Performance budget
LCP element · media weight · JS for this section
