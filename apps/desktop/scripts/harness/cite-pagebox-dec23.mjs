// CITE, STEP 6: CITE ASKS FOR THE PAGE (TRUST; Nick's S2; the Wrizors' picture menus-2-13): after Cite a small box by the cite takes her page number and whether the name stands In Brackets or In the
// Sentence; a press on a cite shows it again beside its Card. Her words keep [@card], [@card|p. 88] or [@card|p. 88|sentence]. Run (from apps/desktop): node scripts/harness/cite-pagebox-dec23.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 12;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const CARDS = [{ id: 'c-moss', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'Small Boats in Winter', cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Moss, J.', 'src-year': '2016', 'src-title': 'Small Boats in Winter', 'src-publisher': 'Quay Press' } }];
const ONE = 'The working calendar runs from the first landing. Nobody writes it down.';
const AT = ONE.indexOf('. Nobody');
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); })()";
const BOX = "(() => { const b = document.querySelector('[data-cite-box]'); if (!b) return null; const r = b.getBoundingClientRect(), c = [...document.querySelectorAll('.forward-only-editor .md-cite')].find((x) => !x.closest('.wz-letter-measure')); const cr = c ? c.getBoundingClientRect() : null; const i = b.querySelector('[data-cite-page]'); return { page: i ? i.value : null, held: document.activeElement === i, words: [...b.querySelectorAll('[data-cite-name]')].map((x) => [x.textContent, x.getAttribute('aria-pressed')]), near: !!cr && r.top >= cr.bottom - 2 && r.top <= cr.bottom + 40, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const textOf = async () => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js("((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'pb') || {}).text ?? null)"); };
    const shows = () => js(`[...${LIVE}.querySelectorAll('.md-cite-t')].map((t) => t.dataset.t)`);
    // a save follows her act by a moment: wait for the words the check names, then say what is there
    const until = async (want) => { for (let i = 0; i < 24; i += 1) { if ((await textOf()) === want) break; await sleep(250); } return textOf(); };
    let tapped = null;
    const press = async (sel) => {
      // SUCCESSOR (CHAT 1, Dec 23; L110's one pointer rule): a row's acts are not drawn until the pointer is on the row, so it goes there first
      const row = await js(`(() => { const b = document.querySelector(${J(sel)}); const r0 = b && b.closest('.wz-cite-row'); if (!r0) return null; r0.scrollIntoView({ block: 'nearest' }); const r = r0.getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; })()`);
      if (row) { await app.mouseMove(row[0], row[1]); await sleep(300); }
      const at = await js(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((x) => !x.closest('.wz-letter-measure')); if (!b) return null; const r = b.getClientRects()[0] || b.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 12), r.top + r.height / 2]; })()`);
      if (!at) return false;
      await app.mouseMove(at[0], at[1]); await sleep(400);
      await js("(() => { window.__clicks = []; if (!window.__tap) { window.__tap = 1; document.addEventListener('click', (e) => window.__clicks.push(String(e.target.className && e.target.className.baseVal === undefined ? e.target.className : e.target.tagName) + (getSelection().isCollapsed ? '' : ' (selection)')), true); } return null; })()");
      const under = await js(`(() => { const e = document.elementFromPoint(${at[0]}, ${at[1]}); return e ? e.tagName + '.' + (e.getAttribute('class') || '') : null; })()`);
      await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(900);
      tapped = { at: at.map(Math.round), under, clicks: await js('window.__clicks') };
      return true;
    };
    const cite = async () => {
      await js(`(() => { const ed = ${LIVE}; ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let at = 0, t; while ((t = w.nextNode())) { if (at + t.data.length >= ${AT}) { getSelection().setBaseAndExtent(t, ${AT} - at, t, ${AT} - at); return true; } at += t.data.length; } return false; })()`);
      await press('[data-source-card="c-moss"] [data-cite-do]');
    };
    const type = async (s) => { await app.type(s); await sleep(200); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const mk = (row) => window.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', ...row });
      mk({ id: 'pb-src', pageType: 'board', text: 'References', boxes: ${J(CARDS)} }); mk({ id: 'pb', source: 'page', text: ${J(ONE)} });
      window.wrizoDocSettings.set('pb', { styleGuide: 'apa' }); window.wrizoPatchEntry('pb', { planBoardId: 'pb-src' }); localStorage.setItem('wrizo-mode-page-pb', 'drafting'); location.hash = '#/page/pb'; window.wrizoFlushNow(); return null; })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
    await sleep(700);
    if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(700);
    const before = await js(PAGE);
    await cite();
    const asked = await js(BOX); const withBox = await js(PAGE);
    ok('B1 Cite asks for the page: a box under the cite, the Page field ready, In Brackets chosen', !!asked && asked.page === '' && asked.held && asked.near && asked.inside && J(asked.words) === J([['In Brackets', 'true'], ['In the Sentence', 'false']]), asked);
    await type('88'); await sleep(300);
    const live = { shows: await shows(), words: await textOf(), menu: await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open')") };
    ok('B10 as she types the page the cite shows it, before anything is written', J(live.shows) === J(['(Moss, 2016, p. 88)']) && !live.words.includes('p. 88'), live);
    ok('B11 typing there leaves the Back menu open', live.menu === 'true', live.menu);
    await app.key('Enter'); await sleep(700);
    const made = ONE.slice(0, AT) + ' [@c-moss|p. 88]' + ONE.slice(AT);
    ok('B2 her page number is kept in the cite and drawn', (await until(made)) === made && J(await shows()) === J(['(Moss, 2016, p. 88)']) && !(await js(BOX)), [await textOf(), await shows()]);
    await type(' x'); await sleep(500);
    const typed = ONE.slice(0, AT) + ' [@c-moss|p. 88] x' + ONE.slice(AT);
    ok('B3 Enter leaves her caret right after the cite', (await until(typed)) === typed, await textOf());
    await press('.forward-only-editor .md-cite-t');
    const again = await js(BOX), dock = await js("!!document.querySelector('.wz-link-dock')");
    ok('B4 a press on a cite opens its Card, and the box with its page in it, without taking her keys', dock && !!again && again.page === '88' && !again.held, { dock, again, tapped });
    await press('[data-cite-box] [data-cite-name="sentence"]');
    const named = typed.replace('[@c-moss|p. 88]', '[@c-moss|p. 88|sentence]');
    ok('B5 In the Sentence keeps her name there', (await until(named)) === named && J(await shows()) === J(['Moss (2016, p. 88)']), [await textOf(), await shows()]);
    await press('[data-cite-box] [data-cite-page]'); await app.keyCombo('a'); await type('88-90'); await app.key('Enter'); await sleep(700);
    const ranged = named.replace('|p. 88|', '|pp. 88-90|');
    ok('B6 a range of pages is kept as pp.', (await until(ranged)) === ranged, await textOf());
    await js(`(() => { const ed = ${LIVE}; ed.focus(); return null; })()`); await app.keyCombo('z'); await sleep(700);
    ok('B7 one Undo puts the page number back as it was', (await until(named)) === named, await textOf());
    await press('.forward-only-editor .md-cite-t'); await press('[data-cite-box] [data-cite-page]'); await type('7'); await app.key('Escape'); await sleep(500);
    ok('B8 Escape closes the box and changes nothing', !(await js(BOX)) && (await textOf()) === named, await textOf());
    ok('B9 the box opens over the page and moves nothing', withBox === before, [before, withBox]);
    await js("window.wrizoCreateJournalPage({ id: 'pbl', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:09.000Z', text: 'A claim [@c-moss].' + '\\n\\nMore words on another line.'.repeat(80) }); window.wrizoDocSettings.set('pbl', { styleGuide: 'apa' }); localStorage.setItem('wrizo-mode-page-pbl', 'drafting'); location.hash = '#/page/pbl'; window.wrizoFlushNow(); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor .md-cite') && !document.querySelector('.wz-splash')", { label: 'the long page', timeout: 25000 }); await sleep(900);
    // the Page opens where she left off, at its end: up to the cite before she presses it
    await js("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(600);
    await press('.forward-only-editor .md-cite-t');
    const seen = () => js("(() => { const b = document.querySelector('[data-cite-box]'), s = document.querySelector('.mode-scroll'); return b ? [getComputedStyle(b).visibility, s ? Math.round(s.scrollTop) : null] : null; })()");
    const at0 = await seen(); await js("document.querySelector('.mode-scroll').scrollTop = 900; null"); await sleep(500);
    const gone = await seen(); await js("document.querySelector('.mode-scroll').scrollTop = 0; null"); await sleep(500);
    const back = await seen();
    ok('B12 the box leaves with its cite, off the Page\'s own window, and is there again when she scrolls back', !!at0 && !!gone && !!back && at0[0] === 'visible' && gone[0] === 'hidden' && gone[1] > 300 && back[0] === 'visible', { at0, gone, back });
  }, {});
} catch (e) { console.log('CITE-PAGEBOX VERIFY: FAIL - it stopped: ' + (e && e.message)); process.exit(1); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `CITE-PAGEBOX VERIFY: PASS - ${passed}/${EXPECTED}` : `CITE-PAGEBOX VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
