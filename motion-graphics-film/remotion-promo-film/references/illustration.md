# Illustration in code — objects, characters, iso worlds, drawn lines, print textures

For illustrative families (flat vector, isometric, line-art, collage, retro print) you draw the art yourself as
SVG inside React: crisp at any scale, animatable part by part, and consistent because it comes from one system.
This file is a construction method, not an asset library — every film designs its own shapes from its style bible.

## 1. One construction system per film (write it in `docs/STYLE.md` › 5)
- Grid unit (e.g. 8 px), corner radius set (e.g. 12/24/48), ONE stroke width (or none), tone model per colour:
  base, shade (−12 % lightness), highlight (+10 %), shadow (15–20 % black, one light direction for the film).
- Silhouette test: every object must be recognisable as a flat single-colour silhouette at ¼ size.
- Detail budget: 3–7 primitives per object. More detail = clip-art noise, not quality.

## 2. Objects from primitives (a pattern to adapt, not to copy)
```tsx
// a document/invoice: body, folded corner (shade tone), text bars, one accent mark
const Doc: React.FC<{x: number; y: number; s?: number; t: {base: string; shade: string; line: string; accent: string}}> =
  ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-120} width={180} height={240} rx={18} fill={t.base} />
    <path d="M50 -120 L90 -80 L50 -80 Z" fill={t.shade} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-60} y={-70 + i * 34} width={i === 3 ? 70 : 120} height={12} rx={6} fill={t.line} />)}
    <circle cx={50} cy={80} r={22} fill={t.accent} />
  </g>
);
```
Make every object a component with its own `s`, tones from `useStyle()`, and named parts you can animate (the
corner folds, the bars write in, the accent pops). Use `@remotion/shapes` (`makeRect`, `makeCircle`,
`makeTriangle`, `makeStar`, `makePolygon`) for exact primitives and `lucide-react` paths only as a starting
skeleton (redraw them in your fill/stroke system — mixed icon styles read as clip-art).

## 3. Characters: faceless, rigged, pose-to-pose
```tsx
// a limb = two capsules with pivots; angles in degrees; w = limb thickness
const Limb: React.FC<{x: number; y: number; len: number; a1: number; a2: number; w: number; c: string}> = ({x, y, len, a1, a2, w, c}) => (
  <g transform={`translate(${x} ${y}) rotate(${a1})`}>
    <line x1={0} y1={0} x2={0} y2={len} stroke={c} strokeWidth={w} strokeLinecap="round" />
    <g transform={`translate(0 ${len}) rotate(${a2})`}>
      <line x1={0} y1={0} x2={0} y2={len * 0.95} stroke={c} strokeWidth={w} strokeLinecap="round" />
    </g>
  </g>
);
type Pose = {lean: number; head: number; armL: [number, number]; armR: [number, number]; legL: [number, number]; legR: [number, number]};
```
- Proportions fixed for the film (e.g. head ⌀ = 0.6 × torso width, torso height = 1.6 × head); faceless or two dot
  eyes; hair/clothes as 1–2 shapes in the palette.
- Animate between named poses with `pr()`/`sp()`; overlap: torso leads, head follows 2 f later, arms 3–4 f later,
  hands/props 5–6 f later. Anticipation (a 3–4 f counter-move) before big gestures; settle with the style's overshoot.
- Idle life during holds: breathing (torso scaleY 1 ± 0.015, period 2–3 s), a blink every 2.5–4 s (eye scaleY
  1→0.1→1 over 6 f), a slight weight shift.
- One clear action per beat, and it's the action the voice is talking about.

## 4. Morphs between objects (the flat-vector signature transition)
`MorphPath` (interpolatePath) is cleanest between paths of similar structure and point order — draw both shapes
starting at the same point, same direction, similar number of segments. Hide the in-between with scale/rotation
(spin 90–180° while morphing) and keep the colour change on the same frames.

## 5. Isometric worlds
```ts
const C30 = Math.cos(Math.PI / 6), S30 = Math.sin(Math.PI / 6);
const iso = (x: number, y: number, z = 0) => ({sx: (x - y) * C30, sy: (x + y) * S30 - z}); // world units → screen
```
A box = three polygons (top at z + h, left face, right face) in the tone model (top highlight, left base, right
shade). Build blocks by animating h from 0 (`back` ease), move items along paths with constant speed, keep ONE
world and pan the camera across it.

## 6. Drawn lines (line-art, blueprint, handwriting feel)
- Draw at constant speed: `frames = getLength(d) / speed` (25–45 px/f), `DrawPath` with that duration; start the
  next stroke before the previous finishes (overlap) unless the style is strictly sequential.
- Round caps and joins; ≥ 3 px at 1080p; fills flood in 10–16 f after the stroke closes.

## 7. Print and paper textures
- Paper: SVG `feTurbulence` (baseFrequency 0.6–0.9, numOctaves 3) → `feColorMatrix` to 4–8 % alpha, multiplied
  over the ground (`Grain` in `shapes.tsx` is the moving film-grain version).
- Halftone: an SVG `<pattern>` of circles used as a mask; dot size encodes tone.
- Misregistration: the same shape twice in two spot colours, offset 4–10 px, `mix-blend-mode: multiply`, drifting
  into register.
- Cut-out edge: an irregular path (seeded `rnd` jitter on a polygon) + a white 6–10 px border + paper shadow.

## 8. Quality checklist for any illustration
One stroke width, one radius set, ≤ 6 colours plus tones, one light direction, silhouettes readable at ¼ size, no
off-system icons, every object moves with purpose (never a static sticker on a background), and labels/numbers
inside illustrations are still true (`product-truth.md`).
