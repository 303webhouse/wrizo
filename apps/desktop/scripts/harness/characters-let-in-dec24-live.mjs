// WHAT SHE LETS IN, ON THE SCREEN (TRUST; Fable, Dec 24; the brief's sections 1 to 3 and pictures 03 and 04): the presses, one person's ▾, her own words held on the page, Card Changed with Take It, and
// the Bio as a Section of its own. Run (from apps/desktop): node scripts/harness/characters-let-in-dec24-live.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, i, cardKind, text, fields) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind, text, ...(fields ? { fields } : {}) });
const cards = (line) => [card('maren', 0, 'person', `Maren\n${line}`, { born: '1042 AR', house: { e: 'ppl', b: 'oake' }, bio: { e: 'bio-maren' } }), card('jory', 1, 'person', 'Jory\nSails the salt barges.'), card('oake', 2, 'house', 'Oake')];
const BIO = 'Maren kept the tide book for nine years before anyone read it.';
const ONE = 'The water was in the kitchen. Maren found the tide book. "Move the hook," said Jory.';
const PAGE = "(() => { const b = document.querySelector('[data-built-list]'); if (!b) return null; return [...b.querySelectorAll('.wz-row')].map((r) => r.textContent.trim()); })()";
const BOLD = "(() => [...document.querySelectorAll('[data-built-list] .wz-row strong, [data-built-list] .wz-row b')].map((e) => e.textContent))()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const entries = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')"); };
    const press = async (sel) => { await js(`document.querySelector(${J(sel)})?.click(); null`); await sleep(900); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: ${J(ONE)}, orderIndex: 1, pageType: 'manuscript' }, 1);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(cards('Harbourmaster of Varn. She drowned Tam.'))} }, 2);
      W.wrizoCreateJournalPage({ id: 'bio-maren', text: ${J(BIO)}, createdAt: '2026-04-01T00:00:09.000Z', source: 'page', origin: 'loose' });
      W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: '2026-04-01T00:00:00.000Z' } } } });
      W.wrizoPatchEntry('ch-1', { orderIndex: 1, pageSettings: { name: 'The Ninth Berth' } }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-cast', 'drafting'); location.hash = '#/page/cast'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-built-list]') && !document.querySelector('.wz-splash')", { label: 'the Characters page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    const offered = await js("[...document.querySelectorAll('.wz-sliver [data-shows-press]')].map((b) => [b.textContent, b.getAttribute('aria-pressed')])");
    // SUPERSEDED (Dec 24: the Portraits press is built). The old line, verbatim:
    // ok('V1 What Shows offers the five presses, none pressed', J(offered) === J([['Lines', 'false'], ['Houses', 'false'], ['Born', 'false'], ['Also Called', 'false'], ['Full Names', 'false']]), offered);
    ok('V1 [successor: and Portraits] What Shows offers the six presses, none pressed', J(offered) === J([['Lines', 'false'], ['Portraits', 'false'], ['Houses', 'false'], ['Born', 'false'], ['Also Called', 'false'], ['Full Names', 'false']]), offered);
    await press('.wz-sliver [data-shows-press="line"]');
    const lines = [await js(PAGE), await js(BOLD), await js("document.querySelector('.wz-sliver [data-shows-press=\"line\"]').getAttribute('aria-pressed')")];
    ok('V2 Lines lets each one\'s line in, at the left, the names in bold', J(lines[0]) === J(['Maren', 'Harbourmaster of Varn. She drowned Tam.', 'Jory', 'Sails the salt barges.']) && J(lines[1]) === J(['Maren', 'Jory']) && lines[2] === 'true', lines);
    await press('.wz-sliver [data-shows-card="maren"] [data-shows-more]');
    await js("(() => { const t = document.querySelector('.wz-sliver [data-shows-card=\"maren\"] textarea[data-shows-held=\"line\"]'); if (!t) return null; t.focus(); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, 'Harbourmaster of Varn.'); t.dispatchEvent(new Event('input', { bubbles: true })); t.blur(); return null; })()"); await sleep(900);
    const trimmed = await js(PAGE);
    ok('V3 she trims it there, and the page says what she left', J(trimmed) === J(['Maren', 'Harbourmaster of Varn.', 'Jory', 'Sails the salt barges.']), trimmed);
    await js(`window.wrizoPatchEntry('ppl', { boxes: ${J(cards('Harbourmaster of Varn. She drowned Tam. She poisoned the well.'))} }); window.wrizoFlushNow(); null`); await sleep(1200);
    const after = [await js(PAGE), await js("!!document.querySelector('.wz-sliver [data-shows-card=\"maren\"] [data-shows-changed]')"), await js("(document.querySelector('.wz-sliver [data-shows-card=\"maren\"] [data-shows-now=\"line\"]') || {}).textContent || null")];
    ok('V4 the Card changes: the page does not, and her row says Card Changed and shows what it says now', J(after[0]) === J(trimmed) && after[1] === true && (after[2] || '').includes('poisoned'), after);
    await press('.wz-sliver [data-shows-card="maren"] [data-shows-take="line"]');
    const taken = await js(PAGE);
    ok('V5 Take It takes it', !!taken && taken[1].includes('poisoned') && !(await js("!!document.querySelector('.wz-sliver [data-shows-changed]')")), taken);
    await press('.wz-sliver [data-shows-card="maren"] [data-shows-one="born"]');
    const born = await js(PAGE);
    ok('V6 her ▾ lets one thing in for her alone', !!born && born.filter((l) => l.startsWith('Born')).join() === 'Born 1042 AR' && born[1] === 'Born 1042 AR', born);
    await press('.wz-sliver [data-shows-card="maren"] [data-shows-add-bio]'); await sleep(800);
    const all = await entries(), bio = all.find((e) => e.projectId && e.id !== 'bio-maren' && e.text === BIO);
    ok('V7 the Bio becomes a Section of its own after Characters, a copy of her words', !!bio && !bio.pageSettings?.builds && bio.pageSettings?.name === 'Maren' && bio.orderIndex > 0 && bio.orderIndex < all.find((e) => e.id === 'ch-1').orderIndex, bio && [bio.pageSettings, bio.orderIndex]);
    const kept = all.find((e) => e.id === 'cast');
    ok('V8 nothing is written into the Section: her presses and her own words are kept beside it', !!kept && kept.text === '' && kept.pageSettings.builds.cards.maren.held.line.mine.includes('poisoned') && kept.pageSettings.builds.cards.maren.show.born.on === true, kept && kept.pageSettings.builds.cards);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCHARACTERS-LET-IN-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCHARACTERS-LET-IN-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
