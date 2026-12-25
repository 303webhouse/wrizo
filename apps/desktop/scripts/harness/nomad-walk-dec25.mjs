// WHAT A POET'S VISIT FOUND IN NOMAD, MENDED (NOMAD, Dec 25; Fable, 1:38 pm: "mend it yourself when it is a fault or a plain slip and under twenty lines ... with its check").
//   W1  the ring round an open sign in the rail stands clear of the word under it, and that word has the ink of its neighbors, night and day, at 1366 and at 2560
// Control: in Machina the same press opens the same menu, and Nomad's ring is not drawn.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const RING = `(() => { const i = document.querySelector('.wz-reorg-rail [data-category="reorg-docs"]'), n = document.querySelector('.wz-reorg-rail [data-category="settings"] .wz-strip-label'); if (!i) return null; const g = i.querySelector('.wz-strip-glyph'), l = i.querySelector('.wz-strip-label'), s = getComputedStyle(g, '::after'), gr = g.getBoundingClientRect(), lr = l.getBoundingClientRect(), fs = parseFloat(getComputedStyle(l).fontSize), sc = s.scale === 'none' ? 1 : parseFloat(s.scale), drawn = s.content !== 'none' && +s.opacity > 0.9;
  return { open: i.getAttribute('aria-expanded') === 'true' || i.classList.contains('active'), drawn, foot: gr.top + gr.height / 2 + parseFloat(s.height) * sc / 2, caps: lr.top + (lr.height - fs * 0.7) / 2, ink: getComputedStyle(l).color, next: n && getComputedStyle(n).color }; })()`;
try {
  await withHarness(async (app) => {
    const open = async (W) => { const p = await app.evalJs(`(() => { const r = document.querySelector('.wz-reorg-rail [data-category="reorg-docs"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`); await app.mouseMove(p.x + 40, p.y + 60); await sleep(60); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(700); await app.mouseMove(Math.round(W / 2), 8); await sleep(900); return app.evalJs(RING); };
    for (const [W, H] of [[1366, 768], [2560, 1250]]) { await app.emulateDpr(1, W, H); await rooms(app); const got = [];
      for (const tone of ['dark', 'light']) { await at(app, '#/page/zp', tone); got.push({ tone, ...(await open(W)) }); }
      ok(`[${W}] W1 the open sign's ring ends at least 1 px above its word, and the word has its neighbors' ink, night and day`, got.length === 2 && got.every((g) => g.open && g.drawn && g.foot + 1 <= g.caps && !!g.next && g.ink === g.next), got); }
    await app.evalJs("localStorage.setItem('wrizo-theme', 'machina'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'Machina', timeout: 25000 }).catch(() => {}); await sleep(2500);
    const m = await open(2560); ok('control: in Machina the same press opens the same menu, and no ring of Nomad\'s is drawn', !!m && m.open && !m.drawn && (await app.evalJs("document.documentElement.getAttribute('data-theme')")) === 'machina', m);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-WALK-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
