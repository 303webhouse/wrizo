// MACHINA'S SPLASH, EVERY MAJOR STEP (Wrizors' splash-dec1.md §4; Nick, Dec 1, 6:59 pm and 7:48 pm "Defaults approved"; Fable, Dec 1, 8:26 pm). The 20-unit Run strip keeps its
// 2.6 s run, its box and the WRIZ[] wordmark; it gains five stations, the five steps of the other two charts, evenly spaced: IDEAS (start), TEXT (unit 5), FEEDBACK (unit 10), PAGE
// (unit 15), FINAL DRAFT (end). Each is a 22-unit square on the strip with its word UNDER the strip. When the run reaches a station its outline turns orange and its word goes from
// grey to white (the words never turn orange). FEEDBACK's loop back to TEXT is a thin bracket above the strip with an arrowhead at TEXT; it lights orange when the run passes
// FEEDBACK. At the close the strip closes orange and FINAL DRAFT's square gives a small pop (about 0.5 s, 8%).
//   M1  five stations, in order, each a 22-unit square (the wordmark's own square is 37), the words under the strip, nothing above it
//   M2  evenly spaced along the strip, IDEAS at its start and FINAL DRAFT at its end
//   M3  the run lights them in turn: TEXT with unit 5, FEEDBACK with unit 10, PAGE with unit 15, FINAL DRAFT at the close, never early, never un-lit; IDEAS from the start
//   M4  a lit station's outline is the orange and its word white; an unlit one's outline is the quiet line and its word grey; NO word is ever orange
//   M5  the loop: a bracket above the strip from FEEDBACK back to TEXT with an arrowhead at TEXT, quiet until the run passes FEEDBACK, then orange
//   M6  the end: the strip closed orange, every station and the loop lit, FINAL DRAFT's square pops
//   M7  unchanged: twenty units, the wordmark, the box, no loading line, the run closing at about 2.6 s
//   M8  contrast on the splash's own ground, per room. Night: grey words 6.9:1, white 14.6:1, unlit squares and loop 3.1:1, orange 8.3:1. Day (Fable, Dec 2: a deeper orange for the
//       light room only): a lit square and the loop at 3:1 or more; the words dark enough to read
// THE ROOM FOLLOWS THE CLOCK (07:00-19:00 is day), so every check here is run twice, with the room pinned to day and then to night through the app's own choice (<html data-room>).
// THE REAL APP, a real launch, 1400x900. Run: node scripts/harness/machina-splash.mjs   (from apps/desktop, dist-web built)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// the flags production runs with (Machina's look is on by default: its tokens are what the splash is drawn in)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['IDEAS', 'TEXT', 'FEEDBACK', 'PAGE', 'FINAL DRAFT'];
const AT = [0, 5, 10, 15, Infinity];   // the unit whose lighting reaches each station

const rgbOf = (c) => (String(c).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = (c) => c.map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const same = (a, b) => a.length === 3 && b.length === 3 && a.every((v, i) => Math.abs(v - b[i]) <= 1);

const SAMPLE = `(() => {
  const root = document.querySelector('.wz-splash .wz-splash-machina');
  if (!root) return null;
  const st = [...root.querySelectorAll('.ma-station')];
  const cs = (e) => getComputedStyle(e);
  const loop = root.querySelector('.ma-loop');
  return {
    on: root.querySelectorAll('.ma-unit.on').length, closed: !!root.querySelector('.ma-strip.closed'),
    lit: st.map((s) => s.classList.contains('on')),
    sq: st.map((s) => cs(s.querySelector('.ma-sq')).stroke),
    word: st.map((s) => cs(s.querySelector('.ma-end')).fill),
    loopOn: loop ? loop.classList.contains('on') : null,
    loopStroke: loop ? cs(loop.querySelector('path')).stroke : null,
    pop: st.length ? st[st.length - 1].classList.contains('pop') : false,
    popAnim: st.length ? cs(st[st.length - 1].querySelector('.ma-sq')).animationName : null,
  };
})()`;

const GEOM = `(() => {
  const root = document.querySelector('.wz-splash .wz-splash-machina');
  const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, cx: r.left + r.width / 2 }; };
  const st = [...root.querySelectorAll('.ma-station')];
  const units = [...root.querySelectorAll('.ma-unit')];
  const strip = { t: Math.min(...units.map((u) => u.getBoundingClientRect().top)), b: Math.max(...units.map((u) => u.getBoundingClientRect().bottom)), l: units[0].getBoundingClientRect().left, r: units[units.length - 1].getBoundingClientRect().right };
  const loop = root.querySelector('.ma-loop');
  const wm = root.querySelector('.ma-square');
  return {
    names: st.map((s) => s.querySelector('.ma-end').textContent), n: st.length, units: units.length,
    sq: st.map((s) => box(s.querySelector('.ma-sq'))), lab: st.map((s) => box(s.querySelector('.ma-end'))),
    sqAttr: st.map((s) => s.querySelector('.ma-sq').getAttribute('width')), wm: wm ? { w: wm.getBoundingClientRect().width, attr: wm.getAttribute('width') } : null,
    strip, loop: loop ? box(loop) : null, arrow: loop && loop.querySelector('polygon') ? box(loop.querySelector('polygon')) : null,
    svg: { vb: root.getAttribute('viewBox'), w: root.getAttribute('width'), h: root.getAttribute('height') },
    loading: document.querySelectorAll('.wz-splash .wz-splash-loading').length, word: (root.querySelector('.ma-word') || {}).textContent,
  };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const tok = (v) => ev(`(() => { const p = document.createElement('i'); p.style.color = 'var(${v})'; document.body.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`);
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-ambiance-dial','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-machina-cast','cool')");
  await app.reload();
  for (const room of ['light', 'dark']) {
  const R = room === 'light' ? 'day' : 'night';
  // her own room choice, saved by the app (store/roomPref.ts); the next launch draws the splash in it
  // the pick is made only once the app is up to hear it (its own seam and Machina's room are there), and the reload waits until the app says it is saved
  await app.waitFor("!!window.wrizoPrefs && !!document.documentElement.getAttribute('data-machina2-room')", { label: 'the app up, to hear the room pick', timeout: 15000 });
  await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
  const saved = await app.waitFor(`window.wrizoPrefs.pref('room')?.value === '${room}'`, { label: 'the room pick saved', timeout: 5000 }).then(() => true, () => false);
  await ev("sessionStorage.clear()");
  await app.reload();
  const seen = await app.waitFor("!!document.querySelector('.wz-splash[data-splash-theme=\"machina\"] .wz-splash-machina')", { label: 'the Machina splash', timeout: 8000 }).then(() => true, () => false);
  await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === '${room}'`, { label: 'the pinned room', timeout: 5000 }).catch(() => {});
  const inForce = await ev("document.documentElement.getAttribute('data-machina2-room')");
  ok(`[${R}] M0 (premise): the Machina splash is on screen, in the room asked for`, seen && saved && inForce === room, { inForce, saved, dataRoom: await ev("document.documentElement.getAttribute('data-room')"), fact: await ev("window.wrizoPrefs?.pref('room')?.value ?? null") });

  // the run, sampled until it closes
  const samples = [];
  const t0 = Date.now();
  let closedAt = null, g = null;
  while (Date.now() - t0 < 7000) {
    const s = await ev(SAMPLE).catch(() => null);
    if (s) { samples.push({ ...s, t: Date.now() - t0 }); if (s.closed && closedAt === null) { closedAt = Date.now() - t0; g = await ev(GEOM).catch(() => null); } if (closedAt !== null && Date.now() - t0 > closedAt + 450) break; }
    else if (samples.length) break;
    await sleep(50);
  }
  const first = samples[0] || null;

  // ---- the geometry (read late in the run, the splash still up)
  ok(`[${R}] M1 five stations in order, each a 22-unit square (the wordmark's is 37), the words under the strip, nothing above it`,
    !!g && g.n === 5 && g.names.join('|') === NAMES.join('|') && g.sqAttr.every((w) => w === '22') && g.wm && g.wm.attr === '37' && !!g.sq[0] && Math.abs(g.sq[0].w / g.wm.w - 22 / 37) < 0.03
    && g.lab.every((l) => l.t >= g.strip.b - 1) && g.lab.every((l) => l.t > g.sq[0].b - 1), g ? { names: g.names, sq: g.sqAttr, strip: g.strip, labT: g.lab.map((l) => Math.round(l.t)) } : null);
  const cx = g ? g.sq.map((s) => s.cx) : [];
  const steps = cx.slice(1).map((v, i) => v - cx[i]);
  ok(`[${R}] M2 evenly spaced, IDEAS at the strip's start and FINAL DRAFT at its end`, !!g && steps.length === 4 && Math.max(...steps) - Math.min(...steps) <= 1.5 && !!g.sq[0] && !!g.sq[4] && Math.abs(g.sq[0].l - g.strip.l) <= 2 && Math.abs(g.sq[4].r - g.strip.r) <= 2, { steps: steps.map((v) => Math.round(v * 10) / 10), strip: g && [g.strip.l, g.strip.r], first: g && g.sq[0] && g.sq[0].l, last: g && g.sq[4] && g.sq[4].r });

  // ---- the run
  let early = [], late = [], unlit = [], back = [];
  const everSeen = new Set();
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    s.lit.forEach((v, k) => {
      if (v) everSeen.add(k);
      if (v && s.on < AT[k] + 1 && !(k === 4 && s.closed) && AT[k] !== 0) early.push({ k, on: s.on, t: s.t });   // lit before the run reached it
      if (!v && AT[k] !== Infinity && s.on >= AT[k] + 1 + 1) late.push({ k, on: s.on, t: s.t });          // not lit a unit after the run passed it
      if (i > 0 && samples[i - 1].lit[k] && !v) back.push({ k, t: s.t });
    });
    if (s.closed && s.lit.some((v) => !v)) unlit.push(s.t);
  }
  ok(`[${R}] M3 the run lights them in turn: TEXT at unit 5, FEEDBACK at 10, PAGE at 15, FINAL DRAFT at the close; never early, never undone, IDEAS from the start`,
    samples.length > 15 && early.length === 0 && late.length === 0 && back.length === 0 && [0, 1, 2, 3, 4].every((k) => everSeen.has(k)) && !!(samples.find((s) => s.on >= 1) || {}).lit && samples.find((s) => s.on >= 1).lit[0], { n: samples.length, early: early.slice(0, 3), late: late.slice(0, 3), back: back.slice(0, 3), seen: [...everSeen] });

  const brass = rgbOf(await tok('--orange'));
  const svgTok = (name) => ev(`(() => { const el = document.querySelector('.wz-splash .wz-splash-machina'); const q = el ? getComputedStyle(el).getPropertyValue('${name}').trim() : ''; if (!q) return ''; const i = document.createElement('i'); i.style.color = q; document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c; })()`);
  const orange = rgbOf(await svgTok('--ma-lit') || await tok('--orange')), hi = rgbOf(await tok('--text-hi')), low = rgbOf(await tok('--text-low')), quiet = rgbOf(await ev(`(() => { const p = document.createElement('i'); p.style.color = 'var(--ma-quiet)'; document.querySelector('.wz-splash .wz-splash-machina')?.parentNode?.appendChild(p); const el = document.querySelector('.wz-splash .wz-splash-machina'); const q = el ? getComputedStyle(el).getPropertyValue('--ma-quiet').trim() : ''; p.remove(); const t = document.createElement('i'); t.style.color = q; document.body.appendChild(t); const c = getComputedStyle(t).color; t.remove(); return c; })()`)), ground = rgbOf(await tok('--ink-950'));
  const wrong = [];
  let orangeWord = 0;
  for (const s of samples) {
    s.lit.forEach((v, k) => {
      if (rgbOf(s.word[k]).length === 3 && (same(rgbOf(s.word[k]), orange) || same(rgbOf(s.word[k]), brass))) orangeWord += 1;
      if (s.t < 400) return;   // the colours crossfade over .35 s: read the settled ones
      const prev = samples.find((p) => p.t >= s.t - 450);
      const settled = prev && prev.lit[k] === v;
      if (!settled) return;
      const sqOk = v ? same(rgbOf(s.sq[k]), orange) : same(rgbOf(s.sq[k]), quiet);
      const wOk = v ? same(rgbOf(s.word[k]), hi) : same(rgbOf(s.word[k]), low);
      if (!sqOk || !wOk) wrong.push({ k, v, t: s.t, sq: s.sq[k], word: s.word[k] });
    });
  }
  ok(`[${R}] M4 lit: outline orange, word white; unlit: outline the quiet line, word grey; no word is ever orange`, samples.length > 15 && wrong.length === 0 && orangeWord === 0, { wrong: wrong.slice(0, 3), orangeWord, orange, hi, low, quiet });

  const loopEarly = samples.filter((s) => s.loopOn && s.on < 10);
  const loopLate = samples.filter((s) => !s.loopOn && s.on >= 12);
  const loopQuiet = samples.filter((s) => !s.loopOn && s.t > 400).every((s) => same(rgbOf(s.loopStroke), quiet));
  const loopOrange = samples.filter((s) => s.loopOn && s.t > 400).slice(-1).every((s) => same(rgbOf(s.loopStroke), orange));
  ok(`[${R}] M5 the loop: a bracket above the strip from FEEDBACK back to TEXT, an arrowhead at TEXT; quiet until the run passes FEEDBACK, then orange`,
    !!g && !!g.loop && g.loop.b <= g.strip.t + 1 && !!g.arrow && g.sq.length === 5 && Math.abs(g.arrow.cx - g.sq[1].cx) <= 3 && g.loop.l <= g.sq[1].cx + 2 && g.loop.r >= g.sq[2].cx - 2
    && loopEarly.length === 0 && loopLate.length === 0 && loopQuiet && loopOrange, g && g.loop ? { loop: [g.loop.l, g.loop.r, g.loop.t, g.loop.b], strip: g.strip.t, early: loopEarly.length, late: loopLate.length, loopQuiet, loopOrange } : null);

  const last = samples[samples.length - 1];
  const popSeen = samples.some((s) => s.pop && /ma-pop/.test(s.popAnim || ''));
  ok(`[${R}] M6 the end: the strip closed orange, every station and the loop lit, FINAL DRAFT's square pops`, !!last && last.closed && last.lit.every(Boolean) && last.loopOn === true && popSeen, last ? { closed: last.closed, lit: last.lit, loopOn: last.loopOn, popSeen } : null);

  ok(`[${R}] M7 unchanged: twenty units, the WRIZ wordmark, the box, no loading line, the run closing at about 2.6 s`,
    !!g && g.units === 20 && g.word === 'WRIZ' && g.svg.vb === '0 0 1350 1080' && g.loading === 0 && closedAt !== null && closedAt > 2300 && closedAt < 3600, g ? { units: g.units, vb: g.svg.vb, closedAt } : null);

  // ---- PARKED - SUPERSEDED (Dec 2, M8 pinned to a room and run in both; Fable, Dec 2, 3:22 pm): kept VERBATIM below and no longer run; the live successor follows.
  // const ink = (a, b) => ratio(a, b);
  // const darkGround = lum(ground) < 0.2;
  // // the room the run happened in (the clock and the Page row pick it): in the dark one the spec's numbers, in the light one the same floors the light tokens can hold
  // ok('M8 contrast on the splash\'s ground (as drawn): grey words >= 4.6:1 (6.9 in the dark room), white >= 14.5:1, unlit squares and the loop >= 3.05:1, orange >= 4.6:1 (8.3 in the dark room)',
  // ink(low, ground) >= (darkGround ? 6.8 : 4.6) && ink(hi, ground) >= 14.5 && ink(quiet, ground) >= 3.05 && ink(orange, ground) >= (darkGround ? 8.2 : 4.6),
  // { dark: darkGround, ground, lumGround: lum(ground), low, hi, quiet, grey: Math.round(ink(low, ground) * 10) / 10, white: Math.round(ink(hi, ground) * 10) / 10, quiet: Math.round(ink(quiet, ground) * 10) / 10, orange: Math.round(ink(orange, ground) * 10) / 10 });
  // as DRAWN: the lit square and the lit loop's own strokes, the closed run's last sample
  const end = samples[samples.length - 1] || {};
  const drawnSq = (end.sq || []).map((c) => ratio(rgbOf(c), ground)), drawnLoop = end.loopStroke ? ratio(rgbOf(end.loopStroke), ground) : 0;
  const litMin = Math.min(drawnLoop, ...(drawnSq.length ? drawnSq : [0]));
  const r1 = (v) => Math.round(v * 100) / 100;
  const m8 = { ground, grey: r1(ratio(low, ground)), white: r1(ratio(hi, ground)), quiet: r1(ratio(quiet, ground)), litDrawn: r1(litMin), brass: r1(ratio(brass, ground)) };
  if (room === 'light') {
    ok('[day] M8 contrast on the day ground, as drawn: a lit square and the loop 3:1 or more (the orange deepens by day only); unlit squares and the loop 3.05:1; grey words 4.6:1; dark words 7:1',
      lum(ground) > 0.6 && litMin >= 3 && ratio(quiet, ground) >= 3.05 && ratio(low, ground) >= 4.6 && ratio(hi, ground) >= 7 && !same(orange, brass), m8);
  } else {
    ok('[night] M8 contrast on the night ground, as drawn: lit orange 8.2:1 (the plain orange, unchanged), white 14.5:1, grey words 6.8:1, unlit squares and the loop the quiet line at 3.05:1 and no brighter than 3.5:1',
      lum(ground) < 0.2 && litMin >= 8.2 && same(orange, brass) && ratio(hi, ground) >= 14.5 && ratio(low, ground) >= 6.8 && ratio(quiet, ground) >= 3.05 && ratio(quiet, ground) <= 3.5, m8);
  }
  }   // each room

  // M8b the dark room's own numbers, from its tokens (the run above may have happened in the light room)
  const css = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/styles/machina-v2.css'), 'utf8');
  const dark = (css.match(/:root\[data-machina2\]\[data-theme='machina'\]\{([^}]*)\}/) || [, ''])[1];
  const tk = (n) => { const m = new RegExp(`--${n}:\\s*(#[0-9A-Fa-f]{6})`).exec(dark); return m ? [1, 3, 5].map((k) => parseInt(m[1].slice(k, k + 2), 16)) : null; };
  const d = { g: tk('ink-950'), low: tk('text-low'), hi: tk('text-hi'), q: tk('ink-border-strong'), o: tk('line-active') };
  ok('M8b the dark room, from its tokens: grey words 6.9:1, white 14.6:1, unlit squares and the loop 3.1:1, orange 8.3:1',
    Object.values(d).every(Boolean) && ratio(d.low, d.g) >= 6.8 && ratio(d.hi, d.g) >= 14.5 && ratio(d.q, d.g) >= 3.05 && ratio(d.o, d.g) >= 8.2,
    d.g ? { grey: ratio(d.low, d.g).toFixed(1), white: ratio(d.hi, d.g).toFixed(1), quiet: ratio(d.q, d.g).toFixed(1), orange: ratio(d.o, d.g).toFixed(1) } : null);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nMACHINA-SPLASH VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
