// HER WORDS FIRST (Fable, Dec 25, 4:13: a Page with a lot of drawing opens with her words at once). A Page's drawing was copied whole at every read of the Page, so 3,000 strokes held her words for three seconds.
//   F1  a Page of 3,000 strokes shows her words about as soon as a Page with none
//   F2  a key on it costs about what a key costs on a Page with none
//   F3  nothing of her drawing is lost: her letters are kept, every stroke still stored, and a stroke she adds is one more
// The times are bounds with a wide margin (the old build was three seconds over), never a benchmark.
import { menuAt } from '../menu-at.mjs';
// the looks she has now: the driver pins the old ones unless a file asks, so ask before the driver loads
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };
const STROKES = 3000;

const open = async (app, id) => {
  await js(app, "location.hash = '#/'; null");
  await sleep(1500);
  return js(app, `new Promise((done) => {
    const t0 = performance.now();
    const tick = () => { const ed = document.querySelector('.forward-only-editor'), have = !!ed && ed.textContent.length > 10; setTimeout(() => { if (have) done(Math.round(performance.now() - t0)); else if (performance.now() - t0 > 30000) done(-1); else requestAnimationFrame(tick); }, 0); };
    location.hash = '#/page/${id}'; requestAnimationFrame(tick);
  })`);
};
const keys = async (app) => {
  await js(app, "document.querySelector('.forward-only-editor')?.focus(); null");
  const times = [];
  for (let i = 0; i < 9; i++) { const t = Date.now(); await app.type('a'); await js(app, 'new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))'); times.push(Date.now() - t); }
  return times.sort((a, b) => a - b)[4];
};
const stored = (app, id) => js(app, `(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${JSON.stringify(id)}); return { text: (e && e.text) || '', strokes: ((e && e.strokes) || []).length, first: e && e.strokes && e.strokes[0] && e.strokes[0].points.length, last: e && e.strokes && e.strokes[${STROKES} - 1] && e.strokes[${STROKES} - 1].points[0] }; })()`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await js(app, `(() => {
    const W = window, at = '2026-01-01T00:00:00.000Z', r = (v) => Math.round(v * 1000) / 1000;
    const stroke = (i) => ({ points: Array.from({ length: 30 }, (_, k) => ({ x: r(0.1 + 0.8 * ((k / 30 + i * 0.013) % 1)), y: r(0.05 + 0.9 * ((i * 0.0071 + 0.02 * Math.sin(k / 3)) % 1)) })) });
    for (const id of ['wf-none', 'wf-many']) { W.wrizoCreateJournalPage({ id, text: 'The keeper drew the tide in the margins of her log.', createdAt: at, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }
    W.wrizoPatchEntry('wf-many', { strokes: Array.from({ length: ${STROKES} }, (_, i) => stroke(i)) });
    W.wrizoFlushNow(); return true;
  })()`);
  await sleep(4000);
  await app.reload();
  await sleep(2000);
  const before = await stored(app, 'wf-many');

  let none = 0, noneKey = 0, many = 0, manyKey = 0;
  await one('F1', async () => {
    await open(app, 'wf-none'); none = await open(app, 'wf-none'); noneKey = await keys(app);
    await open(app, 'wf-many'); many = await open(app, 'wf-many');
    ok('F1: a Page of 3,000 strokes shows her words about as soon as a Page with none', before.strokes === STROKES && none > 0 && many > 0 && many < none + 900, { many, none, stored: before.strokes });
  });
  await one('F2', async () => {
    manyKey = await keys(app);
    ok('F2: a key on it costs about what a key costs on a Page with none', manyKey < noneKey + 80, { manyKey, noneKey });
  });
  await one('F3', async () => {
    await sleep(2500);
    const typed = await stored(app, 'wf-many');
    await menuAt(app, 'left', 'ink');
    await app.waitFor("!!document.querySelector('.wz-ink-sheet')", { label: 'the pen', timeout: 20000 });
    await sleep(1500);
    await app.penStroke('.wz-ink-sheet', [{ x: 0.3, y: 0.2 }, { x: 0.45, y: 0.25 }, { x: 0.6, y: 0.2 }]);
    await sleep(3000);
    const drawn = await stored(app, 'wf-many');
    ok('F3: her letters are kept, every stroke is still stored, and one she adds is one more', typed.strokes === STROKES && typed.text.length > before.text.length && typed.first === 30 && JSON.stringify(typed.last) === JSON.stringify(before.last) && drawn.strokes === STROKES + 1 && drawn.first === 30, { before: before.strokes, typed: typed.strokes, grew: typed.text.length - before.text.length, drawn: drawn.strokes });
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nINK-WORDS-FIRST VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINK-WORDS-FIRST VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
