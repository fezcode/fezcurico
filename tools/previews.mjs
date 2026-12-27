// Draws the animated pictures in the README: docs/banner.webp, docs/<pack>.webp and docs/pointers/<pack>-<pointer>.webp
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const WebP = require('node-webpmux');
globalThis.Path2D = Path2D;
require('../src/art.js');
const { PACKS, ROLES, paint } = globalThis.FezCursors;

const me = fileURLToPath(import.meta.url), docs = f => fileURLToPath(new URL('../docs/' + f, import.meta.url));
const FPS = 20, SCALE = 1.5, WIDTH = 880;
const LOOK = {   // light and dark background for each pack
  shard: ['#ece8ff', '#1d1648'], pinwheel: ['#e3edfd', '#14305f'], koi: ['#dff1ee', '#0d3f49'], dewdrop: ['#ffe9da', '#3a1a45'] };

async function save(file, w, h, seconds, draw, scale = SCALE, quality = 86) {
  const cv = createCanvas(Math.round(w * scale), Math.round(h * scale)), c = cv.getContext('2d'), frames = [], count = Math.round(seconds * FPS);
  for (let f = 0; f < count; f++) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.scale(scale, scale);
    c.save(); draw(c, f / count, scale); c.restore();
    frames.push(await WebP.Image.generateFrame({ buffer: cv.toBuffer('image/webp', quality), delay: 1000 / FPS, blend: false, dispose: false }));
  }
  await WebP.Image.save(docs(file), { width: cv.width, height: cv.height, frames, loops: 0, bgColor: [0, 0, 0, 0] });
}
function pointer(c, pack, role, t, size, x, y, scale) {
  const n = Math.round(size * scale), one = createCanvas(n, n);
  paint(one.getContext('2d'), pack, role, t, n);
  c.drawImage(one, x, y, size, size);
}
function rounded(c, w, h) { c.beginPath(); c.roundRect(0, 0, w, h, 14); c.clip(); }

const jobs = {
  // Four slanted panels, light and dark in turn, each with its pack's arrow.
  banner: () => save('banner.webp', WIDTH, 260, 2.4, (c, t, s) => {
    const H = 260, P = WIDTH / 4, lean = 34;
    rounded(c, WIDTH, H);
    PACKS.forEach((p, i) => {
      const x = i * P, l = i ? x + lean / 2 : -50, r = i < 3 ? x + P + lean / 2 : WIDTH + 50;
      c.fillStyle = LOOK[p.id][i % 2 ? 0 : 1];
      c.beginPath(); c.moveTo(l, 0); c.lineTo(WIDTH + 50, 0); c.lineTo(WIDTH + 50, H); c.lineTo(i ? l - lean : l, H); c.fill();
      pointer(c, p, 'arrow', t, 148, x + P / 2 - 68, 34, s);
      c.fillStyle = LOOK[p.id][i % 2 ? 1 : 0]; c.textAlign = 'center'; c.font = '600 20px "Segoe UI"';
      c.fillText(p.name, x + P / 2 - 4, 222);
    });
  }),
  // A large arrow, then the other sixteen in two rows: one on the light background, one on the dark.
  strip: p => save(p.id + '.webp', WIDTH, 184, p.ms / 1000, (c, t, s) => {
    const H = 184, step = 84;
    rounded(c, WIDTH, H);
    c.fillStyle = LOOK[p.id][0]; c.fillRect(0, 0, WIDTH, H); c.fillStyle = LOOK[p.id][1]; c.fillRect(0, H / 2, WIDTH, H / 2);
    pointer(c, p, 'arrow', t, 144, 26, 22, s);
    ROLES.slice(1).forEach((r, i) => pointer(c, p, r.id, t, 64, 196 + (i % 8) * step, 14 + (i >> 3) * (H / 2), s));
  }),
  // Single pointers on a transparent background.
  singles: async p => { for (const r of ROLES) await save(`pointers/${p.id}-${r.file}.webp`, 48, 48, p.ms / 1000, (c, t, s) => pointer(c, p, r.id, t, 48, 0, 0, s), 1.5, 90); }
};

const [job, id] = process.argv.slice(2);
if (job) await jobs[job](PACKS.find(p => p.id === id));
else {
  mkdirSync(docs('pointers'), { recursive: true });
  const all = [['banner'], ...PACKS.flatMap(p => [['strip', p.id], ['singles', p.id]])];
  const codes = await Promise.all(all.map(a => new Promise(r => spawn(process.execPath, [me, ...a], { stdio: 'inherit' }).on('exit', r))));
  if (codes.some(Boolean)) process.exit(1);
}
