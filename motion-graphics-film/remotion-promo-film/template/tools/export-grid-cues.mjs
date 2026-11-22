// node tools/export-grid-cues.mjs --entry src/templates/<T0x>/cues.ts [--out out/cues_grid.json]
// Bundles a template's cue module (pure TS) with the esbuild that ships with Remotion and writes its CUE_SHEET —
// {fps, bpm, offsetF, total, music: {...sections in frames}, hits: [{f, kind, gain, len?}]} — for tools/synth_grid.py
// (no-VO music + SFX on the beat grid) or for an ElevenLabs Music/SFX brief. Run after ANY timing change.
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const argv = process.argv.slice(2);
const arg = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const entry = arg('--entry');
if (!entry) throw new Error('usage: node tools/export-grid-cues.mjs --entry src/templates/<T0x>/cues.ts [--out out/cues_grid.json]');
const outFile = arg('--out', 'out/cues_grid.json');
fs.mkdirSync(path.dirname(path.resolve(outFile)), {recursive: true});
const tmp = path.resolve('out/.cues.bundle.mjs');
buildSync({entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: tmp, loader: {'.json': 'json'}, logLevel: 'error', jsx: 'automatic'});
const m = await import(pathToFileURL(tmp).href + `?v=${Date.now()}`);
fs.rmSync(tmp, {force: true});
if (!m.CUE_SHEET) throw new Error(`${entry} exports no CUE_SHEET`);
fs.writeFileSync(outFile, JSON.stringify(m.CUE_SHEET, null, 1));
const kinds = {};
for (const h of m.CUE_SHEET.hits) kinds[h.kind] = (kinds[h.kind] ?? 0) + 1;
console.log(`cues ${m.CUE_SHEET.hits.length} (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')}) · ${m.CUE_SHEET.bpm} BPM · ${m.CUE_SHEET.total} f → ${outFile}`);
