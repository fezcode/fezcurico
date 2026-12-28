// An uncompressed 32-bit picture as .ico, .cur and .ani files store it: header, rows from the bottom up, then the mask.
export function bitmap(px, n) {
  const maskRow = Math.ceil(n / 32) * 4, b = Buffer.alloc(40 + n * n * 4 + maskRow * n);
  b.writeUInt32LE(40, 0); b.writeInt32LE(n, 4); b.writeInt32LE(n * 2, 8); b.writeUInt16LE(1, 12); b.writeUInt16LE(32, 14);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const s = ((n - 1 - y) * n + x) * 4, d = 40 + (y * n + x) * 4, a = px[s + 3];
    if (a) { b[d] = px[s + 2]; b[d + 1] = px[s + 1]; b[d + 2] = px[s]; b[d + 3] = a; }
    if (a < 128) b[40 + n * n * 4 + y * maskRow + (x >> 3)] |= 128 >> (x & 7);
  }
  return b;
}
