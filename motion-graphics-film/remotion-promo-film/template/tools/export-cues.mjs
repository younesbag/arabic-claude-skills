// node tools/export-cues.mjs → audio/cues.json (bundles src/film/cues.ts with the esbuild that ships with Remotion)
// Run after ANY timing change (new voice, re-timed shot) — the mix reads this file, not the TS.
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const out = path.resolve('audio/.cues.bundle.mjs');
buildSync({entryPoints: ['src/film/cues.ts'], bundle: true, format: 'esm', platform: 'node', outfile: out, loader: {'.json': 'json'}, logLevel: 'error'});
const m = await import(pathToFileURL(out).href + `?v=${Date.now()}`);
const V = JSON.parse(fs.readFileSync('src/voice.generated.json', 'utf8'));
fs.writeFileSync('audio/cues.json', JSON.stringify({voiceOffset: V.offset, cues: m.CUES, anchor: m.ANCHOR, trim: m.TRIM}, null, 1));
fs.rmSync(out, {force: true});
console.log('cues', m.CUES.length, '→ audio/cues.json');
