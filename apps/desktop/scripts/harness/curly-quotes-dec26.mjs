// CURLY QUOTES AS SHE TYPES (Fable, Dec 26, 9:21; built and waiting for Nick's yes). Real keys on a real Page and a real Card.
//   CQL1  Draft: her quotes and apostrophes turn as she types, and one Ctrl+Z gives the straight mark back, which stays
//   CQL2  Free Write: curly at once
//   CQL3  a Card's own box does as the Page does
//   CQL4  the switch in Settings: off, the marks stay straight, and it is still off after a reload
//   CQL5  a key on a 50,000-word Page costs about what it costs with the switch off
// Run: node scripts/harness/curly-quotes-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 5;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const ED = '.forward-only-editor';
  const words = () => ev(`[...document.querySelector('${ED}').querySelectorAll('.wz-row')].map((r) => r.textContent.replace(/\\u200b/g, '')).join('\\n') || document.querySelector('${ED}').textContent.replace(/\\u200b/g, '')`);
  const toEnd = () => ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  const fresh = async (off = false) => {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); ${off ? "localStorage.setItem('wrizo-curly-quotes','off');" : ''} null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  };
  const seed = async (id, text, mode = 'drafting') => { await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-' + ${J(id)}, ${J(mode)}); W.wrizoFlushNow(); return null; })()`); };
  const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 'the page', 60000); await sleep(1500); };

  await app.emulateDpr(1, 1366, 768);
  await fresh(); await seed('cq', ''); await open('cq'); await toEnd();
  await app.typeKeys('"Go," she said. Don\'t stop in the \'90s. '); await sleep(500);
  const one = await words();
  await app.typeKeys('He said "'); await sleep(500);
  const turned = await words();
  await app.keyCombo('z'); await sleep(600);
  const back = await words();
  await app.typeKeys('no'); await sleep(500);
  const stays = await words();
  ok('CQL1: Draft turns them as she types; one Ctrl+Z gives the straight mark back, and it stays',
    one.trim() === '“Go,” she said. Don’t stop in the ’90s.' && turned.endsWith('He said “') && back.endsWith('He said "') && stays.endsWith('He said "no'), { one, turned, back, stays });

  await seed('fw', ''); await open('fw');
  await ev("document.querySelector('.desk-mode-strip [data-mode-key=\"freewrite\"]')?.click(); null"); await sleep(1200);
  await ev(`document.querySelector('${ED}').focus(); null`);
  await app.typeKeys('"Stay," he said, \'til \'em came. '); await sleep(700);
  const fw = await words();
  ok('CQL2: Free Write takes them curly at once', fw.includes('“Stay,” he said, ’til ’em came.'), fw);

  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'bd', text: 'A Board', pageType: 'board', source: 'page', origin: 'loose', createdAt: '2026-04-02T00:00:00.000Z', boxes: [{ id: 'k1', kind: 'text', x: 0.2, y: 0.2, w: 0.3, h: 0.1, z: 1, text: 'A card. ', seq: 1 }] }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/bd'; null"); await until("!!document.querySelector('[data-box-id=\"k1\"]')", 'the card'); await sleep(1200);
  await ev("(() => { const el = document.querySelector('[data-box-id=\"k1\"]'), r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); return true; })()");
  const up = await until("!!document.querySelector('.board-popup-editor')", 'the Card open', 9000);
  await sleep(700);
  await ev("(() => { const ed = document.querySelector('.board-popup-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
  await app.typeKeys('She\'s "here".'); await sleep(700);
  const card = await ev("document.querySelector('.board-popup-editor')?.textContent ?? ''");
  ok('CQL3: a Card\'s own box does as the Page does', up && card.includes('She’s “here”.'), { up, card });

  await fresh(); await seed('set', 'A line.'); await open('set');
  { const p = await ev("(() => { const e = document.querySelector('.wz-reorg-rail [data-category=\"settings\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (p) { await app.mouseMove(p.x - 4, p.y - 4); await app.mouseMove(p.x, p.y); await sleep(500); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); } }
  await until("!!document.querySelector('[data-curly-quotes]')", 'the switch', 9000);
  const was = await ev("document.querySelector('[data-curly-quotes]')?.getAttribute('aria-checked') ?? null");
  await ev("document.querySelector('[data-curly-quotes]')?.click(); null"); await sleep(400);
  await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'again');
  await seed('off', ''); await open('off'); await toEnd();
  await app.typeKeys('"No," she said.'); await sleep(500);
  const straight = await words();
  ok('CQL4: the switch off, the marks stay straight, after a reload too', was === 'true' && straight.trim() === '"No," she said.', { was, straight });

  const LONG = Array.from({ length: 2500 }, (_, i) => `Line ${i} of the long chapter stands here, plainly, with a few more words to make it long enough today.`).join('\n');
  const median = async (id, off) => {
    await fresh(off); await seed(id, LONG); await open(id); await sleep(2500); await toEnd();
    await ev("window.__keys = []; addEventListener('keydown', () => { const t = performance.now(); requestAnimationFrame(() => setTimeout(() => window.__keys.push(performance.now() - t))); }, true); true");
    for (const c of ' she said "no" and \'90s rock \'n\' roll, ') { await app.typeKeys(c); await sleep(60); }
    const t = await ev('window.__keys.slice().sort((a, b) => a - b)');
    return { n: t.length, median: t[Math.floor(t.length / 2)], p90: t[Math.floor(t.length * 0.9)] };
  };
  const bare = await median('k0', true), curled = await median('k1x', false);
  console.log('COST', J({ off: bare, on: curled }));
  ok('CQL5: a key on a 50,000-word Page costs about what it costs with the switch off', bare.n > 30 && curled.n > 30 && curled.median <= bare.median * 1.25 + 4, { bare, curled });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nCURLY-QUOTES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nCURLY-QUOTES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
