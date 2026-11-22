/* a11 · The transitions library. Every component takes `at` (local frame the transition starts) and draws; the shot
   owns WHEN (put `at` on a hinge of the beat grid), the component owns the measured choreography. Existing
   engine/transitions.tsx (Wipe, Push, ZoomThrough, ShapeCarry, Flash, matchRect) stay as they are.
   Vocabulary rule: style.transitions is the ALLOWED set (no 3–5 cap); every boundary is designed, a new kind per
   beat is fine (R07: ≥ 12 kinds in 20 s; R03: 7 in 15 s). Flashes: 1–2 f, ≤ 3 per film, only on hinges. */
export * from './CRT';
export * from './ZoomIris';
export * from './LightBar';
export * from './ZoomDefocus';
export * from './ColourFlood';
export * from './ShapeMatch';
export * from './PixelTeleport';
export * from './Glitch';
export * from './Paper';
export * from './RollMatch';
export * from './Swing3D';
export * from './Scatter';
export * from './Implode';
export * from './Smear';
export * from './Goo';

/** catalogue: kind (style.transitions / declareTransition) → component, default length in frames @60, source */
export const TRANSITIONS = [
  {kind: 'carryCut', component: 'carryCut() + PoseLayer', dur: 36, source: 'R01 SM2'},
  {kind: 'crt', component: 'CRTCollapse / CRTOpen', dur: 9 + 11, source: 'R03 SM2, R06 S2'},
  {kind: 'zoomIris', component: 'ZoomThroughIris', dur: 23, source: 'R03 SM3'},
  {kind: 'lightBar', component: 'LightBarWipe', dur: 17, source: 'R07 S8'},
  {kind: 'zoomDefocus', component: 'ZoomDefocus', dur: 11, source: 'R07 S7'},
  {kind: 'flood', component: 'ColourFlood', dur: 6, source: 'R08 S5, R01'},
  {kind: 'shapeMatch', component: 'ShapeMatch', dur: 16, source: 'R04 S8'},
  {kind: 'pixel', component: 'PixelTeleport', dur: 69, source: 'R06 S5'},
  {kind: 'glitch', component: 'GlitchRGB / RGBSplit', dur: 41, source: 'R06 S6, R03 SM1'},
  {kind: 'torn', component: 'TornEdgeRise / ScissorsTear', dur: 22, source: 'R09 S3/S4'},
  {kind: 'sheet', component: 'SheetSlide', dur: 10, source: 'R09'},
  {kind: 'roll', component: 'RollMatch (rollOut/rollIn)', dur: 48, source: 'R08 S3'},
  {kind: 'swing', component: 'Swing3D', dur: 30, source: 'R07 S9'},
  {kind: 'scatter', component: 'ScatterAssemble', dur: 30, source: 'R07 S10'},
  {kind: 'implode', component: 'ImplodeFlash', dur: 19, source: 'R07 S12'},
  {kind: 'smear', component: 'VerticalSmear', dur: 20, source: 'R02 SM9'},
  {kind: 'stepped', component: 'StopMotion', dur: 0, source: 'R09 S2'},
  {kind: 'goo', component: 'GooMorph', dur: 40, source: 'R02, R05'},
] as const;
