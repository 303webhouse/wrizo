// FLUX'S SPLASH v6.4 (FIX; Fable, Dec 9, 4:24 pm: "Flux's splash v6.4, for everyone in Flux"; the Wrizors' flux-splash-v6-4-concept.html, whose numbers these are). RED FIRST.
//   W  the doors read [ LAUNCH ] and [ RELOAD ] (signed out and signed in); the boxes read CODES, DOC, INPUT, SHIP under IDEAS; the tag reads N.01 · SOURCE, N.04 and N.05 stand
//   C  a tiny brass current between the I-D-E-A-S boxes: four links that light with the tiles, and a pale pulse from I to S every 1.4 s
//   G  three glitches: the opening one (faint), each door's word on its own beat (2.3 s and 2.95 s, 0.9 s apart, 0.17 s each), and at rest the see-through lines (first 4.5 s after switch-off, then every 11 to 24 s)
//   S  pressing a door, Flicker off, reduced motion (and Distraction Free) each stop every glitch
//
// What the build gives this file to read: .wz-flux5 · [data-f5-link] (four) · [data-f5-glitch] (the window-sized layer of lines) · [data-f5-stage] (what the glitch shifts: the drawing and the doors)
//   · window.wrizoFluxSplash.seek(ms) (holds one moment) and .glitches(n) (the first n full-screen glitches as [start, length, weight])
//
// Run: node scripts/harness/flux-splash-v64.mjs (from apps/desktop; a box turn or Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const J = JSON.stringify;
// PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
//> const LAUNCH = '[ LAUNCH ]', RELOAD = '[ RELOAD ]';
const LAUNCH = '[ NEW ]', RELOAD = '[ CONTINUE ]';
const REST = 7401;
const wasAnon = process.env.WS_ANON;

const ROOT = "[...document.querySelectorAll('.wz-flux5')].filter((n) => n.getBoundingClientRect().width > 0).pop()";
const DRAWING = `(() => { const r = ${ROOT}; if (!r) return null;
  const t = (n) => (n ? n.textContent : '').trim();
  const door = (id) => { const d = r.querySelector('[data-flux-door=' + id + ']'); return d ? { cmd: t(d.querySelector('.cmd')), label: d.getAttribute('aria-label') } : null; };
  const tiles = [...r.querySelectorAll('[data-flux-tile]')];
  return { nodes: Object.fromEntries(['text', 'page', 'final', 'feedback'].map((k) => [k, t(r.querySelector('[data-flux-node=' + k + '] [data-name]'))])),
    tags: [...r.querySelectorAll('[data-f5-body] text')].map(t).filter((s) => /^N\\.0/.test(s)),
    tiles: tiles.map(t).join(''),
    links: [...r.querySelectorAll('[data-f5-link]')].map((l, i) => { const b = l.getBoundingClientRect(), a = tiles[i].querySelector('rect').getBoundingClientRect(), z = tiles[i + 1] ? tiles[i + 1].querySelector('rect').getBoundingClientRect() : null;
      return { lit: l.getAttribute('opacity') === '1', stroke: l.getAttribute('stroke'), width: Number(l.getAttribute('stroke-width')), between: !!z && Math.abs(b.left - a.right) < 3 && Math.abs(b.right - z.left) < 3 }; }),
    login: door('login'), compose: door('compose'), resume: door('resume') }; })()`;

const GLITCH = `(() => { const r = ${ROOT}; if (!r) return null;
  const o = r.querySelector('[data-f5-glitch]'), s = r.querySelector('[data-f5-stage]'); if (!o || !s) return null;
  const shown = getComputedStyle(o).display !== 'none', b = o.getBoundingClientRect();
  const word = (sel) => { const e = r.querySelector(sel); return e ? e.textContent : null; };
  return { shown, opacity: parseFloat(getComputedStyle(o).opacity), full: shown && Math.abs(b.left) < 1 && Math.abs(b.top) < 1 && Math.abs(b.width - innerWidth) < 1 && Math.abs(b.height - innerHeight) < 1,
    bars: [...o.children].filter((i) => getComputedStyle(i).display !== 'none').map((i) => ({ share: i.getBoundingClientRect().height / innerHeight, bg: getComputedStyle(i).backgroundColor, back: getComputedStyle(i).backdropFilter || '' })),
    filter: s.style.filter, transform: s.style.transform,
    compose: word('[data-flux-door=compose] .cmd'), right: word('[data-flux-door=login] .cmd, [data-flux-door=resume] .cmd') }; })()`;

// counts, in the page, every time a door's word leaves its own word and every time the lines come up
const WATCH = `(() => { clearInterval(window.__v64t); const w = window.__v64 = { compose: 0, right: 0, lines: 0, here: 0, was: {} };
  window.__v64t = setInterval(() => { const r = ${ROOT}; if (!r) return; w.here += 1;
    const word = (sel) => { const e = r.querySelector(sel); return e ? e.textContent : null; };
    const o = r.querySelector('[data-f5-glitch]');
    const now = { compose: word('[data-flux-door=compose] .cmd'), right: word('[data-flux-door=login] .cmd, [data-flux-door=resume] .cmd'), lines: !!o && getComputedStyle(o).display !== 'none' };
    if (now.compose !== null && now.compose !== ${J(LAUNCH)} && !w.was.compose) w.compose += 1;
    if (now.right !== null && now.right !== ${J(RELOAD)} && !w.was.right) w.right += 1;
    if (now.lines && !w.was.lines) w.lines += 1;
    w.was = { compose: now.compose !== null && now.compose !== ${J(LAUNCH)}, right: now.right !== null && now.right !== ${J(RELOAD)}, lines: now.lines };
  }, 25); return true; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 5000) => { try { await app.waitFor(expr, { timeout, label: expr.slice(0, 60) }); return true; } catch { return false; } };
  const open = async ({ anon = true, reduced = false, quiet = false, flicker = true } = {}) => {
    process.env.WS_ANON = anon ? '1' : '0';
    process.env.WS_FLOURISH = quiet ? '1' : '0';
    await app.emulateDpr(1, 1366, 768);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');
      localStorage.setItem('wrizo-theme', 'flux'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ page: 'dark' }))});
      ${quiet ? "localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ distractionFree: { on: true, at: new Date().toISOString() } }));" : ''}
      ${flicker ? '' : "localStorage.setItem('wrizo-writing-settings', JSON.stringify({ flicker: false }));"}
      history.replaceState(null, '', '/?flux3=1&reorg=1#/'); null`);
    await app.reload();
    await soft("!!document.querySelector('.wz-splash') || !!document.querySelector('.wz-arrival')", 15000);
  };
  const live = () => soft(`!document.querySelector('.wz-splash') && (() => { const r = ${ROOT}; const d = r && r.querySelector('[data-flux-door=compose]'); return !!d && !d.hasAttribute('data-wait'); })()`, 15000);
  const seek = (ms) => ev(`(() => { const s = window.wrizoFluxSplash; if (!s || !s.seek) return false; s.seek(${ms}); return true; })()`);
  const at = async (ms, read = GLITCH) => { const held = await seek(ms); await sleep(80); return held ? ev(read) : null; };
  const watch = async (ms) => { await ev(WATCH); await sleep(ms); return ev('window.__v64'); };
  const silent = (w) => !!w && w.here > 40 && w.compose === 0 && w.right === 0 && w.lines === 0;
  const unshifted = (g) => !!g && !g.shown && !g.filter && !g.transform;
  const still = (g) => unshifted(g) && g.compose === LAUNCH && g.right === RELOAD;

  // ---- G1, THE OPENING GLITCH (on the splash, while it runs) ----
  await open();
  await soft('!!document.querySelector(".wz-splash .wz-flux5")', 15000);
  const o0 = await at(100), o1 = await at(250), o2 = await at(500);
  const px = (f) => Math.max(0, ...[...String(f).matchAll(/(-?[0-9.]+)px/g)].map((m) => Math.abs(Number(m[1]))));
  ok('G1 the opening glitch: from 0.16 s for a quarter second, faint (the lines at 0.2 or less), a colour split of 1.5 px at most, no flash and no invert, over the whole window',
    !!o0 && !o0.shown && !!o1 && o1.shown && o1.full && o1.opacity <= 0.2 && /drop-shadow/.test(o1.filter) && px(o1.filter) <= 1.5 && !/invert|brightness/.test(o1.filter) && !!o2 && !o2.shown && !o2.filter,
    { before: o0 && o0.shown, mid: o1 && { shown: o1.shown, full: o1.full, opacity: o1.opacity, filter: o1.filter }, after: o2 && o2.shown });

  // ---- C and W, held on the run ----
  const c0 = await at(900, DRAWING), c1 = await at(2000, DRAWING);
  ok('C1 four brass links stand in the gaps of I-D-E-A-S: dark before the tiles light, all lit after', !!c0 && c0.links.length === 4 && c0.links.every((l) => !l.lit && l.between) && !!c1 && c1.links.every((l) => l.lit),
    { before: c0 && c0.links, after: c1 && c1.links.map((l) => l.lit) });
  const hot = async (ms) => { const d = await at(ms, DRAWING); return d ? d.links.map((l, i) => (l.stroke === '#FFE3A8' && l.width === 4 ? i : null)).filter((i) => i !== null).join() : null; };
  const pulse = [await hot(2515), await hot(2795), await hot(3075), await hot(3355), await hot(3915)];
  ok('C2 a pale pulse runs from I to S, one link at a time, and again 1.4 s later', J(pulse) === J(['0', '1', '2', '3', '0']), pulse);
  ok('W1 the boxes read CODES, DOC, SHIP and INPUT after IDEAS; the tag over them reads N.01 · SOURCE; N.04 and N.05 stand',
    !!c1 && c1.tiles === 'IDEAS' && J(c1.nodes) === J({ text: 'CODES', page: 'DOC', final: 'SHIP', feedback: 'INPUT' }) && J(c1.tags) === J(['N.01 · SOURCE', 'N.02', 'N.03', 'N.05 · OUTPUT', 'N.04 · LOOP']),
    c1 && { tiles: c1.tiles, nodes: c1.nodes, tags: c1.tags });

  // ---- the front door at rest, held ----
  await seek(REST);
  const isLive = await live();
  const w2 = await at(REST, DRAWING);
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('W2 signed out: the doors read [ LAUNCH ] and [ RELOAD ], and are named so', isLive && !!w2 && !!w2.compose && !!w2.login && w2.compose.cmd === LAUNCH && w2.login.cmd === RELOAD && w2.compose.label === 'Launch' && w2.login.label === 'Reload',
  ok('W2 signed out: the doors read [ NEW ] and [ CONTINUE ], and are named so', isLive && !!w2 && !!w2.compose && !!w2.login && w2.compose.cmd === LAUNCH && w2.login.cmd === RELOAD && w2.compose.label === 'New' && w2.login.label === 'Continue',
    w2 && { compose: w2.compose, login: w2.login });

  // ---- G2, THE REST GLITCH ----
  const times = await ev('(() => { const s = window.wrizoFluxSplash; return s && s.glitches ? s.glitches(6) : null; })()');
  const gaps = (times || []).slice(2).map((g, i) => g[0] - times[i + 1][0]);
  ok('G2a the full-screen glitch comes at 0.16 s, again 4.5 s after the switch-off, then every 11 to 24 s', !!times && times.length === 6 && times[0][0] === 160 && times[1][0] === 11900 && gaps.every((g) => g >= 11000 && g <= 24000) && new Set(gaps).size > 1,
    { times, gaps });
  const r0 = await at(11860), r1 = await at(12000), r2 = await at(12420);
  const rgb = (s) => (String(s).match(/[0-9.]+/g) || []).map(Number);
  const seeThrough = (b) => { const c = rgb(b.bg); return c.length === 4 && c[3] <= 0.3 && !(c[0] > 200 && c[1] > 200 && c[2] > 200) && b.share <= 0.012 && !/invert/.test(b.back); };
  ok('G2b at rest: thin see-through lines over the whole window, none white, no invert, no flash', !!r0 && !r0.shown && !!r1 && r1.shown && r1.full && r1.opacity <= 0.6 && r1.bars.length > 0 && r1.bars.every(seeThrough) && !/invert|brightness/.test(r1.filter) && !!r2 && !r2.shown,
    { before: r0 && r0.shown, mid: r1 && { shown: r1.shown, full: r1.full, opacity: r1.opacity, filter: r1.filter, bars: r1.bars }, after: r2 && r2.shown });

  // ---- G3, EACH DOOR'S WORD ON ITS OWN BEAT ----
  const beat = async (ms) => { const g = await at(ms); return g ? [g.compose !== LAUNCH, g.right !== RELOAD, (g.compose || '').length, (g.right || '').length] : null; };
  const beats = { first: await beat(4540), over: await beat(4660), quiet: await beat(4880), right: await beat(5440), again: await beat(6840), rightAgain: await beat(8390) };
  // PARKED Dec 16 (the doors' new words; read from the first run). Was, verbatim:
  //> const is = (b, c, r) => !!b && b[0] === c && b[1] === r && b[2] === 10 && b[3] === 10;
  const is = (b, c, r) => !!b && b[0] === c && b[1] === r && b[2] === 7 && b[3] === 12;
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('G3 LAUNCH switches every 2.3 s and RELOAD every 2.95 s, 0.9 s apart, 0.17 s each', is(beats.first, true, false) && is(beats.over, false, false) && is(beats.quiet, false, false) && is(beats.right, false, true) && is(beats.again, true, false) && is(beats.rightAgain, false, true), beats);
  ok('G3 NEW switches every 2.3 s and CONTINUE every 2.95 s, 0.9 s apart, 0.17 s each', is(beats.first, true, false) && is(beats.over, false, false) && is(beats.quiet, false, false) && is(beats.right, false, true) && is(beats.again, true, false) && is(beats.rightAgain, false, true), beats);

  // ---- L1, the clock really runs at rest; then a press stops it ----
  await open();
  await live();
  const run = await watch(12000);
  ok('L1 left alone, the doors keep switching and the lines come back at rest', !!run && run.compose >= 3 && run.right >= 2 && run.lines >= 1, run);
  const p = await ev(`(() => { const r = ${ROOT}; const d = r && r.querySelector('[data-flux-door=login] .hit'); if (!d) return null; const b = d.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
  if (p) { await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); }
  const popped = await soft("!!document.querySelector('.wz-popout[data-popout=\"signin\"]')", 8000);
  const behind = await watch(5000);
  const back = await ev(`(() => { const b = [...document.querySelectorAll('.wz-popout button, .wz-popout a')].find((n) => /back/i.test(n.textContent)); if (!b) return false; b.click(); return true; })()`);
  await live();
  const after = await watch(6000);
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('S1 she presses RELOAD: no glitch behind the sign-in pop-up, and none when she comes back to the doors', popped && silent(behind) && back && silent(after), { popped, behind, back, after });
  ok('S1 she presses CONTINUE: no glitch behind the sign-in pop-up, and none when she comes back to the doors', popped && silent(behind) && back && silent(after), { popped, behind, back, after });

  // ---- S2, FLICKER OFF; S3, REDUCED MOTION; S4, DISTRACTION FREE ----
  for (const [name, opts, wait] of [['S2 Flicker off', { flicker: false }, 10000], ['S3 reduced motion', { reduced: true }, 7000], ['S4 Distraction Free', { quiet: true }, 7000]]) {
    await open(opts);
    await live();
    const w = await watch(wait);
    const held = [await at(250), await at(4540), await at(12000)];
    ok(`${name}: no glitch at all, neither left alone nor at a glitch's own moment`, silent(w) && unshifted(held[0]) && still(held[1]) && still(held[2]), /* at 0.25 s the doors have not typed yet: only the lines and the shift are read there */ { watched: w, held: held.map((g) => g && { shown: g.shown, compose: g.compose, right: g.right }) });
  }

  // ---- signed in ----
  await open({ anon: false });
  await soft('!!document.querySelector(".wz-flux5")', 15000);
  await seek(REST);
  await live();
  const si = await at(REST, DRAWING);
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('W3 signed in: [ LAUNCH ] and [ RELOAD ]', !!si && !!si.compose && !!si.resume && si.compose.cmd === LAUNCH && si.resume.cmd === RELOAD && si.resume.label === 'Reload', si && { compose: si.compose, resume: si.resume });
  ok('W3 signed in: [ NEW ] and [ CONTINUE ]', !!si && !!si.compose && !!si.resume && si.compose.cmd === LAUNCH && si.resume.cmd === RELOAD && si.resume.label === 'Continue', si && { compose: si.compose, resume: si.resume });
}); } catch (e) { ok('the run finished', false, e.message); }
process.env.WS_ANON = wasAnon;

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFLUX-SPLASH-V64 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFLUX-SPLASH-V64 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
