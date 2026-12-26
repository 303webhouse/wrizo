// THE WORD LINE OF A TITLE PAGE (NOMAD; Fable, Dec 26, 10:06 am: "On a script the line is not drawn (words she has typed there stay and are drawn). On a story's Title Page the hint counts the whole Page's words,
// every Section but the Title Page and her sources, rounded as aboutWords rounds. It is a hint in gray still: nothing is written for her."). Real pointer and keys.
//   W1  a play's Title Page has no word line; its name and address, title and author are there
//   W2  words she typed there on a script stay and are drawn; clearing them leaves the line under her hand, and it is gone when she comes back
//   W3  a story's Title Page offers its chapters' words, about: not its own, not her sources'
//   W4  she writes on in a chapter and comes back: the hint has grown
//   W5  a story under a hundred words says its own count
//   W7  a paper's Title Page has no word line, by its type or by its style guide (Fable, 10:28 am: "papers too")
//   W8  a book keeps its line, though its type is a paper's and it has a guide: Nonfiction Book's Sections (Fable, 10:34 am)
//   W6  nothing is written: the Title Page's own words are what they were
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, T = '2026-04-01T00:00:00.000Z', EXPECTED = 32;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const sheet = (words, title) => `Ada Marsh\n14 Quay Street\n>> ${words}\n\n>< ${title}\n>< by\n>< Ada Marsh`, PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const words = (n) => Array.from({ length: n }, (_, i) => ['the', 'ferry', 'was', 'late', 'again'][i % 5]).join(' ');
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const go = async (id, want) => { await ev(`location.hash = '#/page/${id}'; null`); await soft(want); await sleep(1300); };
    const read = () => ev("(() => { const f = (n) => document.querySelector('.wz-title-sheet [data-field=' + n + ']'), w = f('words'); return { sheet: !!document.querySelector('.wz-title-sheet'), words: w && { hint: w.getAttribute('placeholder'), value: w.value, seen: w.getClientRects().length > 0 }, rest: ['contact', 'title', 'author'].every((n) => !!f(n)?.getClientRects().length) }; })()"), textOf = (id) => ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === '${id}')?.text ?? null`);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'nomad', 'plateau', 'flux']) {
      const tag = `[${theme}]`; await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage", 25000); await sleep(1300);
      const play = { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'The kitchen.' }, body: [{ id: 'b1', t: 'action', text: 'Night.' }] }] };
      await ev(`(() => { const W = window, set = (name, rows) => { const p = W.wrizoCreateProject(name, 'creative'); rows.forEach(([id, text, ps, more], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: ${J(T)}, source: 'page', origin: 'project', projectId: p.id, orderIndex: i, ...(more ?? {}) }); W.wrizoPatchEntry(id, { pageSettings: { ...${J(PS)}, ...ps }, ...(more?.pageType === 'script' ? { script: ${J(play)} } : {}) }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); return p.id; };
        set('The Wall', [['tw-play', ${J(sheet('', 'The Wall'))}, { template: 'title' }], ['tw-act', 'x', { name: 'Act One', scriptForm: 'stage' }, { pageType: 'script' }]]);
        set('The Bell', [['tw-play2', ${J(sheet('Ninety minutes', 'The Bell'))}, { template: 'title' }], ['tw-act2', 'x', { name: 'Act One', scriptForm: 'stage' }, { pageType: 'script' }]]);
        set('The Late Ferry', [['tw-story', ${J(sheet('', 'The Late Ferry'))}, { template: 'title' }], ['tw-ch1', ${J(words(2140))}, { name: 'Chapter 1' }], ['tw-ch2', ${J(words(2145))}, { name: 'Chapter 2' }], ['tw-src', ${J(words(400))}, { name: 'Works Cited', template: 'bibliography' }]]);
        set('A Short One', [['tw-small', ${J(sheet('', 'A Short One'))}, { template: 'title' }], ['tw-only', ${J(words(42))}, { name: 'Chapter 1' }]]);
        for (const [n, kept] of [['type', { menuType: 'paper' }], ['guide', { styleGuide: 'mla' }]]) W.wrizoPatchProject(set('A Paper ' + n, [['tw-paper-' + n, ${J(sheet('', 'Harbor Law'))}, { template: 'title' }], ['tw-body-' + n, ${J(words(300))}, { name: 'Introduction' }]]), { docSettings: kept });
        W.wrizoPatchProject(set('Harbors', [['tw-book', ${J(sheet('', 'Harbors'))}, { template: 'title' }], ['tw-intro', ${J(words(700))}, { name: 'Introduction' }], ['tw-bk1', ${J(words(900))}, { name: 'Chapter 1' }], ['tw-bk2', ${J(words(810))}, { name: 'Chapter 2' }], ['tw-bksrc', ${J(words(300))}, { name: 'Bibliography', template: 'bibliography' }]]), { docSettings: { menuType: 'paper', styleGuide: 'chicago' } });
        W.wrizoFlushNow(); return true; })()`);
      const SHEET = "!!document.querySelector('.wz-title-sheet')", EDITOR = "!!document.querySelector('.forward-only-editor')";
      await go('tw-play', SHEET); const w1 = await read(); ok(`${tag} W1 a play's Title Page has no word line, and the rest of it is there`, w1.sheet && w1.words === null && w1.rest, w1);
      await go('tw-play2', SHEET); const a = await read(); const p = await ev("(() => { const e = document.querySelector('.wz-title-sheet [data-field=words]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.right - 20, r.top + r.height / 2]; })()"); let b = null, c = null;
      if (p) { await app.mouseMove(p[0], p[1]); await sleep(60); await app.mouseDown(p[0], p[1]); await sleep(90); await app.mouseUp(p[0], p[1]); await sleep(200); await app.keyCombo('a'); await sleep(100); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); await sleep(400); b = await ev("({ held: document.activeElement?.dataset?.field ?? null, value: document.activeElement?.value ?? null })"); await sleep(2300); await go('tw-act2', "!!document.querySelector('.script-sheet')"); await go('tw-play2', SHEET); c = await read(); }
      ok(`${tag} W2 words she typed on a script's are drawn; cleared, the line stays under her hand and is gone when she comes back`, a.words?.value === 'Ninety minutes' && b?.held === 'words' && b.value === '' && c?.sheet && c.words === null, { a, b, c });
      const before = await textOf('tw-story'); await go('tw-story', SHEET); const w3 = await read(); ok(`${tag} W3 a story's Title Page offers its chapters' words, about, and not her sources'`, w3.words?.hint === 'About 4,300 words' && w3.words.value === '' && w3.words.seen, w3);
      await go('tw-ch2', EDITOR); await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()"); for (let i = 0; i < 3; i += 1) await app.typeKeys(' and the ferry was late again and nobody on the wall said a word of it to him'); await sleep(400);
      await app.typeKeys(' the end of it'); await sleep(2600); await go('tw-story', SHEET); const w4 = await read(), n = (((await textOf('tw-ch1')) ?? '') + ' ' + ((await textOf('tw-ch2')) ?? '')).split(/\s+/).filter(Boolean).length; ok(`${tag} W4 she writes on in a chapter and the hint has grown`, n > 4310 && w4.words?.hint === `About ${(Math.round(n / 100) * 100).toLocaleString('en-US')} words`, { n, hint: w4.words?.hint });
      await sleep(2300); const after = await textOf('tw-story'); ok(`${tag} W6 nothing is written: the Title Page is what it was`, before !== null && before === after, { before, after });
      const w7 = []; for (const n of ['type', 'guide']) { await go(`tw-paper-${n}`, SHEET); w7.push(await read()); } ok(`${tag} W7 a paper's Title Page has no word line, by its type or by its guide`, w7.every((x) => x.sheet && x.words === null && x.rest), w7);
      await go('tw-book', SHEET); const w8 = await read(); ok(`${tag} W8 a nonfiction book keeps its line, its chapters counted and not its sources`, w8.words?.hint === 'About 2,400 words' && w8.words.seen, w8);
      await go('tw-small', SHEET); const w5 = await read(); ok(`${tag} W5 a story under a hundred words says its own count`, w5.words?.hint === '42 words', w5);
    }
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`TITLE-WORD-LINE-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
