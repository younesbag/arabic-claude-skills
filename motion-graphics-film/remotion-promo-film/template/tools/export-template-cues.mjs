// node tools/export-template-cues.mjs --entry src/templates/T07_proof_pulse/cues.ts [--out out/cues_t07.json]
// Bundles a template's cue module (pure TS: exports CUE_SHEET = {bpm, offsetF, fps, total, sections, cues}) with the
// esbuild that ships with Remotion and writes it as JSON for tools/cue_synth.py. Run after ANY timing change.
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const argv = process.argv.slice(2);
const arg = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const entry = arg('--entry');
if (!entry) throw new Error('usage: node tools/export-template-cues.mjs --entry <cues.ts> [--out out/cues.json]');
const outFile = arg('--out', 'out/cues_template.json');
fs.mkdirSync(path.dirname(path.resolve(outFile)), {recursive: true});
const tmp = path.resolve('out/.cues.bundle.mjs');
buildSync({entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: tmp, loader: {'.json': 'json'}, logLevel: 'error', jsx: 'automatic'});
const m = await import(pathToFileURL(tmp).href + `?v=${Date.now()}`);
fs.rmSync(tmp, {force: true});
if (!m.CUE_SHEET) throw new Error(`${entry} does not export CUE_SHEET`);
fs.writeFileSync(outFile, JSON.stringify(m.CUE_SHEET, null, 1));
console.log(`cues ${m.CUE_SHEET.cues.length} · sections ${m.CUE_SHEET.sections.length} · ${m.CUE_SHEET.bpm} BPM · ${m.CUE_SHEET.total} f → ${outFile}`);
