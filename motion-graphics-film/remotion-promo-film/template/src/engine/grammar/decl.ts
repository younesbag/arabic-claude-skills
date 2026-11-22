/* Declarations for the numeric gate (tools/signature.py) — pure, no React.
   A composition declares its music grid, structural hinges, tracked values (springs, entries, staggers) and
   transitions at MODULE TOP LEVEL (e.g. src/film/cues.ts, src/gallery/grammar/plan.ts), and its components read the
   same frames/functions — so what is declared is exactly what renders. tools/export-beats.mjs bundles that module,
   calls declared() and writes the result into out/beats.json; signature.py measures overshoot, time-to-peak,
   stagger, hinge beat error and transition vocabulary from it deterministically (no computer vision). */

export type HingeDecl = {id: string; f: number; kind: string | null};
export type TrackDecl = {id: string; group: string | null; at: number; from: number; to: number; range: [number, number]; fn: (f: number) => number};
export type TransitionDecl = {id: string; kind: string; at: number; dur: number};
export type GridDecl = {bpm: number; offsetF: number; fps: number};
export type TypeRangeDecl = {maxPx: number; minPx: number; minReadPx: number};

const REG = {
  grid: null as GridDecl | null,
  hinges: new Map<string, HingeDecl>(),
  tracks: new Map<string, TrackDecl>(),
  transitions: new Map<string, TransitionDecl>(),
  typeRange: null as TypeRangeDecl | null,
};

/** the film's music grid (makeGrid() calls this for you when `declare` is true) */
export const declareGrid = (g: GridDecl) => {
  REG.grid = {...g};
  return g;
};
/** a structural hinge (cut, drop, state change, landing) that must sit within ±1 f of a beat. Returns f, so it can
 *  be used inline: `const DROP = hinge('drop', G.beatF(4), 'flash')`. Re-declaring an id overwrites it. */
export const hinge = (id: string, f: number, kind: string | null = null) => {
  REG.hinges.set(id, {id, f: Math.round(f), kind});
  return f;
};
/** a tracked value (scale, x, opacity…) over a frame range — the gate reads its overshoot, time-to-peak, settle and
 *  (by group) stagger. `fn` must be the SAME function the component renders. Returns fn. */
export const declareTrack = (id: string, t: {at: number; from: number; to: number; range: [number, number]; fn: (f: number) => number; group?: string}) => {
  REG.tracks.set(id, {id, group: t.group ?? null, at: t.at, from: t.from, to: t.to, range: t.range, fn: t.fn});
  return t.fn;
};
/** a designed boundary of a declared kind (CRTCollapse, LightBarWipe, carryCut…). Returns `at`. */
export const declareTransition = (kind: string, at: number, dur: number, id = `${kind}@${Math.round(at)}`) => {
  REG.transitions.set(id, {id, kind, at: Math.round(at), dur: Math.round(dur)});
  return at;
};
/** the largest and smallest type on screen (px at 1080p) and the smallest text the viewer must read */
export const declareTypeRange = (maxPx: number, minPx: number, minReadPx: number) => {
  REG.typeRange = {maxPx, minPx, minReadPx};
};

/** frames between a hinge and its nearest beat (needs a declared grid) */
export const hingeErrors = () => {
  const g = REG.grid;
  if (!g) return [];
  const per = (60 * g.fps) / g.bpm;
  return [...REG.hinges.values()].map((h) => {
    const n = Math.round((h.f - g.offsetF) / per);
    const err = h.f - (g.offsetF + n * per);
    return {...h, beat: n, errF: Math.round(err * 100) / 100};
  });
};
/** hinges further than `tol` frames from a beat — call in a check script; throw to fail a build */
export const checkHinges = (tol = 1) => hingeErrors().filter((h) => Math.abs(h.errF) > tol);

/** JSON-able snapshot for tools/export-beats.mjs → out/beats.json (tracks evaluated frame by frame) */
export const declared = () => ({
  grid: REG.grid,
  hinges: hingeErrors().length ? hingeErrors() : [...REG.hinges.values()],
  tracks: [...REG.tracks.values()].map((t) => {
    const [a, b] = t.range;
    const values: number[] = [];
    for (let f = a; f <= b; f++) values.push(Math.round(t.fn(f) * 1e5) / 1e5);
    return {id: t.id, group: t.group, at: t.at, from: t.from, to: t.to, f0: a, values};
  }),
  transitions: [...REG.transitions.values()].sort((x, y) => x.at - y.at),
  typeRange: REG.typeRange,
});
