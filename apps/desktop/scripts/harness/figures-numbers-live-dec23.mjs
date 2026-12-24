// THE FIGURES' NUMBERS ON THE PAGE, LIVE (INK, Dec 23; Fable's 9:42 pm order, item 1). Machina. Real keys. Seeded through the app's own seams.
//   N1  Draft: two pictures, a chart and two tables in ONE Section: the captions on the page say Figure 1, Figure 2, Figure 3 (pictures and the chart together) and Table 1, Table 2, as the Figures tab and the files do (the five, exactly)
//   N2  the numbers are an attribute (data-no) on each caption, and the page's rows keep their containment (contain: layout style): the typing speed stays
//   N3  after her own act in the tab (a picture moved down) the captions say the new numbers, with no reload
//   N4  Revise (the same words, the other mode): the same five captions
// Run:  node apps/desktop/scripts/harness/figures-numbers-live-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 4;
const PA = '![Dock at dawn](file:aaaaaa1111){w=300 h=200}', PB = '![Salt sheds](file:bbbbbb2222){w=300 h=200}';
const T1 = '```figure:table Cargo by port\n| Port | Tonnes |\n| --- | --- |\n| Salt | 12 |\n| Tin | 7 |\n```';
const T2 = '```figure:table Ships by year\n| Year | Ships |\n| --- | --- |\n| 1840 | 9 |\n| 1850 | 14 |\n```';
const CH = '```figure:chart bars Tonnes landed\nSalt | 12\nTin | 6\n```';
const SEED = ['The first words.', PA, T1, PB, CH, T2, 'The last words.'].join('\n\n');
const ED = '.forward-only-editor';

const GEO = `(() => { const ed = document.querySelector('${ED}'); const r = ed.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), text: ed.textContent.replace(/\\u200b/g, ''), figs: ed.querySelectorAll('.md-fig-picture').length, row: (() => { const p = ed.querySelector('.md-fig-picture'); return p ? { style: p.getAttribute('style'), under: ed.querySelector('.md-fig-pcap')?.dataset ? { ...ed.querySelector('.md-fig-pcap').dataset } : null } : null; })() }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const geo = () => ev(GEO);
  const press = async (sel, wait = 500) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + Math.min(r.height / 2, 30)); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { miss: true, x, y, rect: [r.left, r.top, r.width, r.height].map(Math.round), hit: hit ? hit.tagName + '.' + String(hit.className).slice(0, 60) : null, stack: document.elementsFromPoint(x, y).slice(0, 7).map((n) => n.tagName + '.' + String(n.className).slice(0, 40)), pe: getComputedStyle(e).pointerEvents, vis: getComputedStyle(e).visibility, clip: (() => { const o = []; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.overflowY !== 'visible' || c.pointerEvents === 'none') o.push(n.tagName + '.' + String(n.className).slice(0, 30) + ':' + c.overflowY + ':' + c.pointerEvents + ':' + Math.round(n.getBoundingClientRect().bottom)); } return o; })() }; })()`);
    if (!p || p.miss) { misses.push([sel, p]); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const misses = [];
  const focused = () => ev("(() => { const a = document.activeElement; return a ? a.tagName + '.' + String(a.className).slice(0, 40) + (a.dataset ? ' ' + Object.keys(a.dataset).join(',') : '') : null; })()");
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const setFiles = async (selector, files) => {
    const doc = await app.cdp('DOM.getDocument', { depth: 0 });
    const node = await app.cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
    if (!node.nodeId) return false;
    await app.cdp('DOM.setFileInputFiles', { nodeId: node.nodeId, files });
    return true;
  };
  const caretAtEndOf = (startsWith) => ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const row = [...ed.querySelectorAll('.wz-row')].find((r) => r.textContent.replace(/\\u200b/g, '').startsWith(${J(startsWith)})); if (!row) return false; const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) last = n; if (!last) return false; getSelection().setBaseAndExtent(last, last.length, last, last.length); return true; })()`);

  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await fresh();
  const ID = `fp-${Date.now().toString(36)}`;
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } });
    W.wrizoCreateJournalPage({ id: ${J(ID)}, text: ${J(SEED)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    localStorage.setItem('wrizo-mode-page-' + ${J(ID)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ID}'); null`);
  await fresh();
  await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page', 60000);
  await sleep(1500);
  if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  await press('#wz-sliver-tab-figures', 700);
  await until("!!document.querySelector('[data-figures]')", 'the figures tab');


  const capsOf = () => ev(`[...document.querySelectorAll('${ED} .md-fig-pcap, ${ED} .md-fig-cap')].filter((c) => !c.closest('.wz-letter-measure')).map((c) => { const t = getComputedStyle(c, '::before').content.replace(/^"|"$/g, ''); return { shows: t, no: c.dataset.no ?? null, w: c.dataset.w }; })`);
  const shown = (cs) => cs.map((c) => c.shows.split('. ')[0]);
  const WANT_SHOWN = ['Figure 1', 'Table 1', 'Figure 2', 'Figure 3', 'Table 2'];

  // N1
  await until("document.querySelectorAll('[data-figure-row]').length === 5", 'the list');
  await until(`document.querySelectorAll('${ED} .md-fig-pcap, ${ED} .md-fig-cap').length >= 5`, 'five captions');
  const rows = await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.dataset.figureRow)");
  const c1 = await capsOf();
  ok('N1 Draft, five figures in one Section: the page says Figure 1, Table 1, Figure 2, Figure 3, Table 2, as the Figures tab does', J(shown(c1)) === J(WANT_SHOWN) && J(rows) === J(WANT_SHOWN), { shown: shown(c1), rows });

  // N2
  const contain = await ev(`getComputedStyle(document.querySelector('${ED} .wz-row')).contain`);
  ok('N2 the number is an attribute on each caption, and the rows keep their containment (typing speed)', c1.length === 5 && c1.every((c) => /^\d+$/.test(c.no ?? '')) && J(c1.map((c) => c.no)) === J(['1', '1', '2', '3', '2']) && /layout/.test(contain) && /style/.test(contain), { no: c1.map((c) => c.no), contain });

  // N3
  await press('[data-figure-row="Figure 1"] [data-figure-open]', 600);
  await press('[data-figure-down]', 1200);
  await press('[data-figure-back]', 900);
  const c3 = await capsOf();
  ok('N3 after a move in the tab (a picture down) the page says the new numbers at once, no reload; the first Figure now stands after the Table', J(shown(c3)).length > 0 && c3.length === 5 && J(c3.map((c) => c.w)) !== J(c1.map((c) => c.w)) && J(shown(c3)) === J(await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.dataset.figureRow)")), { c3: shown(c3), w1: c1.map((c) => c.w), w3: c3.map((c) => c.w) });

  // N4
  await ev(`localStorage.setItem('wrizo-mode-page-' + ${J(ID)}, 'revise'); window.wrizoFlushNow(); null`);
  await fresh();
  await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page again', 60000);
  await sleep(1500);
  await until(`document.querySelectorAll('${ED} .md-fig-pcap, ${ED} .md-fig-cap').length >= 5`, 'five captions again');
  const c4 = await capsOf(), mode = await ev("document.querySelector('.forward-only-editor')?.closest('[data-mode]')?.dataset?.mode ?? null");
  ok('N4 Revise, reloaded: five captions again, each with its number (1, 2, 3 for the figures; 1, 2 for the tables), in the order they stand', c4.length === 5 && c4.every((c) => /^\d+$/.test(c.no ?? '')) && J(c4.filter((c) => c.w === 'Table').map((c) => c.no)) === J(['1', '2']) && J(c4.filter((c) => c.w === 'Figure').map((c) => c.no)) === J(['1', '2', '3']), { shown: shown(c4), mode });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-NUMBERS-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
