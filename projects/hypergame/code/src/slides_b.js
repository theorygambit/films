/* Slides 4-5, outro, ladder states and the frame compositor. */

/* ---- an inflatable tank as a clean geometric silhouette ---- */
function tank(x, y, w, k, a, col, t, dash = null, wl = 1.2) {
  if (a <= .004 || k <= 0) return;
  const H = w * .27 * k + 1, bulge = Math.sin(t * 2.6) * w * .012 * k + (1 - k) * w * .02;
  const top = y - H;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.strokeStyle = col; ctx.lineWidth = wl; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  const r = w * .1 * k, x0 = x - w / 2, x1 = x + w / 2;
  ctx.beginPath(); ctx.moveTo(x0 + r, y); ctx.lineTo(x1 - r, y); ctx.quadraticCurveTo(x1 + bulge, y, x1, y - r * .6);
  ctx.quadraticCurveTo(x1 + bulge, top + H * .1, x1 - r, top + (1 - k) * 0); ctx.quadraticCurveTo(x - 0, top - bulge * 2, x0 + r, top);
  ctx.quadraticCurveTo(x0 - bulge, top + H * .1, x0, y - r * .6); ctx.quadraticCurveTo(x0 - bulge, y, x0 + r, y); ctx.closePath(); ctx.stroke();
  // turret + barrel
  const tw = w * .4, th = H * .5, ty = top - th;
  ctx.beginPath(); ctx.moveTo(x - tw / 2, top); ctx.quadraticCurveTo(x - tw / 2 - bulge, ty + th * .3, x - tw * .32, ty); ctx.lineTo(x + tw * .32, ty);
  ctx.quadraticCurveTo(x + tw / 2 + bulge, ty + th * .3, x + tw / 2, top); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + tw * .32, ty + th * .45); ctx.lineTo(x + tw * .32 + w * .34 * k, ty + th * .38); ctx.stroke();
  // wheels
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x0 + w * (.14 + i * .18), y - H * .22, Math.max(.01, w * .05 * k), 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function waves(x, y, t, t0, a, col, span = .62, n = 4, rmax = 150) {
  const d = t - t0; if (d < 0) return;
  for (let i = 0; i < n; i++) {
    const r = ((d * 70 + i * rmax / n) % rmax) + 8, al = (1 - r / rmax) * a;
    ctx.save(); ctx.globalAlpha = clamp(al * GA); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, r, -span, span); ctx.stroke(); ctx.restore();
  }
}
function dotBlock(x, y, sc, a, reveal) {
  const cols = 34, rows = 33, pitch = 3.6 * sc; ctx.save(); ctx.fillStyle = C.bone; ctx.globalAlpha = clamp(a * GA);
  const nr = Math.floor(rows * reveal);
  for (let r = 0; r < nr; r++) for (let c = 0; c < cols; c++) ctx.fillRect(x + (c - cols / 2) * pitch, y + (r - rows / 2) * pitch, 1.5 * sc + .3, 1.5 * sc + .3);
  ctx.restore();
}
function eye(x, y, s, a, open) {
  if (a <= .004) return; const hh = s * .42 * open;
  ctx.save(); ctx.globalAlpha = clamp(a * GA); ctx.strokeStyle = C.bone; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - s, y);
  ctx.quadraticCurveTo(x, y - hh * 1.6, x + s, y); ctx.quadraticCurveTo(x, y + hh * 1.6, x - s, y); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, s * .26 * Math.min(1, open * 1.4 + .1), 0, TAU); ctx.fillStyle = C.bone; ctx.fill(); ctx.restore();
}

/* ============ SLIDE 4: the ghost army ============ */
function s4(t) {
  const q = id => A[id], t0 = SL('s4').t0, t1 = SL('s4').t1;
  // the map: a faint graticule
  const mp = E.o3(P(t, q('s4.ww2') - .1, 1.6));
  for (let i = -5; i <= 5; i++) for (let j = -4; j <= 4; j++) {
    const d = Math.hypot(i, j) / 6.4, u = E.o3(P(mp, d * .6, .5)); if (u <= 0) continue;
    circ(i * 58, j * 56 + 10, 1.2, C.fog, .32 * u, 1, 1, true);
  }
  poly([[-310, 120], [-120, 20], [40, 70], [300, -90]], C.ash, .55 * mp, 1, E.o3(P(t, q('s4.ww2') + .3, 1.8)), false, 0, [6, 7]);
  const nGrid = E.o3(P(t, q('s4.mult') - .1, 1.8)), save = E.o3(P(t, q('s4.save') - .35, .9)), nev = E.o3(P(t, q('s4.never') - .2, 1.2));
  const gridA = nGrid * (1 - save) + nev * .9 * (t > q('s4.never') - .2 ? 1 : 0);
  // the army: one square, then a secret one, with echoes (the ghost)
  const ar = E.o3(P(t, q('s4.army') - .1, 1.1)), gh = E.o3(P(t, q('s4.ghost') - .1, 1.1));
  const gone = 1 - E.o3(P(t, q('s4.men') - .1, .8));
  if (gone > 0) {
    const sq = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
    poly(sq(0, 20, 150, 100), C.bone, .95 * gone * (1 - gh * .45), 1.5, ar, true, .03, gh > .3 ? [5, 5] : null);
    for (let i = 1; i <= 4; i++) { const u = E.o3(P(gh, i * .1, .6)); poly(sq(i * 16, 20 - i * 11, 150, 100), C.fog, (.55 - i * .11) * u * gone, 1, 1, true, 0, [3, 5]); }
  }
  // the men: eleven hundred points of light, a small force
  const men = E.o3(P(t, q('s4.men') - .05, 1.4)), mv = E.o3(P(t, q('s4.tank') - .5, 1.2));
  const bx = lerp(0, -208, mv), by = lerp(20, -138, mv), bs = lerp(1, .62, mv), bd = (1 - nGrid) + nev * .35;
  if (men > 0) {
    dotBlock(nev > 0 ? 250 : bx, nev > 0 ? 190 : by, nev > 0 ? .5 : bs, Math.max(bd * (1 - save), nev * .4), men);
    const c = Math.round(1100 * E.o3(P(t, q('s4.men'), 1.1)));
    txt(fmt(c), bx, by + 62 * bs + 40, 30, C.fog, .9 * men * bd * (1 - save), 400);
  }
  // artists: a compass draws a circle
  const ca = E.o3(P(t, q('s4.artists') - .1, 1)), cp = E.o3(P(t, q('s4.artists') + .1, 1.5));
  if (ca > 0) {
    const cx = 208, cy = -138, r = 40, ang = -Math.PI / 2 + TAU * cp, fo = ca * (1 - nGrid);
    circ(cx, cy + 22, r, C.bone, .85 * fo, 1.3, cp);
    const px = cx + Math.cos(ang) * r, py = cy + 22 + Math.sin(ang) * r, ax = cx + (px - cx) * .35, ay = cy - 62;
    line(ax, ay, cx, cy + 22, C.fog, .8 * fo, 1.1); line(ax, ay, px, py, C.fog, .8 * fo, 1.1);
    circ(ax, ay, 3.2, C.bone, .9 * fo, 1, 1, true); circ(px, py, 2, C.bone, .9 * fo, 1, 1, true);
  }
  // inflatable tank, sound, radio
  const tk = E.o3(P(t, q('s4.tank') - .1, 1.7)), mlt = E.io(P(t, q('s4.mult') - .1, 1.6));
  const tkx = 0, tky = lerp(92, 40, mlt), tkw = lerp(200, 52, mlt);
  const dim = 1 - mlt;
  const infl = tk * (1 + .04 * Math.sin(t * 3) * (tk > .98 ? 1 : 0));
  if (tk > 0 && mlt < .02 && !(save > .5)) tank(tkx, tky, tkw, infl, .95 * (1 - save), C.bone, t, null, 1.4);
  // air in: short strokes feeding the tank while it inflates
  if (tk > 0 && tk < 1) for (let i = 0; i < 4; i++) { const u = ((t * 1.6 + i / 4) % 1); line(-150 + u * 40, 92 - 20 - i * 6, -120 + u * 36, 92 - 20 - i * 6, C.fog, (1 - u) * .6, 1); }
  const snd = E.o3(P(t, q('s4.sound') - .1, .9));
  if (snd > 0) {
    const sx = -262, sy = 150;
    poly([[sx - 10, sy - 8], [sx + 2, sy - 8], [sx + 20, sy - 24], [sx + 20, sy + 24], [sx + 2, sy + 8], [sx - 10, sy + 8]], C.bone, .9 * snd * dim * (1 - save), 1.2, 1, true, .05);
    waves(sx + 22, sy, t, q('s4.sound'), .85 * snd * dim * (1 - save), C.bone, .7, 4, 135);
  }
  const rd = E.o3(P(t, q('s4.radio') - .1, .9));
  if (rd > 0) {
    const rx = 258, ry = 150, top = ry - 96;
    poly([[rx - 22, ry + 20], [rx, top], [rx + 22, ry + 20]], C.bone, .9 * rd * dim * (1 - save), 1.2, 1, false);
    line(rx - 14, ry + 2, rx + 14, ry + 2, C.fog, .6 * rd * dim * (1 - save), 1); line(rx - 8, ry - 28, rx + 8, ry - 28, C.fog, .6 * rd * dim * (1 - save), 1);
    circ(rx, top, 3, C.bone, rd * dim * (1 - save), 1, 1, true);
    for (let i = 0; i < 3; i++) { const d = ((t - q('s4.radio')) * .55 + i / 3) % 1, r = 8 + d * 90; circ(rx, top, r, C.bone, (1 - d) * .8 * rd * dim * (1 - save), 1.2); }
    // false chatter: dots and dashes
    let x = -118; const tt = t - q('s4.radio'); const nb = Math.floor(clamp(tt / 1.6) * 20);
    for (let i = 0; i < nb; i++) { const l = hash(i * 5.3) > .55 ? 22 : 6; if (x + l > 122) break; line(x, 252, x + l, 252, C.fog, .8 * rd * dim * (1 - save), 2); x += l + 8; }
  }
  // multiplication: thirty-five units, one of them real
  if (nGrid > 0) {
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
      if (i === 3 && j === 2) continue;
      const x = (i - 3) * 78, y = (j - 2) * 72 + 28, d = Math.hypot(i - 3, j - 2) / 3.9, u = E.o3(P(nGrid, d * .5, .5));
      const sh = .5 + .5 * Math.sin(t * 2 + i * 1.3 + j * .8);
      const al = u * (nev > 0 ? lerp(.55, .95, nev) : .55 - .1 * sh) * (1 - save * (1 - nev));
      tank(x, y, 56, 1, al, nev > .4 ? C.bone : C.fog, t, nev > .4 ? null : [3, 4], 1);
    }
    tank(0, 28, 56, 1, E.o3(P(nGrid, 0, .3)) * (1 - save * (1 - nev)), C.bone, t, null, 1.5);
  }
  // saved: a ring of lives, and the number
  if (save > 0) {
    const R = 128, n = 36, sv = E.o3(P(t, q('s4.saved') - .1, 1.4));
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU, u = E.o3(P(save, i / n * .5, .5)); circ(Math.cos(a) * R, 10 + Math.sin(a) * R, 3.2, C.bone, u * (1 - nev), 1, 1, true); }
    circ(0, 10, R + 26, C.bone, .8 * sv * (1 - nev), 1.4, sv); circ(0, 10, R + 40, C.fog, .35 * sv * (1 - nev), 1, sv, false, [2, 5]);
    const c1 = Math.round(15 * E.o3(P(t, q('s4.save'), 1.0))), c2 = Math.round(30 * E.o3(P(t, q('s4.save') + .4, 1.0)));
    txt(fa(c2), -62, 2, 62, C.bone, save * (1 - nev), 500); txt('تا', 0, 6, 26, C.ash, save * (1 - nev), 400); txt(fa(c1), 62, 2, 62, C.bone, save * (1 - nev), 500);
    txt('هزار', 0, 58, 26, C.fog, save * (1 - nev), 400);
  }
  // never: the enemy sees only what was shown
  if (nev > 0) {
    const ey = -222, bl = 1 - Math.exp(-Math.max(0, t - q('s4.never') - .6) * 4) * (Math.sin((t - q('s4.never')) * 5) > 0 ? 0 : 0);
    eye(0, ey, 46, nev, E.o3(P(t, q('s4.never'), .8)));
    for (let i = -3; i <= 3; i++) line(i * 7, ey + 22, i * 70, 20, C.fog, .3 * nev, 1, [2, 5], E.o5(P(t, q('s4.never') + .1 + Math.abs(i) * .05, 1.2)));
  }
}

/* ============ SLIDE 5: perfect play in the wrong game ============ */
function s5(t) {
  const q = id => A[id], t0 = SL('s5').t0, by = 170;
  const dr = E.o3(P(t, t0 - .2, 1.4)), wr = E.io(P(t, q('s5.wrong'), 1.6)), up = E.o3(P(t, q('s5.wrong') + .2, 1.6));
  const wk = E.o3(P(t, q('s5.weak') - .1, .8)) * (1 - E.o3(P(t, q('s5.perfect') - .2, .5)));
  const pf = E.o3(P(t, q('s5.perfect') - .05, 1.5));
  const sk = E.o3(P(t, q('s5.skill') - .05, .9)), tl = E.o5(P(t, q('s5.tool') - .05, 1.1)), st = E.o5(P(t, q('s5.strategy') - .05, 1.5));
  const fade = 1 - E.o3(P(t, SL('s5').t1 + .35, 1.1));
  ctx.save(); ctx.globalAlpha = 1;
  // the bigger layer, always above
  const hiA = E.o3(P(t, t0 + 1.2, 1.6)) * .22 + up * .65;
  const B2 = board({ cx: 0, cy: by, s: 232, rot: -.5, z: 300, col: C.bone, a: hiA * fade, draw: 1, nums: NUM_B, numA: up * .8, dash: up < .3 ? [4, 6] : null });
  const yb = board({ cx: 0, cy: by, s: 150, rot: -.5 - .3 * wr, z: 0, col: wr > .1 ? C.fog : C.bone, a: fade, draw: dr, nums: NUM_A, numA: E.o3(P(t, t0 + .8, .9)) });
  const cell = k => cellP(yb, PATH[k][0], PATH[k][1]);
  // weakness: a stumbling, half-lit path
  for (let i = 0; i < 4; i++) { const u = E.o3(P(wk, i * .2, .5)); line(...cell(i), ...cell(i + 1), C.ash, .55 * u * (1 - pf) * fade, 1, [2, 4], 1); }
  circ(...cell(Math.min(4, Math.round(wk * 2))), 5, C.ash, wk * .7 * fade, 1, 1, true);
  // perfect play: a clean bright path, every step on the grid
  const pth = []; for (let i = 0; i < 4; i++) { const u = E.io(P(pf, i * .22, .3)); line(...cell(i), ...cell(i + 1), C.bone, .95 * fade, 1.7 + sk * 1.8, null, u); }
  const ps = (() => { let x = cell(0)[0], y = cell(0)[1]; for (let i = 0; i < 4; i++) { const u = E.io(P(pf, i * .22, .3)); x = lerp(x, cell(i + 1)[0], u); y = lerp(y, cell(i + 1)[1], u); } return [x, y]; })();
  if (pf > 0) { circ(ps[0], ps[1], 7, C.bone, fade, 1, 1, true); circ(ps[0], ps[1], 15 + 6 * pulse(t, q('s5.skill'), 1), C.bone, .5 * fade, 1); }
  for (let i = 0; i <= 4; i++) { const u = E.o3(P(pf, i * .22 - .05, .2)); if (u > 0) { const c = cell(i); circ(c[0], c[1], 3.2, C.bone, u * fade, 1, 1, true); } }
  // the tool: strings from the bigger layer run to every step
  if (tl > 0) for (let i = 0; i <= 4; i++) {
    const cb = cellP(B2, PATH[i][0], PATH[i][1]), c = cell(i); line(cb[0], cb[1], c[0], c[1], C.bone, .8 * fade, 1.1, null, E.o5(P(tl, i * .1, .6)));
    const sqz = E.o3(P(tl, i * .1 + .3, .5)); if (sqz > 0) { ctx.save(); ctx.globalAlpha = clamp(sqz * fade * GA); ctx.fillStyle = C.bone; ctx.fillRect(cb[0] - 3, cb[1] - 3, 6, 6); ctx.restore(); }
  }
  // the strategy: a larger triangle is closed, and your path is one of its edges
  if (st > 0) {
    const S0 = cell(0), E0 = cell(4), mx = (S0[0] + E0[0]) / 2, my = (S0[1] + E0[1]) / 2, dx = E0[0] - S0[0], dy = E0[1] - S0[1];
    const L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L, sgn = ny < 0 ? 1 : -1;
    const ex = dx / L * L * 1.7, ey = dy / L * L * 1.7;
    const a = [S0[0] - ex * .5, S0[1] - ey * .5], b = [E0[0] + ex * .5, E0[1] + ey * .5], hgt = Math.hypot(b[0] - a[0], b[1] - a[1]) * .8;
    const c = [mx + nx * sgn * hgt, my + ny * sgn * hgt];
    poly([a, b, c], C.bone, .95 * fade, 1.8, st, true, .05);
    for (const v of [a, b, c]) circ(v[0], v[1], 3.4, C.bone, E.o3(P(st, .6, .4)) * fade, 1, 1, true);
  }
  ctx.restore();
}

/* ============ OUTRO: the nested mark, then black ============ */
function sOut(t) {
  const q = SL('s5').t1 + .35; if (t < q) return;
  const u = E.o3(P(t, q, 1.4)), end = 1 - E.o3(P(t, S.length ? TL.total - 1.6 : 0, 1.4));
  for (let k = 0; k < 8; k++) {
    const e = E.o5(P(u, k * .08, .55)); if (e <= 0) continue;
    poly(tri(0, -10, 290 * Math.pow(.76, k), Math.sin(t * .6 + k) * .03), k % 2 ? C.fog : C.bone, (.95 - k * .08) * end * e, k === 0 ? 1.6 : 1.2, e);
  }
  circ(0, -10, 2.4, C.bone, end * u, 1, 1, true);
  txt('هایپرگیم', 0, 330, 46, C.bone, E.o3(P(t, q + .8, 1.2)) * end, 500);
}

/* ============ ladder state per slide: the continuous spine ============ */
function ladderState(t) {
  const q = id => A[id]; let you = null, other = null, show = 1;
  const step = (t, a, b, k0, k1) => lerp(k0, k1, E.io(P(t, a, b)));
  if (t < SL('s1').t0 - .4) show = 0; else show = E.o3(P(t, SL('s1').t0 - .5, .9));
  if (t < SL('s2').t0 - .6) { you = 0; other = step(t, q('s1.notso'), 1.4, 0, 1); }
  else if (t < SL('s3').t0 - .6) { you = 1; other = t > q('s2.above') ? step(t, q('s2.above'), 1.2, 1, 3) : null; if (t > q('s2.above') && t < q('s2.bigger')) other = step(t, q('s2.above'), 1.2, 1, 2); if (t >= q('s2.bigger')) other = step(t, q('s2.bigger'), 1.2, 2, 3); }
  else if (t < SL('s4').t0 - .6) { you = t < q('s3.l1') ? 0 : t < q('s3.l2') ? step(t, q('s3.l1'), 1, 0, 1) : t < q('s3.higher') ? step(t, q('s3.l2'), 1, 1, 2) : step(t, q('s3.higher'), 1.2, 2, 3); }
  else if (t < SL('s5').t0 - .6) { you = 1; other = t > q('s4.ghost') ? step(t, q('s4.ghost'), 1.4, 1, 3) : null; }
  else { you = 1; other = 3; }
  ladder(t, { you, other, show });
}

/* ============ grain + compositor ============ */
const grain = (() => { const g = document.createElement('canvas'); g.width = g.height = 256; const x = g.getContext('2d'), d = x.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 60 + hash(i * .37) * 195; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return g; })();

function frame(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; GA = 1; ctx.setLineDash([]);
  ctx.fillStyle = C.void; ctx.fillRect(0, 0, W, H);
  const dxc = Math.sin(t * .23) * 3, dyc = Math.cos(t * .19) * 2;
  let idx = 0; S.forEach((s, i) => { if (t >= s.t0 - .5) idx = i; });
  const sl = S[idx], prog = clamp((t - sl.t0) / (sl.t1 - sl.t0));
  // intro and outro live in their own layer
  ctx.save(); ctx.translate(OX + dxc, OY + dyc); GA = 1; sIntro(t); sOut(t); ctx.restore();
  const fns = [s1, s2, s3, s4, s5];
  fns.forEach((fn, i) => {
    const v = slideVis(i, t); if (v.a <= .004) return;
    ctx.save(); ctx.translate(OX + dxc, OY + dyc); const ss = [1.16, 1.06, 1, 1, 1.0][i]; ctx.scale(v.sc * ss, v.sc * ss); GA = v.a; fn(t); ctx.restore(); GA = 1;
  });
  ladderState(t);
  const hudA = E.o3(P(t, SL('s1').t0 - .6, .9));
  if (hudA > 0) { GA = hudA; frameHud(t, idx, prog); GA = 1; }
  captions(t);
  // fine grain, static pattern that shifts on a three-frame hold
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay';
  const ox = Math.floor(t * 10) * 37 % 256, oy = Math.floor(t * 10) * 91 % 256;
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.restore();
  // global fade to black at the very end
  const ef = E.o3(P(t, TL.total - 1.0, .95)); if (ef > 0) { ctx.fillStyle = `rgba(8,9,11,${ef})`; ctx.fillRect(0, 0, W, H); }
}
window.frame = frame;
