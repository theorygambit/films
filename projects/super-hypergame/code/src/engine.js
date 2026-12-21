/* n-SuperHyperGame · engine. A tiny 2.5D vector toolkit on canvas. Everything is a pure function of time: frame(t). */
const W = 720, H = 1280, DPR = 1.5, TAU = Math.PI * 2;
const cv = document.getElementById('c'); cv.width = W * DPR; cv.height = H * DPR;
const ctx = cv.getContext('2d');
const C = { void: '#08090b', bone: '#e6e3da', fog: '#9aa3a8', ash: '#7f8589', rose: '#c4527f', rose2: '#e58aa9', champ: '#cdbfa8', champHi: '#f3ece1', champLo: '#8f8271', steel: '#6f8ba0', ice: '#a9c4d6' };
const FA = 'Vazirmatn, sans-serif', SERIF = 'Cardo, "Crimson Text", Georgia, serif';

/* ---------- maths ---------- */
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const P = (t, a, d) => clamp((t - a) / d);
const E = {
  o3: x => 1 - Math.pow(1 - clamp(x), 3), o5: x => 1 - Math.pow(1 - clamp(x), 5),
  io: x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  sm: x => { x = clamp(x); return x * x * (3 - 2 * x); }, i3: x => Math.pow(clamp(x), 3),
};
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* keyframes: kf(t, [[t0,v0],[t1,v1],...]) with smooth easing between keys */
function kf(t, keys, ease = E.io) {
  if (t <= keys[0][0]) return keys[0][1]; const n = keys.length;
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  for (let i = 0; i < n - 1; i++) if (t < keys[i + 1][0]) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; return lerp(va, vb, ease((t - a) / (b - a))); }
}
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${clamp(a)})`; };
const parseC = h => { if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; } return h.match(/[\d.]+/g).slice(0, 3).map(Number); };
const mix = (h1, h2, k) => { const a = parseC(h1), b = parseC(h2); return `rgb(${lerp(a[0], b[0], k) | 0},${lerp(a[1], b[1], k) | 0},${lerp(a[2], b[2], k) | 0})`; };
const TL = window.TL; let GA = 1;

/* ---------- camera ---------- */
const cam = { x: 0, y: -600, z: 300, yaw: 0, pitch: .6, f: 900, sy: 0, fogN: 500, fogL: 1400, roll: 0 };
function look(tx, ty, tz, d, yaw, pitch, f = 900, sy = 0) {
  cam.x = tx + d * Math.cos(pitch) * Math.sin(yaw); cam.y = ty - d * Math.cos(pitch) * Math.cos(yaw); cam.z = tz + d * Math.sin(pitch);
  cam.yaw = yaw; cam.pitch = pitch; cam.f = f; cam.sy = sy;
}
function proj(x, y, z) {
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const x1 = dx * cy + dy * sy, y1 = -dx * sy + dy * cy, z1 = dz, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp;
  if (y2 < 8) return null; const k = cam.f / y2;
  let X = x1 * k, Y = -z2 * k;
  if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll); const a = X * c - Y * s, b = X * s + Y * c; X = a; Y = b; }
  return [W / 2 + X, H / 2 + Y + cam.sy, k, y2];
}
const fogA = d => clamp(1.05 - (d - cam.fogN) / cam.fogL, 0, 1);

/* ---------- 3D drawing ---------- */
function path(ps, close = true) { ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
function poly3(pts, o = {}) { // pts: [[x,y,z]...]
  const ps = pts.map(p => proj(p[0], p[1], p[2])); if (ps.some(p => !p)) return null;
  const dep = ps.reduce((s, p) => s + p[3], 0) / ps.length, fg = o.nofog ? 1 : fogA(dep), a = (o.a ?? 1) * fg * GA; if (a <= .004) return ps;
  ctx.save(); ctx.globalAlpha = clamp(a); if (o.dash) ctx.setLineDash(o.dash);
  path(ps, o.close !== false);
  if (o.fill) { ctx.fillStyle = o.fill; if (o.fillA != null) ctx.globalAlpha = clamp(a * o.fillA); ctx.fill(); ctx.globalAlpha = clamp(a); }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.w ?? 1; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore(); return ps;
}
function line3(a, b, col, al = 1, w = 1, dash = null, prog = 1) {
  const p = proj(...a), q = proj(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog, a[2] + (b[2] - a[2]) * prog); if (!p || !q) return;
  const aa = al * fogA((p[3] + q[3]) / 2) * GA; if (aa <= .004) return;
  ctx.save(); ctx.globalAlpha = clamp(aa); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
}
function curve3(pts, col, al = 1, w = 1, prog = 1, dash = null, glowW = 0) { // polyline in 3D, drawn up to prog (0..1 of vertex count)
  const n = pts.length - 1, m = prog * n, out = [];
  for (let i = 0; i <= n; i++) { if (i <= m) out.push(pts[i]); else { const k = m - (i - 1); if (i - 1 <= m && k > 0) { const a = pts[i - 1], b = pts[i]; out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]); } break; } }
  const ps = out.map(p => proj(...p)).filter(Boolean); if (ps.length < 2) return null;
  const aa = al * GA; if (aa <= .004) return ps;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  if (glowW) { ctx.globalAlpha = clamp(aa * .22); ctx.strokeStyle = col; ctx.lineWidth = glowW; path(ps, false); ctx.stroke(); }
  ctx.globalAlpha = clamp(aa); ctx.strokeStyle = col; ctx.lineWidth = w; path(ps, false); ctx.stroke(); ctx.restore(); return ps;
}
const circ3 = (x, y, z, r, n = 32, a0 = 0, a1 = TAU) => Array.from({ length: n + (a1 - a0 < TAU - .01 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; });
function sphere(x, y, z, r, col, a = 1, hi = true) {
  const p = proj(x, y, z); if (!p) return null; const R = r * p[2], aa = a * fogA(p[3]) * GA; if (aa <= .004 || R < .3) return p;
  ctx.save(); ctx.globalAlpha = clamp(aa); const g = ctx.createRadialGradient(p[0] - R * .35, p[1] - R * .4, R * .08, p[0], p[1], R);
  g.addColorStop(0, hi ? C.champHi : mix(col, '#ffffff', .5)); g.addColorStop(.45, col); g.addColorStop(1, mix(col, '#000000', .72));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, TAU); ctx.fill(); ctx.restore(); return p;
}
function glow(x, y, r, col, a, mode = 'lighter') {
  if (a <= .003 || r < 1) return; ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = clamp(a * GA);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(.35, rgba(col, .35)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function glow3(x, y, z, r, col, a) { const p = proj(x, y, z); if (p) glow(p[0], p[1], r * p[2], col, a * fogA(p[3])); }
function shadow3(x, y, z, rx, ry, a) { // soft contact shadow on a plane
  const p = proj(x, y, z), q = proj(x + rx, y, z), q2 = proj(x, y + ry, z); if (!p || !q || !q2) return;
  const sx = Math.hypot(q[0] - p[0], q[1] - p[1]), sy = Math.hypot(q2[0] - p[0], q2[1] - p[1]);
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.translate(p[0], p[1]); ctx.scale(1, sy / Math.max(sx, 1)); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, sx);
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.6, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sx, 0, TAU); ctx.fill(); ctx.restore();
}

/* ---------- lit solids ---------- */
const LIGHT = (() => { const v = [-.5, -.45, .75], l = Math.hypot(...v); return v.map(x => x / l); })();
const shade = (n, base = C.champ, lo = .22) => { const d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]); return mix(mix(base, '#000000', .78), mix(base, '#ffffff', .3), clamp(.3 + lo * .6 + d * .8)); };
function box(cx, cy, cz, w, d, h, rot = 0, o = {}) { // cz = bottom. returns nothing
  const c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hd = d / 2;
  const L = (u, v, z) => [cx + u * c - v * s, cy + u * s + v * c, cz + z];
  const bot = [L(-hw, -hd, 0), L(hw, -hd, 0), L(hw, hd, 0), L(-hw, hd, 0)], top = [L(-hw, -hd, h), L(hw, -hd, h), L(hw, hd, h), L(-hw, hd, h)];
  const nrm = [[s, -c, 0], [c, s, 0], [-s, c, 0], [-c, -s, 0]];
  const faces = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; faces.push({ p: [bot[i], bot[j], top[j], top[i]], n: nrm[i] }); }
  faces.push({ p: top, n: [0, 0, 1] });
  const base = o.col || C.champ, a = o.a ?? 1;
  faces.map(f => { const m = f.p.reduce((q, p) => [q[0] + p[0] / 4, q[1] + p[1] / 4, q[2] + p[2] / 4], [0, 0, 0]); const pr = proj(...m); return { f, d: pr ? pr[3] : 0, ok: !!pr }; })
    .filter(x => x.ok).sort((a1, b1) => b1.d - a1.d).forEach(({ f }) => {
      // back-face cull using camera position
      const m = f.p[0], vx = cam.x - m[0], vy = cam.y - m[1], vz = cam.z - m[2]; if (!o.glass && f.n[0] * vx + f.n[1] * vy + f.n[2] * vz < 0) return;
      poly3(f.p, { fill: o.glass ? rgba(base, .1) : shade(f.n, base, o.lo ?? .22), fillA: o.glass ? 1 : .96, stroke: o.edge ?? rgba(C.champHi, .35), w: o.ew ?? .7, a });
    });
}
/* lathe: profile [[r,z],...] revolved around z, n facets, painter sorted */
function lathe(cx, cy, cz, prof, o = {}) {
  const n = o.n || 18, sc = o.s || 1, base = o.col || C.champ, a = o.a ?? 1, rot = o.rot || 0, fac = [];
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < n; k++) {
    const a0 = rot + TAU * k / n, a1 = rot + TAU * (k + 1) / n, [r0, z0] = prof[i], [r1, z1] = prof[i + 1];
    const pts = [[cx + Math.cos(a0) * r0 * sc, cy + Math.sin(a0) * r0 * sc, cz + z0 * sc], [cx + Math.cos(a1) * r0 * sc, cy + Math.sin(a1) * r0 * sc, cz + z0 * sc], [cx + Math.cos(a1) * r1 * sc, cy + Math.sin(a1) * r1 * sc, cz + z1 * sc], [cx + Math.cos(a0) * r1 * sc, cy + Math.sin(a0) * r1 * sc, cz + z1 * sc]];
    const am = (a0 + a1) / 2, dr = r1 - r0, dz = z1 - z0, ln = Math.hypot(dr, dz) || 1, nn = [Math.cos(am) * dz / ln, Math.sin(am) * dz / ln, -dr / ln];
    const m = [cx + Math.cos(am) * (r0 + r1) / 2 * sc, cy + Math.sin(am) * (r0 + r1) / 2 * sc, cz + (z0 + z1) / 2 * sc]; const pr = proj(...m); if (!pr) continue;
    const vx = cam.x - m[0], vy = cam.y - m[1], vz = cam.z - m[2]; if (nn[0] * vx + nn[1] * vy + nn[2] * vz < -.02 * Math.hypot(vx, vy, vz)) continue;
    fac.push({ pts, nn, d: pr[3] });
  }
  fac.sort((x, y) => y.d - x.d).forEach(f => poly3(f.pts, { fill: shade(f.nn, base, o.lo ?? .2), stroke: o.edge === null ? null : (o.edge || rgba(C.champHi, .16)), w: .5, a }));
}
const PAWN = [[0, 0], [34, 0], [36, 5], [32, 10], [20, 16], [14, 26], [10, 46], [9, 54], [21, 58], [22, 63], [14, 66], [15, 74], [24, 84], [20, 98], [10, 108], [0, 112]]; // r,z (units ~1 per px at s=1)
function pawn3(x, y, z, h, col, a = 1, o = {}) { lathe(x, y, z, PAWN, { s: h / 112, col, a, n: o.n || 14, lo: o.lo, edge: o.edge }); }
function extrude(poly, z0, h, o = {}) { // poly: [[x,y],...] ccw
  const base = o.col || C.bone, a = o.a ?? 1, n = poly.length, sides = [];
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; const nn = [dy / l, -dx / l, 0]; const m = proj((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z0 + h / 2); if (!m) continue; const vx = cam.x - (p[0] + q[0]) / 2, vy = cam.y - (p[1] + q[1]) / 2; if (nn[0] * vx + nn[1] * vy < 0) continue; sides.push({ p: [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z0 + h], [p[0], p[1], z0 + h]], nn, d: m[3] }); }
  sides.sort((x, y) => y.d - x.d).forEach(s => poly3(s.p, { fill: shade(s.nn, base, o.lo ?? .18), fillA: o.sideA ?? .9, stroke: null, a }));
  poly3(poly.map(p => [p[0], p[1], z0 + h]), { fill: o.top || mix(base, '#000000', .55), fillA: o.topA ?? .9, stroke: o.edge || rgba(C.champHi, .55), w: o.ew ?? 1, a });
}

/* ---------- glass game boards ---------- */
const O_RING = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos(TAU * i / n) * r, Math.sin(TAU * i / n) * r]);
function boardPlace(b) {
  const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0), S = b.s;
  return (u, v, dz = 0) => [b.cx + (u * c - v * s) * S, b.cy + (u * s + v * c) * S, b.z + dz];
}
function drawBoard(b) {
  const L = boardPlace(b), a = (b.a ?? 1), th = b.th ?? 5, lit = b.lit ?? 0;
  const corners = [L(-1, -1), L(1, -1), L(1, 1), L(-1, 1)];
  const cen = proj(...L(0, 0)); if (!cen) return; const fg = fogA(cen[3]); if (a * fg < .01) return;
  const edgeCol = lit > 0 ? mix(C.bone, C.champHi, lit) : C.bone;
  // slab sides (dark glass thickness)
  for (let i = 0; i < 4; i++) { const p = corners[i], q = corners[(i + 1) % 4]; poly3([p, q, [q[0], q[1], q[2] - th], [p[0], p[1], p[2] - th]], { fill: 'rgba(14,18,22,1)', fillA: .72, stroke: rgba(C.champHi, .22 + .3 * lit), w: .7, a }); }
  // glass top
  poly3(corners, { fill: mix('#9db4c4', '#e9dfd0', lit), fillA: .09 + .14 * lit, stroke: rgba(edgeCol, .62 + .38 * lit), w: 1.3 + lit * .7, a });
  // specular streak across the glass
  if (!b.flat) {
    const sp = ((b.sheen ?? .3) % 1); const p0 = L(-1 + 2 * sp - .18, -1), p1 = L(-1 + 2 * sp + .05, -1), p2 = L(-1 + 2 * sp + .05, 1), p3 = L(-1 + 2 * sp - .18, 1);
    poly3([p0, p1, p2, p3], { fill: '#ffffff', fillA: .035 + .05 * lit, stroke: null, a });
  }
  if (lit > .05) { for (const [w, al] of [[8, .05], [4, .1]]) poly3(corners, { stroke: C.champHi, w, a: a * lit * al, nofog: false }); }
  const Pj = (u, v, dz = .6) => proj(...L(u, v, dz));
  const seg = (u0, v0, u1, v1, col, al, w = 1, dz = .6) => line3(L(u0, v0, dz), L(u1, v1, dz), col, al * a, w);
  const grid = (n, col, al, w, ext = 1, k = 1) => { for (let i = 1; i < n; i++) { const q = (-1 + 2 * i / n) * ext; seg(q, -ext * k, q, ext * k, col, al, w); seg(-ext * k, q, ext * k, q, col, al, w); } };
  const cellC = (n, i, j) => [-1 + (2 * i + 1) / n, -1 + (2 * j + 1) / n];
  const disc = (u, v, r, fill, al, stroke, dz = 1) => { const ps = circ3(0, 0, 0, 1, 24).map(p => L(u + p[0] * r, v + p[1] * r, dz)); poly3(ps, { fill, fillA: al, stroke, w: .9, a }); };
  const mark = (u, v, r, col, al, w = 1.6) => { seg(u - r, v - r, u + r, v + r, col, al, w, 1); seg(u - r, v + r, u + r, v - r, col, al, w, 1); };
  const k = b.kind, cs = b.cells || {};
  if (k === 'ttt') {
    grid(3, C.bone, .75, 1.5, .82); const mk = b.marks || [[0, 0, 'x'], [1, 1, 'o'], [2, 2, 'x'], [0, 2, 'o'], [1, 0, 'x']];
    const nshow = b.nm ?? mk.length; mk.slice(0, nshow).forEach(([i, j, t]) => { const [u, v] = cellC(3, i, j); const uu = u * .82 / 1, vv = v * .82; if (t === 'x') mark(uu, vv, .17, C.bone, .9, 1.8); else disc(uu, vv, .17, null, 0, rgba(C.rose2, .95), 1); });
  } else if (k === 'chess') {
    const n = 8, e = .86; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2 === 0) { const u0 = (-1 + 2 * i / n) * e, u1 = (-1 + 2 * (i + 1) / n) * e, v0 = (-1 + 2 * j / n) * e, v1 = (-1 + 2 * (j + 1) / n) * e; poly3([L(u0, v0, .6), L(u1, v0, .6), L(u1, v1, .6), L(u0, v1, .6)], { fill: mix('#d9d2c3', '#ffffff', lit * .4), fillA: .13 + .1 * lit, stroke: null, a }); }
    seg(-e, -e, e, -e, C.bone, .55, 1); seg(e, -e, e, e, C.bone, .55, 1); seg(e, e, -e, e, C.bone, .55, 1); seg(-e, e, -e, -e, C.bone, .55, 1);
    (b.pieces || []).forEach(([i, j, col]) => { const [u, v] = cellC(n, i, j); const w = L(u * e, v * e, 1); pawn3(w[0], w[1], w[2], b.s * .34, col || C.champ, a, { n: 10 }); });
  } else if (k === 'go') {
    const n = 9, e = .84; for (let i = 0; i < n; i++) { const q = (-1 + 2 * i / (n - 1)) * e; seg(q, -e, q, e, C.bone, .5, .9); seg(-e, q, e, q, C.bone, .5, .9); }
    (b.stones || [[2, 2, 0], [6, 2, 1], [4, 4, 0], [2, 6, 1], [6, 6, 0], [3, 5, 1], [5, 3, 1], [4, 6, 0]]).forEach(([i, j, w]) => { const u = (-1 + 2 * i / (n - 1)) * e, v = (-1 + 2 * j / (n - 1)) * e; disc(u, v, .105, w ? C.bone : '#14181c', .96, rgba(w ? C.bone : C.fog, .9), 1.8); });
  } else if (k === 'matrix') {
    const n = b.n || 3, e = .86; poly3([L(-e, -e, .6), L(e, -e, .6), L(e, e, .6), L(-e, e, .6)], { stroke: C.bone, w: 1.4, a: a * .8 }); grid(n, C.bone, .7, 1.3, e);
    const [hi, hj] = b.hi || [1, 1]; const u0 = (-1 + 2 * hi / n) * e, u1 = (-1 + 2 * (hi + 1) / n) * e, v0 = (-1 + 2 * hj / n) * e, v1 = (-1 + 2 * (hj + 1) / n) * e;
    poly3([L(u0, v0, .8), L(u1, v0, .8), L(u1, v1, .8), L(u0, v1, .8)], { fill: C.rose, fillA: .28 + .35 * (b.hiA ?? 1), stroke: C.rose2, w: 1.4, a: a * (b.hiA ?? 1) });
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [u, v] = cellC(n, i, j); const l = .1 + hash(i * 7 + j * 3 + (b.seed || 0)) * .12; seg(u * e - l, v * e - .045, u * e + l, v * e - .045, C.fog, .5, 1); seg(u * e - l * .7, v * e + .05, u * e + l * .7, v * e + .05, C.fog, .35, 1); }
  } else if (k === 'fractal') {
    const e = .88, d = b.fr ?? 2; poly3([L(-e, -e, .6), L(e, -e, .6), L(e, e, .6), L(-e, e, .6)], { stroke: C.bone, w: 1.4, a: a * .85 }); grid(3, C.bone, .85, 1.4, e);
    const st = 2 * e / 3;
    if (d > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const cu = -e + st * (i + .5), cv = -e + st * (j + .5), h = st / 2 * .86;
      const gk = E.o3(clamp(d)); for (let q = 1; q < 3; q++) { const t = -h + 2 * h * q / 3; seg(cu + t, cv - h * gk, cu + t, cv + h * gk, C.fog, .75, .9); seg(cu - h * gk, cv + t, cu + h * gk, cv + t, C.fog, .75, .9); }
      if (d > 1) { const g2 = E.o3(clamp(d - 1)), sub = h * 2 / 3; for (let ii = 0; ii < 3; ii++) for (let jj = 0; jj < 3; jj++) { if (hash(i * 31 + j * 17 + ii * 5 + jj) < .35) continue; const su = cu - h + sub * (ii + .5), sv = cv - h + sub * (jj + .5), hh = sub / 2 * .78 * g2; for (let q = 1; q < 3; q++) { const t = -hh + 2 * hh * q / 3; seg(su + t, sv - hh, su + t, sv + hh, C.ash, .8, .7); seg(su - hh, sv + t, su + hh, sv + t, C.ash, .8, .7); } } }
    }
    if (b.hiCell) { const [i, j] = b.hiCell, u0 = -e + st * i, v0 = -e + st * j; poly3([L(u0, v0, .8), L(u0 + st, v0, .8), L(u0 + st, v0 + st, .8), L(u0, v0 + st, .8)], { fill: C.rose, fillA: .3 * (b.hiA ?? 1), stroke: C.rose2, w: 1.2, a: a * (b.hiA ?? 1) }); }
  } else if (k === 'dots') {
    const n = 5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [u, v] = cellC(n, i, j); disc(u * .8, v * .8, .035, C.bone, .8, null, 1); }
  }
  b._cen = cen; return L;
}
function stackOrder(bs) { return bs.map(b => { const p = proj(b.cx, b.cy, b.z); return { b, d: p ? p[3] : 1e9 }; }).sort((x, y) => y.d - x.d).map(x => x.b); }

/* ---------- atmosphere ---------- */
const GR = document.createElement('canvas'); GR.width = GR.height = 256; (() => { const g = GR.getContext('2d'), im = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = hash(i * .73) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); })();
function bg(t, o = {}) {
  ctx.save(); ctx.fillStyle = C.void; ctx.fillRect(0, 0, W, H);
  const cx = W / 2 + (o.lx || 0), cy = o.ly ?? 420;
  let g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 760); g.addColorStop(0, rgba(o.tint || '#7c8891', .26)); g.addColorStop(.45, rgba('#3a444c', .1)); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W / 2, H + 80, 10, W / 2, H + 80, 760); g.addColorStop(0, rgba(C.rose, .10 + (o.rose || 0))); g.addColorStop(1, 'rgba(196,82,127,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function rays(t) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = W * (.2 + .3 * i) + Math.sin(t * .15 + i * 2) * 60, w = 90 + 50 * i; const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(160,190,210,0)'); g.addColorStop(.5, 'rgba(190,210,225,.045)'); g.addColorStop(1, 'rgba(160,190,210,0)'); ctx.globalAlpha = GA; ctx.fillStyle = g; ctx.save(); ctx.translate(x, 0); ctx.rotate(.32); ctx.translate(-x, 0); ctx.fillRect(x - w, -300, w * 2, 1800); ctx.restore(); } ctx.restore(); }
function dust(t, par = 0) { // depth-layered motes + soft foreground bokeh
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const d = hash(i * 3.1) * .9 + .1, sp = .006 + .02 * d; let x = (hash(i * 7.7) + Math.sin(t * .13 * d + i) * .03 + par * d * .0006) % 1; if (x < 0) x += 1; let y = (hash(i * 5.3) - t * sp) % 1; if (y < 0) y += 1;
    const r = (.5 + d * 1.6) * (i % 11 === 0 ? 2.2 : 1), tw = .5 + .5 * Math.sin(t * (.6 + d) + i * 4);
    ctx.globalAlpha = clamp(.08 + .38 * d * tw) * GA; ctx.fillStyle = i % 9 === 0 ? C.rose2 : C.champHi; ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, TAU); ctx.fill();
  }
  for (let i = 0; i < 7; i++) { // bokeh
    const x = (hash(i * 11.3) + Math.sin(t * .09 + i) * .05) * W, y = ((hash(i * 4.9) - t * .004 * (1 + i % 3)) % 1 + 1) % 1 * H, r = 40 + 70 * hash(i * 2.2);
    const g = ctx.createRadialGradient(x, y, r * .6, x, y, r); g.addColorStop(0, rgba(i % 3 ? C.ice : C.rose2, 0)); g.addColorStop(.85, rgba(i % 3 ? C.ice : C.rose2, .045)); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = GA; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}
function post(t, o = {}) {
  ctx.save(); // lower scrim for captions
  let g = ctx.createLinearGradient(0, 780, 0, 1180); g.addColorStop(0, 'rgba(8,9,11,0)'); g.addColorStop(.7, 'rgba(8,9,11,.82)'); g.addColorStop(1, 'rgba(8,9,11,.92)'); ctx.fillStyle = g; ctx.fillRect(0, 780, W, 500);
  g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(8,9,11,.7)'); g.addColorStop(1, 'rgba(8,9,11,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 260);
  g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 860); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.flash) { ctx.fillStyle = rgba(C.champHi, o.flash); ctx.fillRect(0, 0, W, H); }
  const f = Math.floor(t * 30), ox = hash(f * 1.7) * 256, oy = hash(f * 2.9) * 256; ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(GR, 'repeat');
  ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.restore();
}

/* ---------- type ---------- */
function txt(s, x, y, size, col, a, weight = 500, align = 'center', font = FA, ls = 0, ital = false) {
  if (a <= .004) return; ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.fillStyle = col; ctx.font = `${ital ? 'italic ' : ''}${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.direction = font === FA ? 'rtl' : 'ltr'; if (ls && 'letterSpacing' in ctx) ctx.letterSpacing = ls + 'px'; ctx.fillText(s, x, y); ctx.restore();
}
function ghostGlyph(s, t, t0, t1, ital) {
  const u = E.o3(P(t, t0 - .1, 1)), d = 1 - E.o3(P(t, t1 - .1, .8)), a = u * d; if (a <= .004) return;
  const sc = lerp(1.35, 1, u) * (1 + .03 * (t - t0)), size = ital ? 760 : 560; ctx.save(); ctx.translate(W / 2 + (ital ? 40 : 0), 470); ctx.scale(sc, sc); ctx.globalAlpha = a * .5 * GA;
  ctx.font = ital ? `italic 400 ${size}px ${SERIF}` : `700 ${size}px ${FA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = ital ? 'ltr' : 'rtl';
  ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(C.champ, .55); ctx.strokeText(s, 0, 0); ctx.restore();
}
function caption(c, t, o = {}) {
  const tin = t - c.t, tout = t - c.t1; if (tin < -.05 || tout > .7) return;
  const u = E.o5(P(tin, 0, .75)), v = E.o3(P(tout, 0, .55)), a = Math.pow(u, .7) * (1 - v); if (a <= .004) return;
  const size0 = o.size || 82; ctx.font = `600 ${size0}px ${FA}`; ctx.direction = 'rtl'; let size = size0; while (ctx.measureText(c.ar).width > 620 && size > 34) { size -= 2; ctx.font = `600 ${size}px ${FA}`; }
  const wd = ctx.measureText(c.ar).width, y = o.y || 925;
  // fly-through: the word arrives from behind the lens with a smear of ghost copies
  const sc = lerp(3.4, 1, u) * lerp(1, 1.7, v);
  for (let k = 5; k >= 1; k--) { const uk = E.o5(P(tin - k * .028, 0, .75)); if (uk <= 0 || uk > .97) continue; const s2 = lerp(3.4, 1, uk); ctx.save(); ctx.translate(W / 2, y); ctx.scale(s2, s2); txt(c.ar, 0, 0, size, C.champ, .13 * (1 - k / 6) * (1 - v), 600); ctx.restore(); }
  ctx.save(); ctx.translate(W / 2, y + (1 - u) * 30 - v * 40); ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 24;
  txt(c.ar, 0, 0, size, C.bone, a, 600); ctx.restore();
  const hl = (wd + 44) * E.o5(P(tin, .2, .8)) * (1 - v); line2(W / 2 - hl / 2, y + size * .62, W / 2 + hl / 2, y + size * .62, C.rose2, .85 * a, 1.4);
  glow(W / 2, y + size * .62, 70 * u, C.rose, .22 * a * (1 - E.o3(P(tin, .3, 1.2))) + .05 * a);
  if (c.en) txt(c.en, W / 2, y + size * .62 + 40, 29, C.fog, a * E.o3(P(tin, .45, .7)), 400, 'center', SERIF, 2 + 8 * (1 - E.o3(P(tin, .3, 1.6))), true);
}
function line2(x1, y1, x2, y2, col, a, w = 1) { if (a <= .004) return; ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); }
function hud(t, idx, tot) {
  txt('Theory Gambit', 56, 142, 25, C.champ, .9, 400, 'left', SERIF, 1.5, true);
  const s = TL.slides[idx]; if (s) txt(s.kicker, W - 56, 142, 22, C.fog, .9, 500, 'right');
  line2(56, 176, W - 56, 176, C.ash, .35, 1); const p = clamp(t / tot); line2(56, 176, 56 + (W - 112) * p, 176, C.champ, .9, 1.4);
  TL.slides.forEach(sl => { const x = 56 + (W - 112) * sl.t0 / tot; line2(x, 170, x, 182, C.champ, .55, 1); });
}
