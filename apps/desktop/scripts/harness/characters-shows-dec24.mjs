// WHAT SHOWS, FOR CHARACTERS (TRUST; Fable, Dec 24; the brief's section 3, pictures 02 and 09): on the Characters Section the Sections tab is that Section's own tools. Who the Page names and where it
// names each first; who it does not, off, with a Find; a tick lets in or takes off; A to Z; ‹ goes back to the list. The page follows, and nothing is written into the Section but her presses.
// Run (from apps/desktop): node scripts/harness/characters-shows-dec24.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const person = (id, i, text, also) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind: 'person', text, ...(also ? { fields: { alsocalled: also } } : {}) });
const CARDS = [person('maren', 0, 'Maren\nHarbourmaster of Varn.'), person('jory', 1, 'Jory'), person('hesper', 2, 'Hesper'), person('tam', 3, 'Tam Oake', 'the Grey Man'), person('wen', 4, 'Abbot Wen')];
const ONE = 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.';
const TWO = 'Nobody saw the Grey Man come in. Hesper rowed him out.';
const ON_PAGE = "[...document.querySelectorAll('[data-built-list] .wz-row')].map((r) => r.textContent.trim())";
const SHOWS = `(() => { const s = document.querySelector('.wz-sliver [data-what-shows]'); if (!s) return null; const list = (k) => [...s.querySelectorAll('[data-shows-list="' + k + '"] [data-shows-card]')].map((li) => [li.querySelector('.wz-shows-name').textContent, li.querySelector('input').checked, (li.querySelector('.wz-shows-where') || {}).textContent || '']);
  return { title: s.querySelector('.wz-shows-title').textContent, from: (s.querySelector('[data-shows-from]') || {}).selectedOptions?.[0]?.textContent || null, builds: !!s.querySelector('[data-builds]'), inCount: s.querySelector('[data-shows-count="in"]').textContent, outCount: s.querySelector('[data-shows-count="out"]').textContent, in: list('in'), out: list('out') }; })()`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const cast = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'cast')"); };
    const tick = async (card) => { await js(`document.querySelector('.wz-sliver [data-shows-card="${card}"] input')?.click(); null`); await sleep(800); };
    const set = async (sel, value) => { await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, ${J(value)}); e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); return null; })()`); await sleep(700); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: ${J(ONE)}, orderIndex: 1, pageType: 'manuscript' }, 1); mk({ id: 'ch-2', text: ${J(TWO)}, orderIndex: 2, pageType: 'manuscript' }, 2);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(CARDS)} }, 3);
      W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: '2026-04-01T00:00:00.000Z' } } } });
      W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 2, pageSettings: { name: 'The Count' } }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-cast', 'drafting'); location.hash = '#/page/cast'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-built-list]') && !document.querySelector('.wz-splash')", { label: 'the Characters page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(900);
    const first = await js(SHOWS);
    ok('S1 the Sections tab is this Section\'s tools: its name, From its Board, Builds Itself', !!first && first.title === 'Characters' && first.from === 'People' && first.builds, first);
    ok('S2 who the Page names, in order, each with where it first does; who it does not, off', !!first && first.inCount === '4' && first.outCount === '1' && J(first.in) === J([['Maren', true, 'First Named in The Ninth Berth'], ['Jory', true, 'First Named in The Ninth Berth'], ['The Grey Man', true, 'First Named in The Count'], ['Hesper', true, 'First Named in The Count']]) && J(first.out) === J([['Abbot Wen', false, '']]), first);
    await tick('jory');
    const off = [await js(ON_PAGE), (await cast())?.pageSettings?.builds?.cards?.jory?.who?.in];
    ok('S3 unticked, a name leaves the page, and the press is kept', J(off) === J([['Maren', 'The Grey Man', 'Hesper'], false]), off);
    await tick('wen');
    const on = await js(ON_PAGE);
    ok('S4 ticked, one the Page never names joins it, after those it does', J(on) === J(['Maren', 'The Grey Man', 'Hesper', 'Abbot Wen']), on);
    await set('.wz-sliver [data-shows-find]', 'zz');
    const none = await js(SHOWS);
    await set('.wz-sliver [data-shows-find]', 'abb');
    const abb = await js(SHOWS);
    ok('S5 Find narrows those not in this Page', !!none && none.out.length === 0 && !!abb && abb.out.length === 1, [none && none.out, abb && abb.out]);
    await set('.wz-sliver [data-shows-order]', 'az');
    const az = await js(ON_PAGE);
    ok('S6 A to Z orders them on the page', J(az) === J(['Abbot Wen', 'Hesper', 'Maren', 'The Grey Man']), az);
    await js("document.querySelector('.wz-sliver [data-shows-back]')?.click(); null"); await sleep(800);
    const listed = await js("[!!document.querySelector('.wz-sliver [data-what-shows]'), !!document.querySelector('.wz-sliver [data-part-row=\"cast\"] [data-builds]')]");
    ok('S7 the arrow goes back to the list, where the Section says it builds itself', J(listed) === J([false, true]), listed);
    const kept = await cast();
    ok('S8 nothing was written into the Section but her presses', !!kept && kept.text === '' && kept.pageSettings.builds.order.by === 'az' && kept.pageSettings.builds.cards.wen.who.in === true, kept && [kept.text, kept.pageSettings.builds]);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCHARACTERS-SHOWS-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nCHARACTERS-SHOWS-DEC24 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
