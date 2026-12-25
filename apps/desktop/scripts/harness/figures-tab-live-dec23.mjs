// THE FIGURES TAB, LIVE (INK, Dec 23; Figures tip 1b; Fable's figures-build-brief-dec23.md, sections 1 and 2). Machina and Arbor. Real presses. Seeded through the app's own seams.
//   L [theme size]  a Paper's Front menu reads Style, Figures, Sections; Figures lists every figure of the Doc in order, numbered over the whole piece (pictures and charts as Figure, tables as Table), with its caption, its kind, and the page where the open Section has the figure
//   P               THE PAGE STANDS STILL: opening Figures moves nothing, the editor is the same node with the same rect, and her words are the same
//   J               a press on a figure in this Section puts her caret just before its lines; a press on a figure in the next Section goes there, the caret before its lines, and the menu stays on Figures
//   N               nothing is written by looking: both Sections' words are the seeded words, byte for byte, after the presses
//   E               a Paper with no figure says so, and has no rows
// Run:  node apps/desktop/scripts/harness/figures-tab-live-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 7;

// the engine's own strings (store/figures.ts makePicture, makeTable, makeChart)
const PIC = '![A harbour at dawn](file:ab12cd34ef){w=640 h=480}';
const TAB = '```figure:table Cargo by port\n| Port | Tonnes |\n| --- | --- |\n| Salt | 12 |\n| Tin | 7 |\n```';
const CHT = '```figure:chart bars Tonnes landed\nSalt | 12\nTin | 7\n```';
const ONE = `Opening words about the harbour.\n\n${PIC}\n\nBetween the figures she keeps writing.\n\n${TAB}\n\nThe end of the first section.`;
const TWO = `The second section begins.\n\n${CHT}\n\nAnd it ends.`;
const PLAIN = 'Only words here.\n\nNothing else at all.';

const TABS = "Array.from(document.querySelectorAll('[id^=wz-sliver-tab-]')).map((b) => b.textContent.trim())";
const ROWS = "(() => { const w = document.querySelector('[data-figures]'); return { there: !!w, empty: !!w?.querySelector('[data-figures-empty]'), rows: w ? Array.from(w.querySelectorAll('[data-figure-row]')).map((li) => [li.dataset.figureRow, li.dataset.figureKind, li.querySelector('[data-figure-caption]')?.textContent, li.querySelector('[data-figure-page]') ? Number(li.querySelector('[data-figure-page]').dataset.figurePage) : null]) : [], counts: w ? Number(w.dataset.counts) : 0 }; })()";
// the page's words before and after her caret, as its text nodes give them
const SPLIT = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.focusNode || !ed.contains(s.focusNode)) return null; const a = document.createRange(); a.selectNodeContents(ed); a.setEnd(s.focusNode, s.focusOffset); const b = document.createRange(); b.selectNodeContents(ed); b.setStart(s.focusNode, s.focusOffset); return [a.toString(), b.toString()]; })()";
const GEO = "(() => { const ed = document.querySelector('.forward-only-editor'); const r = ed.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), text: ed.textContent }; })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const missed = [];
  const press = async (sel, wait = 500) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!p) { missed.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const openMenu = async () => {
    if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width, height, one = ONE, two = TWO }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await fresh();
    const ids = [`fg-${tag}-1`, `fg-${tag}-2`];
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
      W.wrizoCreateJournalPage({ id: ${J(ids[0])}, text: ${J(one)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids[1])}, text: ${J(two)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-01T00:00:01.000Z' });
      for (const id of ${J(ids)}) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids[0]}'); null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    await openMenu();
    return { ids };
  };
  const toFigures = async () => { await press('#wz-sliver-tab-figures', 700); await until("!!document.querySelector('[data-figures]') && Number(document.querySelector('[data-figures]').dataset.counts) >= 1", 'the figures'); };

  const WANT_ROWS = [['Figure 1', 'picture', 'A harbour at dawn'], ['Table 1', 'table', 'Cargo by port'], ['Figure 2', 'chart', 'Tonnes landed']];
  let at;
  for (const [theme, name, width, height] of [['machina', 'machina', 2560, 1250], ['machina', 'machina', 1366, 768], ['plateau', 'arbor', 1366, 768]]) {
    at = await open({ theme, width, height });
    const tabs = await ev(TABS);
    await toFigures();
    const s = await ev(ROWS);
    ok(`L [${name} ${width}] Style, Figures, Sections; every figure of the Doc in order, numbered over the whole piece, with its caption and kind; a page where the open Section has the figure`,
      J(tabs) === J(['Style', 'Figures', 'Sections']) && J(s.rows.map((r) => r.slice(0, 3))) === J(WANT_ROWS) && s.rows[0][3] >= 1 && s.rows[1][3] >= s.rows[0][3] && s.rows[2][3] === null && s.counts >= 1 && s.counts <= 3, { tabs, s });
  }

  // P, J, N on one Doc at 1366
  at = await open({ width: 1366, height: 768 });
  const before = await ev(GEO);
  await toFigures();
  const after = await ev(GEO);
  ok('P the page stands still: opening Figures moves nothing, and her words are the same', J(before.r) === J(after.r) && before.text === after.text, { before: before.r, after: after.r });
  await press('[data-figure-row="Table 1"] [data-figure-go]', 900);
  const here = await ev(SPLIT);
  const first = await ev(`location.hash.includes(${J(at.ids[0])})`);
  await press('[data-figure-row="Figure 2"] [data-figure-go]', 2400);
  await until(`location.hash.includes(${J(at.ids[1])}) && !!document.querySelector('.forward-only-editor')`, 'section two');
  await sleep(900);
  const there = await ev(SPLIT);
  const still = await ev("!!document.querySelector('[data-figures]')");
  ok('J a press on a figure puts her caret just before its lines, in this Section and in the next, and the menu stays on Figures',
    first && !!here && here[0].includes('Between the figures she keeps writing.') && !here[0].includes('The end of the first section.') && here[1].trimStart().startsWith('```figure:table')
      && !!there && there[0].includes('The second section begins.') && !there[0].includes('And it ends.') && there[1].trimStart().startsWith('```figure:chart') && still, { here, there, still });
  const kept = await ev(`(() => { window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return ${J(at.ids)}.map((id) => (es.find((x) => x.id === id) || {}).text); })()`);
  ok('N nothing is written by looking: both Sections\' words are the seeded words, byte for byte', J(kept) === J([ONE, TWO]), kept);

  // E: no figure
  at = await open({ width: 1366, height: 768, one: PLAIN, two: PLAIN });
  await press('#wz-sliver-tab-figures', 900);
  // PARKED (INK, Dec 25, the menus' piece N: an empty place shows the blank thing and one press, never "nothing yet"). As it stood, verbatim:
  //> await until("!!document.querySelector('[data-figures-empty]')", 'the empty line', 8000);
  //> const e = await ev(ROWS);
  //> ok('E a Paper with no figure says so and has no rows', e.there && e.empty && e.rows.length === 0, e);
  await until("Number(document.querySelector('[data-figures]')?.dataset.counts) > 0", 'the list counted', 8000);
  const e = await ev("(() => { const w = document.querySelector('[data-figures]'); return { there: !!w, makes: Array.from(w?.querySelectorAll('[data-figure-make]') ?? []).map((b) => b.getAttribute('data-figure-make')), heading: !!w?.querySelector('[data-figures-title]'), rows: w?.querySelectorAll('[data-figure-row]').length ?? -1, words: w?.textContent.trim() ?? '' }; })()");
  ok('E a Paper with no figure shows the three things she can make and nothing else: no list, no heading, no line about there being none', e.there && J(e.makes) === J(['table', 'chart', 'picture']) && !e.heading && e.rows === 0 && e.words === '', e);
  if (missed.length) console.log(`MISSED PRESSES  ${J(missed)}`);
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-TAB-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
