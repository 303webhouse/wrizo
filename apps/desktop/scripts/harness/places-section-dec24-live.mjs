// PLACES AS A SECTION, ON THE SCREEN (TRUST; Fable, Dec 24: next-wave part 2): Special Sections offers Places, at the back; its page shows the places her words name, the names alone; What Shows has the
// three presses, and Also Called and her line come in by theirs. Run (from apps/desktop): node scripts/harness/places-section-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, i, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 0.2, y: 0.1 + i * 0.1, w: 0.1, h: 0.05, z: i + 1, cardKind, text, ...extra });
const boxes = [
  card('varn', 0, 'studio-place', 'Varn\nThe harbour town on the salt road.', { fields: { condition: 'ruined', alsocalled: 'the Berths' } }),
  card('abbey', 1, 'studio-place', 'Glass Abbey\nKeeps the ledger.', { fields: { weather: 'fog' } }),
  card('fen', 2, 'studio-place', 'Fen End'),
  card('maren', 3, 'person', 'Maren'),
];
const PAGE = "(() => { const b = document.querySelector('[data-built-list]'); return b ? [...b.querySelectorAll('.wz-row')].map((r) => r.textContent.trim()) : null; })()";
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
      mk({ id: 'ch-1', text: 'Maren sailed from the Berths to Glass Abbey.', orderIndex: 0, pageType: 'manuscript' }, 0);
      mk({ id: 'sites', pageType: 'board', text: 'Places', boxes: ${J(boxes)} }, 1);
      W.wrizoPatchEntry('ch-1', { orderIndex: 0 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); location.hash = '#/page/ch-1'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-doc-menu-item="special"]');
    const offer = await js("(document.querySelector('[data-doc-menu] [data-world-pick=\"places\"]') || {}).textContent || null");
    ok('L1 Special Sections offers Places, with its count', offer === 'Places3 Places', offer);
    await press('[data-doc-menu] [data-world-pick="places"]');
    const made = (await stored()).find((e) => e.pageSettings?.builds?.kind === 'places');
    ok('L2 the Section stands at the back and says it builds itself', !!made && made.orderIndex > 0 && !!(await js(`!!document.querySelector('.wz-sliver [data-part-row="${made?.id}"] [data-builds]')`)), made && [made.orderIndex, made.pageSettings?.name]);
    if (made) { await js(`localStorage.setItem('wrizo-mode-page-${made.id}', 'drafting'); location.hash = '#/page/${made.id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('[data-built-list]')", { label: 'the places page', timeout: 25000 }).catch(() => {}); await sleep(1300); }
    const first = await js(PAGE);
    ok('L3 its page shows the places her words name, the names alone', J(first) === J(['The Berths', 'Glass Abbey']), first);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    const presses = await js("[...document.querySelectorAll('.wz-sliver [data-shows-press]')].map((b) => b.textContent)");
    ok('L4 What Shows has three presses: Lines, Pictures, Also Called', J(presses) === J(['Lines', 'Pictures', 'Also Called']), presses);
    await press('.wz-sliver [data-shows-press="line"]');
    const lines = await js(PAGE);
    ok('L5 Lines lets her lines in, and no other word of the Cards', !!lines && lines.includes('The harbour town on the salt road.') && lines.includes('Keeps the ledger.') && !/ruined|fog/.test(lines.join(' ')), lines);
    const kept = (await stored()).find((e) => e.id === made?.id);
    ok('L6 nothing is written into the Section but her presses', !!kept && kept.text === '' && kept.pageSettings.builds.cards.abbey.held.line.mine === 'Keeps the ledger.', kept && [kept.text, kept.pageSettings.builds.cards]);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nPLACES-SECTION-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPLACES-SECTION-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
