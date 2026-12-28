// A stand-in for a canvas context that writes down what is drawn as SVG. It knows only what src/icons.js uses.
// Paths are written with every move, turn and scale already applied, so the files hold plain shapes.
const num = v => String(+v.toFixed(2));
function color(s) {   // '#rrggbb', '#rrggbbaa' or 'rgba(r,g,b,a)' -> [color, opacity]
  if (s[0] === '#') return [s.slice(0, 7), s.length > 7 ? parseInt(s.slice(7), 16) / 255 : 1];
  const [r, g, b, a = 1] = s.match(/[\d.]+/g).map(Number);
  return ['#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join(''), a];
}
const times = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];

// Stands in for Path2D: keeps lines and curves as they were drawn, with arcs as cubic curves of a quarter turn or less.
export class SvgPath {
  constructor(from) { this.d = []; if (typeof from === 'string') this.parse(from); else if (from) this.d = [...from.d]; }
  moveTo(x, y) { this.d.push(['M', x, y]); this.start = this.pen = [x, y]; }
  lineTo(x, y) { if (!this.pen) return this.moveTo(x, y); this.d.push(['L', x, y]); this.pen = [x, y]; }
  quadraticCurveTo(...a) { this.d.push(['Q', ...a]); this.pen = a.slice(2); }
  bezierCurveTo(...a) { this.d.push(['C', ...a]); this.pen = a.slice(4); }
  closePath() { this.d.push(['Z']); this.pen = this.start; }
  addPath(p) { this.d.push(...p.d); }
  arc(x, y, r, from, to, back) { this.ellipse(x, y, r, r, 0, from, to, back); }
  ellipse(x, y, rx, ry, turn, from, to, back = false) {
    const TAU = Math.PI * 2;
    let sweep = to - from;
    if (back ? sweep <= -TAU : sweep >= TAU) sweep = back ? -TAU : TAU;
    else sweep = back ? -((((-sweep) % TAU) + TAU) % TAU) : ((sweep % TAU) + TAU) % TAU;
    if (back && to - from === TAU) sweep = -TAU;
    const c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [x + rx * u * c - ry * v * s, y + rx * u * s + ry * v * c];
    this.lineTo(...at(Math.cos(from), Math.sin(from)));
    const n = Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9), step = sweep / n, k = 4 / 3 * Math.tan(step / 4);
    for (let i = 0; i < n; i++) {
      const a = from + i * step, b = a + step, [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      this.bezierCurveTo(...at(ca - k * sa, sa + k * ca), ...at(cb + k * sb, sb - k * cb), ...at(cb, sb));
    }
  }
  svgArc(rx, ry, turn, large, sweep, x, y) {   // from the SVG specification, appendix B.2.4
    const [x0, y0] = this.pen, p = turn * Math.PI / 180, c = Math.cos(p), s = Math.sin(p);
    const dx = (x0 - x) / 2, dy = (y0 - y) / 2, u = c * dx + s * dy, v = -s * dx + c * dy, grow = Math.sqrt(Math.max(1, (u / rx) ** 2 + (v / ry) ** 2));
    rx *= grow; ry *= grow;
    const under = (rx * v) ** 2 + (ry * u) ** 2, q = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - under) / under));
    const cu = q * rx * v / ry, cv = -q * ry * u / rx, a = Math.atan2((v - cv) / ry, (u - cu) / rx), b = Math.atan2((-v - cv) / ry, (-u - cu) / rx);
    this.d.push(['skip']);   // the pen is already there, so drop the line to the arc's start
    this.ellipse(c * cu - s * cv + (x0 + x) / 2, s * cu + c * cv + (y0 + y) / 2, rx, ry, p, a, b, !sweep);
    this.d.splice(this.d.findLastIndex(e => e[0] === 'skip'), 2);
    this.d.at(-1).splice(5, 2, x, y); this.pen = [x, y];
  }
  parse(text) {
    for (const [, k, rest] of text.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), K = k.toUpperCase(), rel = k !== K, size = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, A: 7, Z: 0 }[K];
      if (size === undefined) throw new Error('SVG path command not supported: ' + k);
      if (K === 'Z') { this.closePath(); continue; }
      for (let i = 0; i < n.length; i += size) {
        const a = n.slice(i, i + size), [px, py] = rel && this.pen ? this.pen : [0, 0];
        if (K === 'H') this.lineTo(a[0] + px, this.pen[1]);
        else if (K === 'V') this.lineTo(this.pen[0], a[0] + py);
        else if (K === 'A') this.svgArc(a[0], a[1], a[2], a[3], a[4], a[5] + px, a[6] + py);
        else { const v = a.map((q, j) => q + (j % 2 ? py : px)); if (K === 'M' && !i) this.moveTo(...v); else if (K === 'Q') this.quadraticCurveTo(...v); else if (K === 'C') this.bezierCurveTo(...v); else this.lineTo(...v); }
      }
    }
  }
  write([a, b, c, d, e, f]) {
    return this.d.map(([k, ...v]) => k + v.map((n, i) => i % 2 ? num(b * v[i - 1] + d * n + f) : num(a * n + c * v[i + 1] + e)).join(' ')).join('');
  }
}

export class SvgContext {
  constructor() {
    this.defs = []; this.known = new Map(); this.items = []; this.stack = [];
    this.s = { m: [1, 0, 0, 1, 0, 0], clips: [], shadow: { color: '#00000000', blur: 0, x: 0, y: 0 } };
    this.look = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1 };
    Object.assign(this, this.look);
  }
  save() { this.stack.push([{ ...this.s, shadow: { ...this.s.shadow } }, Object.fromEntries(Object.keys(this.look).map(k => [k, this[k]]))]); }
  restore() { const [s, look] = this.stack.pop(); this.s = s; Object.assign(this, look); }
  set shadowColor(v) { this.s.shadow.color = v; } set shadowBlur(v) { this.s.shadow.blur = v; }
  set shadowOffsetX(v) { this.s.shadow.x = v; } set shadowOffsetY(v) { this.s.shadow.y = v; }
  setTransform(...m) { this.s.m = m; }
  translate(x, y) { this.s.m = times(this.s.m, [1, 0, 0, 1, x, y]); }
  scale(x, y) { this.s.m = times(this.s.m, [x, 0, 0, y, 0, 0]); }
  rotate(a) { this.s.m = times(this.s.m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }
  clearRect() {}
  beginPath() { this.path = new SvgPath(); }
  moveTo(...a) { this.path.moveTo(...a); } lineTo(...a) { this.path.lineTo(...a); } arc(...a) { this.path.arc(...a); } closePath() { this.path.closePath(); }
  outline(p) { return p.write(this.s.m); }
  define(tag) {   // the same definition is written once
    if (!this.known.has(tag)) { const id = 'd' + (this.known.size + 1); this.known.set(tag, id); this.defs.push(tag.replace(' ', ` id="${id}" `)); }
    return this.known.get(tag);
  }
  createLinearGradient(x1, y1, x2, y2) { return this.gradient('linearGradient', { x1, y1, x2, y2 }); }
  createRadialGradient(fx, fy, fr, cx, cy, r) { return this.gradient('radialGradient', { cx, cy, r, fx, fy, fr }); }
  gradient(kind, at) { const stops = []; return { kind, at, stops, addColorStop: (o, c) => stops.push([o, c]) }; }
  ink(name, v) {   // fill="..." or stroke="...", with opacity when there is any
    if (typeof v === 'string') { const [c, a] = color(v); return ` ${name}="${c}"` + (a < 1 ? ` ${name}-opacity="${num(a)}"` : ''); }
    const at = Object.entries(v.at).map(([k, n]) => `${k}="${num(n)}"`).join(' ');
    const stops = v.stops.map(([o, s]) => { const [c, a] = color(s); return `<stop offset="${num(o)}" stop-color="${c}"${a < 1 ? ` stop-opacity="${num(a)}"` : ''}/>`; }).join('');
    const id = this.define(`<${v.kind} ${at} gradientUnits="userSpaceOnUse" gradientTransform="matrix(${this.s.m.map(n => +n.toFixed(4)).join(' ')})">${stops}</${v.kind}>`);
    return ` ${name}="url(#${id})"`;
  }
  add(p, paint) {
    const d = this.outline(p); if (!d) return;
    const { color: sc, blur, x, y } = this.s.shadow, [c, a] = color(sc);
    let tag = `<path d="${d}"${paint}${this.globalAlpha < 1 ? ` opacity="${num(this.globalAlpha)}"` : ''}`;
    if (a > 0) tag += ` filter="url(#${this.define(`<filter x="-10" y="-10" width="84" height="84" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feDropShadow dx="${num(x)}" dy="${num(y)}" stdDeviation="${num(blur / 2)}" flood-color="${c}" flood-opacity="${num(a)}"/></filter>`)})"`;
    this.items.push([this.s.clips, tag + '/>']);
  }
  fill(p = this.path) { this.add(p, this.ink('fill', this.fillStyle)); }
  stroke(p = this.path) {
    const [a, b] = this.s.m;
    this.add(p, ' fill="none"' + this.ink('stroke', this.strokeStyle) + ` stroke-width="${num(this.lineWidth * Math.hypot(a, b))}"` +
      (this.lineCap !== 'butt' ? ` stroke-linecap="${this.lineCap}"` : '') + (this.lineJoin !== 'miter' ? ` stroke-linejoin="${this.lineJoin}"` : ''));
  }
  clip(p) { this.s.clips = [...this.s.clips, this.define(`<clipPath clipPathUnits="userSpaceOnUse"><path d="${this.outline(p)}"/></clipPath>`)]; }
  toString(title) {
    let open = [], body = '';
    for (const [clips, tag] of [...this.items, [[], '']]) {
      let same = 0; while (same < open.length && open[same] === clips[same]) same++;
      body += '</g>'.repeat(open.length - same) + clips.slice(same).map(id => `<g clip-path="url(#${id})">`).join('') + tag + '\n';
      open = clips;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256" stroke-miterlimit="10">\n<title>${title}</title>\n<defs>\n${this.defs.join('\n')}\n</defs>\n${body.trim()}\n</svg>\n`;
  }
}
