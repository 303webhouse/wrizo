// REFERENCES BUILDS ITSELF, ON HER PAGE (TRUST; Fable, Dec 23: tip 0 and its eight lines): an empty References Section shows the list it will go out as, read only; Edit It Yourself writes it in as her words;
// Builds Itself empties it again, asking first, with Undo. Settled when she opens it: it never comes back over her caret.
// Run (from apps/desktop): node scripts/harness/references-page-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 8;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, fields, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text: fields['src-title'], cardKind: 'source', fields });
const book = (authors, year, title) => ({ 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, 'src-publisher': 'Quay Press' });
const CARDS = [card('c-alder', book('Alder, R.', '2019', 'Tide and Ledger'), 40), card('c-brandt', book('Brandt, K.', '2021', 'Two Clocks'), 200)];
const APA = ['Alder, R. (2019). Tide and Ledger. Quay Press.', 'Brandt, K. (2021). Two Clocks. Quay Press.'];
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.width].map(Math.round).join(); })()";
const BUILT = "(() => { const b = document.querySelector('[data-built-list]'); if (!b) return null; const rows = [...b.querySelectorAll('.wz-row')]; return { rows: rows.map((r) => r.textContent.trim()), italic: rows.some((r) => [...r.querySelectorAll('*')].some((n) => getComputedStyle(n).fontStyle === 'italic')), indent: rows[0] ? getComputedStyle(rows[0]).textIndent : null, head: (b.querySelector('[data-built-head]') || {}).textContent || '' }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const stored = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
    const until = async (id, want) => { for (let i = 0; i < 20; i += 1) { if ((await stored(id)) === want) break; await sleep(250); } return stored(id); };
    const open = async (id) => {
      await js(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await app.reload();
      await app.waitFor("!!document.querySelector('.mode-pagecol') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1200);
    };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; let n = 0; const mk = (row) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + (n++) + '.000Z', origin: 'project', source: 'page', ...row });
      const doc = W.wrizoCreateProject('Two Calendars', 'academic'), bare = W.wrizoCreateProject('No Cites Yet', 'academic');
      mk({ id: 'pg-src', pageType: 'board', projectId: doc.id, text: 'Cards', boxes: ${J(CARDS)} });
      mk({ id: 'p1', projectId: doc.id, orderIndex: 0, text: 'A claim [@c-brandt]. Another [@c-alder].' }); mk({ id: 'prefs', projectId: doc.id, orderIndex: 1, text: '' });
      mk({ id: 'q1', projectId: bare.id, orderIndex: 0, text: 'No cite here.' }); mk({ id: 'qrefs', projectId: bare.id, orderIndex: 1, text: '' });
      W.wrizoPatchEntry('prefs', { pageSettings: { name: 'References', template: 'bibliography' } }); W.wrizoPatchEntry('qrefs', { pageSettings: { name: 'References', template: 'bibliography' } });
      W.wrizoDocSettings.set('p1', { styleGuide: 'apa' }); W.wrizoDocSettings.set('q1', { styleGuide: 'apa' }); W.wrizoFlushNow(); return null; })()`);
    await open('p1'); const rect = await js(PAGE);
    await open('prefs');
    const a = await js(BUILT);
    ok('P1 an empty References Section shows the list, as APA prints it, hanging and in italics, and says it builds itself', !!a && J(a.rows) === J(APA) && a.italic && a.indent !== '0px' && a.head.includes('Builds Itself'), a);
    await app.key('x'); await sleep(700);
    ok('P2 a key pressed over it writes nothing', (await stored('prefs')) === '', await stored('prefs'));
    ok('P3 the page stands where it stood', (await js(PAGE)) === rect, [rect, await js(PAGE)]);
    await js("document.querySelector('[data-built-edit]')?.click(); null"); await sleep(900);
    const written = APA.join('\n').replace('Tide and Ledger', '*Tide and Ledger*').replace('Two Clocks', '*Two Clocks*');
    const mine = await until('prefs', written);
    ok('P4 Edit It Yourself writes the list in as her words, and the page is hers to type in', mine === written && !(await js(BUILT)) && (await js("!!document.querySelector('.forward-only-editor')")), [mine, await js(BUILT)]);
    await js("document.querySelector('[data-built-back]')?.click(); null"); await sleep(500);
    const asked = await js("!!document.querySelector('.wz-delete-dialog')");
    await js("document.querySelector('.wz-delete-go')?.click(); null"); await sleep(900);
    const again = await js(BUILT);
    ok('P5 Builds Itself asks first, then empties it and shows the list again', asked && (await until('prefs', '')) === '' && !!again && J(again.rows) === J(APA), { asked, again });
    await js("document.querySelector('[data-built-undo]')?.click(); null"); await sleep(900);
    ok('P6 Undo gives her words back', (await until('prefs', written)) === written, await stored('prefs'));
    await open('qrefs');
    ok('P7 with nothing cited there is no built list, and the page is hers', !(await js(BUILT)) && (await js("!!document.querySelector('.forward-only-editor')")), await js(BUILT));
    await js("window.wrizoPatchEntry('prefs', { text: '' }); window.wrizoFlushNow(); null");
    await open('prefs');
    await js("window.wrizoPatchEntry('p1', { text: 'Only one [@c-alder].' }); window.wrizoFlushNow(); null"); await sleep(1500);
    const fresh = await js(BUILT);
    ok('P8 while it is on the screen a change in what is cited redraws it', !!fresh && J(fresh.rows) === J([APA[0]]), fresh);
  }, {});
} catch (e) { console.log('REFERENCES-PAGE VERIFY: FAIL - it stopped: ' + (e && e.message)); process.exit(1); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `REFERENCES-PAGE VERIFY: PASS - ${passed}/${EXPECTED}` : `REFERENCES-PAGE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
