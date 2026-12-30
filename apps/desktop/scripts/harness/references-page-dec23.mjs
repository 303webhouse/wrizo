// REFERENCES BUILDS ITSELF, ON HER PAGE (TRUST; Fable, Dec 23: tip 0 and its eight lines): an empty References Section shows the list it will go out as, read only; Edit It Yourself writes it in as her words;
// Builds Itself empties it again, asking first, with Undo. Settled when she opens it: it never comes back over her caret.
// Run (from apps/desktop): node scripts/harness/references-page-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 14;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, fields, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text: fields['src-title'], cardKind: 'source', fields });
const book = (authors, year, title) => ({ 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, 'src-publisher': 'Quay Press' });
const CARDS = [card('c-alder', book('Alder, R.', '2019', 'Tide and Ledger'), 40), card('c-brandt', book('Brandt, K.', '2021', 'Two Clocks'), 200)];
const APA = ['Alder, R. (2019). Tide and Ledger. Quay Press.', 'Brandt, K. (2021). Two Clocks. Quay Press.'];
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.width].map(Math.round).join(); })()";
const BUILT = "(() => { const b = document.querySelector('[data-built-list]'); if (!b) return null; const rows = [...b.querySelectorAll('.wz-row')]; return { rows: rows.map((r) => r.textContent.trim()), italic: rows.some((r) => [...r.querySelectorAll('*')].some((n) => getComputedStyle(n).fontStyle === 'italic')), indent: rows[0] ? getComputedStyle(rows[0]).textIndent : null, head: (b.querySelector('[data-built-head]') || {}).textContent || '' }; })()";
const FIRST = "(() => { const root = document.querySelector('[data-built-list]') || [...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure')); const r = root && root.querySelector('.wz-row'); if (!r) return null; const c = getComputedStyle(r), b = r.getBoundingClientRect(); return { face: c.fontFamily, size: c.fontSize, line: c.lineHeight, at: [Math.round(b.left), Math.round(b.top), Math.round(b.width)] }; })()";
const OVER = "(() => { const list = document.querySelector('[data-built-list]'); if (!list) return null; const over = []; for (const r of list.querySelectorAll('.wz-row')) { const b = r.getBoundingClientRect(); for (const x of [b.left + 8, b.left + b.width / 2, b.right - 8]) for (const y of [b.top + 6, b.bottom - 12]) { const e = document.elementFromPoint(x, y); if (e && !list.contains(e) && !e.contains(list)) over.push((e.textContent || e.className || e.tagName).toString().slice(0, 30)); } } return [...new Set(over)]; })()";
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
    const over = await js(OVER), built = await js(FIRST);
    ok('P9 nothing lies over the list: the empty Page\'s offers stand aside', !!over && over.length === 0, over);
    ok('P10 Import References has its place in the list\'s own head', await js("!!document.querySelector('[data-built-head] [data-built-import]')"), await js("(document.querySelector('[data-built-head]') || {}).textContent || null"));
    // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish): read in Revise.
    await js("document.querySelector('[data-mode-key=\"revise\"]')?.click(); null"); await sleep(1200);
    const hands = await js("(() => { const of = (e) => { if (!e) return null; const c = getComputedStyle(e); return [c.fontSize, c.color, Math.round(e.getBoundingClientRect().height)]; }; return { head: of(document.querySelector('[data-built-head] [data-built-edit]')), end: of(document.querySelector('.reorg-part-foot-end')), foot: (document.querySelector('.reorg-part-foot') || {}).textContent || null }; })()");
    await js("document.querySelector('[data-mode-key=\"draft\"]')?.click(); null"); await sleep(900);
    ok('P12 the head is the hand of "end of Section 2": its size', !!hands.head && !!hands.end && hands.head[0] === hands.end[0], hands);
    ok('P13 the page\'s foot names the Section before with no cite code in it', !!hands.foot && hands.foot.includes('A claim') && !hands.foot.includes('[@'), hands.foot);
    await js("document.querySelector('[data-built-edit]')?.click(); null"); await sleep(900);
    const written0 = await js(FIRST);
    ok('P11 the list stands where the written one does, in the same face, size and line', !!built && !!written0 && built.face === written0.face && built.size === written0.size && built.line === written0.line && Math.abs(built.at[0] - written0.at[0]) <= 1 && Math.abs(built.at[1] - written0.at[1]) <= 1 && Math.abs(built.at[2] - written0.at[2]) <= 1, { built, written: written0 });
    const written = APA.join('\n').replace('Tide and Ledger', '*Tide and Ledger*').replace('Two Clocks', '*Two Clocks*');
    const mine = await until('prefs', written);
    ok('P4 Edit It Yourself writes the list in as her words, and the page is hers to type in', mine === written && !(await js(BUILT)) && (await js("!!document.querySelector('.forward-only-editor')")), [mine, await js(BUILT)]);
    await js("document.querySelector('[data-built-back]')?.click(); null"); await sleep(500);
    const asked = await js("(document.querySelector('.wz-delete-go') || {}).textContent || null");
    await js("document.querySelector('.wz-delete-go')?.click(); null"); await sleep(900);
    const again = await js(BUILT);
    ok('P5 Builds Itself asks first, with Replace, then empties it and shows the list again', asked === 'Replace' && (await until('prefs', '')) === '' && !!again && J(again.rows) === J(APA), { asked, again });
    await js("document.querySelector('[data-built-undo]')?.click(); null"); await sleep(900);
    ok('P6 Undo gives her words back', (await until('prefs', written)) === written, await stored('prefs'));
    await open('qrefs');
    ok('P7 with nothing cited there is no built list, and the page is hers', !(await js(BUILT)) && (await js("!!document.querySelector('.forward-only-editor')")), await js(BUILT));
    await js("window.wrizoPatchEntry('prefs', { text: '' }); window.wrizoFlushNow(); null");
    await open('prefs');
    await js("window.wrizoPatchEntry('p1', { text: 'Only one [@c-alder].' }); window.wrizoFlushNow(); null"); await sleep(1500);
    const fresh = await js(BUILT);
    ok('P8 while it is on the screen a change in what is cited redraws it', !!fresh && J(fresh.rows) === J([APA[0]]), fresh);
    await app.emulateDpr(1, 2560, 1250); await open('prefs');
    // the size variables are written as the page mounts: read them only once they are there
    await app.waitFor("getComputedStyle(document.documentElement).getPropertyValue('--wz-t').trim() !== '' && getComputedStyle(document.documentElement).getPropertyValue('--wz-k').trim() !== ''", { label: 'the size variables', timeout: 10000 }).catch(() => {}); await sleep(600);
    // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish): read in Revise.
    await js("document.querySelector('[data-mode-key=\"revise\"]')?.click(); null"); await sleep(1200);
    const wide = await js("(() => { const of = (q) => { const e = document.querySelector(q); return e ? getComputedStyle(e).fontSize : null; }; return [of('[data-built-head] [data-built-edit]'), of('.reorg-part-foot-end')]; })()");
    await js("document.querySelector('[data-mode-key=\"draft\"]')?.click(); null"); await sleep(900);
    const why = await js("(() => { const h = document.querySelector('[data-built-head]'), s = getComputedStyle(document.documentElement); const rules = []; for (const ss of document.styleSheets) { try { for (const r of ss.cssRules) if (r.selectorText && r.selectorText.includes('wz-built-head, .wz-built-back)')) rules.push(r.cssText.slice(0, 200)); } catch (e) {} } return { theme: document.documentElement.getAttribute('data-theme'), k: s.getPropertyValue('--wz-k'), t: s.getPropertyValue('--wz-t'), head: h ? getComputedStyle(h).fontSize : null, inline: h ? h.parentElement.getAttribute('style') : null, rules }; })()");
    ok('P14 at 2560 too the head is the size of "end of Section 2"', !!wide[0] && wide[0] === wide[1], { wide, why });
  }, {});
} catch (e) { console.log('REFERENCES-PAGE VERIFY: FAIL - it stopped: ' + (e && e.message)); process.exit(1); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `REFERENCES-PAGE VERIFY: PASS - ${passed}/${EXPECTED}` : `REFERENCES-PAGE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
