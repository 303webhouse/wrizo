// REFERENCES BUILDS ITSELF, WHAT GOES OUT (TRUST; Fable, Dec 23: tip 0 and its eight lines): an empty Sources Section goes out as the list of what the Doc's Sections that go out cite, in its guide's form and
// order; nothing is written in it and nothing of it is counted. Her own words in one always win. Nothing cited: it does not go out at all.
// Run (from apps/desktop): node scripts/harness/references-built-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, fields, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text: fields['src-title'], cardKind: 'source', fields });
const book = (authors, year, title) => ({ 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, 'src-publisher': 'Quay Press' });
const CARDS = [card('c-alder', book('Alder, R.', '2019', 'Tide and Ledger'), 40), card('c-brandt', book('Brandt, K.', '2021', 'Two Clocks'), 200), card('c-ferro', book('Ferro, M.', '2014', 'What the Skippers Knew'), 360), card('c-moss', book('Moss, J.', '2016', 'Small Boats'), 520)];
const ONE = 'A claim [@c-brandt]. Another [@c-alder|p. 41].';
const TWO = 'More from the quay [@c-ferro] and [@c-alder].';
const APA = ['Alder, R. (2019). Tide and Ledger. Quay Press.', 'Brandt, K. (2021). Two Clocks. Quay Press.', 'Ferro, M. (2014). What the Skippers Knew. Quay Press.'];
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings && !!window.wrizoPublish && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; let n = 0; const mk = (row) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + (n++) + '.000Z', origin: 'project', source: 'page', ...row });
      const doc = W.wrizoCreateProject('Two Calendars', 'academic'), bare = W.wrizoCreateProject('No Cites Yet', 'academic');
      mk({ id: 'rb-src', pageType: 'board', projectId: doc.id, text: 'Cards', boxes: ${J(CARDS)} });
      mk({ id: 'r1', projectId: doc.id, orderIndex: 0, text: ${J(ONE)} }); mk({ id: 'r2', projectId: doc.id, orderIndex: 1, text: ${J(TWO)} });
      mk({ id: 'refs', projectId: doc.id, orderIndex: 2, text: '', pageSettings: { name: 'References', template: 'bibliography' } });
      mk({ id: 'n1', projectId: bare.id, orderIndex: 0, text: 'No cite here.' }); mk({ id: 'nrefs', projectId: bare.id, orderIndex: 1, text: '', pageSettings: { name: 'References', template: 'bibliography' } });
      // the making seam keeps no pageSettings: a Section's name and lens are patched on, as the app's own acts write them
      W.wrizoPatchEntry('refs', { pageSettings: { name: 'References', template: 'bibliography' } }); W.wrizoPatchEntry('nrefs', { pageSettings: { name: 'References', template: 'bibliography' } });
      W.wrizoDocSettings.set('r1', { styleGuide: 'apa' }); W.wrizoDocSettings.set('n1', { styleGuide: 'apa' }); W.wrizoFlushNow(); return null; })()`);
    const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);
    const listIn = (plain) => { const l = lines(plain); const i = l.indexOf('References'); return i < 0 ? null : l.slice(i + 1); };
    const read = () => js("(() => { const d = window.wrizoPublish.read('refs'); const p = d.parts.find((x) => x.id === 'refs'); return { txt: p.txt, words: p.words, empty: p.empty, view: p.view, all: d.parts.reduce((a, x) => a + x.words, 0) }; })()");
    const copy = (id, ids) => js(`(() => { const c = window.wrizoPublish.copy(${J(id)}, 'text', ${J(ids)}); return c ? c.plain : ''; })()`);
    const stored = (id) => js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`);
    const a = await read();
    ok('R1 an empty References Section holds what the Doc cites, in APA\'s form and order, and not what it does not cite', J(lines(a.txt)) === J(APA) && a.empty === false && a.view.includes('Tide and Ledger') && !a.view.includes('[@'), a);
    const all = await copy('refs', null);
    ok('R2 it goes out under its heading, and nothing is written into the Section', J(listIn(all)) === J(APA) && (await stored('refs')) === '', [listIn(all), await stored('refs')]);
    const some = await copy('refs', ['r2', 'refs']);
    ok('R3 with only some Sections chosen, the list holds what those cite', J(listIn(some)) === J([APA[0], APA[2]]), listIn(some));
    ok('R4 none of it is counted', a.words === 0 && a.all === 8, [a.words, a.all]);
    await js("window.wrizoPatchEntry('refs', { text: 'Her own line.' }); window.wrizoFlushNow(); null");
    const own = await copy('refs', null);
    ok('R5 her own words in it always win', J(listIn(own)) === J(['Her own line.']), listIn(own));
    await js("window.wrizoPatchEntry('refs', { text: '' }); window.wrizoFlushNow(); null");
    const none = await copy('nrefs', null);
    ok('R6 with nothing cited it does not go out at all: no bare heading', none.includes('No cite here.') && !none.includes('References'), none);
    await js("window.wrizoDocSettings.set('r1', { styleGuide: 'mla' }); window.wrizoFlushNow(); null");
    const mla = lines((await read()).txt);
    ok('R7 the form follows the guide', mla.length === 3 && mla[0] === 'Alder, R. Tide and Ledger. Quay Press, 2019.', mla);
    await js("window.wrizoDocSettings.set('r1', { styleGuide: 'ap' }); window.wrizoFlushNow(); null");
    const ap = await read();
    ok('R8 AP keeps no list: nothing is built', ap.txt.trim() === '' && ap.empty === true, ap);
    await js("window.wrizoDocSettings.set('r1', { styleGuide: 'apa' }); window.wrizoFlushNow(); null");
    const file = await js("window.wrizoPublish.page ? window.wrizoPublish.page('refs') : null");
    ok('R9 the Section\'s own file (and Download Everything) holds the list too', !!file && J(lines(file.txt)) === J(APA) && file.md.includes('*Tide and Ledger*'), file);
  }, {});
} catch (e) { console.log('REFERENCES-BUILT VERIFY: FAIL - it stopped: ' + (e && e.message)); process.exit(1); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `REFERENCES-BUILT VERIFY: PASS - ${passed}/${EXPECTED}` : `REFERENCES-BUILT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
