// A CHART TAKES NO BAR (FIX; Fable, Dec 24, 7:31: "a press on a chart in the page also brings the bar with B, I, U over the chart"). A press selects the figure whole (her Delete takes it), and there are no words to
// format or mark, so the small bar over a selection stays away; over her words, and over words with a figure among them, it stands as before.
//   N1  a press on a chart selects it and brings no bar; the same for a table and a picture's place (a figure selected alone)
//   N2  words selected bring the bar, as before
//   N3  words and a chart selected together bring the bar
// Run (from apps/desktop): node scripts/harness/fix-chart-no-bar-dec24.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const TEXT = 'The harbour keeps two calendars.\n\n```figure:chart bars Boats\nJan | 41\nFeb | 52\n```\n\nLandings rose through the summer.\n\n```figure:table Berths\n| Berth | Boats |\n| --- | --- |\n| North | 4 |\n```\n\nThree harbour books survive.';
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 25000 });
    await js(`(() => { const W = window; const p = W.wrizoCreateProject('Quay'); W.wrizoCreateJournalPage({ id: 'nb', text: ${J(TEXT)}, projectId: p.id, origin: 'project', source: 'page' }); W.wrizoFlushNow(); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-nb', 'drafting'); return null; })()`);
    await sleep(600);
    await js("location.hash = '#/page/nb'; null");
    await app.waitFor("!!document.querySelector('.md-fig-chart wz-chart') && !document.querySelector('.wz-splash')", { label: 'the page with its chart', timeout: 25000 }).catch(() => {});
    await sleep(900);
    const press = async (sel) => { const p = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
    const state = () => js("({ bar: !!document.querySelector('[data-marks-bar]'), on: document.querySelectorAll('.forward-only-editor [data-fig-on]').length, words: String(getSelection()).slice(0, 40) })");
    await press('.md-fig-chart wz-chart');
    const chart = await state();
    await press('.md-fig-table .md-fig-cap');
    const table = await state();
    ok('N1 a press on a figure selects it alone, and no bar stands over it', chart.on >= 1 && !chart.bar && table.on >= 1 && !table.bar, { chart, table });
    // her words selected: a range over one line, and the release the bar waits for
    const pick = async (from, to) => { await js(`(() => { const rows = [...document.querySelectorAll('.forward-only-editor .wz-row')]; const a = rows.find((x) => x.textContent.startsWith(${J(from)})), b = rows.find((x) => x.textContent.startsWith(${J(to)})); const r = document.createRange(); r.setStart(a.firstChild, 0); r.setEnd(b, b.childNodes.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.querySelector('.forward-only-editor').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return null; })()`); await sleep(700); };
    await press('.forward-only-editor .wz-row:first-child');   // her caret in words first: the figure is let go and its tools closed
    await pick('Landings', 'Landings');
    const words = await state();
    ok('N2 words selected bring the bar', words.bar && words.words.length > 3, words);
    await pick('The harbour', 'Landings');
    const both = await state();
    ok('N3 words with a chart among them bring the bar', both.bar, both);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === 3 ? `\nFIX-CHART-NO-BAR VERIFY: PASS (${checks.length} checks)` : `\nFIX-CHART-NO-BAR VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of 3)`);
process.exit(passed === checks.length && checks.length === 3 ? 0 : 1);
