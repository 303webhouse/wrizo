// HER FIRST WORDS IN A STYLE'S FIRST PAGE, ON A SLOW MACHINE (Fable, Dec 26). The sheet of a layout (components/TitleTemplates.tsx TemplateSheet) gives way when the page's words change from somewhere else. When the page draws itself again for
// any other reason (the count at its foot, 400 ms after a letter) and her next letter comes before that drawing has settled, the sheet was asked about the words of the letter before, took them for someone else's and closed under her hand: "Ana
// Aldous" went in as "A", and " a Aldous" where the title stands.
//   FF1  her name, a letter about every 400 ms at a sixth of the speed: every letter in its line, the sheet still standing
//   FF2  the title after it with no pause at all, the same
//   FF3  the words of another window still close the sheet (what it was there for)
// Run: node scripts/harness/first-page-fast-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 3;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", { label: 'the seams', timeout: 30000 });
    await ev("(() => { const W = window; W.wrizoCreateJournalPage({ id: 'ff-1', text: '', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoPatchEntry('ff-1', { pageSettings: { menuType: 'paper', name: 'Title Page', styleGuide: 'mla' } }); localStorage.setItem('wrizo-mode-page-ff-1', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/ff-1'; })()");
    await app.waitFor("!!document.querySelector('.forward-only-editor, .wz-template-sheet')", { label: 'the page', timeout: 30000 }); await sleep(1500);
    if (!await ev("!!document.querySelector('.wz-template-sheet')")) { await ev("document.querySelector('[data-template-pick=\"mla\"]')?.click(); null"); await sleep(1200); }
    const SEE = "(() => { const at = [...document.querySelectorAll('.wz-template-sheet [data-field]')]; return { up: at.length, said: Object.fromEntries(at.map((e) => [e.dataset.field, e.value])) }; })()";
    const NAME = 'Ana Aldous of the Lower Harbour Wall', TITLE = 'The Second Column';
    const type = async (field, words, gaps) => { await ev(`document.querySelector('.wz-template-sheet [data-field="${field}"]')?.focus(); null`); await app.cdp('Emulation.setCPUThrottlingRate', { rate: 6 }); if (!gaps) await app.typeKeys(words); else for (let i = 0; i < words.length; i += 1) { await app.typeKeys(words[i]); await sleep(gaps[i % gaps.length]); } await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 }); await sleep(1500); return ev(SEE); };
    const a = await type('name', NAME, [380, 395, 405, 415, 425, 440, 460, 480]); ok('FF1 her name goes in whole, and the sheet stands', a.up === 5 && a.said.name === NAME, a);
    const b = await type('title', TITLE); ok('FF2 and the title after it', b.up === 5 && b.said.title === TITLE && b.said.name === NAME, b);
    await sleep(2600); await ev("window.wrizoPatchEntry('ff-1', { text: 'Words from the other window.' }); null"); await sleep(1800);
    const c = await ev("({ up: document.querySelectorAll('.wz-template-sheet').length, text: document.querySelector('.forward-only-editor')?.textContent ?? null })"); ok('FF3 words from another window still close it', c.up === 0, c);
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`FIRST-PAGE-FAST-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
