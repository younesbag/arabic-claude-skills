// node tools/grammar-check.mjs → runs src/engine/grammar/__check__.ts (bundled with the esbuild that ships with
// Remotion) and exits 1 if any measured default drifted (spring overshoots, snapDrift front-loading, carry-cut
// velocity match, beat grid maths, rig continuity). Pure modules only — no browser needed, ≈ 1 s.
import {buildSync} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

fs.mkdirSync('out', {recursive: true});
const tmp = path.resolve('out/.grammar-check.bundle.mjs');
buildSync({entryPoints: ['src/engine/grammar/__check__.ts'], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: tmp, logLevel: 'error', jsx: 'automatic'});
const m = await import(pathToFileURL(tmp).href + `?v=${Date.now()}`);
fs.rmSync(tmp, {force: true});
process.exit(m.GRAMMAR_CHECK_FAILS ? 1 : 0);
