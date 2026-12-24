// HER WORLD ON HER PAGE, TIP 2, ON THE SCREEN (TRUST; Fable, Dec 24; the brief's section 3): Special Sections has "From Your World", Characters goes to the front and says Builds Itself, and its page
// shows each name the other Sections say, centred, and no other word of her Cards. The page neither moves nor writes. Run (from apps/desktop): node scripts/harness/characters-dec24-live.mjs
// (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const person = (id, i, text, also) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind: 'person', text, ...(also ? { fields: { alsocalled: also } } : {}) });
const CARDS = [person('maren', 0, 'Maren\nHarbourmaster of Varn. She drowned Tam.'), person('jory', 1, 'Jory'), person('hesper', 2, 'Hesper'), person('tam', 3, 'Tam Oake', 'the Grey Man'), person('wen', 4, 'Abbot Wen')];
const ONE = 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.';
const TWO = 'Nobody saw the Grey Man come in. Hesper rowed him out.';
const NAMES = ['Maren', 'Jory', 'The Grey Man', 'Hesper'];
const PAGE = "(() => { const r = document.querySelector('.mode-pagecol')?.getBoundingClientRect(); return r ? [r.left, r.top, r.width].map(Math.round).join(' ') : null; })()";
const BUILT = "(() => { const b = document.querySelector('[data-built-list]'); if (!b) return null; const rows = [...b.querySelectorAll('.wz-row')]; return { title: (b.querySelector('[data-built-title]') || {}).textContent || null, rows: rows.map((r) => r.textContent.trim()), centred: rows.length > 0 && rows.every((r) => getComputedStyle(r.querySelector('p,div,span') || r).textAlign === 'center'), all: b.textContent }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const entries = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')"); };
    const cast = async () => (await entries()).find((e) => e.pageSettings && e.pageSettings.builds);
    const open = async (id) => { await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.mode-pagecol') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1300); };
    const sections = async () => {
      if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
      await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(600);
    };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'ch-1', text: ${J(ONE)}, orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-2', text: ${J(TWO)}, orderIndex: 1, pageType: 'manuscript' }, 1);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(CARDS)} }, 2);
      W.wrizoPatchEntry('ch-1', { orderIndex: 0 }); W.wrizoPatchEntry('ch-2', { orderIndex: 1 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    await open('ch-1'); const rect = await js(PAGE);
    await sections();
    await js("document.querySelector('.wz-sliver [data-doc-menu-item=\"special\"]')?.click(); null"); await sleep(600);
    const offer = await js("(() => { const h = document.querySelector('[data-doc-menu] [data-world-head]'), b = document.querySelector('[data-doc-menu] [data-world-pick=\"characters\"]'); return [h ? h.textContent.trim() : null, b ? b.textContent.trim() : null]; })()");
    ok('L1 Special Sections offers From Your World: Characters, with its count', J(offer) === J(['From Your World', 'Characters5 People']), offer);
    await js("document.querySelector('[data-doc-menu] [data-world-pick=\"characters\"]')?.click(); null"); await sleep(1200);
    const made = await cast();
    const row = made ? await js(`(() => { const r = document.querySelector('.wz-sliver [data-part-row="${made.id}"]'); return r ? [r.querySelector('.reorg-parts-num').textContent.trim(), r.querySelector('.reorg-parts-name').textContent.trim(), !!r.querySelector('[data-builds]')] : null; })()`) : null;
    ok('L2 the Section is added at the front, named Characters, and its row says it builds itself', J(row) === J(['1', 'Characters', true]), [row, made && made.pageSettings]);
    if (made) await open(made.id);
    const built = made ? await js(BUILT) : null;
    ok('L3 its page shows the names the other Sections say, each as written, in the order they first appear, centred, under the Section\'s name', !!built && built.title === 'Characters' && J(built.rows) === J(NAMES) && built.centred, built);
    ok('L4 and no other word of her Cards, nor anyone not named', !!built && !/drowned|Harbourmaster|Tam Oake|Abbot/.test(built.all), built && built.all);
    ok('L5 the page stands where a written Section stands', (await js(PAGE)) === rect, [rect, await js(PAGE)]);
    await app.key('x'); await sleep(700);
    ok('L6 a key pressed over it writes nothing', !!made && (await cast()).text === '', made && (await cast()).text);
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="publish"]\')?.click(); null'); await sleep(1800);
    const out = await js("(document.querySelector('.reorg-pub') || {}).textContent || ''");
    ok('L7 Publish carries the names and nothing else of the Cards', NAMES.every((n) => out.includes(n)) && !/drowned|Tam Oake|Abbot/.test(out), out.slice(0, 400));
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(900);
    await js("document.querySelector('[data-built-edit]')?.click(); null"); await sleep(1200);
    const mine = await cast();
    ok('L8 Edit It Yourself makes exactly what showed her words, and marks that she took it over', !!mine && mine.text === NAMES.map((n) => '>< ' + n).join('\n') && mine.pageSettings.builds.own.v === true && !!(await js("!!document.querySelector('[data-built-back]')")), mine && [mine.text, mine.pageSettings.builds]);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCHARACTERS-DEC24-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCHARACTERS-DEC24-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
