// THE REST OF ONE SET, AND THE DOTS' LIST (Fable, Dec 26, from a look at every menu on a laptop's window). Nick, Nov 30 and Dec 1: one set of words, the "same word as every theme for now"; and every list is drawn as every other list of its look.
//   W1  the words that were left of the looks' own say the same in all four: Flux's Unnamed, Cover, Script, Clock, Load, Clone, Connect Pages; Nomad's Part and Doc; what a tab says in Publish
//   W2  she sees it: in Flux and in Nomad a Page with no words is Untitled on the Shelf's list, and a right-click on bare paper offers Paste and Copy All
//   B1  the box at the rail's top, which says where she is, opens the list of that place where it is the Shelf too, and a second press shuts it: it stood there like a Project's box and did nothing
//   L1..L4  Machina, Arbor, Flux, Nomad, by day and by night: the three dots' list on the rail has the ground, the edge, the letter, the size and the color of the right-click list
//   L5  (mutant) the dots' list in the bars' own colors, as it stood, is told from it
// Red without it: W1, W2, B1, L1..L4. Run: node scripts/harness/one-look-one-word-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_NOMAD: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 8;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const LOOKS = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']];
const ONE = { actionCopy: 'Copy All', reorgUntitled: 'Untitled', boardThreadUntitled: 'Untitled', reorgPlanOpenPart: 'Open Section', reorgPartPrevTo: 'Previous Section: {part}', reorgPartNextTo: 'Next Section: {part}', reorgPartJoinNo: 'Not merged.',
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> reorgSplitOpen: 'Open Beside', reorgSplitLabel: 'Opened Beside', reorgAddSearchBoards: 'Find a Board', templateTitlePage: 'Title Page', reorgSpecialTitle: 'Title Page', reorgPubFrozen: 'Your words rest in Publish. Go back to Revise to change them.',
  reorgSplitOpen: 'Open Beside', reorgSplitLabel: 'Opened Beside', reorgAddSearchBoards: 'Find Board', templateTitlePage: 'Title Page', reorgSpecialTitle: 'Title Page', reorgPubFrozen: 'Your words rest in Publish. Go back to Revise to change them.',
  reorgTopConnect: 'Connect Page', reorgPresetGroupWeb: 'Web and Journalism', reorgSprintAnother: 'Another Prompt', tutorFreeWritePrompt: 'Writing Prompt', reorgLensAskOwn: 'Ask Your Own', reorgColourHex: 'Hex Color', reorgColourThisPart: 'This Section',
  reorgColourNone: 'No Color', reorgOwnColour: 'Your Own Color', graftSharedTags: 'Shared tags', timerLabel: 'Timer', reorgSessionTimer: 'Timer', reorgSessionProgress: 'Progress', cascadePageNewPage: 'New Page', reorgSearchLineProject: 'Its Pages and Boards',
  reorgSearchLineAll: 'Every Project and Shelf', doorItMakes: 'It Makes', modeNoticeTurnOff: 'Turn Off', templateScreenplay: 'Screenplay', kindScreenplay: 'Screenplay', reorgPresetGroupScreenplay: 'Screenplay' };
// how a list is drawn: its ground, its edge, and each row's letter, size, weight and color
const DRAWN = (list, row) => `(() => { const m = document.querySelector(${J(list)}); if (!m) return null; const s = getComputedStyle(m), face = (e) => { const c = getComputedStyle(e); return [c.fontFamily.split(',')[0], c.fontSize, c.fontWeight, c.color, c.minHeight].join(' '); };
  return { ground: s.backgroundColor, edge: s.borderTopWidth + ' ' + s.borderTopColor, rows: [...new Set([...m.querySelectorAll(${J(row)})].filter((e) => !e.disabled).map(face))] }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDeskLexicon", { label: 'the seams', timeout: 30000 }); };
    const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }); await sleep(350); };
    const rightPress = async () => { const at = await ev("(() => { const r = document.querySelector('.forward-only-editor').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height - 4, 10)) }; })()");
      for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 }); await until("!!document.querySelector('.wz-ctx')", 'the list', 5000); await sleep(200); };
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad-tour', 'done'); localStorage.setItem('wrizo-mode-page-ow-1', 'drafting'); null"); await ready();
    await ev("(() => { const W = window; W.wrizoCreateJournalPage({ id: 'ow-1', text: 'Nobody had asked the harbormaster.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); W.wrizoCreateJournalPage({ id: 'ow-2', text: '', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); W.wrizoFlushNow(); return null; })()"); await sleep(2500); await ready();

    const said = await ev(`(() => { const one = ${J(ONE)}, off = {}; for (const [k, w] of Object.entries(one)) for (const th of ${J(LOOKS.map(([id]) => id))}) { const s = window.wrizoDeskLexicon.t(k, th); if (s !== w) (off[k] ??= []).push(th + ': ' + s); } return off; })()`);
    ok(`W1 ${Object.keys(ONE).length} words say the same in all four looks`, Object.keys(said).length === 0, said);

    const go = async (theme) => { await ev(`window.wrizoTheme.set('${theme}'); location.hash = '#/page/ow-1'; null`); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'her Page', 30000); await sleep(1300); };
    const seen = {};
    for (const theme of ['flux', 'nomad']) {
      await go(theme); await rightPress(); const rows = await ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((e) => e.querySelector('.wz-ctx-word')?.textContent ?? e.textContent)"); await esc();
      // SUCCESSOR (Fable, Dec 26, 11:25: spelled as vw1 reads a pick by category). As it stood, verbatim:
      //> await ev("document.querySelector('[data-category=\"reorg-unfiled\"].wz-strip-item').click(); null"); await until("/Nobody had asked/.test(document.querySelector('.wz-cascade-panel')?.textContent || '')", 'the Shelf list', 8000); await sleep(500);
      await ev("document.querySelector('.wz-strip-item[data-category=\"reorg-unfiled\"]').click(); null"); await until("/Nobody had asked/.test(document.querySelector('.wz-cascade-panel')?.textContent || '')", 'the Shelf list', 8000); await sleep(500);
      seen[theme] = { rows, shelf: await ev("(document.querySelector('.wz-cascade-panel')?.textContent || '').match(/Untitled|Unnamed/g)") }; await esc();
    }
    // SUCCESSOR (FIX; Nick, Dec 30: New Note is on the right click now (fix/new-note)). The old line, verbatim:
    //> ok('W2 in Flux and in Nomad: Untitled on the Shelf, and Paste, Copy All on bare paper', Object.values(seen).every((s) => J(s.rows) === J(['Paste', 'Copy All']) && s.shelf && s.shelf.every((w) => w === 'Untitled')), seen);
    ok('W2 in Flux and in Nomad: Untitled on the Shelf, and Paste, Copy All, New Note on bare paper', Object.values(seen).every((s) => J(s.rows) === J(['Paste', 'Copy All', 'New Note']) && s.shelf && s.shelf.every((w) => w === 'Untitled')), seen);

    await go('machina'); const box = "document.querySelector('.wz-reorg-where-item[data-reorg-where=\"unfiled\"]')", listed = "/Nobody had asked/.test(document.querySelector('.wz-cascade-panel[data-category=\"reorg-unfiled\"]')?.textContent || '')";
    const stood = await ev(`!!${box} && ${box}.getAttribute('aria-disabled') !== 'true'`); await ev(`${box}?.click(); null`); const opens = await until(listed, "the Shelf's list", 5000), says = await ev(`${box}?.getAttribute('aria-pressed')`); await sleep(400); await ev(`${box}?.click(); null`); await sleep(900);
    ok("B1 the box that says she is on the Shelf opens the Shelf's list, and a second press shuts it", stood && opens && says === 'true' && !(await ev(`!!document.querySelector('.wz-cascade-panel[data-category="reorg-unfiled"]:not([data-leaving="true"])')`)), { stood, opens, says });

    let n = 0, dots = null, list = null;
    const both = async (theme) => { await go(theme); const out = {};
      for (const room of theme === 'flux' ? ['its one room'] : ['day', 'night']) { if (theme !== 'flux') { await ev(`document.documentElement.setAttribute('data-room', '${room === 'day' ? 'light' : 'dark'}'); null`); await sleep(700); }
        await rightPress(); list = await ev(DRAWN('.wz-ctx', '.wz-ctx-item')); await esc();
        await ev("document.querySelector('.wz-rail-more').click(); null"); await until("!!document.querySelector('.gh-corner-menu.wz-dots')", 'the dots', 5000); await sleep(400); dots = await ev(DRAWN('.gh-corner-menu.wz-dots', 'button'));
        if (!list || !dots || J(list) !== J(dots)) out[room] = { list, dots }; await esc(); }
      return out; };
    for (const [theme, look] of LOOKS) { const off = await both(theme); n += 1; ok(`L${n} ${look}: the dots' list is drawn as the right-click list is`, Object.keys(off).length === 0, off); }

    await go('plateau'); await ev("document.documentElement.setAttribute('data-room', 'light'); null"); await sleep(700); await rightPress(); list = await ev(DRAWN('.wz-ctx', '.wz-ctx-item')); await esc();
    await ev("(() => { const s = document.createElement('style'); s.textContent = '.gh-corner-menu.wz-dots{ --desk-ground:#1B120C; --text-hi:#EDE6DA; }'; document.head.append(s); document.querySelector('.wz-rail-more').click(); return null; })()"); await until("!!document.querySelector('.gh-corner-menu.wz-dots')", 'the dots', 5000); await sleep(400);
    dots = await ev(DRAWN('.gh-corner-menu.wz-dots', 'button')); ok("L5 (mutant) the dots' list in the bars' own colors is told from it", !!list && !!dots && J(list) !== J(dots), { list, dots });
  });
} catch (e) { ok('the run ended before its end', false, String(e?.stack ?? e).slice(0, 700)); }
console.log(!fails && count === EXPECTED ? `\nONE-LOOK-ONE-WORD-DEC26 VERIFY: PASS (${count} checks)` : `\nONE-LOOK-ONE-WORD-DEC26 VERIFY: FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
