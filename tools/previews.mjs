// Draws the pictures in the README: docs/banner.webp, docs/<pack>.webp, docs/pointers/<pack>-<pointer>.webp and docs/icons-<set>.webp
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const WebP = require('node-webpmux');
globalThis.Path2D = Path2D;
require('../src/art.js');
require('../src/icons.js');
const { PACKS, ROLES, paint, ICON_SETS, ICONS, paintIcon } = globalThis.Fezcurico;

const me = fileURLToPath(import.meta.url), docs = f => fileURLToPath(new URL('../docs/' + f, import.meta.url));
const FPS = 20, SCALE = 1.5, WIDTH = 880;
const LOOK = {   // light and dark background for each pack
  shard: ['#ece8ff', '#1d1648'], pinwheel: ['#e3edfd', '#14305f'], koi: ['#dff1ee', '#0d3f49'], dewdrop: ['#ffe9da', '#3a1a45'],
  mochi: ['#ffe6ea', '#5a3245'], liftoff: ['#dfe9ff', '#141b46'], runestone: ['#e6eaef', '#2a3342'], clockwork: ['#dcf3ec', '#103f45'], aurora: ['#e4e8ff', '#121a40'], arcade: ['#fff0c9', '#2b1c5e'] };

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
  // Two rows of slanted panels, light and dark in turn, each with its pack's arrow.
  banner: () => save('banner.webp', WIDTH, 400, 2.4, (c, t, s) => {
    const H = 200, N = 5, P = WIDTH / N, lean = 26;
    rounded(c, WIDTH, 2 * H);
    PACKS.forEach((p, k) => {
      const i = k % N, y = Math.floor(k / N) * H, x = i * P, l = i ? x + lean / 2 : -50, shade = (i + Math.floor(k / N)) % 2 ? 0 : 1;
      c.fillStyle = LOOK[p.id][shade];
      c.beginPath(); c.moveTo(l, y); c.lineTo(WIDTH + 50, y); c.lineTo(WIDTH + 50, y + H); c.lineTo(i ? l - lean : l, y + H); c.fill();
      pointer(c, p, 'arrow', t, 116, x + P / 2 - 54, y + 26, s);
      c.fillStyle = LOOK[p.id][1 - shade]; c.textAlign = 'center'; c.font = '600 18px "Segoe UI"';
      c.fillText(p.name, x + P / 2 - 6, y + 172);
    });
  }),
  // The twelve icons of a set: folders on the light background, the rest on the dark.
  icons: s => {
    const H = 280, cv = createCanvas(WIDTH * 2, H * 2), c = cv.getContext('2d'), step = WIDTH / 6;
    c.scale(2, 2); rounded(c, WIDTH, H);
    c.fillStyle = LOOK[s.id][0]; c.fillRect(0, 0, WIDTH, H); c.fillStyle = LOOK[s.id][1]; c.fillRect(0, H / 2, WIDTH, H / 2);
    ICONS.forEach((icon, i) => {
      const one = createCanvas(192, 192); paintIcon(one.getContext('2d'), s, icon.id, 192);
      c.drawImage(one, (i % 6) * step + (step - 96) / 2, 22 + Math.floor(i / 6) * (H / 2), 96, 96);
    });
    writeFileSync(docs(`icons-${s.id}.webp`), cv.toBuffer('image/webp', 90));
  },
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
if (job) await jobs[job]((job === 'icons' ? ICON_SETS : PACKS).find(p => p.id === id));
else {
  mkdirSync(docs('pointers'), { recursive: true });
  const all = [['banner'], ...PACKS.flatMap(p => [['singles', p.id], ['strip', p.id]]), ...ICON_SETS.map(s => ['icons', s.id])];
  let failed = 0;
  const worker = async () => {
    for (let a; (a = all.shift());) if (await new Promise(r => spawn(process.execPath, [me, ...a], { stdio: 'inherit' }).on('exit', r))) failed++;
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, worker));
  if (failed) process.exit(1);
}
