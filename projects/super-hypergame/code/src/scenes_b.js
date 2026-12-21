/* shared map toolkit + scenes 3-4 */
function camPath(T, keys, f = 1000) {
  const g = i => kf(T, keys.map(k => [k[0], k[1][i]])), h = i => kf(T, keys.map(k => [k[0], k[2][i]]));
  lookAt(g(0), g(1), g(2), h(0), h(1), h(2), f);
}
const arc3 = (a, b, h, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q) + Math.sin(q * Math.PI) * h]; });
function label3(s, x, y, z, size, col, a, font = SERIF, ital = true, ls = 2) { const p = proj(x, y, z); if (!p) return; txt(s, p[0], p[1], size, col, a * fogA(p[3]), 400, 'center', font, ls, ital); }
const chaikin = (pts, n = 2) => { for (let k = 0; k < n; k++) { const o = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; o.push([.75 * p[0] + .25 * q[0], .75 * p[1] + .25 * q[1]], [.25 * p[0] + .75 * q[0], .25 * p[1] + .75 * q[1]]); } pts = o; } return pts; };
function sea(T, a = 1, span = 900, step = 46) {
  for (let i = -Math.floor(span / step); i <= span / step; i++) {
    const y = i * step, pts = []; for (let x = -span; x <= span; x += 60) pts.push([x, y, Math.sin(x * .016 + T * .8 + i * .9) * 1.6 - 2]);
    curve3(pts, C.steel, .2 * a, 1);
  }
}
function land(poly, o = {}) {
  const sm = o.raw ? poly : chaikin(poly, o.n ?? 2), h = o.h ?? 12, a = o.a ?? 1;
  poly3(sm.map(p => [p[0], p[1], -1]), { stroke: C.ice, w: 14, a: a * .06, close: true, nofog: true }); poly3(sm.map(p => [p[0], p[1], -1]), { stroke: C.ice, w: 6, a: a * .1, nofog: true });
  extrude(sm, 0, h, { col: o.col || C.champLo, top: o.top || '#323c46', topA: .96, a, edge: rgba(o.edgeCol || C.champHi, .75), ew: 1.2, lo: .3 });
  const cx = sm.reduce((s, p) => s + p[0], 0) / sm.length, cy = sm.reduce((s, p) => s + p[1], 0) / sm.length;
  [.86, .7, .52].forEach((k, i) => poly3(sm.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, h + .3]), { stroke: C.champ, w: .7, a: a * (.2 - i * .05) }));
  return sm;
}
function tank(x, y, z, rot, sc, o = {}) {
  const a = o.a ?? 1, fake = o.fake, c = Math.cos(rot), s = Math.sin(rot), L = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const wob = 1 + (o.wob || 0), opt = fake ? { col: C.champ, edge: rgba(C.champHi, .95), ew: 1, a: a * .5, lo: .5 } : { col: o.col || C.steel, a, edge: rgba(C.champHi, .35), lo: .35 };
  [-1, 1].forEach(sd => { const p = L(0, sd * 7.5 * sc); box(p[0], p[1], z, 28 * sc, 3.4 * sc, 4 * sc * wob, rot, opt); });
  box(x, y, z + 2 * sc, 25 * sc, 12 * sc, 5 * sc * wob, rot, opt);
  const t = L(-2 * sc, 0); box(t[0], t[1], z + 7 * sc * wob, 12 * sc, 9 * sc, 4.5 * sc * wob, rot, opt);
  const bm = L(11 * sc, 0); box(bm[0], bm[1], z + 8.6 * sc * wob, 16 * sc, 1.9 * sc, 1.9 * sc, rot, opt);
}
const SHIP = (x, y, z, rot, a, col = C.champ, sc = 1) => { box(x, y, z + 1, 22 * sc, 6 * sc, 3 * sc, rot, { col, a, edge: rgba(C.champHi, .5), lo: .4 }); const c = Math.cos(rot), s = Math.sin(rot); box(x - 3 * sc * c, y - 3 * sc * s, z + 4 * sc, 7 * sc, 4 * sc, 3 * sc, rot, { col, a, edge: rgba(C.champHi, .5), lo: .4 }); };
function rings3(x, y, z, T, t0, period, n, col, a, rmax) { for (let i = 0; i < n; i++) { const q = (((T - t0) / period) - i / n) % 1, u = q < 0 ? q + 1 : q; if (T < t0) return; curve3(circ3(x, y, z, 6 + rmax * u, 48), col, a * (1 - u) * (1 - u), 1.1); } }

/* ---------- scene 3: Bennett's cabinet of three layers, then Fujita's open tower ---------- */
function scene3(t, s) {
  const T = t - s.t0, gz = 74, N = 15, open = E.io(P(T, 8.85, 2.2));
  const zc = kf(T, [[0, 110], [8.6, 120], [13, 420], [16, 400], [22, 250]]), d = kf(T, [[0, 520], [8.6, 560], [13.5, 1250], [16, 1050], [22, 560]]), pit = kf(T, [[0, .42], [8.6, .5], [14, .3], [16, .38], [22, .6]]), yaw = kf(T, [[0, -.9], [5, -.3], [9, .3], [14, .7], [20, 1.3]]);
  look(0, 0, zc, d, yaw, pit, 1000); cam.fogN = 500 + 900 * open; cam.fogL = 1200 + 1800 * open;
  shadow3(0, 0, -34, 300, 300, .95); glow3(0, 0, 150, 600, C.steel, .1);
  const appear = k => k < 3 ? E.o5(P(T, .1 + k * .35, 1.2)) : E.o3(P(T, 9.1 + (k - 3) * .21, .8));
  const fr = E.o3(P(T, 15.95, 3)) * 2.4;
  const bs = tower({ n: N, gap: gz, s0: 112, ds: 3, kinds: ['ttt'], kindFn: k => T > 15.9 ? 'fractal' : ['ttt', 'chess', 'matrix', 'go'][k % 4], rot0: .2, twist: .02, spin: T * .05, t: T, fr,
    zFn: (k, z) => z + (1 - appear(k)) * 400, aFn: k => appear(k), litFn: k => (k < 3 ? E.o3(P(T, 3.9 + k * .45, .5)) * (1 - E.o3(P(T, 5.6 + k * .45, 1.2))) * 1 + .2 : 0) + Math.pow(.5 + .5 * Math.sin(T * 1.6 - k * .7), 4) * .55 * open });
  // the vitrine: glass frame around exactly three layers
  const vz = lerp(3 * gz + 16, 3 * gz + 16 + 560, open), va = 1 - E.o3(P(T, 9.6, 1.6)) * .0, vx = 124;
  const ca = E.o3(P(T, .3, 1.2));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], i) => { const rot = .2 + T * .05 - 0; line3([u * vx * Math.cos(rot) - v * vx * Math.sin(rot), u * vx * Math.sin(rot) + v * vx * Math.cos(rot), -8], [u * vx * Math.cos(rot) - v * vx * Math.sin(rot), u * vx * Math.sin(rot) + v * vx * Math.cos(rot), vz], C.champHi, .75 * ca * (1 - open * .55), 1.4); });
  const lidA = ca * (1 - E.o3(P(T, 9.0, 1.4))), lz = 3 * gz + 16 + open * 260, rot = .2 + T * .05, lc = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [vx * (u * Math.cos(rot) - v * Math.sin(rot)), vx * (u * Math.sin(rot) + v * Math.cos(rot)), lz]);
  if (lidA > .01) { poly3(lc, { fill: C.rose, fillA: .1 + .1 * Math.sin(T * 3), stroke: C.rose2, w: 2, a: lidA }); for (const [w, al] of [[10, .06], [5, .12]]) poly3(lc, { stroke: C.rose2, w, a: lidA * al }); label3('3', 0, 0, lz + 18, 46, C.rose2, lidA * .9, SERIF, true, 0); }
  // powerset sparks: tiny ring clusters orbit each layer
  if (T > 15.95) for (let k = 0; k < 12; k++) { const u = E.o3(P(T, 16 + k * .12, 1)); if (u < .01) continue; for (let j = 0; j < 3; j++) { const ang = T * .6 + k + j * 2.1, r = 70 + 14 * j; const px = Math.cos(ang) * r, py = Math.sin(ang) * r, pz = k * gz + 10 + 6 * j; curve3(circ3(px, py, pz, 6 + 2 * j, 14), C.rose2, .8 * u, 1); sphere(px, py, pz, 2, C.champHi, u); } }
  // pulse running up the open tower
  if (open > .5) { const pz = ((T * 190) % (N * gz)); glow3(0, 0, pz, 55, C.champHi, .35 * open); line3([0, 0, 0], [0, 0, N * gz], C.champHi, .22 * open, 1); }
}

/* ---------- scene 4: Operation Fortitude ---------- */
const FRANCE = [[-560, 80], [-470, 84], [-390, 70], [-330, 58], [-270, 60], [-250, 24], [-225, 12], [-195, 40], [-172, 66], [-100, 72], [-20, 78], [60, 82], [125, 74], [158, 46], [186, 40], [205, 66], [255, 98], [330, 124], [430, 132], [560, 150], [560, 480], [-560, 480]];
const ENGLAND = [[-560, -76], [-470, -80], [-380, -70], [-300, -62], [-215, -60], [-140, -68], [-60, -64], [20, -56], [90, -50], [140, -32], [180, -28], [212, -46], [262, -64], [340, -54], [450, -44], [560, -34], [560, -480], [-560, -480]];
function scene4(t, s) {
  const T = t - s.t0;
  camPath(T, [[0, [40, -560, 860], [0, 0, 0]], [2.2, [30, -470, 780], [0, 0, 0]], [3.6, [-350, -310, 150], [-130, 40, 0]], [5.6, [-300, -270, 180], [-120, 30, 0]], [7.6, [-20, -340, 160], [150, -95, 12]], [10.2, [40, -300, 135], [160, -100, 14]], [11.4, [370, -170, 170], [180, 60, 8]], [13.9, [335, -95, 150], [175, 80, 6]], [15.2, [30, -350, 125], [150, -112, 8]], [18.8, [235, -300, 105], [140, -112, 10]], [20.8, [-20, -600, 470], [30, 20, 0]], [25, [-70, -640, 520], [30, 30, 0]]], 1000);
  cam.fogN = 700; cam.fogL = 2200;
  glow3(0, 0, 0, 900, C.steel, .1); shadow3(0, 0, -4, 700, 380, .5);
  sea(T, 1);
  land(FRANCE, { a: 1 }); land(ENGLAND, { a: 1 });
  // Normandy: the real operation
  const nPos = [-130, 66, 0], pPos = [-140, -66, 0], ring = E.o3(P(T, 2.2, 1));
  for (let i = 0; i < 3; i++) curve3(circ3(nPos[0], nPos[1], 13, 8 + i * 8 + 3 * Math.sin(T * 3 - i), 36), C.rose2, .9 * ring * (1 - i * .25), 1.3);
  glow3(nPos[0], nPos[1], 14, 60, C.rose, .45 * ring);
  const route = arc3(pPos, nPos, 30, 40); curve3(route, C.rose2, .85, 1.6, E.o3(P(T, 2.6, 3.6)), null, 8);
  for (let i = 0; i < 16; i++) { const q = clamp((T - 3.0 - i * .13) / 3.6); if (q <= 0) continue; const k = Math.min(39, Math.floor(q * 39)), a0 = route[k], a1 = route[Math.min(40, k + 1)]; SHIP(a0[0] + ((i % 4) - 1.5) * 9, a0[1] + (i % 3) * 3, 0, Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), 1, C.champ, .8); }
  if (T > 6.4) { const lt = E.o3(P(T, 6.5, 1.4)); for (let i = 0; i < 10; i++) box(-150 + (i % 5) * 13, 58 + Math.floor(i / 5) * 9, 12, 7, 5, 3 + hash(i) * 3, 0, { col: C.rose, a: lt, edge: rgba(C.rose2, .7), lo: .5 }); }
  // Kent: General Patton and the phantom army
  const kp = E.o3(P(T, 5.65, 1.2));
  if (kp > .01) {
    const pat = [150, -118, 0]; pawn3(pat[0], pat[1] + 18, 12, 38 * kp, C.champHi, kp, { n: 12, lo: .3 }); glow3(pat[0], pat[1] + 18, 50, 70, C.champHi, .25 * kp);
    for (let i = 0; i < 3; i++) curve3(circ3(pat[0], pat[1] + 18, 44 + i * 5, 9 + i * 6, 24), C.champHi, .7 * kp, 1);
    for (let i = 0; i < 9; i++) { const gx = 90 + (i % 3) * 44 + hash(i) * 6, gy = -150 + Math.floor(i / 3) * 30 + hash(i + 9) * 5, rt = -.15 + hash(i + 3) * .3, ap = E.o5(P(T, 6.0 + i * .13, .9));
      const wob = .12 * Math.sin(T * 2.6 + i * 1.7) * (T > 14.1 && T < 19.5 ? 2 : 1); tank(gx, gy, 12, rt, 1.25, { fake: true, a: ap, wob });
      if (ap > .05) { glow3(gx, gy, 18, 26, C.champ, .1 * ap); const pz = 14 + ((T * 9 + i * 5) % 28); curve3(circ3(gx + Math.sin(T + i) * 3, gy, pz, 1.6, 8), C.champHi, .55 * ap * (1 - (pz - 14) / 28), 1); } }
    rings3(pat[0], pat[1] + 18, 52, T, 6.6, 3.2, 3, C.champ, .5, 130);
    // fake invasion route to Calais
    const fr = arc3([150, -34, 13], [190, 44, 13], 26, 30); curve3(fr, C.champ, .9, 1.6, E.o3(P(T, 8, 1.8)), [5, 5], 7);
  }
  // Calais: the German army, held in place
  const cg = E.o3(P(T, 10.5, 1.2));
  if (cg > .01) {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const gx = 160 + c * 15 + r % 2 * 5, gy = 112 + r * 13, ap = E.o5(P(T, 10.5 + (r * 5 + c) * .04, .8)); box(gx, gy, 12 + (1 - ap) * 30, 9, 7, 5, 0, { col: C.fog, a: ap, edge: rgba(C.champHi, .5), lo: .4 }); }
    const lock = E.o3(P(T, 19.1, 1.6)); for (let i = 0; i < 2; i++) curve3(circ3(185, 130, 13, 52 + i * 16 + 3 * Math.sin(T * 2), 48), C.rose2, (.9 - .3 * i) * lock, 1.4);
    glow3(185, 130, 14, 90, C.rose, .22 * lock);
    label3('Calais', 262, 122, 28, 28, C.fog, .9 * cg);
  }
  const dd = E.o3(P(T, 19.1, 1.2)); if (dd > .01) label3('6 · VI · 1944', -130, 108, 70, 30, C.rose2, dd);
  label3('Normandy', -218, 80, 24, 26, C.fog, ring * .85); label3('Dover', 162, -62, 24, 26, C.fog, kp * .85);
}
