const SCENES = [scene1, scene2, typeof scene3 !== 'undefined' ? scene3 : null, typeof scene4 !== 'undefined' ? scene4 : null, typeof scene5 !== 'undefined' ? scene5 : null, typeof scene6 !== 'undefined' ? scene6 : null];
function slideEnv(i, t) {
  const s = TL.slides[i], last = i === TL.slides.length - 1;
  const inn = i === 0 ? 1 : E.o3(P(t, s.t0 - .95, 1.0)), out = last ? E.io(P(t, s.t1 + .1, 1.6)) : E.io(P(t, s.t1 - .1, .95));
  return { a: inn * (1 - out), sc: (i === 0 ? 1 : lerp(.42, 1, E.o5(inn))) * lerp(1, last ? 1 : 3.2, out), inn, out };
}
function frame(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); GA = 1; ctx.clearRect(0, 0, W, H);
  const tot = TL.total; let idx = 0; TL.slides.forEach((s, i) => { if (t >= s.t0 - .5) idx = i; });
  bg(t, { rose: idx === 5 ? .06 * E.o3(P(t, TL.slides[5].t0 + 12, 4)) : 0 });
  // giant ghost glyphs behind the art
  TL.slides.forEach(s => s.cues.forEach(c => { if (c.ghost) ghostGlyph(c.ghost, t, c.t, c.t1, c.ghost === 'n'); }));
  SCENES.forEach((fn, i) => {
    if (!fn) return; const e = slideEnv(i, t); if (e.a <= .004) return;
    ctx.save(); ctx.translate(W / 2, H * .42); ctx.scale(e.sc, e.sc); ctx.translate(-W / 2, -H * .42); GA = e.a; fn(t, TL.slides[i]); ctx.restore();
  });
  GA = 1; rays(t); if (typeof outro === 'function') outro(t);
  dust(t, t * 30);
  const flash = TL.slides.reduce((m, s, i) => i === 0 ? m : Math.max(m, .22 * Math.exp(-Math.pow((t - (s.t0 - .5)) * 1.6, 2))), 0) + .5 * Math.exp(-Math.pow((t - .05) * 3, 2));
  post(t, { flash });
  TL.slides.forEach((s, i) => s.cues.forEach(c => caption(c, t, { size: (i === 0 && c === s.cues[0]) ? 96 : 82 })));
  hud(t, idx, tot);
}
