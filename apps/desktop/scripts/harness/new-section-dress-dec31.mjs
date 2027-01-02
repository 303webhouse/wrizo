// WHAT A SECTION ADDED TO A PAGE WEARS (Fable, Dec 31). It was born in the app's own dress, 11 points and 1.6 apart, whatever the Page wore: an APA paper's second Section was not two lines apart.
// Real presses: the New window, the Text menu's own buttons, the Sections list's +, her words. The words on the screen are measured.
//   D1  a Story in larger letters, two lines apart: the Section she adds is drawn the same before its first word and after it, and is kept so
//   D2  a Paper under APA: the same
//   D3  a row the last Section holds as its own (Section Settings) is not handed on: the new one takes the Page's
//   D4  a Section with a face of its own (a newspaper in her story) keeps it: it takes nothing from the Page
//   D5  a Page of its own, in a Project of hers, is still born in the app's dress
//   D6  and so is a loose Page beside another loose one: they are not Sections of one Page
// Run: node scripts/harness/new-section-dress-dec31.mjs   (from apps/desktop)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const BORN = () => ev("({ plateau: 14, flux: 13 })[document.documentElement.getAttribute('data-theme')] ?? 12");   // what a new Page is born at (store/pageDefaults.ts)
    const until = async (js, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(120); } return false; };
    const at = async (find) => ev(`(() => { const e = ${find}; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width > 2 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
    const tap = async (p, wait) => { if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const press = async (sel, wait = 700) => tap(await at(`[...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length)`), wait);
    const named = async (word, wait = 500) => tap(await at(`[...document.querySelectorAll('.wz-sliver-panel button')].find((e) => e.getClientRects().length && (e.getAttribute('aria-label') || e.title || e.textContent || '').trim().startsWith(${JSON.stringify(word)}))`), wait);
    const LOOK = "(() => { for (const ed of document.querySelectorAll('.forward-only-editor')) { const r = ed.getBoundingClientRect(); if (r.left < 0 || r.width < 50) continue; const s = getComputedStyle(ed.querySelector('.wz-row') || ed); return [s.fontFamily.slice(0, 24), s.fontSize, s.lineHeight]; } return null; })()";
    const KEPT = "(() => { window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)); const d = (e) => { const s = e?.pageSettings || {}; return { size: s.size ?? null, line: s.lineSpacing ?? null, margins: s.margins ?? null, face: s.face?.name ?? null, name: s.name ?? null }; }; return es.slice(0, 2).map(d); })()";
    await app.emulateDpr(1, 1536, 864);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d);
      W.wrizoCreateJournalPage({ id: 'nd-1', text: 'The water had been in the kitchen.', projectId: p.id ?? p, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoFlushNow(); W.wrizoTheme.set('machina'); return null; })()`);
    const begin = async (tile, words) => {
      await ev("location.hash = '#/page/nd-1'; null"); await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }); await sleep(900);
      await ev("if (!document.querySelector('[data-new=\"window\"]')) document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900);
      await press('[data-new="window"]'); await until("!!document.querySelector('[data-new-window]')");
      await press(`[data-new-tile="${tile}"]`, 1500);
      await press('.forward-only-editor', 400); await app.typeKeys(words); await sleep(1200);
      await app.mouseMove(700, 300); await app.mouseMove(760, 220); await sleep(700);
      await ev("window.wrizoOpenMenuAt('text'); null"); await sleep(1000);
    };
    const add = async (name, words) => {
      const first = await ev(LOOK);
      await ev("window.wrizoOpenMenuAt('sections'); null"); await sleep(900);
      await press('[data-parts-new]', 1000); await app.typeKeys(name); await app.key('Enter'); await sleep(900);
      const before = await ev(LOOK);
      await press('.forward-only-editor', 400); await app.typeKeys(words); await sleep(1300);
      return { first, before, after: await ev(LOOK), kept: await ev(KEPT) };
    };

    await begin('story', 'The ferry came in late. ');
    const born = await ev(KEPT), plain = await ev(LOOK);
    // SUCCESSOR (Nick, Jan 2, 2027, 12:02 am: "Yes" to new Pages at 14 points in Arbor, 13 in Flux, 12 in Machina, Nomad and Fugue, a line as long as Word's; it was 11 in every theme). The old line, verbatim:
    //> ok('D5 a Page of its own is born in the app\'s dress', born[0].size === 11 && born[0].line === 1.6 && born[0].face === null, born[0]);
    ok('D5 a Page of its own is born in the app\'s dress', born[0].size === await BORN() && born[0].line === 1.6 && born[0].face === null, born[0]);
    await named('Larger'); await named('Larger'); await named('Line Spacing 2');
    const a = await add('Lamplight', 'The lamp went out twice. ');
    ok('D1 the Section added to a Page in larger letters, two lines apart, is drawn the same before its first word and after it, and kept so', !same(a.first, plain) && same(a.before, a.first) && same(a.after, a.first) && a.kept[0].name === 'Lamplight' && a.kept[0].size === a.kept[1].size && a.kept[0].line === 2 && a.kept[1].line === 2, { plain, ...a });

    await begin('paper', 'The tides have been measured since 1811. ');
    await named('Style Guide', 900); await named('APA', 900);
    const b = await add('Method', 'Two observers read the gauge each day. ');
    ok('D2 a Paper under APA: the Section added is two lines apart as the first is', !same(b.first, plain) && same(b.before, b.first) && same(b.after, b.first) && b.kept[0].line === b.kept[1].line && b.kept[0].line >= 2 && b.kept[0].size === b.kept[1].size, b);

    const c = await ev(`(() => { const W = window, now = new Date().toISOString(), set = W.wrizoCreateBinder('The Ledger', 'book'), id = set.id ?? set; const base = { margins: 'narrow', lineSpacing: 1.5, pageNumbers: { on: true, placement: 'top-right' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size: 13 };
      W.wrizoCreateJournalPage({ id: 'nd-a', text: 'One.', projectId: id, origin: 'project', source: 'page', pageType: 'manuscript', orderIndex: 0, createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry('nd-a', { pageSettings: base });
      W.wrizoCreateJournalPage({ id: 'nd-b', text: 'Two.', projectId: id, origin: 'project', source: 'page', pageType: 'manuscript', orderIndex: 1, createdAt: '2026-04-03T00:00:00.000Z' }); W.wrizoPatchEntry('nd-b', { pageSettings: { ...base, margins: 'wide', own: { margins: now } } }); W.wrizoFlushNow();
      const P = W.wrizoParts; if (!P?.newPart) return null; const plain = P.newPart(id, {}), paper = P.newPart(id, { template: 'newspaper' }); W.wrizoFlushNow();
      const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'), s = (x) => { const e = es.find((y) => y.id === x)?.pageSettings || {}; return { size: e.size ?? null, line: e.lineSpacing ?? null, margins: e.margins ?? null, numbers: e.pageNumbers?.on ?? null, own: e.own ?? null }; }; return { plain: s(plain), paper: s(paper) }; })()`);
    ok('D3 the last Section\'s own margins are not handed on; the Page\'s rows and size are', !!c && same(c.plain, { size: 13, line: 1.5, margins: 'narrow', numbers: true, own: null }), c);
    // SUCCESSOR (Nick, Jan 2, 2027, 12:02 am: "Yes" to new Pages at 14 points in Arbor, 13 in Flux, 12 in Machina, Nomad and Fugue, a line as long as Word's; it was 11 in every theme). The old line, verbatim:
    //> ok('D4 a newspaper in her story takes nothing from the Page', !!c && c.paper.size === 11 && c.paper.margins === 'normal', c?.paper);
    ok('D4 a newspaper in her story takes nothing from the Page', !!c && c.paper.size === await BORN() && c.paper.margins === 'normal', c?.paper);

    // a Drawer's own set holds loose Pages, each a Page of its own: a new one there takes nothing from its neighbor
    const set = await ev("(() => { const W = window, d = W.wrizoCreateDrawer('Odds'); const r = W.wrizoParts.autoSet(d.id ?? d); const id = typeof r === 'string' ? r : r?.id; W.wrizoCreateJournalPage({ id: 'nd-l', text: 'A loose one.', projectId: id, origin: 'project', source: 'page', createdAt: '2026-04-04T00:00:00.000Z' }); W.wrizoPatchEntry('nd-l', { pageSettings: { margins: 'wide', lineSpacing: 2, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size: 16 } }); W.wrizoFlushNow(); return id ?? null; })()");
    await ev(`location.hash = '#/page/new?binder=${set}'; null`); await sleep(1500);
    await press('.forward-only-editor', 400); await app.typeKeys('A second loose one. '); await sleep(1300);
    const d = (await ev(KEPT))[0];
    // SUCCESSOR (Nick, Jan 2, 2027, 12:02 am: "Yes" to new Pages at 14 points in Arbor, 13 in Flux, 12 in Machina, Nomad and Fugue, a line as long as Word's; it was 11 in every theme). The old line, verbatim:
    //> ok('D6 a loose Page made beside another in a Project takes nothing from its neighbor', !!set && d.size === 11 && d.line === 1.6 && d.margins === 'normal', { set, d });
    ok('D6 a loose Page made beside another in a Project takes nothing from its neighbor', !!set && d.size === await BORN() && d.line === 1.6 && d.margins === 'normal', { set, d });
  });
} catch (e) {
  n += 1; bad += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 900));
}
console.log(bad ? `NEW-SECTION-DRESS-DEC31 VERIFY: FAIL - ${bad}/${n}` : `NEW-SECTION-DRESS-DEC31 VERIFY: PASS (${n} checks)`);
process.exit(bad ? 1 : 0);
