// A TABLE MADE AND TYPED WHERE IT STANDS, LIVE (INK, Dec 23; Figures tip 3; Fable's figures-build-brief-dec23.md; the Wrizors' set 3, picture 06). Machina, 1366. Real presses and keys; the clipboard is the browser's own. Seeded through the app's own seams.
//   T1  the Table button makes a table after the paragraph her caret was in (blank lines either side), drawn on the page, with ONE box open over its first head cell, focused; the page's own rect has not moved
//   T2  words typed in the head go into the table's words as typed; Tab goes to the next box, Enter to the next row, Shift+Tab back
//   T3  Enter in the last row makes a new row; the page's rect has not moved while she typed
//   T4  the table's tools name the row and column she is at; Row below / Column right add one each; Remove a row takes the row she is at; every cell as it was
//   T5  a spreadsheet pasted in (tabs and line breaks) fills from the cell on, the table growing to hold it
//   T6  the page's own Ctrl Z takes the last act back as one step; the table is still drawn
//   T7  a press on a cell on the page opens that cell with its words; Escape shuts the box and the words stay
//   T8  a caption and a Note typed in the tools are in the table's words and drawn; after a reload the table stands whole, in the list as Table 1
// Run:  node apps/desktop/scripts/harness/figures-table-live-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 8;

const A = 'Opening words about the harbour.', B = 'Between the paragraphs she keeps writing.', C = 'The end.';
const SEED = `${A}\n\n${B}\n\n${C}`;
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

  // the table in the words on the screen: its caption line, its saved facts, its head, its rows
  const TBL = (t) => {
    const i = t.indexOf('```figure:table'); if (i < 0) return null;
    const j = t.indexOf('\n```', i + 10); const body = t.slice(i, j < 0 ? t.length : j).split('\n');
    const cut = (l) => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    const grid = body.filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l)).map(cut);
    return { caption: body[0].replace('```figure:table', '').trim(), attrs: body.find((l) => l.startsWith('{')) ?? '', head: grid[0] ?? [], rows: grid.slice(1), raw: body.join('\n') };
  };
  const words = (t) => t.split('\n\n').filter((p) => !p.startsWith('```figure:') && !p.startsWith('|') && !p.startsWith('{') && p !== '```').join('\n\n');
  const boxIn = () => ev("(() => { const b = document.querySelector('[data-figure-cell-in]'); return b ? { value: b.value, focus: document.activeElement === b, n: document.querySelectorAll('[data-figure-cell-in]').length } : null; })()");
  const key = async (k, mod = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: k === 'Tab' ? 'Tab' : k === 'Enter' ? 'Enter' : k, modifiers: mod, windowsVirtualKeyCode: k === 'Tab' ? 9 : k === 'Enter' ? 13 : 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, modifiers: mod, windowsVirtualKeyCode: k === 'Tab' ? 9 : k === 'Enter' ? 13 : 27 }); await sleep(250); };

  // T1
  const rect0 = (await geo()).r;
  await caretAtEndOf(A); await sleep(300);
  await press('[data-figure-make=table]', 900);
  let g = await geo(); let tb = TBL(g.text);
  const b1 = await boxIn();
  ok('T1 the Table button makes a table after her paragraph (blank lines either side), drawn on the page, ONE box open over its first head cell and focused; the page has not moved',
    !!tb && g.text.startsWith(`${A}\n\n\`\`\`figure:table`) && /```\n\nBetween/.test(g.text) && tb.head.length === 3 && tb.rows.length === 3 && words(g.text) === SEED && !!b1 && b1.focus && b1.n === 1 && J(g.r.slice(0, 3)) === J(rect0.slice(0, 3))
      && await ev("document.querySelector('.forward-only-editor').querySelectorAll('.md-fig-head.md-fig-table').length") === 1, { b1, rect: [rect0, g.r], text: g.text.slice(0, 220) });

  // T2
  await app.typeKeys('Port'); await key('Tab'); await app.typeKeys('Tonnes'); await key('Tab'); await app.typeKeys('Year');
  await key('Tab', 8);   // Shift+Tab: back to Tonnes
  await sleep(300);
  const bt = await boxIn();
  await key('Tab'); await key('Tab'); await app.typeKeys('Salt'); await key('Tab'); await app.typeKeys('12');
  await key('Enter'); await app.typeKeys('Tin');
  await sleep(700);
  g = await geo(); tb = TBL(g.text);
  ok('T2 words typed in a cell are in the table\'s words as typed; Tab goes on, Shift+Tab back, Enter to the next row',
    !!tb && J(tb.head) === J(['Port', 'Tonnes', 'Year']) && bt?.value === 'Tonnes' && tb.rows[0][0] === 'Salt' && tb.rows[0][1] === '12' && tb.rows[1][0] === 'Tin' && words(g.text) === SEED, { tb: tb && { head: tb.head, rows: tb.rows }, bt });

  // T3
  await key('Enter'); await key('Enter');   // from row 2 to row 3, then a new row
  await app.typeKeys('Lead');
  await sleep(700);
  g = await geo(); tb = TBL(g.text);
  ok('T3 Enter in the last row makes a new row and goes to it; the page has not moved while she typed',
    !!tb && tb.rows.length === 4 && tb.rows[3][0] === 'Lead' && J(g.r.slice(0, 3)) === J(rect0.slice(0, 3)), { rows: tb && tb.rows, rect: [rect0, g.r] });

  // T4
  const at = await ev("({ row: document.querySelector('[data-figure-row-at]')?.textContent ?? null, col: document.querySelector('[data-figure-col-at]')?.textContent ?? null, tools: !!document.querySelector('[data-figure-tools=table]') })");
  await press('[data-figure-row-below]', 500);
  await press('[data-figure-col-right]', 500);
  g = await geo(); tb = TBL(g.text);
  const grown = !!tb && tb.rows.length === 5 && tb.head.length === 4 && tb.rows[3][0] === 'Lead' && tb.rows[4][0] === '' && tb.rows.every((r) => r.length === 4);
  await press('[data-figure-row-delete]', 500);
  g = await geo(); tb = TBL(g.text);
  ok('T4 the tools name the row and column she is at; Row below and Column right add one each; Remove takes the row she was at; every other cell as it was',
    at.tools && /4/.test(at.row ?? '') && /1/.test(at.col ?? '') && grown && !!tb && tb.rows.length === 4 && tb.rows[3][0] === '' && !tb.raw.includes('Lead') && tb.rows[0][0] === 'Salt' && tb.rows[1][0] === 'Tin', { at, rows: tb && tb.rows });

  // T5
  await press('.md-fig-td', 500);   // the first cell of the head
  const first = await boxIn();
  await ev(`(async () => { const b = document.querySelector('[data-figure-cell-in]'); b.focus(); b.select(); const dt = new DataTransfer(); dt.setData('text/plain', ${J('Iron\t9\t1800\nZinc\t4\t1810\n')}); b.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return null; })()`);
  await sleep(900);
  g = await geo(); tb = TBL(g.text);
  ok('T5 a spreadsheet pasted in (tabs and line breaks) fills from the cell on; her other cells are kept',
    !!first && !!tb && tb.head[0] === 'Iron' && tb.head[1] === '9' && tb.head[2] === '1800' && tb.rows[0][0] === 'Zinc' && tb.rows[0][1] === '4' && tb.rows[0][2] === '1810' && tb.rows[1][0] === 'Tin' && words(g.text) === SEED, { tb: tb && { head: tb.head, rows: tb.rows } });

  // T6
  const before6 = g.text;
  await caretAtEndOf(C); await sleep(200);
  await app.keyCombo('z'); await sleep(900);
  g = await geo(); tb = TBL(g.text);
  ok('T6 the page\'s own Ctrl Z takes the last act (the paste) back as one step; the table is still drawn',
    !!tb && g.text !== before6 && tb.head[0] === 'Port' && tb.rows[0][0] === 'Salt' && await ev("document.querySelector('.forward-only-editor').querySelectorAll('.md-fig-head.md-fig-table').length") === 1, { head: tb && tb.head, rows: tb && tb.rows });

  // T7
  const cell = await ev("(() => { const tr = document.querySelectorAll('.forward-only-editor .md-fig-head.md-fig-table .md-fig-tr')[2]; const td = tr && tr.querySelectorAll(':scope > .md-fig-td')[0]; if (!td) return null; const r = td.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (cell) { await app.mouseMove(cell.x, cell.y); await app.mouseDown(cell.x, cell.y); await app.mouseUp(cell.x, cell.y); await sleep(600); }
  const b7 = await boxIn();
  await key('Escape');
  const shut = await boxIn();
  g = await geo(); tb = TBL(g.text);
  ok('T7 a press on a cell on the page opens that cell with its words; Escape shuts the box and the words stay',
    !!cell && !!b7 && b7.value === 'Tin' && b7.focus && shut === null && !!tb && tb.rows[1][0] === 'Tin', { cell, b7, shut });

  // T8
  await press('[data-figure-caption-in]', 300); await app.typeKeys('Cargo by port');
  await press('[data-figure-note-in]', 300); await app.typeKeys('Harbour ledger');
  await sleep(700);
  g = await geo(); tb = TBL(g.text);
  const drawn = await ev("(() => { const h = document.querySelector('.forward-only-editor .md-fig-head.md-fig-table'); return h ? h.textContent.includes('Cargo by port') || !!document.querySelector('.forward-only-editor .md-fig-tcap') : false; })()");
  await ev('window.wrizoFlushNow(); null'); await sleep(3500);
  await fresh();
  await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page again', 60000); await sleep(1500);
  const gr = await geo(); const tr = TBL(gr.text);
  if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  await press('#wz-sliver-tab-figures', 700);
  await until("!!document.querySelector('[data-figures]') && Number(document.querySelector('[data-figures]').dataset.counts) >= 1", 'the list');
  const rows = await ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.dataset.figureRow)");
  ok('T8 a caption and a Note typed in the tools are in the table\'s words; after a reload the table stands whole, drawn, in the list as Table 1',
    !!tb && tb.caption === 'Cargo by port' && /note=Harbour%20ledger/.test(tb.attrs) && !!tr && tr.caption === 'Cargo by port' && tr.rows.length === 4 && J(rows) === J(['Table 1']) && await ev("document.querySelector('.forward-only-editor').querySelectorAll('.md-fig-head.md-fig-table').length") === 1 && words(gr.text) === SEED, { tb: tb && { caption: tb.caption, attrs: tb.attrs }, drawn, rows });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-TABLE-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
