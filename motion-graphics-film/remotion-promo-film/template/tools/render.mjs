// node tools/render.mjs <out.mp4> [--draft] [--from N --to M] [--comp Film|Gallery] [--allow-unset]
// Silent picture render (audio is mixed separately by tools/mix.py).
//   --draft       : JPEG frames, CRF 20, veryfast   → quick iteration (never judge sharpness on a draft)
//   default       : PNG frames, CRF 12, x264 slow   → the master picture (JPEG frames soften fine type)
//   --comp        : composition id (default Film; Gallery = the neutral instrument catalogue)
//   --allow-unset : render Film although src/style.ts is still the neutral placeholder (diagnostics only)
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {buildSync} from 'esbuild';
import {pathToFileURL} from 'node:url';

const argv = process.argv.slice(2);
const out = argv[0];
if (!out || out.startsWith('--')) throw new Error('usage: node tools/render.mjs <out.mp4> [--draft] [--from N --to M] [--comp Film|Gallery] [--allow-unset]');
const draft = argv.includes('--draft');
const arg = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
const from = arg('--from') !== undefined ? Number(arg('--from')) : undefined;
const to = arg('--to') !== undefined ? Number(arg('--to')) : undefined;
const comp = arg('--comp') ?? 'Film';

// the Film must wear THIS film's style: refuse while STYLE.name is still 'UNSET' (read from the real module, not by regex)
if (comp === 'Film' && !argv.includes('--allow-unset')) {
  const tmp = path.resolve('out/.style.bundle.mjs');
  fs.mkdirSync(path.dirname(tmp), {recursive: true});
  buildSync({entryPoints: ['src/style.ts'], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: tmp, logLevel: 'error'});
  const {STYLE} = await import(pathToFileURL(tmp).href + `?v=${Date.now()}`);
  fs.rmSync(tmp, {force: true});
  if (!STYLE || STYLE.name === 'UNSET') {
    console.error(
      [
        "REFUSED: src/style.ts still has STYLE.name = 'UNSET' (the neutral placeholder).",
        "The engine has no look of its own: write this film's style in docs/STYLE.md (references/creative-direction.md),",
        'transcribe it into STYLE in src/style.ts under its own name, then render. For a diagnostic render add --allow-unset.',
      ].join('\n'),
    );
    process.exit(2);
  }
}

const TMP_BEFORE = new Set(fs.readdirSync(os.tmpdir()));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: comp, inputProps: {}});
// --from/--to: inclusive frame range (either one alone = open-ended); the log reports the RANGE length
const range = from !== undefined || to !== undefined ? [from ?? 0, to ?? composition.durationInFrames - 1] : undefined;
const nFrames = range ? range[1] - range[0] + 1 : composition.durationInFrames;
const t0 = Date.now();
let last = -1;
await renderMedia({
  composition,
  serveUrl,
  codec: 'h264',
  outputLocation: out,
  inputProps: {},
  muted: true,
  imageFormat: draft ? 'jpeg' : 'png',
  jpegQuality: 90,
  pixelFormat: 'yuv420p',
  colorSpace: 'bt709',
  crf: draft ? 20 : 12,
  x264Preset: draft ? 'veryfast' : 'slow',
  concurrency: Math.max(2, os.cpus().length - 3),
  frameRange: range,
  timeoutInMilliseconds: 120000,
  onProgress: ({progress}) => {
    const p = Math.floor(progress * 20);
    if (p !== last) {
      last = p;
      process.stdout.write(`${p * 5}% `);
    }
  },
});
console.log(`\n${out} (${comp}) in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${nFrames} frames` + (range ? ` (range ${range[0]}–${range[1]} of ${composition.durationInFrames})` : ''));
// clean up ONLY the temp dirs this run created: a blanket wipe of remotion-*/react-motion-* deleted the frame dirs of
// OTHER renders running in parallel (two agents on one machine → ENOENT element-N.jpeg mid-render, 2026-09-28)
for (const n of fs.readdirSync(os.tmpdir())) if (/^(remotion-|react-motion-)/.test(n) && !TMP_BEFORE.has(n)) fs.rmSync(path.join(os.tmpdir(), n), {recursive: true, force: true});
