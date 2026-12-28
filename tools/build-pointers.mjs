// Draws every pointer and writes packs/<Name>/*.ani
//   node tools/build-pointers.mjs           all packs
//   node tools/build-pointers.mjs koi       just one, or several: koi,mochi
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { bitmap } from './bitmap.mjs';

const require = createRequire(import.meta.url);
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const { pngQuantizeSync } = require('@napi-rs/image');
globalThis.Path2D = Path2D;
require('../src/art.js');
const { PACKS, ROLES, hotspot, paint, timing } = globalThis.Fezcurico;
const here = fileURLToPath(new URL('..', import.meta.url));

// 100, 125, 150, 175, 200, 300 and 400% of the standard 32 px pointer.
// 32 and 48 are stored uncompressed, the way Windows' own pointers are. The rest are PNG, which keeps files small.
const SIZES = [32, 40, 48, 56, 64, 96, 128];
const RAW = new Set([32, 48]);

function cursor(pack, role, t) {
  const [hx, hy] = hotspot(pack, role), head = Buffer.alloc(6 + 16 * SIZES.length);
  head.writeUInt16LE(2, 2); head.writeUInt16LE(SIZES.length, 4);
  let at = head.length;
  const images = SIZES.map((n, i) => {
    const cv = createCanvas(n, n), c = cv.getContext('2d');
    paint(c, pack, role, t, n);
    const img = RAW.has(n) ? bitmap(c.getImageData(0, 0, n, n).data, n)
      : pngQuantizeSync(cv.toBuffer('image/png'), { minQuality: 70, maxQuality: 97, speed: 3 });
    const e = 6 + 16 * i;
    head[e] = n; head[e + 1] = n;
    head.writeUInt16LE(Math.floor(hx * n / 64), e + 4); head.writeUInt16LE(Math.floor(hy * n / 64), e + 6);
    head.writeUInt32LE(img.length, e + 8); head.writeUInt32LE(at, e + 12);
    at += img.length;
    return img;
  });
  return Buffer.concat([head, ...images]);
}

function chunk(id, body) {
  const h = Buffer.alloc(8); h.write(id, 0, 'latin1'); h.writeUInt32LE(body.length, 4);
  return Buffer.concat(body.length & 1 ? [h, body, Buffer.alloc(1)] : [h, body]);
}

function ani(frames, ticks) {
  const h = Buffer.alloc(36);
  [36, frames.length, frames.length, 0, 0, 0, 0, ticks, 1].forEach((v, i) => h.writeUInt32LE(v, i * 4));
  return chunk('RIFF', Buffer.concat([Buffer.from('ACON'), chunk('anih', h),
    chunk('LIST', Buffer.concat([Buffer.from('fram'), ...frames.map(f => chunk('icon', f))]))]));
}

const [id, roleId] = process.argv.slice(2);
if (roleId) {   // one pointer, in a process of its own
  const pack = PACKS.find(p => p.id === id), role = ROLES.find(r => r.id === roleId);
  const { count, ticks } = timing(pack, role);
  writeFileSync(join(here, 'packs', pack.name, role.file + '.ani'),
    ani(Array.from({ length: count }, (_, i) => cursor(pack, role.id, i / count)), ticks));
} else {
  const ids = id ? id.toLowerCase().split(',') : null, wanted = ids ? PACKS.filter(p => ids.includes(p.id)) : PACKS;
  if (!wanted.length) { console.error(`No pack named "${id}". Packs: ${PACKS.map(p => p.id).join(', ')}`); process.exit(1); }
  wanted.forEach(p => mkdirSync(join(here, 'packs', p.name), { recursive: true }));
  // Slowest first, and a couple of cores left free for everything else.
  const jobs = wanted.flatMap(p => ROLES.map(r => [p, r])).sort((a, b) => timing(...b).count - timing(...a).count);
  let failed = 0;
  const worker = async () => {
    for (let job; (job = jobs.shift());) {
      const code = await new Promise(done => spawn(process.execPath, [fileURLToPath(import.meta.url), job[0].id, job[1].id], { stdio: 'inherit' }).on('exit', done));
      if (code !== 0) { failed++; console.error(`Failed: ${job[0].name} ${job[1].file}`); }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, worker));
  for (const p of wanted) {
    const dir = join(here, 'packs', p.name), files = readdirSync(dir).filter(f => f.endsWith('.ani'));
    console.log(`${p.name}: ${files.length} pointers, ${(files.reduce((n, f) => n + statSync(join(dir, f)).size, 0) / 1048576).toFixed(1)} MB`);
  }
  if (failed) process.exit(1);
}
