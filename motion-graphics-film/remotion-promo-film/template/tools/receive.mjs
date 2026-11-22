// Tiny local receiver: the ElevenLabs page (owner's own session) POSTs the generated narration blob here.
// node tools/receive.mjs   → listens on 127.0.0.1:8765, saves to audio/incoming/<name>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('audio/incoming');
fs.mkdirSync(dir, {recursive: true});
const cors = {
  'Access-Control-Allow-Origin': 'https://elevenlabs.io',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Private-Network': 'true',
};
http
  .createServer((req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors);
      return res.end();
    }
    const u = new URL(req.url, 'http://x');
    if (req.method !== 'POST' || u.pathname !== '/save') {
      res.writeHead(404, cors);
      return res.end();
    }
    const name = (u.searchParams.get('name') || 'take.bin').replace(/[^\w.-]/g, '_');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      fs.writeFileSync(path.join(dir, name), buf);
      console.log('saved', name, buf.length, 'bytes');
      res.writeHead(200, {...cors, 'content-type': 'text/plain'});
      res.end(`ok ${buf.length}`);
    });
  })
  .listen(8765, '127.0.0.1', () => console.log('listening 127.0.0.1:8765'));
