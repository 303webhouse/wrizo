// FLUX'S TWEAKS, DEC 2, THE CHROME (Nick's notes: wrizors-dec2/notes-dec2-flux-and-bugs.md A1, A4, C6; Fable, Dec 2 4:17 pm, INK).
// A3 (the modes and search beside the crumb) is its own tip and file, flux-dec2-toprow (Fable, Dec 3, 5:25 am: split).
//
// A1  F1  the dark panel behind the whole rail is gone; every item keeps its own box on the spine
// C6  F2  Themes and Settings show one line, their name; the setting each read under it is still in the hint
// A4  F4  in Flux the crumb counts "Sec 1/2"; F5 Arbor still says "Section 1 of 2"
//     F6  the top bar is still 52 px and the page's rect does not change with the window held (nothing of this moves the page)
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-dec2-chrome.mjs
process.env.WS_PLACE = '1';
process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const clear = (c) => c === 'transparent' || /rgba\([^)]*,\s*0(\.0+)?\)$/.test(c || '');

const RAIL = `(() => { const strip = document.querySelector('.desk-frame-strip'), rail = document.querySelector('[data-reorg-rail]'); if (!strip || !rail) return null; const s = getComputedStyle(strip);
  const edge = [['borderTopWidth', 'borderTopColor'], ['borderRightWidth', 'borderRightColor'], ['borderBottomWidth', 'borderBottomColor'], ['borderLeftWidth', 'borderLeftColor']].map(([w, c]) => [parseFloat(s[w]), s[c]]);
  return { panel: s.backgroundColor, edge, spine: getComputedStyle(rail).backgroundImage, boxes: [...rail.querySelectorAll('.wz-strip-item')].map((b) => { const c = getComputedStyle(b); return { bg: c.backgroundColor, w: parseFloat(c.borderTopWidth) }; }) }; })()`;
// PARKED Dec 15 (Nick, 1:40 pm: "Put trash as a lone icon a space above the other three", in every theme). Was, verbatim:
//> const FOOT = `[...document.querySelectorAll('[data-reorg-rail] .wz-strip-foot [data-category]')].map((b) => ({ name: (b.innerText || '').trim().replace(/\\s+/g, ' '), hint: b.getAttribute('title'),
const FOOT = `[...document.querySelectorAll('[data-reorg-rail] .wz-strip-foot [data-category]:not([data-category=trash])')].map((b) => ({ name: (b.innerText || '').trim().replace(/\\s+/g, ' '), hint: b.getAttribute('title'),
  read: (() => { const r = b.querySelector('.wz-strip-readout'); return r ? { shown: r.getClientRects().length > 0 && getComputedStyle(r).visibility !== 'hidden', text: r.textContent } : null; })() }))`;
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). One line of the reading below changed; as it stood, verbatim:
//> if (!names || !modes.length || !search) return null;
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). One line of the reading below changed; as it stood, verbatim:
//> return { namesEnd: r(last).right, modesStart: Math.min(...modes.map((m) => r(m).left)), modesEnd: Math.max(...modes.map((m) => r(m).right)), search: r(search), beam: r(t),
const ROW = `(() => { const t = document.querySelector('.reorg-top'); if (!t) return null; const r = (e) => { const b = e.getBoundingClientRect(); return { left: b.left, right: b.right }; };
  const names = t.querySelector('.reorg-top-names'), modes = [...t.querySelectorAll('.desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut])')], search = t.querySelector('.reorg-top-search');
  if (!names || !modes.length ) return null;
  const last = [...names.children].filter((c) => c.getBoundingClientRect().width > 0).pop();
  return { namesEnd: r(last).right, modesStart: Math.min(...modes.map((m) => r(m).left)), modesEnd: Math.max(...modes.map((m) => r(m).right)), search: search ? r(search) : null, beam: r(t),
    count: (t.querySelector('[data-top-part-count]') || {}).textContent || '', bar: t.closest('.chrome-top').getBoundingClientRect().height, w: innerWidth }; })()`;
const PAGE = "(() => ['.mode-pagecol', '.mode-page'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
    page('dc-1', 'Chapter One\\nThe rain had not stopped.', { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('dc-2', 'Chapter Two\\nThe river rose.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
}
async function open(app, theme = 'flux', w = 1366, h = 768) {
  await app.emulateDpr(1, w, h);
  await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); null`);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/dc-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]') && !!document.querySelector('.reorg-top')", { label: `the page (${theme})`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await wear(theme, (js) => app.evalJs(js));
  await sleep(1500);
  await app.mouseMove(Math.round(w / 2), 420); await sleep(400);
}

await withHarness(async (app) => {
  await seed(app);
  await open(app);

  const rail = await app.evalJs(RAIL);
  ok('F1 the panel behind the rail is gone (no fill, no edge) and every item keeps its own filled box on the spine', !!rail && clear(rail.panel) && rail.edge.every(([w, c]) => w === 0 || clear(c))
    && /linear-gradient/.test(rail.spine) && rail.boxes.length >= 7 && rail.boxes.every((b) => !clear(b.bg) && b.w >= 1), rail);

  const foot = await app.evalJs(FOOT);
  ok('F2 Themes and Settings show their name only, and each hint still says the setting', Array.isArray(foot) && foot.length === 2 && foot.every((f) => (!f.read || !f.read.shown) && !!f.hint && f.hint.length > 3), foot);

  const row = await app.evalJs(ROW);
  const page0 = await app.evalJs(PAGE);

  ok('F4 in Flux the crumb counts "Sec 1/2"', !!row && row.count.trim() === 'Sec 1/2', row && row.count);

  await open(app, 'flux', 1366, 768);
  const page1 = await app.evalJs(PAGE);
  const bar = await app.evalJs(ROW);
  ok('F6 the top bar is 52 px, and the page stands where it stood at the same window', !!bar && Math.round(bar.bar) === 52 && !!page0 && page0 === page1, { bar: bar && bar.bar, page0, page1 });

  await open(app, 'plateau', 1366, 768);
  const arbor = await app.evalJs("(document.querySelector('.reorg-top [data-top-part-count]') || {}).textContent || ''");
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "the top rail in all themes could be condensed, truncated, abbreviated (as in the case of Section or Page numbers)"). The old line, verbatim:
  //> ok('F5 Arbor still counts "Section 1 of 2"', arbor.trim() === 'Section 1 of 2', arbor);
  ok('F5 Arbor counts short too, "Sec 1/2"', arbor.trim() === 'Sec 1/2', arbor);
});

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 6;   // F1, F2, F4, F5, F6 (F3 went with A3), and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-CHROME VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-CHROME VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
