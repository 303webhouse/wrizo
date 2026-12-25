// HER FAMILY TREE, ON THE SCREEN (TRUST; Fable, Dec 24): Special Sections offers it; by itself nobody is in it; All of This House lets a House in and the page draws them, a line between two who are both
// in; a line taken off goes. Run (from apps/desktop): node scripts/harness/family-tree-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const link = (b) => ({ e: 'ppl', b });
const card = (id, i, cardKind, text, fields) => ({ id, kind: 'text', x: 40 + i * 30, y: 40 + i * 110, w: 240, h: 90, z: i + 1, cardKind, text, ...(fields ? { fields } : {}) });
const boxes = [card('hesper', 0, 'person', 'Hesper', { house: link('oake') }), card('maren', 1, 'person', 'Maren', { parent: link('hesper'), house: link('oake') }), card('jory', 2, 'person', 'Jory', { parent: link('hesper'), house: link('oake') }), card('ivo', 3, 'person', 'Ivo'), card('oake', 4, 'house', 'Oake')];
const DRAWN = "(() => { const p = document.querySelector('[data-tree-page]'); if (!p) return { seats: [], lines: 0 }; return { seats: [...p.querySelectorAll('[data-tree-seat]')].map((g) => g.textContent.trim()).sort(), lines: p.querySelectorAll('[data-tree-line]').length }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel) => { await js(`document.querySelector(${J(sel)})?.click(); null`); await sleep(1000); };
    const stored = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')"); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'ch-1', text: 'The harbour keeps its own count.', orderIndex: 0, pageType: 'manuscript' }, 0);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(boxes)} }, 1);
      W.wrizoPatchEntry('ch-1', { orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); location.hash = '#/page/ch-1'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-doc-menu-item="special"]');
    await press('[data-doc-menu] [data-world-pick="tree"]');
    const made = (await stored()).find((e) => e.pageSettings?.builds?.kind === 'tree');
    ok('L1 Special Sections offers the Family Tree, and it is added at the back', !!made && made.orderIndex > 0, made && [made.orderIndex, made.pageSettings?.name]);
    if (made) { await js(`localStorage.setItem('wrizo-mode-page-${made.id}', 'drafting'); location.hash = '#/page/${made.id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('[data-built-list]')", { label: 'the tree page', timeout: 25000 }).catch(() => {}); await sleep(1300); }
    const empty = [await js(DRAWN), await js("(document.querySelector('[data-built-none]') || {}).textContent || null")];
    ok('L2 by itself nobody is in it, and the page says so', J(empty[0].seats) === J([]) && empty[1] === 'Nobody is in this tree yet.', empty);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-tree-house-all]'); await sleep(500);
    const house = await js(DRAWN);
    ok('L3 All of This House lets the House in: drawn, a line from the parent to each child', J(house.seats) === J(['Hesper', 'Jory', 'Maren']) && house.lines === 2, house);
    const off = await js("[...document.querySelectorAll('.wz-sliver [data-tree-list=\"lines\"] [data-tree-row]')].map((r) => r.textContent.trim())");
    ok('L4 each line is listed in words', off.includes('Hesper, parent of Maren') && off.includes('Hesper, parent of Jory'), off);
    await js("(() => { const r = [...document.querySelectorAll('.wz-sliver [data-tree-list=\"lines\"] [data-tree-row]')].find((x) => x.textContent.includes('Jory')); r?.querySelector('input')?.click(); return null; })()"); await sleep(1200);
    const less = await js(DRAWN);
    ok('L5 a line taken off is not drawn; the people stay', less.lines === 1 && less.seats.length === 3, less);
    const kept = (await stored()).find((e) => e.id === made?.id);
    ok('L6 nothing is written into the Section but her presses', !!kept && kept.text === '' && kept.pageSettings.builds.cards.maren.who.in === true, kept && [kept.text, kept.pageSettings.builds.cards]);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nFAMILY-TREE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nFAMILY-TREE-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
