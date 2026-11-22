// node tools/export-beats.mjs [--entry src/film/grid.ts] [--out out/beats.json]
// Bundles the entry module (default the film's grid.ts) with the esbuild that ships with Remotion and writes:
//   {fps, beats: [{id, start, end, energy, hold}]}   (SECONDS, from SHOT / ENERGY / HOLDS — motion/pacing gates)
//   + grid, hinges, tracks, transitions, typeRange   (FRAMES, from the grammar declarations — tools/signature.py)
// Declarations (hinge(), declareTrack(), declareTransition(), declareTypeRange(), makeGrid()) run at the entry's
// module top level or in modules it imports; the entry exposes them by re-exporting `declared` from
// engine/grammar/decl (grid.ts does). Run after ANY timing change.
// The Grammar gallery: node tools/export-beats.mjs --entry src/gallery/grammar/plan.ts --out out/gallery_beats.json
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const argv = process.argv.slice(2);
const arg = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const entry = arg('--entry', 'src/film/grid.ts');
const outFile = arg('--out', 'out/beats.json');

fs.mkdirSync(path.dirname(path.resolve(outFile)), {recursive: true});
const tmp = path.resolve('out/.grid.bundle.mjs');
fs.mkdirSync(path.dirname(tmp), {recursive: true});
buildSync({entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: tmp, loader: {'.json': 'json'}, logLevel: 'error', jsx: 'automatic'});
const m = await import(pathToFileURL(tmp).href + `?v=${Date.now()}`);
fs.rmSync(tmp, {force: true});
const r = (x) => Math.round(x * 1000) / 1000;
const beats = Object.entries(m.SHOT ?? {}).map(([id, [a, b]]) => ({
  id,
  start: r(a / m.FPS),
  end: r(b / m.FPS),
  energy: m.ENERGY?.[id] ?? null,
  hold: Boolean(m.HOLDS?.[id]),
}));
const missing = beats.filter((b) => b.energy === null).map((b) => b.id);
const decl = typeof m.declared === 'function' ? m.declared() : {grid: null, hinges: [], tracks: [], transitions: [], typeRange: null};
fs.writeFileSync(outFile, JSON.stringify({fps: m.FPS, beats, ...decl}, null, 1));
const off = (decl.hinges ?? []).filter((h) => h.errF !== undefined && Math.abs(h.errF) > 1);
console.log(
  `beats ${beats.length} · hinges ${decl.hinges?.length ?? 0}${decl.grid ? ` (grid ${decl.grid.bpm} BPM @${decl.grid.offsetF})` : ''} · tracks ${decl.tracks?.length ?? 0} · transitions ${decl.transitions?.length ?? 0} → ${outFile}` +
    (missing.length ? `  (no ENERGY for: ${missing.join(', ')})` : '') +
    (off.length ? `\n  WARN hinges > ±1 f off the beat: ${off.map((h) => `${h.id}@${h.f} (${h.errF > 0 ? '+' : ''}${h.errF} f)`).join(', ')}` : ''),
);
