// CITE, STEP 6: THE BUTTON (TRUST; Fable, Dec 23, 10:24 am; the Wrizors' pictures menus-r2-09): a Paper's Sources tab lists her Source Cards, Cited (with how many times, across the Page's Sections) and
// Not Cited Yet, with Cite on each. A press puts the cite where her caret is. Sources are the whole Project's. Run (from apps/desktop): node scripts/harness/cite-button-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 17;   // C2b at two widths (Dec 26)
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const card = (id, fields, text, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text, cardKind: 'source', fields });
const book = (authors, year, title, publisher) => ({ 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, ...(publisher ? { 'src-publisher': publisher } : {}) });
const CARDS = [card('c-alder', book('Alder, R.', '2019', 'Tide and Ledger', 'Varn University Press'), 'Tide and Ledger', 40),
  card('c-brandt', { 'src-type': 'Article', 'src-authors': 'Brandt, K.; Oyelaran, T.', 'src-year': '2021', 'src-title': 'Two Clocks', 'src-container': 'Varn Historical Review' }, 'Two Clocks', 200),
  card('c-ferro', book('Ferro, M.', '2014', 'What the Skippers Knew'), 'What the Skippers Knew', 360),
  card('c-moss', book('Moss, J.', '2016', 'Small Boats in Winter', 'Quay Press'), 'Small Boats in Winter', 520)];
const OTHER = [card('c-other', book('Elsewhere, E.', '2000', 'Another Project', 'P'), 'Another Project', 40)];
const ONE = 'The harbour keeps two calendars [@c-alder]. The working one is not written down.';
const TWO = 'As before [@c-alder|p. 88] and [@c-brandt].';
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); })()";
const LIST = "(() => { const root = document.querySelector('[data-cite-sources]'); if (!root) return null; const rows = (which) => [...root.querySelectorAll(`[data-cite-list=\"${which}\"] [data-source-card]`)].map((r) => [r.dataset.sourceCard, (r.querySelector('[data-cite-who]') || {}).textContent, (r.querySelector('[data-cite-count]') || {}).textContent || '', (r.querySelector('[data-cite-check]') || {}).textContent || '']); return { cited: rows('cited'), not: rows('not') }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const textOf = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
    // a save follows her act by a moment: wait for the words the check names, then say what is there
    const until = async (want) => { for (let i = 0; i < 24; i += 1) { if ((await textOf('cb')) === want) break; await sleep(250); } return textOf('cb'); };
    let tapped = null;
    const press = async (sel) => {
      // SUCCESSOR (CHAT 1, Dec 23; L110's one pointer rule): a row's acts are not drawn until the pointer is on the row, so it goes there first
      const row = await js(`(() => { const b = document.querySelector(${J(sel)}); const r0 = b && b.closest('.wz-cite-row'); if (!r0) return null; r0.scrollIntoView({ block: 'nearest' }); const r = r0.getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; })()`);
      if (row) { await app.mouseMove(row[0], row[1]); await sleep(300); }
      const at = await js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      if (!at) return false;
      await app.mouseMove(at[0], at[1]); await sleep(400);
      await js("(() => { window.__clicks = []; if (!window.__tap) { window.__tap = 1; document.addEventListener('click', (e) => window.__clicks.push(String(e.target.className && e.target.className.baseVal === undefined ? e.target.className : e.target.tagName) + (getSelection().isCollapsed ? '' : ' (selection)')), true); } return null; })()");
      const under = await js(`(() => { const e = document.elementFromPoint(${at[0]}, ${at[1]}); return e ? e.tagName + '.' + (e.getAttribute('class') || '') : null; })()`);
      await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(900);
      tapped = { at: at.map(Math.round), under, clicks: await js('window.__clicks') };
      return true;
    };
    const caretTo = (n) => js(`(() => { const ed = ${LIVE}; ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let at = 0, t; while ((t = w.nextNode())) { if (at + t.data.length >= ${n}) { getSelection().setBaseAndExtent(t, ${n} - at, t, ${n} - at); return true; } at += t.data.length; } return false; })()`);
    const open = async (id, mode = 'drafting') => {
      await js(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); location.hash = '#/page/${id}'; null`); await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: `the page ${id}`, timeout: 25000 }).catch(() => {});
      await sleep(700);
      if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
      await js("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(700);
    };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; const mk = (row) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', ...row });
      const drawer = W.wrizoCreateDrawer('Harbour'), elsewhere = W.wrizoCreateDrawer('Elsewhere');
      const doc = W.wrizoCreateProject('Two Calendars', 'academic'), notes = W.wrizoCreateProject('The Archive', 'academic'), far = W.wrizoCreateProject('Far Off', 'academic');
      W.wrizoSetProjectDrawer(doc.id, drawer.id); W.wrizoSetProjectDrawer(notes.id, drawer.id); W.wrizoSetProjectDrawer(far.id, elsewhere.id);
      mk({ id: 'cb-src', pageType: 'board', projectId: notes.id, text: 'References', boxes: ${J(CARDS)} });
      mk({ id: 'cb-far', pageType: 'board', projectId: far.id, text: 'Other references', boxes: ${J(OTHER)} });
      mk({ id: 'cb', source: 'page', projectId: doc.id, text: ${J(ONE)} });
      mk({ id: 'cb2', source: 'page', projectId: doc.id, text: ${J(TWO)}, createdAt: '2026-04-01T00:00:05.000Z' });
      mk({ id: 'plain', source: 'page', text: 'A page with no sources.' });
      W.wrizoDocSettings.set('cb', { styleGuide: 'apa' }); W.__doc = doc.id; localStorage.setItem('cite-doc', doc.id); W.wrizoFlushNow(); return null; })()`);
    await open('cb');
    const first = await js(LIST);
    ok('C1 Sources lists what she cited, with how many times across the Page\'s Sections, then what she has not; another Project\'s source is not there', !!first && J(first.cited.map((r) => [r[0], r[2]])) === J([['c-alder', '2×'], ['c-brandt', '1×']]) && J(first.not.map((r) => r[0])) === J(['c-ferro', 'c-moss']), first);
    ok('C2 each is named and dated, and a book with no publisher says so', !!first && J(first.cited.map((r) => r[1])) === J(['Alder (2019)', 'Brandt & Oyelaran (2021)']) && first.not[0][3] === 'Check This: Publisher' && first.not[1][3] === '' && first.cited[0][3] === '', first);
    // (a dissertation walk, Dec 26: the open mark came in on hover and pushed Cite aside, so a press aimed at Cite opened the Card)
    const stands = () => js("(() => { const r = document.querySelector('.wz-cite-row [data-cite-do]').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()");
    await app.mouseMove(2, 2); await sleep(350); const rest = await stands();
    const near = await js("(() => { const r = document.querySelector('.wz-cite-row .wz-cite-words').getBoundingClientRect(); return [r.left + 8, r.top + r.height / 2]; })()");
    await app.mouseMove(near[0], near[1]); await sleep(350); const over = await stands();
    ok('C2c Cite stands where it stood as her pointer comes to its row', J(rest) === J(over), { rest, over });
    await app.mouseMove(2, 2);
    // THE WORD ON EVERY ROW (Fable, Dec 26): with the pointer nowhere near, at the desk's width and at a laptop's
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      await app.emulateDpr(1, w, h); await app.mouseMove(2, 2); await sleep(600);
      const rows = await js("[...document.querySelectorAll('[data-source-card]')].map((r) => { const seen = (e) => !!e && e.getBoundingClientRect().width > 8 && getComputedStyle(e).visibility !== 'hidden' && !getComputedStyle(e).clipPath.includes('inset'); const b = r.querySelector('[data-cite-do]'); return { word: seen(b?.querySelector('.wz-cite-word')) && seen(b) ? b.textContent.trim() : null, sign: seen(b?.querySelector('svg')), open: seen(r.querySelector('[data-cite-open]')) }; })");
      ok(`C2b "Cite" stands on every source's row as the word, with no pointer on it, and the open mark waits (${w})`, rows.length >= 4 && rows.every((x) => x.word === 'Cite' && !x.sign && !x.open), rows);
    }
    await app.emulateDpr(1, 2560, 1250); await sleep(600);
    const before = await js(PAGE), at = ONE.indexOf('. The working');
    await caretTo(ONE.indexOf('. The working'));
    await press('[data-source-card="c-ferro"] [data-cite-do]');
    const want = ONE.slice(0, at) + ' [@c-ferro]' + ONE.slice(at), got = await until(want);
    const drawn = await js(`[...${LIVE}.querySelectorAll('.md-cite-t')].map((t) => t.dataset.t)`);
    // SUPERSEDED (Fable, Dec 23, 10:32 am: two cites side by side are one, on her page too). The old line, verbatim:
    // ok('C3 Cite puts the cite where her caret is, drawn as APA prints it, the code kept in her words', got === want && J(drawn) === J(['(Alder, 2019)', '(Ferro, 2014)']), { got, drawn });
    ok('C3 [successor: side by side, one pair of brackets] Cite puts the cite where her caret is, drawn as APA prints it, the code kept in her words', got === want && J(drawn) === J(['(Alder, 2019;', 'Ferro, 2014)']), { got, drawn });
    const after = await js(LIST);
    ok('C4 the source moves to Cited, once', !!after && after.cited.some((r) => r[0] === 'c-ferro' && r[2] === '1×') && !after.not.some((r) => r[0] === 'c-ferro'), after);
    await js(`(() => { const ed = ${LIVE}; ed.focus(); return null; })()`); await app.keyCombo('z'); await sleep(700);
    const undone = await until(ONE);
    ok('C5 one Undo takes it out', undone === ONE, undone);
    ok('C6 the page has not moved', (await js(PAGE)) === before, [before, await js(PAGE)]);
    // a key on the page shuts the Back menu, so she opens it again before she presses in it
    if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(900); }
    await press('[data-source-card="c-moss"] [data-cite-open]');
    const dock = await js("(() => { const d = document.querySelector('.wz-link-dock'); const p = document.querySelector('.wz-tutor-panel'), s = document.querySelector('.desk-frame-stage'), m = document.querySelector('.desk-frame-stage--prose .mode-page') || document.querySelector('.mode-pagecol'); return { here: location.hash, dock: !!d, words: !!d && d.textContent.includes('Small Boats in Winter'), kept: localStorage.getItem('wrizo-link-dock'), docked: p && p.dataset.docked, room: s && m ? Math.round(s.getBoundingClientRect().right - m.getBoundingClientRect().right) : null }; })()");
    ok('C7 the open icon opens the Card beside her Page, and she has not left it', dock.here === '#/page/cb' && dock.dock && dock.words, { ...dock, tapped });
    // the Card stays docked beside this Page until she closes it, and the list is not drawn meanwhile
    await js("document.querySelector('.wz-link-dock-close')?.click(); null"); await sleep(600);
    await open('cb', 'journal');
    await press('[data-source-card="c-moss"] [data-cite-do]');
    const off = await js("(() => { const b = document.querySelector('[data-source-card=\"c-moss\"] [data-cite-do]'); return b ? b.getAttribute('aria-disabled') : null; })()");
    // Free Write draws no Back menu list at all, or a button that is off: either way nothing is written
    ok('C8 in Free Write there is no way to cite: no button, or one that is off, and nothing is written', (off === null || off === 'true') && (await textOf('cb')) === ONE, [off, await textOf('cb')]);
    await app.emulateDpr(1, 1366, 768);
    await open('cb');
    const small = await js("(() => { const root = document.querySelector('[data-cite-sources]'); const b = root && root.querySelector('[data-cite-do]'); if (!b) return null; const box = root.getBoundingClientRect(); const over = [...root.querySelectorAll('*')].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.right > box.right + 1 || r.left < box.left - 1); }).map((n) => n.className).slice(0, 4); return { name: b.getAttribute('aria-label'), icon: !!b.querySelector('svg'), over }; })()");
    ok('C9 at 1366 the button is its icon, named for a screen reader, and nothing runs past the list', !!small && small.icon && small.name === 'Cite: Alder (2019)' && small.over.length === 0, small);
    await open('plain');
    const none = await js("!!document.querySelector('[data-cite-sources]')");
    ok('C10 a page with no sources of its own and no style guide has no such list', none === false, none);
    await js("window.wrizoDocSettings.set('cb', { menuType: 'paper' }); window.wrizoFlushNow(); null");
    await open('cb');
    const paper = await js("(() => { const p = document.querySelector('[data-links-pane]'); if (!p) return null; const at = (n) => n ? [...p.querySelectorAll('*')].indexOf(n) : -1; const c = p.querySelector('[data-cite-sources]'), n = p.querySelector('[data-notes-here]'), g = p.querySelector('[data-source-group=\"boards\"]') || [...p.querySelectorAll('.wz-sources .wz-graft-gh')].find((x) => /^Boards/.test(x.textContent)); return { tab: (document.getElementById('wz-tutor-tab-links') || {}).textContent, order: [at(c), at(n), at(g)], notes: n ? n.querySelector('[data-notes-here-head]').textContent : null, old: !!p.querySelector('[data-back-assets-head]') }; })()");
    ok('C11 on a Paper the tab says Sources: Cited and Not Cited Yet, then Notes, then Boards, and no second list by that name', !!paper && paper.tab === 'Sources' && paper.order[0] >= 0 && paper.order[1] > paper.order[0] && paper.order[2] > paper.order[1] && /^Notes/.test(paper.notes || '') && paper.old === false, paper);
    await js("window.wrizoCreateJournalPage({ id: 'cbn', source: 'page', origin: 'loose', projectId: localStorage.getItem('cite-doc'), createdAt: '2026-04-01T00:00:09.000Z', text: 'A claim[^1].\\n\\n[^1]: A note of hers.' }); window.wrizoFlushNow(); null");
    await open('cbn');
    await caretTo('A claim[^1].\n\n[^1]: A note'.length); await sleep(400);
    const inNote = await js("(() => { const b = document.querySelector('[data-source-card=\"c-moss\"] [data-cite-do]'); return b ? [b.getAttribute('aria-disabled'), b.title] : null; })()");
    ok('C12 on a note\'s own line Cite is grey and says why', J(inNote) === J(['true', 'Not inside a note']), inNote);
    await js("window.wrizoCreateJournalPage({ id: 'lone', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:10.000Z', text: 'A new paper.' }); window.wrizoDocSettings.set('lone', { menuType: 'paper', styleGuide: 'apa' }); window.wrizoFlushNow(); null");
    await open('lone');
    const bare = await js("(() => { const c = document.querySelector('[data-cite-sources]'); return c ? { none: (c.querySelector('[data-cite-none]') || {}).textContent || null, lists: c.querySelectorAll('[data-cite-list]').length, imp: !!c.querySelector('[data-cite-import]') } : null; })()");
    // SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
    //> ok('C13 a paper with no sources says so in one line, with Import, and no empty heads', !!bare && bare.none === 'No sources yet.' && bare.lists === 0 && bare.imp, bare);
    ok('C13 [successor] a paper with no sources says no "nothing yet" and draws no empty heads: Import and + stand', !!bare && bare.none === null && bare.lists === 0 && bare.imp, bare);
    await press('[data-cite-new]'); await sleep(600);
    const added = await js("(() => { window.wrizoFlushNow(); const cards = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.pageType === 'board').flatMap((e) => e.boxes || []).filter((b) => b.cardKind === 'source' && !(b.text || '').trim()).length; return { cards, dock: !!document.querySelector('.wz-link-dock') }; })()");
    // the dock stands where the list was: closed, the list shows the new one
    await js("document.querySelector('.wz-link-dock-close')?.click(); null"); await sleep(700);
    added.rows = await js("document.querySelectorAll('[data-cite-list=\"not\"] [data-source-card]').length");
    ok('C14 + makes an empty Source Card and opens it for her to fill', !!added && added.rows === 1 && added.cards === 1 && added.dock, added);
  }, {});
} catch (e) { console.log('CITE-BUTTON VERIFY: FAIL - it stopped: ' + (e && e.message)); process.exit(1); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `CITE-BUTTON VERIFY: PASS - ${passed}/${EXPECTED}` : `CITE-BUTTON VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
