// "SEE FIGURE 1" AFTER A MOVE, LIVE (INK, Dec 23; Figures tip 6; Fable's figures-build-brief-dec23.md F3; the Wrizors' set 3, picture 13). Machina, 1366. Real presses; the words are read from the screen. Seeded through the app's own seams.
//   S1  two figures and three sentences that say their numbers: the tab lists Figure 1 and Figure 2 and offers nothing
//   S2  a picture moved below the other: the tab says "2 figures changed places" and "in 3 places", shows each place with the old number struck and the new one bold, and offers Change All 3 and Leave Them; her words are not touched
//   S3  Change All: every one of the three numbers is changed at once (a swap swaps), nothing else is; the offer goes; the page's own Ctrl Z takes it all back as one step
//   S4  after a move, Leave Them: her words stay as they are, the offer goes, and it does not come back by itself
// Run:  node apps/desktop/scripts/harness/figures-refs-live-dec23.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 4;

const PA = '![First](file:aaaaaa1111){w=300 h=200}', PB = '![Second](file:bbbbbb2222){w=300 h=200}';
const OPEN = 'Intro, see Figure 1 and Figure 2.', MID = 'Between them.', END = 'End, as Figure 1 shows.';
const SEED = `${OPEN}\n\n${PA}\n\n${PB}\n\n${MID}\n\n${END}`;
const SWAPPED = `Intro, see Figure 2 and Figure 1.\n\n${PB}\n\n${PA}\n\n${MID}\n\nEnd, as Figure 2 shows.`;
const MOVED = `${OPEN}\n\n${PB}\n\n${PA}\n\n${MID}\n\n${END}`;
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


  const noticeOf = () => ev("(() => { const n = document.querySelector('[data-figure-moved]'); return n ? { text: n.textContent, refs: [...n.querySelectorAll('[data-figure-ref]')].map((r) => ({ old: r.querySelector('s')?.textContent, next: r.querySelector('b')?.textContent })), all: document.querySelector('[data-figure-change-all]')?.textContent, leave: document.querySelector('[data-figure-leave]')?.textContent } : null; })()");
  const rowsOf = () => ev("[...document.querySelectorAll('[data-figure-row]')].map((r) => r.dataset.figureRow)");
  const textNow = async () => (await geo()).text;

  // S1
  await until("document.querySelectorAll('[data-figure-row]').length === 2", 'the list');
  const rows1 = await rowsOf(), n1 = await noticeOf();
  ok('S1 two figures and three sentences that say their numbers: the tab lists Figure 1 and Figure 2 and offers nothing', J(rows1) === J(['Figure 1', 'Figure 2']) && n1 === null, { rows1, n1 });

  // S2
  await press('[data-figure-open]', 600);
  await press('[data-figure-down]', 900);
  await until("!!document.querySelector('[data-figure-moved]')", 'the offer', 8000);
  await press('[data-figure-back]', 700);
  const n2 = await noticeOf(), words2 = await textNow();
  ok('S2 a picture moved below the other: "2 figures changed places", "in 3 places", each place shown old struck and new bold, Change All 3 and Leave Them; her words are not touched',
    !!n2 && /2 figures changed places/.test(n2.text) && /in 3 places/.test(n2.text) && n2.refs.length === 3 && J(n2.refs.map((r) => [r.old, r.next])) === J([['Figure 1', 'Figure 2'], ['Figure 2', 'Figure 1'], ['Figure 1', 'Figure 2']]) && n2.all === 'Change All 3' && n2.leave === 'Leave Them' && words2 === MOVED, { n2, words2: words2.slice(0, 120) });

  // S3
  await press('[data-figure-change-all]', 900);
  const words3 = await textNow(), n3 = await noticeOf();
  await caretAtEndOf('End,'); await sleep(200);
  await app.keyCombo('z'); await sleep(900);
  const words3z = await textNow();
  ok('S3 Change All changes the three numbers at once (the swap swaps) and nothing else; the offer goes; the page\'s Ctrl Z takes it all back as one step', words3 === SWAPPED && n3 === null && words3z === MOVED, { words3: words3.slice(0, 160), n3, words3z: words3z.slice(0, 120) });

  // S4
  await sleep(3000);
  const again = await noticeOf();
  if (!again) { await press('[data-figure-open]', 600); await press('[data-figure-down]', 900); await press('[data-figure-back]', 700); await until("!!document.querySelector('[data-figure-moved]')", 'the offer again', 8000); }
  const n4 = await noticeOf();
  await press('[data-figure-leave]', 700);
  await sleep(3000);
  const words4 = await textNow(), n5 = await noticeOf();
  ok('S4 Leave Them: her words stay as they are, the offer goes, and it does not come back by itself', !!n4 && n5 === null && !words4.includes('see Figure 2 and Figure 1'), { again: !!again, n4: !!n4, n5, words4: words4.slice(0, 100) });
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nFIGURES-REFS-LIVE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
