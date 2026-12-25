// NO COUNT OVER A SECTION THAT BUILDS ITSELF (TRUST; Fable, Dec 24, 7:31 am, from Nomad's walk: it read "0 words ·" with nothing after the dot: show nothing there). Its page holds no words of hers, so no
// count of them stands under it, in any theme; a written Section counts as before; and the page stands where it stood. Run (from apps/desktop): node scripts/harness/built-count-dec24.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = ['machina', 'nomad', 'plateau', 'flux'];
const EXPECTED = THEMES.length * 3;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const CARDS = [{ id: 'maren', kind: 'text', x: 40, y: 40, w: 240, h: 100, z: 1, cardKind: 'person', text: 'Maren' }];
// (Fable, Dec 24, 8:58 am: Machina's count is drawn by its Run, not in the lane, so the lines below were reading an empty place there)
const LANE = "[...document.querySelectorAll('.desk-frame-instrument, .machina-run')].map((e) => e.textContent).join(' ').trim()";
const PAGE = "(() => { const r = document.querySelector('.mode-pagecol')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width].map(Math.round).join(' ') : null; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const open = async (id) => { await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.mode-pagecol') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1600); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: 'Maren found the tide book and read it twice.', orderIndex: 1, pageType: 'manuscript' }, 1);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(CARDS)} }, 2);
      W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: '2026-04-01T00:00:00.000Z' } } } });
      W.wrizoPatchEntry('ch-1', { orderIndex: 1 }); W.wrizoFlushNow(); return true; })()`);
    for (const theme of THEMES) {
      await js(`window.wrizoTheme.set(${J(theme)}); null`);
      await open('ch-1');
      const written = await js(LANE), rect = await js(PAGE);
      await open('cast');
      const built = await js(LANE), there = await js(PAGE);
      ok(`W ${theme}: a written Section counts as before`, /\d/.test(written), written);
      ok(`B ${theme}: nothing is counted under a Section that builds itself`, !/\d|word|·/i.test(built) && !!(await js("!!document.querySelector('[data-built-list]')")), built);
      ok(`R ${theme}: its page stands where a written Section stands`, there === rect, [rect, there]);
    }
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nBUILT-COUNT-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nBUILT-COUNT-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
