// Draws every icon and writes icons/<Set>/ico/*.ico, icons/<Set>/png/<size>/*.png and icons/<Set>/svg/*.svg
//   node build-icons.mjs
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { bitmap } from './tools/bitmap.mjs';
import { SvgContext, SvgPath } from './tools/svg.mjs';

const require = createRequire(import.meta.url);
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const { losslessCompressPngSync } = require('@napi-rs/image');
// The drawings are loaded twice: once with real canvas paths, once with paths that can be written as SVG.
function load(Path) {
  globalThis.Path2D = Path;
  for (const f of ['./src/art.js', './src/icons.js']) { delete require.cache[require.resolve(f)]; require(f); }
  return globalThis.Fezcurico;
}
const forSvg = load(SvgPath), { ICON_SETS, ICONS, paintIcon } = load(Path2D);

const ICO = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];   // the small ones uncompressed, which every program can read
const PNG = [32, 64, 128, 256, 512];

function draw(set, icon, n) { const cv = createCanvas(n, n); paintIcon(cv.getContext('2d'), set, icon.id, n); return cv; }
const png = cv => losslessCompressPngSync(cv.toBuffer('image/png'));

function ico(set, icon) {
  const head = Buffer.alloc(6 + 16 * ICO.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(ICO.length, 4);
  let at = head.length;
  const images = ICO.map((n, i) => {
    const cv = draw(set, icon, n), img = n <= 48 ? bitmap(cv.getContext('2d').getImageData(0, 0, n, n).data, n) : png(cv), e = 6 + 16 * i;
    head[e] = n & 255; head[e + 1] = n & 255;   // 256 is written as 0
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(img.length, e + 8); head.writeUInt32LE(at, e + 12);
    at += img.length;
    return img;
  });
  return Buffer.concat([head, ...images]);
}

for (const set of ICON_SETS) {
  const dir = fileURLToPath(new URL(`icons/${set.name}/`, import.meta.url));
  const write = (folder, name, data) => { mkdirSync(join(dir, folder), { recursive: true }); writeFileSync(join(dir, folder, name), data); };
  for (const icon of ICONS) {
    write('ico', icon.file + '.ico', ico(set, icon));
    PNG.forEach(n => write('png/' + n, icon.file + '.png', png(draw(set, icon, n))));
  }
  globalThis.Path2D = SvgPath;
  for (const icon of ICONS) {
    const c = new SvgContext(); forSvg.paintIcon(c, forSvg.ICON_SETS.find(s => s.id === set.id), icon.id, 64);
    write('svg', icon.file + '.svg', c.toString(`${set.name}: ${icon.label}`));
  }
  globalThis.Path2D = Path2D;
  console.log(`${set.name}: ${ICONS.length} icons`);
}
