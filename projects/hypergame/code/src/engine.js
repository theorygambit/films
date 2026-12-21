/* Hypergame flagship. Pure function of time: frame(t). Black and white only (void, bone, fog, ash). */
const W = 720, H = 1280, DPR = 1.5;
const C = { void: '#08090b', bone: '#e6e3da', fog: '#9aa3a8', ash: '#7f8589' };
const TAU = Math.PI * 2;
const cv = document.getElementById('c'); cv.width = W * DPR; cv.height = H * DPR;
const ctx = cv.getContext('2d');
const A = TL.anchors;
let GA = 1; // global alpha multiplier (slide-level fades)
const FONT = 'Vazirmatn, sans-serif';

/* ---------- maths ---------- */
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const P = (t, a, d) => clamp((t - a) / d);
const E = {
  o3: x => 1 - Math.pow(1 - clamp(x), 3),
  o5: x => 1 - Math.pow(1 - clamp(x), 5),
  io: x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  sm: x => { x = clamp(x); return x * x * (3 - 2 * x); },
};
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* soft pulse: quick rise, slow critically damped fall, starts at a */
const pulse = (t, a, d = .9) => t < a ? 0 : Math.exp(-(t - a) / (d * .4)) * Math.min(1, (t - a) / .06);
const fmt = n => fa(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')).replace(/,/g, '٬');
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${clamp(a)})`; };
const S = TL.slides;
const SL = id => S.find(s => s.id === id);

/* ---------- primitives ---------- */
function line(x1, y1, x2, y2, col, a, w = 1, dash = null, prog = 1) {
  if (a <= .004 || prog <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, prog), lerp(y1, y2, prog)); ctx.stroke(); ctx.restore();
}
function poly(pts, col, a, w = 1, prog = 1, close = true, fill = 0, dash = null) {
  if (a <= .004 || prog <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.lineJoin = 'miter'; ctx.strokeStyle = col; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
  const n = close ? pts.length : pts.length - 1; let tot = 0; const L = [];
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); L.push(l); tot += l; }
  let rem = tot * clamp(prog); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n && rem > 0; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]; const k = Math.min(1, rem / L[i]);
    ctx.lineTo(lerp(p[0], q[0], k), lerp(p[1], q[1], k)); rem -= L[i];
  }
  if (fill > 0 && prog >= 1) { ctx.fillStyle = col; ctx.save(); ctx.globalAlpha = clamp(a * GA) * fill; ctx.fill(); ctx.restore(); }
  ctx.stroke(); ctx.restore();
}
function circ(x, y, r, col, a, w = 1, prog = 1, fill = false, dash = null, start = -Math.PI / 2) {
  if (a <= .004 || prog <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, start, start + TAU * clamp(prog));
  if (fill) { ctx.fillStyle = col; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); } ctx.restore();
}
function txt(s, x, y, size, col, a, weight = 400, align = 'center', rtl = true) {
  if (a <= .004) return;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.fillStyle = col; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.fillText(s, x, y); ctx.restore();
}
const tri = (cx, cy, h, rot) => [[0, -.667], [-.672, .333], [.672, .333]].map(([x, y]) => [cx + (x * Math.cos(rot) - y * Math.sin(rot)) * h, cy + (x * Math.sin(rot) + y * Math.cos(rot)) * h]);

/* ---------- boards: a payoff matrix seen in depth (plane -> screen) ---------- */
function board(o) {
  const { cx, cy, s, rot = -.5, tilt = .46, z = 0, n = 3, col = C.bone, a = 1, draw = 1, nums = null, numA = 1, w = 1, dash = null, fillCell = null, fillA = 0, skip = null } = o;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const p = (x, y) => [cx + (x * cr - y * sr) * s, cy - z + (x * sr + y * cr) * s * tilt];
  o.p = p; o.n = n;
  const corners = [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)];
  if (fillCell && fillA > 0) {
    const [c0, r0] = fillCell, st = 2 / n, x0 = -1 + c0 * st, y0 = -1 + r0 * st;
    poly([p(x0, y0), p(x0 + st, y0), p(x0 + st, y0 + st), p(x0, y0 + st)], col, fillA * a, 0, 1, true, 1);
  }
  poly(corners, col, a, w * 1.3, draw, true, 0, dash);
  for (let i = 1; i < n; i++) {
    const k = -1 + 2 * i / n, g = E.o3(P(draw, .15 + i * .12, .6));
    if (skip && skip === i) continue;
    line(...p(k, -1), ...p(k, 1), col, a * .8, w, dash, g); line(...p(-1, k), ...p(1, k), col, a * .8, w, dash, g);
  }
  if (nums && numA > .004) {
    const st = 2 / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const v = nums[r][c]; if (v === null || v === undefined) continue;
      const [x, y] = p(-1 + (c + .5) * st, -1 + (r + .5) * st);
      ctx.save(); ctx.translate(x, y); ctx.transform(1, sr * tilt * .55, -sr * .55, 1, 0, 0);
      txt(fa(v), 0, 0, s * .2, col, a * numA * .9, 500); ctx.restore();
    }
  }
  return o;
}
const cellP = (b, c, r) => b.p(-1 + (c + .5) * 2 / b.n, -1 + (r + .5) * 2 / b.n);

/* ---------- the level ladder: the continuous spine ---------- */
const LAD = { x: 50, y0: 800, y1: 330 };
const ladY = l => lerp(LAD.y0, LAD.y1, l / 3);
function ladder(t, st) {
  // st: { you: level or null, other: level or null, show: 0..1 }
  const a = st.show;
  if (a <= .004) return;
  line(LAD.x, LAD.y0 + 18, LAD.x, LAD.y1 - 18, C.ash, .55 * a, 1);
  ['۰', '۱', '۲', '+۳'].forEach((s, i) => {
    const y = ladY(i); line(LAD.x - 6, y, LAD.x + 6, y, C.fog, .7 * a, 1);
    txt(s, LAD.x + 26, y, 20, C.ash, .85 * a, 400, 'center');
  });
  if (st.you != null) { const y = ladY(st.you); circ(LAD.x, y, 7, C.bone, a * .95, 1.2); circ(LAD.x, y, 2.2, C.bone, a, 1, 1, true); }
  if (st.other != null) { const y = ladY(st.other); circ(LAD.x, y, 5.5, C.bone, a, 1, 1, true); circ(LAD.x, y, 11, C.bone, a * .35, 1); }
  if (st.you != null && st.other != null) line(LAD.x + 14, ladY(st.you), LAD.x + 14, ladY(st.other), C.fog, .45 * a, 1, [2, 4]);
}

/* ---------- HUD ---------- */
function frameHud(t, idx, prog) {
  const m = 40, L = 26, a = .55;
  [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => {
    line(x, y, x + sx * L, y, C.ash, a, 1); line(x, y, x, y + sy * L, C.ash, a, 1);
  });
  const s = S[idx]; if (!s) return;
  txt(fa(idx + 1) + ' / ' + fa(5), 66, 82, 20, C.ash, .95, 400, 'left', false);
  txt(s.kicker, W - 66, 82, 22, C.fog, .95, 500, 'right');
  for (let i = 0; i < 5; i++) {
    const x0 = 66 + i * 118, x1 = x0 + 100; const f = i < idx ? 1 : i === idx ? prog : 0;
    line(x0, H - 84, x1, H - 84, C.ash, .45, 1); line(x0, H - 84, lerp(x0, x1, f), H - 84, C.bone, .95, 1.5);
  }
}

/* ---------- kinetic captions: highlight phrases, locked to the spoken word ---------- */
const CAP = { y: 1020 };
function captions(t) {
  const hs = TL.highlights;
  for (let i = 0; i < hs.length; i++) {
    const h = hs[i], nxt = hs[i + 1];
    const on = h.t0 - .05;
    let off = h.t1 + .9; if (nxt && nxt.slide === h.slide) off = Math.min(off, nxt.t0 - .04);
    if (t < on - .02 || t > off + .4) continue;
    const u = E.o3(P(t, on, .28)), d = 1 - E.o3(P(t, off, .32));
    const al = u * d; if (al <= .004) continue;
    let size = 78; ctx.font = `500 ${size}px ${FONT}`; ctx.direction = 'rtl';
    while (ctx.measureText(h.text).width > 560 && size > 40) { size -= 2; ctx.font = `500 ${size}px ${FONT}`; }
    const wd = ctx.measureText(h.text).width, sc = lerp(.965, 1, u);
    ctx.save(); ctx.translate(W / 2, CAP.y); ctx.scale(sc, sc); txt(h.text, 0, 0, size, C.bone, al, 500, 'center'); ctx.restore();
    const lw = Math.min(wd + 36, 600) * E.o5(P(t, on + .05, .5));
    line(W / 2 - lw / 2, CAP.y + size * .78, W / 2 + lw / 2, CAP.y + size * .78, C.fog, .5 * al, 1);
  }
}

/* ---------- slide visibility with depth shift (layers dissolve, they never cut) ---------- */
function slideVis(i, t) {
  const s = S[i];
  const inn = E.o3(P(t, s.t0 - .85, .95)), out = 1 - E.o3(P(t, s.t1 + .05, .85));
  const first = i === 0 ? 1 : inn, last = i === S.length - 1 ? 1 : out;
  const a = first * last;
  const sc = lerp(.93, 1, inn) * lerp(1, 1.07, 1 - out);
  return { a, sc };
}
