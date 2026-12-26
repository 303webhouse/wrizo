// CURLY QUOTES AS SHE TYPES (Fable, Dec 26; Nick's yes at 11:56, no switch). Real keys on a real Page, a real Card and real printed fields. This file asks for curled marks (WS_CURLY).
//   CQL1  Draft: her quotes and apostrophes turn as she types, and one Ctrl+Z gives the straight mark back, which stays
//   CQL2  Free Write: curly at once
//   CQL3  a Card's own box does as the Page does
//   CQL4  a printed field (a Title Page's title, a table's cell, a caption) takes them curled, and one Ctrl+Z gives the straight mark back there too
//   CQL5  a key on a 50,000-word Page costs about what it costs without them
//   CQL6  "But I--" closes, the dashes become one, and Ctrl+Z walks back step by step
//   CQL7  a script's own name in the top row stays as typed
// Run: node scripts/harness/curly-quotes-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_CURLY: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 7;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const ED = '.forward-only-editor';
  const words = () => ev(`[...document.querySelector('${ED}').querySelectorAll('.wz-row')].map((r) => r.textContent.replace(/\\u200b/g, '')).join('\\n') || document.querySelector('${ED}').textContent.replace(/\\u200b/g, '')`);
  const toEnd = () => ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  const fresh = async (off = false) => {   // off: her marks as typed, by the checks' own pin
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    if (off) await ev('window.__wrizoStraightPin = true; null');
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

  // printed fields: each turns, and Ctrl+Z gives the straight mark back in the box itself
  const value = (sel) => ev(`document.querySelector('${sel}')?.value ?? null`);
  const inField = async (sel, words) => {
    if (!(await until(`!!document.querySelector('${sel}')`, sel, 9000))) return { there: false };
    await ev(`(() => { const e = document.querySelector('${sel}'); e.focus(); e.setSelectionRange(e.value.length, e.value.length); return true; })()`);
    await app.typeKeys(words); await sleep(500);
    const turned = await value(sel);
    await app.typeKeys('"'); await sleep(400); await app.keyCombo('z'); await sleep(500);
    return { there: true, turned, back: await value(sel) };
  };
  await fresh();
  await ev("(() => { window.wrizoCreateJournalPage({ id: 'tp', text: '', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoPatchEntry('tp', { pageSettings: { template: 'title' } }); window.wrizoFlushNow(); return null; })()");
  await ev("location.hash = '#/page/tp'; null"); await sleep(1800);
  const title = await inField('textarea[aria-label="Title"]', "The Harbormaster's Daughter");
  await ev("(() => { const W = window, p = W.wrizoCreateProject('Salt Road'); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } }); W.wrizoCreateJournalPage({ id: 'fg', text: 'Below.\\n\\n', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-04T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-fg', 'drafting'); W.wrizoFlushNow(); return null; })()");
  await ev("location.hash = '#/page/fg'; null"); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'fg', 40000); await sleep(1200);
  await toEnd();
  await menuAt(app, 'left', 'figures'); await until("!!document.querySelector('[data-figure-make=table]')", 'the makes', 9000);
  { const p = await ev("(() => { const r = document.querySelector('[data-figure-make=table]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await app.mouseMove(p.x - 5, p.y - 5); await app.mouseMove(p.x, p.y); await sleep(500); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1500); }
  const cell = await inField('[data-figure-cell-in]', '"Salt"');
  const caption = await inField('[data-figure-caption-in]', "the boat's load");
  ok('CQL4: a title, a table\'s cell and a caption take them curled, and Ctrl+Z gives the straight mark back',
    title.turned === 'The Harbormaster’s Daughter' && title.back === 'The Harbormaster’s Daughter"' && cell.turned === '“Salt”' && cell.back === '“Salt”"' && caption.turned === 'the boat’s load' && caption.back === 'the boat’s load"', { title, cell, caption });

  await fresh(); await seed('dash', ''); await open('dash'); await toEnd();
  await app.typeKeys('"But I--"'); await sleep(600);
  const d1 = await words(); await app.keyCombo('z'); await sleep(500); const d2 = await words(); await app.keyCombo('z'); await sleep(500); const d3 = await words();
  ok('CQL6: "But I--" closes and the dashes become one; Ctrl+Z gives back the dashes, then the straight mark', d1 === '“But I—”' && d2 === '“But I--”' && d3 === '“But I--"', { d1, d2, d3 });

  await ev("(() => { window.wrizoCreateJournalPage({ id: 'scr', text: '', pageType: 'script', source: 'page', origin: 'loose', createdAt: '2026-04-05T00:00:00.000Z' }); window.wrizoFlushNow(); return null; })()");
  await ev("location.hash = '#/page/scr'; null"); await until("!!document.querySelector('.script-sheet')", 'the script', 30000); await sleep(1500);
  const opened = await ev("(() => { const b = [...document.querySelectorAll('[data-top-name][data-editable=\"true\"] button')].pop(); if (!b) return false; b.click(); return true; })()");
  await sleep(500);
  const box = await until("!!document.querySelector('input.reorg-top-rename')", 'the box', 6000);
  if (box) { await ev("(() => { const e = document.querySelector('input.reorg-top-rename'); e.focus(); e.select(); return true; })()"); await app.typeKeys("The Keeper's"); await sleep(500); }
  const said = await ev("document.querySelector('input.reorg-top-rename')?.value ?? null");
  ok('CQL7: a script\'s own name in the top row stays as typed', opened && box && said === "The Keeper's", { opened, box, said });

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
  ok('CQL5: a key on a 50,000-word Page costs about what it costs without them', bare.n > 30 && curled.n > 30 && curled.median <= bare.median * 1.25 + 4, { bare, curled });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nCURLY-QUOTES VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nCURLY-QUOTES VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
