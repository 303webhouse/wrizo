// SAVE A COPY, WHAT IT COSTS (FIX; Fable's brief, Dec 26, red-first 5): twenty copies of a 90,000-word novel. The list is as quick as with none, a key costs
// what it cost, and the app opens within 100 ms of what it did. The numbers are printed; each is measured on the same account before the copies and after.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${detail}`); };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return Math.round(s[Math.floor(s.length / 2)] * 10) / 10; };
const SECTIONS = 20, COPIES = 20;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { const t = () => { if (document.querySelector('.forward-only-editor')) window.__drawn = performance.now(); else requestAnimationFrame(t); }; requestAnimationFrame(t); })();" });
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCopies', { label: 'the app up', timeout: 30000 });
  await sleep(600);
  const P = await ev("window.wrizoCreateProject('The Long Book').id");
  await ev(`(() => { for (let s = 0; s < ${SECTIONS}; s += 1) {
    const text = Array.from({ length: 45 }, (_, p) => Array.from({ length: 100 }, (_, w) => 'word' + ((s * 7 + p * 3 + w) % 97)).join(' ')).join('\\n\\n');
    const id = 'book-' + s;
    window.wrizoCreateJournalPage({ id, text, origin: 'project', createdAt: new Date(Date.UTC(2026, 10, 1, 0, s)).toISOString() });
    window.wrizoPatchEntry(id, { projectId: ${J(P)} });
  } window.wrizoCreateJournalPage({ id: 'small', text: 'A short page. ', origin: 'loose' }); return true; })()`);

  const measure = async () => {
    const opens = [];
    await ev("location.hash = '#/page/small'; true"); await sleep(500);
    for (let i = 0; i < 7; i += 1) { await app.reload(); await app.waitFor('window.__drawn > 0', { label: 'drawn', timeout: 30000 }); opens.push(await ev('window.__drawn')); await sleep(400); }
    await app.waitFor('!!window.wrizoCopies', { timeout: 20000 });
    await sleep(800);
    await ev("window.__keys = []; document.addEventListener('beforeinput', () => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__keys.push(performance.now() - t))); }, true); document.querySelector('.forward-only-editor').focus(); true");
    await app.typeKeys('the quick brown fox jumps over the lazy dog and runs on and on');
    await sleep(2600);
    const key = await ev('window.__keys');
    const list = await ev("(() => { const t = performance.now(); let n = 0; for (let i = 0; i < 20; i += 1) n = window.wrizoCopies.list('book-3').length; return { ms: (performance.now() - t) / 20, n }; })()");
    const flush = await ev("(() => { const t = []; for (let i = 0; i < 9; i += 1) { const a = performance.now(); window.wrizoFlushNow(); t.push(performance.now() - a); } return t; })()");
    return { open: median(opens), key: median(key), list: Math.round(list.ms * 100) / 100, n: list.n, flush: median(flush) };
  };
  const before = await measure();
  console.log('  with no copies   ' + J(before));
  const took = await ev(`(async () => { const t = []; for (let i = 0; i < ${COPIES}; i += 1) { const a = performance.now(); window.wrizoCopies.save('book-3', 'copy ' + i); t.push(performance.now() - a); await new Promise((r) => setTimeout(r, 60)); } return t; })()`);
  await sleep(2500);
  const size = await ev(`(async () => { const db = await new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => r(o.result); }); const rows = await new Promise((r) => { const q = db.transaction('drafts').objectStore('drafts').getAll(); q.onsuccess = () => r(q.result); }); db.close(); return { rows: rows.length, mb: Math.round(rows.reduce((n, x) => n + x.text.length, 0) / 104857.6) / 10 }; })()`);
  const after = await measure();
  console.log(`  with ${COPIES} copies  ` + J(after) + '  stored ' + J(size) + '  a press took (ms) ' + median(took));
  ok('C5: twenty copies of the novel are kept', after.n === COPIES && size.rows >= COPIES, J({ n: after.n, size }));
  ok('C5: the list is read in a few milliseconds with them', after.list <= 8, `${before.list} -> ${after.list} ms`);
  ok('C5: a key costs what it cost', after.key - before.key <= 4, `${before.key} -> ${after.key} ms (median, to the second frame)`);
  ok('C5: the app opens within 100 ms of what it did', after.open - before.open <= 100, `${before.open} -> ${after.open} ms (median of 7)`);
  ok('C5: a save of everything (leaving a Page) is not slowed by more than 100 ms', after.flush - before.flush <= 100, `${before.flush} -> ${after.flush} ms`);
}, {}); } catch (e) { ok('the run finished', false, e && e.stack); }

const fails = checks.filter((c) => !c).length;
console.log(`\nFIX-SAVE-A-COPY-COST VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
