/* Scenes 1-2 */
function lookAt(px, py, pz, tx, ty, tz, f = 900, sy = 0) {
  const dx = tx - px, dy = ty - py, dz = tz - pz; cam.x = px; cam.y = py; cam.z = pz; cam.yaw = Math.atan2(-dx, dy); cam.pitch = Math.atan2(-dz, Math.hypot(dx, dy)); cam.f = f; cam.sy = sy;
}
const KINDS1 = ['fractal', 'chess', 'go', 'matrix', 'ttt', 'chess', 'ttt'];
function tower(o) { // o: {n, gap, s0, ds, kinds, z0, cx, cy, twist, spin, t, a, litFn, extra(b,k)}
  const bs = [];
  for (let k = 0; k < o.n; k++) {
    const b = { cx: o.cx || 0, cy: o.cy || 0, z: (o.z0 || 0) + k * o.gap, s: o.s0 - k * o.ds, rot: (o.rot0 || 0) + (k - o.n / 2) * (o.twist || 0) + (o.spin || 0), kind: o.kindFn ? o.kindFn(k) : o.kinds[k % o.kinds.length], a: (o.a ?? 1) * (o.aFn ? o.aFn(k) : 1), lit: o.litFn ? o.litFn(k) : 0, sheen: (o.t || 0) * .12 + k * .17, th: o.th ?? 5, hi: [1, 1], hiA: .6 + .4 * Math.sin((o.t || 0) * 2 + k), fr: o.fr, pieces: [[1, 1, C.champ], [4, 2, C.bone], [6, 5, C.champ], [3, 6, C.bone]], seed: k };
    if (o.zFn) b.z = o.zFn(k, b.z); if (o.sizeFn) b.s *= o.sizeFn(k);
    bs.push(b);
  }
  stackOrder(bs).forEach(b => { if (b.a > .004) drawBoard(b); if (o.extra) o.extra(b); });
  return bs;
}
function scene1(t, s) {
  const T = t - s.t0, N = 7;
  const gap = kf(T, [[0, 58], [4.2, 58], [6.0, 96], [14, 118]]);
  const spinT = kf(T, [[0, -.5], [14, .5]]);
  const camPos = [kf(T, [[-2.8, -520], [0, -380], [6, -330], [12, 330], [14.2, 420], [17.0, 200], [19.4, 0]]), kf(T, [[-2.8, -1250], [0, -960], [6, -700], [12, -560], [14.2, -430], [17.0, -250], [19.4, -3]]), kf(T, [[-2.8, 900], [0, 640], [6, 520], [12, 470], [14.2, 620], [17.0, 330], [19.4, 150]])];
  const tgt = [0, 0, kf(T, [[-2.8, 320], [6, 300], [14, 300], [17.0, 80], [19.4, 0]])];
  lookAt(...camPos, ...tgt, kf(T, [[-2.8, 1000], [0, 1180], [14, 1180], [19.4, 1000]]));
  cam.fogN = 900; cam.fogL = 2600;
  shadow3(0, 0, -34, 330, 330, .95 * E.o3(P(T, -2.6, 1.5)));
  glow3(0, 0, 300, 700, C.steel, .10 * E.o3(P(T, -2, 2)));
  const drop = k => E.o5(P(T, -2.4 + k * .27, 1.1));
  const diveFade = k => clamp((cam.z - k * gap - 10) / 70);
  const spineA = E.o3(P(T, -1, 1.5)); line3([0, 0, -20], [0, 0, (N - 1) * gap + 30], C.champHi, .4 * spineA, 1);
  const pulseZ = ((T * 160) % ((N - 1) * gap + 60)); glow3(0, 0, pulseZ - 20, 46, C.champHi, .6 * spineA * clamp(1 - Math.abs(T - 14) * .02));
  const mini = k => E.o5(P(T, 12.0 + k * .18, 1.1));
  tower({ n: N, gap, s0: 150, ds: 9, kinds: KINDS1, twist: .05 * E.sm(P(T, 4, 6)), spin: spinT * .7, t: T, rot0: -.4,
    zFn: (k, z) => z + (1 - drop(k)) * 900, aFn: k => E.o3(P(T, -2.4 + k * .27, .6)) * diveFade(k),
    litFn: k => Math.pow(.5 + .5 * Math.sin(T * 1.4 - k * .9), 3) * .8 + (T > 17 ? .2 : 0), fr: 2 });
  if (T > 12) for (let k = 1; k < N - 1; k++) { const m = mini(k); if (m <= .01) continue; const sgn = k % 2 ? 1 : -1, bz = k * gap, bs = 150 - k * 9, ang = -.4 + (k - N / 2) * .05 + spinT * .7;
    const ox = sgn * bs * .5, oy = (k % 3 - 1) * bs * .38, c = Math.cos(ang), sn = Math.sin(ang), wx = ox * c - oy * sn, wy = ox * sn + oy * c;
    tower({ n: 3, gap: 20 * m, s0: 34 * m, ds: 4, kinds: ['ttt', 'go', 'matrix'], z0: bz + 5, cx: wx, cy: wy, rot0: ang + T * .25 * sgn, a: m * diveFade(k), th: 2, t: T, litFn: j => .5 + .5 * Math.sin(T * 3 + j + k), fr: 1 });
    glow3(wx, wy, bz + 8, 56 * m, C.rose2, .2 * m); }
  if (T > .1 && T < 2.4) glow3(0, 0, (N - 1) * gap + 40, 360, C.champHi, .4 * Math.exp(-(T - .1) * 1.6));
}
function scene2(t, s) {
  const T = t - s.t0, N = 10, gz = 72, zA = 2 * gz, zB = 9 * gz;
  const trig = k => k < 3 ? -9 : k <= 6 ? 5.35 + (k - 3) * .28 : 10.35 + (k - 7) * .28;
  const rev = k => k < 3 ? 1 : E.o3(P(T, trig(k), .8));
  // camera: level 3 -> 7 -> 10 -> wide
  const zc = kf(T, [[0, zA], [4.8, zA + 20], [7.3, 6 * gz], [10.0, 6.5 * gz], [12.0, zB], [15.2, zB - 20], [18.2, 5 * gz]]);
  const dist = kf(T, [[0, 560], [5, 600], [10, 640], [15.5, 560], [18.4, 1750]]);
  const pit = kf(T, [[0, .62], [6, .5], [10.4, .72], [15.5, .66], [18.4, .34]]);
  const yaw = kf(T, [[0, -.55], [5, -.1], [10, .45], [15.5, .8], [20, -.15]]);
  look(0, 0, zc, dist, yaw, pit, 900); cam.fogN = 600; cam.fogL = 2600;
  shadow3(0, 0, -30, 340, 340, .9);
  const bsAll = [];
  const arrowP = E.o3(P(T, 15.9, 2.8));
  const bs = tower({ n: N, gap: gz, s0: 108, ds: 3, kinds: ['ttt', 'chess', 'matrix', 'go', 'fractal', 'ttt', 'chess', 'go', 'matrix', 'fractal'], twist: .03, rot0: .2, t: T,
    aFn: k => lerp(.13, 1, rev(k)), litFn: k => k === 2 ? .75 + .25 * Math.sin(T * 3) : (k >= 3 ? clamp(1 - (T - trig(k) - .2) * .7) * rev(k) : 0) + (k === 9 ? E.o3(P(T, 10.4, 1)) * .5 : 0), fr: 2 });
  // sight lines from the deep player down through the layers
  const B = proj(.3 * 108, .22 * 108, zB + 60);
  // pawns
  const pa = [-.38 * 100, -.2 * 100], pb = [.3 * 100, .22 * 100];
  const aP = E.o3(P(T, -.3, .8)); pawn3(pa[0], pa[1], zA + 5, 68, C.champ, aP);
  glow3(pa[0], pa[1], zA + 90, 60, C.champHi, .22 * aP);
  const bP = E.o3(P(T, 9.6, 1.0)); if (bP > 0) { pawn3(pb[0], pb[1], zB + 5, 68, C.rose, bP); glow3(pb[0], pb[1], zB + 90, 90, C.rose2, .32 * bP);
    // crown of three rings
    for (let i = 0; i < 3; i++) curve3(circ3(pb[0], pb[1], zB + 84 + i * 6, 16 + i * 8, 28), C.rose2, .7 * bP, 1); }
  // observation threads from B to each layer
  if (bP > 0) for (let k = 3; k < N; k++) { const r = rev(k) * bP; if (r > .01) line3([pb[0], pb[1], zB + 50], [pb[0] * .2, pb[1] * .2, k * gz + 4], C.champ, .3 * r, 1, [2, 5]); }
  // the decision: a rose path that spirals up through the layers to the deep player's goal
  if (arrowP > 0) {
    const pts = []; for (let i = 0; i <= 90; i++) { const q = i / 90, a = -2.2 + q * 6.0, r = 28 + 62 * Math.sin(q * Math.PI) * .9 + 14 * q, z = lerp(zA + 70, zB + 40, E.sm(q)); pts.push([Math.cos(a) * r * (1 - .35 * q) + pb[0] * q * .6, Math.sin(a) * r * (1 - .35 * q) + pb[1] * q * .6, z]); }
    curve3(pts, C.rose2, .95, 2.4, arrowP, null, 11);
    const hp = pts[Math.min(90, Math.floor(arrowP * 90))]; if (hp) { glow3(...hp, 50, C.rose2, .8); sphere(hp[0], hp[1], hp[2], 5, C.rose2, 1); }
    const pr = E.o3(P(T, 17.9, 1.2)); if (pr > 0) for (let i = 0; i < 3; i++) curve3(circ3(pb[0] * .6, pb[1] * .6, zB + 3, 20 + i * 14 + pr * 8 * i + 4 * Math.sin(T * 3 + i), 36), C.rose2, .85 * pr * (1 - i * .25), 1.2);
  }
  glow3(0, 0, zc, 600, C.steel, .06);
}
