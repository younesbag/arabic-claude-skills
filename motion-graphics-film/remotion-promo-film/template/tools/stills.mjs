// node tools/stills.mjs <outDir> <frame,frame,...> [scale=0.5] [--comp Film|Gallery]
// Renders exact frames (PNG) — the fastest way to check a layout, a crop, a boundary. Then: python tools/sheet.py <outDir> sheet.jpg
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const argv = process.argv.slice(2);
const ci = argv.indexOf('--comp');
const comp = ci >= 0 ? argv[ci + 1] : 'Film';
const pos = argv.filter((a, i) => !a.startsWith('--') && !(ci >= 0 && i === ci + 1));
const [outDir, list, scaleArg] = pos;
if (!outDir || !list) throw new Error('usage: node tools/stills.mjs <outDir> <f1,f2,...> [scale] [--comp Film|Gallery]');
const frames = list.split(',').map(Number);
const scale = Number(scaleArg ?? 0.5);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: comp, inputProps: {}});
const browser = await openBrowser('chrome');
const t0 = Date.now();
try {
  for (const frame of frames) {
    if (frame < 0 || frame >= composition.durationInFrames) {
      process.stdout.write(`(skip ${frame}) `);
      continue;
    }
    const out = path.join(outDir, `f${String(frame).padStart(5, '0')}.png`);
    await renderStill({composition, serveUrl, output: out, frame, inputProps: {}, scale, imageFormat: 'png', puppeteerInstance: browser});
    process.stdout.write(`${frame} `);
  }
} finally {
  await browser.close({silent: true});
}
console.log(`\n${frames.length} stills of ${comp} in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${outDir}`);
