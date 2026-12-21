/* scenes 5-6 + outro */
const ITALY = [[-130, 470], [-30, 470], [-14, 380], [24, 292], [64, 214], [98, 150], [108, 96], [100, 58], [78, 50], [62, 86], [44, 140], [14, 196], [-34, 262], [-84, 330], [-128, 400]];
const SICILY = [[22, 8], [58, 26], [100, 24], [124, -2], [96, -26], [78, -60], [44, -52], [26, -26]];
const SARDINIA = [[-200, 230], [-162, 244], [-142, 190], [-148, 128], [-172, 100], [-198, 140], [-206, 190]];
const GREECE = [[300, 480], [440, 480], [452, 360], [418, 280], [380, 224], [364, 170], [388, 130], [372, 96], [344, 70], [322, 104], [330, 150], [306, 200], [296, 270], [306, 360]];
const AFRICA = [[-560, -196], [-380, -214], [-200, -188], [-30, -206], [120, -198], [300, -230], [560, -204], [560, -480], [-560, -480]];
function scene5(t, s) {
  const T = t - s.t0, A = 1 - E.o3(P(T, 12.0, 1.6)), B = E.o3(P(T, 12.6, 1.8));
  camPath(T, [[0, [-260, -330, 270], [0, 0, 12]], [2.6, [-150, -240, 140], [-25, 0, 10]], [5.6, [210, -290, 200], [0, 0, 12]], [8.4, [260, -170, 240], [18, 6, 46]], [11.3, [40, -400, 250], [18, 6, 46]], [13.4, [20, -950, 780], [20, -10, 0]], [16.2, [70, -250, 175], [70, -34, 10]], [18.2, [10, -690, 560], [10, 30, 0]], [20.8, [20, -470, 680], [20, 40, 0]], [25, [20, -500, 700], [20, 40, 0]]], 1000);
  cam.fogN = 600; cam.fogL = 2400;
  if (A > .01) { // ---------- the body, the briefcase, the forged papers
    const G = GA; GA = G * A;
    shadow3(0, 0, -8, 190, 190, .9);
    { const ap = [0, 0, 380], ring = circ3(0, 0, 0, 130, 28); for (let i = 0; i < 28; i++) { const q = ring[i], r2 = ring[i + 1] || ring[0]; poly3([ap, q, r2], { fill: C.champHi, fillA: .022, stroke: null, a: 1, nofog: true }); if (i % 4 === 0) line3(ap, q, C.champHi, .12, 1); } curve3(circ3(0, 0, 0, 130, 48), C.champHi, .3, 1); }
    drawBoard({ cx: 0, cy: 0, z: 0, s: 150, rot: .3, kind: 'blank', a: 1, lit: .55, th: 7, sheen: T * .05, flat: false });
    const half = [[-58, 14], [-44, 23], [-28, 22], [-8, 16], [12, 15], [26, 17], [60, 12], [76, 9], [80, 0]], poly = half.concat(half.slice(0, -1).reverse().map(p => [p[0], -p[1]])); const rise = E.o5(P(T, 1.2, 1.6));
    glow3(0, 0, 14, 160, C.champHi, .12 * rise);
    extrude(poly, 2, 13 * rise, { col: C.bone, top: '#c9c2b2', topA: 1, a: rise, edge: rgba(C.champHi, .8), lo: .5 });
    extrude(circ3(-70, 0, 0, 11, 20).map(p => [p[0], p[1]]), 2, 12 * rise, { col: C.bone, top: '#d4cdbd', topA: 1, a: rise, edge: rgba(C.champHi, .8), lo: .5 });
    for (let i = 0; i < 6; i++) { const x = -42 + i * 24, w = 14 * Math.sin(Math.PI * (x + 62) / 134); curve3([[x, -w, 15.5 * rise], [x + 4, 0, 16.2 * rise], [x, w, 15.5 * rise]], C.champ, .45 * rise, 1); }
    curve3([[12, -19, 15.4], [14, 0, 16.4], [12, 19, 15.4]], C.rose2, rise * .9, 2.2, 1, null, 7);
    // briefcase chained to the wrist
    const bp = [44, 52], bk = E.o5(P(T, 3.0, 1.4)), bz = 8 + (1 - bk) * 80;
    box(bp[0], bp[1], bz, 50, 32, 17, .5, { col: C.champ, a: bk, edge: rgba(C.champHi, .7), lo: .45 }); glow3(bp[0], bp[1], bz + 20, 70, C.champHi, .16 * bk);
    const bc = Math.cos(.5), bs = Math.sin(.5); curve3(Array.from({ length: 12 }, (_, i) => { const q = i / 11, u = -9 + 18 * q, v = 0; return [bp[0] + u * bc, bp[1] + u * bs, bz + 17 + Math.sin(q * Math.PI) * 9]; }), C.champHi, .9 * bk, 1.6);
    sphere(bp[0] + 8 * -bs, bp[1] + 8 * bc, bz + 17.5, 3.4, C.rose, bk);
    for (let i = 0; i < 9; i++) { const q = i / 8; sphere(lerp(bp[0] - 22, 18, q), lerp(bp[1] - 14, 16, q), 7 + Math.sin(q * Math.PI) * -3 + 3, 1.7, C.champ, bk * .9); }
    // forged papers: they leave the case and spiral
    for (let j = 0; j < 11; j++) { const q = E.o3(P(T, 8.3 + j * .13, 3.0)); if (q <= 0) continue; const ang = j * .62 + T * .45, r = q * (92 + (j % 3) * 8), cz = 22 + q * (34 + j * 8) + Math.sin(T * 1.3 + j) * 3, cx = bp[0] * (1 - q) + Math.cos(ang) * r * q, cy = bp[1] * (1 - q) + Math.sin(ang) * r * q;
      const rz = ang + 1.57, tilt = q * (.5 + .25 * Math.sin(j)), ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(rz), sr = Math.sin(rz);
      const Q = (u, v) => [cx + u * cr - v * ct * sr, cy + u * sr + v * ct * cr, cz + v * st];
      poly3([Q(-12, -16), Q(12, -16), Q(12, 16), Q(-12, 16)], { fill: C.bone, fillA: .22, stroke: C.champHi, w: 1, a: q });
      for (let l = 0; l < 4; l++) { const v = -9 + l * 5.4; line3(Q(-8, v), Q(8 - (l % 2) * 5, v), C.fog, .8 * q, .8); }
      poly3(Array.from({ length: 14 }, (_, i) => { const a2 = TAU * i / 14; return Q(6 + Math.cos(a2) * 3.4, 10 + Math.sin(a2) * 3.4); }), { fill: C.rose, fillA: .9, stroke: null, a: q }); }
    GA = G;
  }
  if (B > .01) { // ---------- the Mediterranean
    const G = GA; GA = G * B; glow3(30, 0, 0, 900, C.steel, .1); sea(T, 1, 800, 50);
    land(AFRICA, { a: 1, n: 1 }); land(ITALY, { a: 1 }); const hiS = E.o3(P(T, 13.7, 1.2)); land(SICILY, { a: 1, h: 14, edgeCol: mix(C.champHi, C.rose2, hiS), top: mix('#171b20', '#4a1f33', hiS) }); land(SARDINIA, { a: 1 }); land(GREECE, { a: 1 });
    const sic = [72, -24, 16], org = [60, -192, 8];
    for (let i = 0; i < 3; i++) curve3(circ3(sic[0], sic[1], 16, 20 + i * 14 + 3 * Math.sin(T * 3 - i), 40), C.rose2, .95 * hiS * (1 - i * .25), 1.4); glow3(sic[0], sic[1], 18, 130, C.rose, .4 * hiS);
    const real = arc3(org, sic, 40, 40); curve3(real, C.rose2, .9, 1.8, E.o3(P(T, 13.8, 2.4)), null, 9);
    for (let i = 0; i < 12; i++) { const q = clamp((T - 14.2 - i * .12) / 3), k = Math.min(39, Math.floor(q * 39)); if (q <= 0) continue; const a0 = real[k], a1 = real[k + 1]; SHIP(a0[0] + ((i % 4) - 1.5) * 8, a0[1] + (i % 3) * 3, a0[2] * .2, Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), 1, C.champ, .85); }
    const gP = [352, 118, 14], sP = [-168, 150, 14], gA = arc3(org, gP, 120, 50), sA = arc3(org, sP, 90, 50), fk = E.o3(P(T, 17.4, 2.4));
    curve3(gA, C.champ, .85, 1.5, fk, [6, 5], 6); curve3(sA, C.champ, .85, 1.5, fk, [6, 5], 6);
    [gP, sP].forEach(p => { for (let i = 0; i < 2; i++) curve3(circ3(p[0], p[1], 15, 14 + i * 12 + 3 * Math.sin(T * 3), 32), C.champHi, .8 * fk * (1 - i * .3), 1.2); });
    // the German divisions, sent the wrong way
    const idx = [[0, 0], [14, 8], [-14, 6], [8, -12], [-10, -10], [20, -6]];
    idx.forEach(([ox, oy], i) => { const go = i < 3 ? 1 : 2, route = go === 1 ? gA : sA, q = E.io(P(T, 20.4 + (i % 3) * .2, 3.6)); let x = sic[0] + ox, y = sic[1] + oy, z = 16;
      if (q > 0) { const k = Math.min(49, Math.floor(q * 49)), p0 = route[k], p1 = route[Math.min(50, k + 1)], f = q * 49 - k, tx = lerp(p0[0], p1[0], f), ty = lerp(p0[1], p1[1], f); const endx = go === 1 ? gP[0] : sP[0], endy = go === 1 ? gP[1] : sP[1]; const w = E.o3(q); x = lerp(sic[0] + ox, endx + ox * .6, w); y = lerp(sic[1] + oy, endy + oy * .6, w); z = 16 + Math.sin(q * Math.PI) * 6 * 0; }
      box(x, y, z, 11, 8, 6, 0, { col: C.fog, a: 1, edge: rgba(C.champHi, .6), lo: .45 }); });
    const lab = E.o3(P(T, 14.4, 1)); label3('Sicily', 175, -30, 22, 26, C.rose2, lab); label3('Sardinia', -170, 78, 24, 24, C.fog, lab * .85); label3('Greece', 330, 40, 24, 24, C.fog, lab * .85);
    GA = G;
  }
}
const TRI = [[0, -.667], [-.672, .333], [.672, .333]];
function tri3(cx, cy, cz, h, spin, o = {}) { // vertical billboard triangle, spinning about its own vertical axis
  const rx = Math.cos(cam.yaw), ry = Math.sin(cam.yaw), cs = Math.cos(spin), sn = Math.sin(spin);
  return TRI.map(([u, v]) => { const a = u * h * cs, b = u * h * sn; return [cx + rx * a - ry * b, cy + ry * a + rx * b, cz - v * h]; });
}
function scene6(t, s) {
  const T = t - s.t0, N = 9, gz = 70, warn = E.o3(P(T, 14.2, 3.5));
  camPath(T, [[0, [20, -330, 46], [0, 0, 62]], [3.0, [-170, -400, 130], [0, 0, 150]], [7.6, [300, -700, 290], [0, 0, 230]], [13.0, [10, -1000, 500], [0, 0, 400]], [20, [-60, -1350, 610], [0, 0, 430]]], 1000);
  cam.fogN = 900; cam.fogL = 3200; const G = GA; GA = G * (1 - .45 * warn);
  shadow3(0, 0, -34, 300, 300, .95); glow3(0, 0, 200, 700, C.steel, .1);
  const bAlpha = k => k < 5 ? E.o3(P(T, -.2 + k * .15, .6)) : E.o3(P(T, 3.2 + (k - 5) * .55, .8));
  const lit = k => k === 0 ? .4 : E.o3(P(T, .5 + k * .5, .8)) * (.5 + .5 * Math.sin(T * 2 - k)) * .8 + E.o3(P(T, .5 + k * .5, .8)) * .25;
  tower({ n: N, gap: gz, s0: 118, ds: 4, kinds: ['chess', 'go', 'matrix', 'ttt', 'fractal', 'chess', 'go', 'matrix', 'fractal'], rot0: .1, twist: .02, spin: T * .03, t: T, aFn: bAlpha, litFn: lit, fr: 2, th: 5 });
  // the pawn: from piece to piece-on-a-board
  const rosy = E.o3(P(T, 7.9, 1.2)); const pc = mix(C.champ, C.rose, rosy);
  pawn3(0, 0, 6, 74, pc, 1, { n: 18, lo: .4 }); glow3(0, 0, 50, 90, C.rose2, .35 * rosy * (1 + .3 * Math.sin(T * 3)));
  // strings: whoever is above holds the thread
  const top = (N - 1) * gz, sA = E.o3(P(T, 8.4, 2.6)), des = E.o3(P(T, 13.3, 2.4));
  if (sA > .01) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .4, r = 70, tp = [Math.cos(a) * r, Math.sin(a) * r, top + 12]; curve3([[0, 0, 80], [Math.cos(a) * r * .15, Math.sin(a) * r * .15, 120 + (top - 100) * .3], tp], C.rose2, .7 * sA, 1, sA, null, 5); }
  if (des > .01) { const hz = top + 250, spin = Math.sin(T * .5) * .85;
    glow3(0, 0, hz, 260, C.champHi, .35 * des * (1 + .25 * Math.sin(T * 2.4)));
    for (let k = 0; k < 6; k++) poly3(tri3(0, 0, hz, 190 * Math.pow(.76, k), spin + k * .1), { stroke: k % 2 ? C.champ : C.champHi, w: 1.6 - k * .1, a: des * (.95 - k * .1), fill: k === 0 ? C.champ : null, fillA: .08 });
    TRI.forEach(([u, v], i) => curve3([tri3(0, 0, hz, 190, spin)[i], [0, 0, 80]], C.rose2, .5 * des, 1, des, [3, 6], 6)); }
  GA = G;
}
function outro(t) {
  const oT = t - TL.outro_t0, a = E.o3(P(oT, 0, 1.5)) * (1 - E.io(P(oT, 4.7, 1.2))); if (a <= .004) return;
  ctx.save(); ctx.globalAlpha = a; const cx = W / 2, cy = 470, sp = Math.sin(oT * .55) * .5, sx = Math.cos(sp);
  glow(cx, cy, 380, C.champHi, .16 * a); glow(cx, cy + 80, 300, C.rose, .1 * a);
  for (let r = 0; r < 5; r++) { ctx.strokeStyle = rgba(C.champ, .5 - r * .07); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 150 + r * 42, -2 + r * .9 + oT * .1 * (r % 2 ? 1 : -1), 3.8 + r * .9 + oT * .1 * (r % 2 ? 1 : -1)); ctx.stroke(); }
  for (let k = 0; k < 8; k++) { const h = 250 * Math.pow(.76, k), u = E.o5(P(oT, .2 + k * .12, 1)); ctx.save(); ctx.translate(cx, cy + 20); ctx.scale(sx, 1); ctx.beginPath(); TRI.forEach(([x, y], i) => i ? ctx.lineTo(x * h * u, y * h * u) : ctx.moveTo(x * h * u, y * h * u)); ctx.closePath();
    if (k === 0) { const g = ctx.createLinearGradient(-h * .67, h * .33, h * .67, -h * .67); g.addColorStop(0, C.champLo); g.addColorStop(.5, C.champ); g.addColorStop(1, C.champHi); ctx.globalAlpha = a * .22; ctx.fillStyle = g; ctx.fill(); }
    ctx.globalAlpha = a * (.95 - k * .08); ctx.strokeStyle = k % 2 ? C.champ : C.champHi; ctx.lineWidth = k === 0 ? 2 : 1.3; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  txt('Theory Gambit', W / 2, 840, 92, C.bone, a * E.o3(P(oT, 1, 1.2)), 400, 'center', SERIF, 1, true);
  txt('FEEL  /  SEE  /  PROVE', W / 2, 925, 24, C.fog, a * E.o3(P(oT, 1.6, 1)), 400, 'center', SERIF, 9, false);
  txt('n-SuperHyperGame', W / 2, 980, 28, C.rose2, a * E.o3(P(oT, 2.1, 1)), 400, 'center', SERIF, 3, true);
}
