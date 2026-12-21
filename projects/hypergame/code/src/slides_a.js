/* Slides 1-3 (+ intro). Coordinates are stage-centred: (0,0) = (OX,OY) on the canvas. */
const OX = 376, OY = 540;
const NUM_A = [[3, 0, 2], [1, 4, 0], [2, 1, 3]];
const NUM_B = [[0, 3, 1], [4, 2, 2], [1, 0, 4]];
const nest = (cx, cy, H0, t, k0, k1, a, w, lit = -1, spin = 0) => {
  for (let k = k0; k < k1; k++) {
    const u = E.o5(P(t, 0, 1)); // reveal handled by caller through a
    const h = H0 * Math.pow(.76, k), rot = Math.sin(t * .5 + k) * .035 + spin * k * .16;
    poly(tri(cx, cy, h, rot), k === lit ? C.bone : (k % 2 ? C.fog : C.bone), a * (k === 0 ? .95 : .85 - k * .07), w * (k === 0 ? 1.4 : 1.1), 1, true, k === lit ? .06 : .02);
  }
};

/* ============ INTRO: the mark builds from nested frames ============ */
function sIntro(t) {
  const a = 1 - E.o3(P(t, 2.15, .8));
  if (a <= .004) return;
  const prog = E.o3(P(t, .25, 1.7));
  for (let k = 0; k < 8; k++) {
    const u = E.o5(P(prog, k * .09, .45)); if (u <= 0) continue;
    const h = 290 * Math.pow(.76, k), rot = Math.sin(t * .6 + k) * .03;
    poly(tri(0, -10, h, rot), k % 2 ? C.fog : C.bone, a * (.95 - k * .08), k === 0 ? 1.6 : 1.2, u);
  }
  circ(0, -10, 2.4, C.bone, a * P(t, 1.5, .4), 1, 1, true);
  circ(0, -10 - 290 * .667 - 10, 2, C.bone, a * P(t, .3, .3), 1, 1, true);
}

/* ============ SLIDE 1: same moves, different games ============ */
function s1(t) {
  const t0 = SL('s1').t0, bx = 22, by = -40;
  const dA = E.o3(P(t, t0 - .2, 1.5)), nA = E.o3(P(t, t0 + .9, .9));
  // hypergame frames behind everything, from the moment the word is spoken
  const hy = E.o3(P(t, A['s1.hyper'] - .1, 1.2));
  if (hy > 0) for (let k = 0; k < 6; k++) {
    const u = E.o5(P(hy, k * .12, .5)); if (u <= 0) continue;
    poly(tri(bx, by + 10, 300 * Math.pow(.76, k), Math.sin(t * .4 + k) * .04 + hy * k * .05), k % 2 ? C.fog : C.bone, .3 * (1 - k * .1) * hy, 1, u);
  }
  const sp = E.io(P(t, A['s1.notso'], 1.5)), df = E.o3(P(t, A['s1.diff'], .9));
  const rotA = -.5;
  const bA = board({ cx: bx, cy: by, s: 175, rot: rotA, z: 0, col: C.bone, a: 1, draw: dA, nums: NUM_A, numA: nA * (1 - 0 * df),
    fillCell: [1, 1], fillA: .16 * E.o3(P(t, A['s1.mind'], .8)) });
  // the second board slips out of register
  let bB = null;
  if (sp > 0) {
    bB = { cx: bx + 54 * sp, cy: by - 18 * sp, s: 175, rot: rotA + .26 * sp, z: 46 * sp, col: C.fog, a: .95 * E.o3(P(sp, 0, .5)), draw: 1, nums: NUM_A, numA: nA * (1 - df),
      fillCell: [1, 1], fillA: .22 * E.o3(P(t, A['s1.mind'] + .1, .8)) };
    board(bB);
    if (df > 0) { const b2 = Object.assign({}, bB, { nums: NUM_B, numA: df, draw: 1, fillA: 0, fillCell: null }); board(b2); }
  }
  // two minds looking at the board(s)
  const pa = [-205, 250], pb = [205, 250], see = E.o3(P(t, A['s1.see'] - .1, .9));
  [pa, pb].forEach((p, i) => { circ(p[0], p[1], 9, C.bone, see, 1.2); circ(p[0], p[1], 2.4, C.bone, see, 1, 1, true); circ(p[0], p[1], 17, C.fog, see * .4, 1); });
  const tgtA = bA.p(0, 1.02), tgtB = bB ? bB.p(0, 1.02) : tgtA;
  line(pa[0] + 6, pa[1] - 6, tgtA[0] - 10, tgtA[1] + 6, C.bone, .75 * see, 1, [3, 5], see);
  const tb = [lerp(tgtA[0], tgtB[0], sp), lerp(tgtA[1], tgtB[1], sp)];
  line(pb[0] - 6, pb[1] - 6, tb[0] + 10, tb[1] + 6, sp > .02 ? C.fog : C.bone, .75 * see, 1, [3, 5], see);
  // the same move, circled on both boards
  const rr = E.o3(P(t, A['s1.both'], .9)), lk = pulse(t, A['s1.logic'], 1);
  const c1 = cellP(bA, 1, 1); circ(c1[0], c1[1], 25 + 4 * lk, C.bone, .95 * rr, 1.5, rr);
  if (bB) { const c2 = cellP(bB, 1, 1); circ(c2[0], c2[1], 25 + 4 * lk, C.fog, .95 * rr, 1.5, rr); }
  if (lk > .02) { circ(c1[0], c1[1], 25 + (1 - lk) * 40, C.bone, lk * .5, 1); }
}

/* ============ SLIDE 2: perfect play on the wrong layer ============ */
const PATH = [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0]];
function s2(t) {
  const t0 = SL('s2').t0, by = 170;
  const dr = E.o3(P(t, t0 - .2, 1.4));
  const best = A['s2.best'], doom = A['s2.doom'];
  const tk = k => best + (doom - .9 - best) * k / 3;           // each step starts here, lasts .7s
  const shake = Math.exp(-Math.max(0, t - doom) * 4) * 3 * Math.sin((t - doom) * 60) * (t > doom ? 1 : 0);
  ctx.save(); ctx.translate(0, shake);
  // the higher layers: first only hinted, then solid
  const hint = E.o3(P(t, A['s2.unknown'] - .2, 1.2)), up1 = E.o3(P(t, A['s2.above'] - .1, 1.2)), up2 = E.o3(P(t, A['s2.bigger'] - .1, 1.4));
  const Y = { cx: 0, cy: by, s: 150, rot: -.5, z: 0 };
  const z1 = lerp(120, 175, up1), z2 = lerp(215, 335, up2);
  let B2 = null, B1 = null;
  if (hint > 0) {
    const ha = .16 * hint * (1 - up2);
    board({ cx: 0, cy: by, s: 190, rot: -.5, z: 150, col: C.fog, a: ha, dash: [4, 6], draw: 1 });
    board({ cx: 0, cy: by, s: 232, rot: -.5, z: 300, col: C.fog, a: ha * .8, dash: [4, 6], draw: 1 });
    // the question: you cannot see what is above
    txt('؟', 0, by - 262, 64, C.ash, .5 * hint * (1 - up1));
  }
  if (up2 > 0) { // the bigger game
    B2 = board({ cx: 0, cy: by, s: 232, rot: -.5, z: lerp(230, 300, up2), col: C.bone, a: .85 * up2, draw: up2, nums: NUM_B, numA: up2 * .8, w: 1.1 });
  }
  // scaffold between layers
  const yb = board({ cx: 0, cy: by, s: 150, rot: -.5, z: 0, col: C.bone, a: 1, draw: dr, nums: NUM_A, numA: E.o3(P(t, t0 + .8, .9)), fillCell: PATH[4], fillA: 0 });
  Y.p = yb.p;
  if (up2 > 0) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const a = yb.p(x, y), b = B2.p(x, y); line(a[0], a[1], b[0], b[1], C.fog, .3 * up2, 1, [3, 6]);
  }
  // the optimal path: perfect, step by step
  const own = E.o3(P(t, best - .2, .8)), ring = E.o3(P(t, A['s2.layer'] - .05, 1.0));
  const cell = k => cellP(yb, PATH[k][0], PATH[k][1]);
  let k = 0, f = 0; for (let i = 0; i < 4; i++) { const u = E.io(P(t, tk(i), .7)); if (u > 0) { k = i; f = u; } }
  const stepped = []; for (let i = 0; i <= 4; i++) stepped.push(cell(i));
  let dx = stepped[0][0], dy = stepped[0][1];
  for (let i = 0; i < 4; i++) { const u = E.io(P(t, tk(i), .7)); dx = lerp(dx, stepped[i + 1][0], u); dy = lerp(dy, stepped[i + 1][1], u); }
  // trail
  for (let i = 0; i < 4; i++) { const u = E.io(P(t, tk(i), .7)); line(stepped[i][0], stepped[i][1], stepped[i + 1][0], stepped[i + 1][1], C.bone, .9 * own, 1.6, null, u); }
  // the doomed cell
  const dm = E.o3(P(t, doom - .15, .8)), fall = Math.max(0, t - doom);
  if (dm > 0) {
    const c = PATH[4], st = 2 / 3, x0 = -1 + c[0] * st, y0 = -1 + c[1] * st;
    const q = [yb.p(x0, y0), yb.p(x0 + st, y0), yb.p(x0 + st, y0 + st), yb.p(x0, y0 + st)];
    poly(q, C.void, dm, 0, 1, true, 1); poly(q, C.bone, dm * .9, 1, 1, true, 0, [3, 4]);
    for (let i = 0; i < 14; i++) { // fragments of the floor
      const h1 = hash(i * 3.1), h2 = hash(i * 7.7), cx0 = lerp(q[0][0], q[2][0], h1), cy0 = lerp(q[0][1], q[2][1], h2);
      const g = fall * fall * 150 * (.5 + h1), al = (1 - clamp(fall / 1.6)) * dm * .8;
      const sz = 4 + h2 * 5; ctx.save(); ctx.globalAlpha = clamp(al); ctx.fillStyle = C.bone; ctx.translate(cx0 + (h2 - .5) * fall * 30, cy0 + g); ctx.rotate(fall * (h1 - .5) * 6); ctx.fillRect(-sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    // cracks run across the board
    const ck = E.o5(P(t, doom, 1.2)), c0 = cell(4);
    poly([c0, [lerp(c0[0], yb.p(-1, 0)[0], .8), lerp(c0[1], yb.p(-1, 0)[1], .7)], yb.p(-.35, .55)], C.bone, .7 * ck, 1, ck, false);
    poly([c0, yb.p(.2, -.2), yb.p(-.2, -.9)], C.fog, .5 * ck, 1, ck, false);
  }
  // you
  const fy = fall * fall * 120, da = own * (1 - clamp(fall / 1.1));
  circ(dx, dy + fy, 6.5, C.bone, da, 1, 1, true); circ(dx, dy + fy, 15, C.bone, da * .5, 1);
  // layer ring around your board
  if (ring > 0) {
    const ep = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; ep.push([Math.cos(a) * 250, by + 36 + Math.sin(a) * 118]); }
    poly(ep, C.fog, .6 * ring * (1 - up2 * .4), 1, ring, true, 0, [2, 5]);
    ladderTag = ring;
  }
  // strings from the bigger game to your dot and to the board
  if (up2 > 0) {
    const cellB = (c, r) => cellP(B2, c, r);
    const targets = [[PATH[Math.min(4, k + (f > .5 ? 1 : 0))][0], PATH[Math.min(4, k + (f > .5 ? 1 : 0))][1]], [0, 0], [2, 2], [0, 2]];
    const sy = E.o5(P(t, A['s2.bigger'] + .2, 1.1));
    line(cellB(...targets[0])[0], cellB(...targets[0])[1], dx, dy + fy, C.bone, .85 * sy * da, 1.2, null, sy);
    for (let i = 1; i < 4; i++) { const cb = cellB(...targets[i]), cy2 = cellP(yb, ...targets[i]); line(cb[0], cb[1], cy2[0], cy2[1], C.fog, .35 * sy, 1, [2, 4], sy); }
    // the matching cell above lights up: the trap was designed
    const lt = E.o3(P(t, doom - .1, .6)); if (lt > 0) { const c = PATH[4], st = 2 / 3, x0 = -1 + c[0] * st, y0 = -1 + c[1] * st; poly([B2.p(x0, y0), B2.p(x0 + st, y0), B2.p(x0 + st, y0 + st), B2.p(x0, y0 + st)], C.bone, .9 * lt, 1, 1, true, .9); }
  }
  ctx.restore();
}
let ladderTag = 0;

/* ============ SLIDE 3: levels of a hypergame ============ */
function s3(t) {
  const t0 = SL('s3').t0, H0 = 235, cy = -20;
  const g = id => A[id];
  const p0 = E.o3(P(t, g('s3.l0') - .15, 1.2)), p1 = E.o3(P(t, g('s3.l1') - .1, 1.3)), p2 = E.o3(P(t, g('s3.l2') - .1, 1.3));
  const un = E.o3(P(t, g('s3.unaware'), .8)), kn = E.o3(P(t, g('s3.knows'), .9)), n3 = P(t, g('s3.knows.end') + .05, 2.4);
  const hi = E.io(P(t, g('s3.higher'), 1.4)), pw = E.o3(P(t, g('s3.power'), 1));
  const wob = Math.sin(t * .6) * .02, drift = .26 * p1 + Math.sin(t * .55) * .025 * p1;
  const lev = t < g('s3.l1') ? 0 : t < g('s3.l2') ? 1 : t < g('s3.higher') ? 2 : 3;
  const cur = lev === 3 && t >= g('s3.higher') ? 3 : lev;
  // camera: when the higher layer is seen, the nest takes over
  const k = lerp(1, 2.15, hi), dimLow = 1 - .88 * hi;
  ctx.save(); ctx.translate(0, cy * (1 - k) * -0 + 0); ctx.translate(0, cy); ctx.scale(k, k); ctx.translate(0, -cy);
  // orbits of belief (open rings with their level numerals)
  const rr = [.6, .733, .866, 1].map(f => f * 300);
  [p0, p1, p2, E.o3(P(t, g('s3.knows.end'), 1.2))].forEach((p, i) => {
    if (p <= 0) return; const on = i === cur;
    const rot = -Math.PI / 2 + i * .9 + t * .01 * (i % 2 ? -1 : 1);
    circ(0, cy, rr[i], on ? C.bone : C.fog, (on ? .85 : .3) * (1 - .9 * hi), 1, p * .93, false, null, rot + .25);
    const ta = -.78; txt(['۰', '۱', '۲', '+۳'][i], Math.cos(ta) * rr[i] + 16, cy + Math.sin(ta) * rr[i] - 12, 18, on ? C.bone : C.ash, (on ? .95 : .6) * p * (1 - hi), 400);
  });
  // L0: one shared triangle, one pair of eyes
  const T0 = tri(0, cy, H0, wob);
  poly(T0, C.bone, .95 * dimLow + .05, 1.5, p0, true, .04);
  circ(0, cy, 2, C.bone, .8 * p0, 1, 1, true);
  const pa = [-262, 300], pb = [262, 300], eye = E.o3(P(t, g('s3.l0'), .8));
  [pa, pb].forEach(p => { circ(p[0], p[1], 8, C.bone, eye * dimLow, 1.2); circ(p[0], p[1], 2.2, C.bone, eye * dimLow, 1, 1, true); });
  line(pa[0] + 6, pa[1] - 8, T0[1][0] - 8, T0[1][1] + 4, C.bone, .7 * eye * dimLow, 1, [3, 5], eye);
  // L1: the other frame, a few degrees out of register
  const T1 = tri(0, cy, H0, wob + drift);
  poly(T1, C.fog, .9 * dimLow, 1.4, p1, true, .03);
  if (p1 > 0) {
    const toT0 = [lerp(T1[2][0], T0[2][0], 1 - p1), lerp(T1[2][1], T0[2][1], 1 - p1)];
    line(pb[0] - 6, pb[1] - 8, T1[2][0] + 8, T1[2][1] + 4, C.fog, .7 * p1 * dimLow, 1, [3, 5], p1);
    // B has no line to the shared frame: a cut, drawn at the moment of "does not know"
    const cx = lerp(pb[0], T0[2][0], .55), cyy = lerp(pb[1], T0[2][1], .55);
    line(pb[0] - 8, pb[1] - 16, T0[2][0] + 14, T0[2][1] + 10, C.ash, .45 * un * dimLow, 1, [2, 6], un);
    line(cx - 7, cyy - 9, cx + 7, cyy + 9, C.bone, .9 * un * (1 - hi), 1.4); line(cx - 7, cyy + 9, cx + 7, cyy - 9, C.bone, .9 * un * (1 - hi), 1.4);
  }
  // L2: knows that the other misperceives: a frame locked to the other's frame, with lines to both
  if (p2 > 0) {
    const T2 = tri(0, cy, H0 * .6 * p2, wob + drift);
    poly(T2, C.bone, .95, 1.5, 1, true, .09 + .06 * kn);
    T2.forEach((v, i) => {
      line(v[0], v[1], T0[i][0], T0[i][1], C.bone, (.2 + .35 * kn) * p2, 1, [2, 4], p2);
      line(v[0], v[1], T1[i][0], T1[i][1], C.fog, (.2 + .35 * kn) * p2, 1, [2, 4], p2);
    });
    // a ping runs out along the lines when the word is spoken
    const pg = ((t - g('s3.knows')) * .9); if (pg > 0 && pg < 1) T2.forEach((v, i) => { circ(lerp(v[0], T0[i][0], pg), lerp(v[1], T0[i][1], pg), 2.4, C.bone, 1 - pg, 1, 1, true); circ(lerp(v[0], T1[i][0], pg), lerp(v[1], T1[i][1], pg), 2.4, C.fog, 1 - pg, 1, 1, true); });
    circ(0, cy, 3, C.bone, p2, 1, 1, true);
  }
  // L3+: and knowing that they know. The nesting never ends; a ping runs inward through it.
  if (n3 > 0) {
    const ping = ((t * .45) % 1) * 7;
    for (let n = 1; n <= 7; n++) {
      const rv = clamp(n3 * 8 - n * .9); if (rv <= 0) continue;
      const h = H0 * .6 * Math.pow(.74, n) * rv, rot = wob + .26 * (n % 2 ? -1 : 1) * (1 - n / 9) * 1.2;
      const boost = Math.exp(-((n - ping) ** 2) / .7);
      poly(tri(0, cy, h, rot), n % 2 ? C.bone : C.fog, clamp(.85 - n * .075 + boost * .7), 1.1 + boost * .8, 1, true, .03 + .05 * pw);
    }
  }
  ctx.restore();
  // power: the higher layer holds the lower ones, shown as rings pushed outward through the frames
  if (hi > 0) for (let i = 0; i < 4; i++) {
    const ph = ((t - g('s3.higher')) * .42 + i / 4) % 1, r = 60 + ph * 330;
    circ(0, cy, r, C.bone, .5 * (1 - ph) * hi * (.6 + .4 * pw), 1 + pw * .8);
  }
}
