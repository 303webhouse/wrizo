// ONE RIGHT-CLICK (TRUST; build brief, piece G; Fable, Dec 25, 2:51 and 3:11 am). Every list is an icon and a word, in one order, Trash last and alone; a Card's list and its three dots are one; bare ground
// no longer deletes the Board; chosen words gain Cut, Copy and Paste, Comment and Highlight, and a name's two lines. AND THE WALL HOLDS: Paste from the menu takes her own words and no others.
// Run (from apps/desktop, after build:web): node scripts/harness/one-right-click-live-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['machina', 'machina'], ['plateau', 'arbor']];
const EXPECTED = THEMES.length * 11;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const lines = () => ev("[...document.querySelectorAll('.wz-ctx > .wz-ctx-item, .wz-ctx > .wz-ctx-picks--word > .wz-ctx-word, .wz-ctx > .wz-ctx-sep')].map((e) => e.classList.contains('wz-ctx-sep') ? '|' : (e.querySelector('.wz-ctx-word') ?? e).textContent.trim())");
    const picks = () => ev("[...document.querySelectorAll('.wz-ctx > .wz-ctx-picks:first-child .wz-ctx-pick')].map((b) => b.getAttribute('aria-label').split(' (')[0])");
    const shut = async () => { await ev("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(400); };
    // a real press: copying asks for her own hand (a script's click may not copy)
    const press = async (expr) => { const p = await ev(`(() => { const b = ${expr}; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); return true; };
    const pick = async (word) => { await press(`[...document.querySelectorAll('.wz-ctx button')].find((x) => (x.getAttribute('aria-label') || x.textContent.trim()).split(' (')[0] === ${JSON.stringify(word)})`); await sleep(700); };
    const right = (sel, dx = 0.5, dy = 0.5) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.left + r.width * ${dx}, clientY: r.top + r.height * ${dy} })); return true; })()`);
    // her chosen words, and the right-click on them
    const choose = (words) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf(${JSON.stringify(words)}); if (i >= 0) { ed.focus(); const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + ${words.length}); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect(); ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: b.left + 6, clientY: b.top + b.height / 2 })); return true; } } return false; })()`);
    // the browser's clipboard, stood in for: what Paste will read
    const clip = (words) => ev(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText: async () => ${JSON.stringify(words)}, read: async () => [{ types: ['text/plain'], getType: async () => new Blob([${JSON.stringify(words)}], { type: 'text/plain' }) }], writeText: async () => {} } }); true`);
    const pageText = () => ev("document.querySelector('.forward-only-editor')?.textContent ?? ''");
    await app.emulateDpr(1, 1920, 970);

    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => {
        const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
        window.wrizoCreateJournalPage({ id: 's1', text: 'The water had been in the kitchen. Maren Oake stood on the third stair.', createdAt: when(9), origin: 'loose', source: 'page', pageType: 'manuscript' });
        window.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: when(5), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 'p1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'Maren Oake\\nHarbormaster', cardKind: 'person' }, { id: 'c2', kind: 'text', x: 0.36, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'Who drew the old shore?' }] });
        localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);

      await choose('Maren Oake'); await sleep(700);
      const bar = await picks(), l1 = await lines();
      ok(`[${name}] C1 chosen words that are a name: the small bar (Cut, Copy, Paste, B, I, U, one copy mark), then Comment and Highlight, the name's two lines, and New Section From Here`,
        // SUCCESSOR (FIX; Nick, Dec 30: New Note is in the right-click menu (and Alt + N)). The old line, verbatim:
        //> JSON.stringify(bar) === JSON.stringify(['Cut', 'Copy', 'Paste', 'Bold', 'Italic', 'Underline']) && JSON.stringify(l1) === JSON.stringify(['|', 'Comment', 'Highlight', '|', 'Open Maren Oake', 'Every Line That Names Them', '|', 'New Section From Here']), { bar, l1 });
        JSON.stringify(bar) === JSON.stringify(['Cut', 'Copy', 'Paste', 'Bold', 'Italic', 'Underline']) && JSON.stringify(l1) === JSON.stringify(['|', 'New Note', 'Comment', 'Highlight', '|', 'Open Maren Oake', 'Every Line That Names Them', '|', 'New Section From Here']), { bar, l1 });
      const colours = await ev("[...document.querySelectorAll('.wz-ctx-picks--word .wz-ctx-pick')].map((b) => getComputedStyle(b).backgroundColor)");
      ok(`[${name}] C2 the three highlights show their colors`, colours.length === 3 && colours.every((c) => c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') && new Set(colours).size === 3, colours);
      await shut();

      const before = await pageText();
      await clip('a sentence she never typed, from some other place entirely');
      await choose('third stair'); await sleep(700); await pick('Paste'); await sleep(500);
      ok(`[${name}] C3 Paste from the menu holds words from outside at the wall, as Ctrl+V does`, (await pageText()) === before, { before, after: await pageText() });

      await choose('third stair'); await sleep(700); await pick('Copy');
      await clip('third stair');
      await choose('Maren Oake'); await sleep(700); await pick('Paste'); await sleep(600);
      const after = await pageText();
      ok(`[${name}] C4 ...and takes her own: the words she just copied go where her chosen words were`, (after.match(/third stair/g) || []).length === 2 && !/never typed/.test(after), after);

      // NOTHING CHOSEN, ON BARE PAPER (Fable, Dec 25, 6:59 am): Paste, and under it Copy All; over a word the browser's own menu stays, with its spelling
      const rightAt = (x, y) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const sel = window.getSelection(); sel.removeAllRanges(); const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: ${x}, clientY: ${y} }); return (document.elementFromPoint(${x}, ${y}) ?? ed).dispatchEvent(e); })()`);
      const spot = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); const r = ed.getBoundingClientRect(); const rg = document.createRange(); const t = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT).nextNode(); rg.setStart(t, 4); rg.setEnd(t, 5); const w = rg.getBoundingClientRect(); const sheet = ed.closest('.mode-page').getBoundingClientRect(); return { paper: [Math.round(r.left + 24), Math.round(Math.min(r.bottom + 60, sheet.bottom - 12, innerHeight - 40))], word: [Math.round(w.left + w.width / 2), Math.round(w.top + w.height / 2)] }; })()");
      await rightAt(spot.paper[0], spot.paper[1]); await sleep(600);
      const blank = await lines();
      // SUCCESSOR (Fable, Dec 26: the row is called Copy All in every look, as this check's own name says; it read "Copy page text", and "Clone page text" in Flux). As the two stood, verbatim:
      //> ok(`[${name}] C9 nothing chosen, on bare paper: Paste, and under it Copy All`, JSON.stringify(blank) === JSON.stringify(['Paste', 'Copy page text']), blank);
      // SUCCESSOR (FIX; Nick, Dec 30: New Note is in the right-click menu (and Alt + N)). The old line, verbatim:
      //> ok(`[${name}] C9 nothing chosen, on bare paper: Paste, and under it Copy All`, JSON.stringify(blank) === JSON.stringify(['Paste', 'Copy All']), blank);
      ok(`[${name}] C9 nothing chosen, on bare paper: Paste, and under it Copy All, then New Note`, JSON.stringify(blank) === JSON.stringify(['Paste', 'Copy All', 'New Note']), blank);
      //> await ev("window.__wzLastCopy = null; true"); await pick('Copy page text'); await sleep(500);
      await ev("window.__wzLastCopy = null; true"); await pick('Copy All'); await sleep(500);
      const all = await ev("window.__wzLastCopy ?? ''");
      ok(`[${name}] C10 Copy All takes the whole Page`, /third stair/.test(all) && /kitchen/.test(all), all);
      const passed = await rightAt(spot.word[0], spot.word[1]); await sleep(400);
      const ours = await ev("!!document.querySelector('.wz-ctx')");
      ok(`[${name}] C11 over a word the browser's own menu stays, with its spelling`, passed === true && !ours, { passed, ours });

      await ev("location.hash = '#/page/bd'; null");
      await soft("!!document.querySelector('.board-canvas [data-box-id=\"c2\"]')", 20000); await sleep(1500);
      await right('.board-canvas [data-box-id="c2"]', 0.8, 0.8); await sleep(600);
      const card = await lines();
      // PARKED, NOT DELETED (NOMAD, Dec 26; Fable, Dec 25, 11:45 pm: "Connect to a Card", over "Connect to a Page"):
      //> ok(`[${name}] C5 a Card: Open; Write This, Connect to a Page; Color, Copy; Trash`, JSON.stringify(card) === JSON.stringify(['Open', '|', 'Write This', 'Connect to a Page', '|', 'Color', 'Copy', '|', 'Trash']), card);
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`[${name}] C5 a Card: Open; Write This, Connect to a Card, Connect to a Page; Color, Copy; Trash`, JSON.stringify(card) === JSON.stringify(['Open', '|', 'Write This', 'Connect to a Card', 'Connect to a Page', '|', 'Color', 'Copy', '|', 'Trash']), card);
      // SUCCESSOR (Fable, Jan 1, 2027: the one list of a Note; Nick, Dec 31, 11:49 pm, and Jan 1, 12:04 am). The old line, verbatim:
      //> ok(`[${name}] C5 a Note: Open; Write This, Connect to a Note, Connect to a Page; Color, Copy; Trash`, JSON.stringify(card) === JSON.stringify(['Open', '|', 'Write This', 'Connect to a Note', 'Connect to a Page', '|', 'Color', 'Copy', '|', 'Trash']), card);
      ok(`[${name}] C5 a Note: Open, Expand Into Page; Duplicate, Duplicate Settings, Add to; Color, Size, Arrange, Lock; Remove from Board, Trash`, JSON.stringify(card.map((w) => w.replace(/›$/, '').trim())) === JSON.stringify(['Open', 'Expand Into Page', '|', 'Duplicate', 'Duplicate Settings', 'Add to', '|', 'Color', 'Size', 'Arrange', 'Lock', '|', 'Remove from Board', 'Trash']), card);
      await shut();
      await press("document.querySelector('.board-canvas [data-box-id=\"c2\"]')"); await sleep(600);
      if (await ev("!!document.querySelector('.board-popup')")) await shut();
      await press("document.querySelector('[data-card-more=\"c2\"]')"); await sleep(600);
      const dots = await lines();
      ok(`[${name}] C6 its three dots open the same list`, JSON.stringify(dots) === JSON.stringify(card), dots);
      await shut();

      await right('.board-canvas', 0.6, 0.7); await sleep(600);
      const bare = await lines();
      // SUCCESSOR (FIX; Nick, Dec 30: New Note is in the right-click menu (and Alt + N)). The old line, verbatim:
      //> const want = ['Paste', 'New Card', 'Picture', 'A Page', 'From a Preset'];
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> const want = ['Paste', 'New Card', 'New Note', 'Picture', 'A Page', 'From a Preset'];
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> const want = ['Paste', 'New Note', 'Picture', 'A Page', 'From a Preset'];
      const want = ['Paste', 'New Note', 'Picture', 'Page', 'From Preset'];
      // SUCCESSOR (FIX; Nick, Dec 30: New Note is in the right-click menu (and Alt + N)). The old line, verbatim:
      //> ok(`[${name}] C7 bare ground: Paste, New Card, Picture, A Page, From a Preset, and no Delete board`, JSON.stringify(bare.slice(0, 5)) === JSON.stringify(want) && !bare.some((w) => /delete/i.test(w)), bare);
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> ok(`[${name}] C7 bare ground: Paste, New Card, New Note, Picture, A Page, From a Preset, and no Delete board`, JSON.stringify(bare.slice(0, 6)) === JSON.stringify(want) && !bare.some((w) => /delete/i.test(w)), bare);
      // SUCCESSOR (FIX, Jan 1: L137 has one New Note in a Board's list). The old line:
      //> ok(`[${name}] C7 bare ground: Paste, New Note, Picture, A Page, From a Preset, and no Delete board`, JSON.stringify(bare.slice(0, 6)) === JSON.stringify(want) && !bare.some((w) => /delete/i.test(w)), bare);
      ok(`[${name}] C7 bare ground: Paste, New Note, Picture, A Page, From a Preset, and no Delete board`, JSON.stringify(bare.slice(0, 5)) === JSON.stringify(want) && !bare.some((w) => /delete/i.test(w)), bare);
      await clip('a sentence she never typed, from some other place entirely');
      const n0 = await ev("document.querySelectorAll('.board-canvas [data-box-id]').length");
      await pick('Paste'); await sleep(900);
      const n1 = await ev("document.querySelectorAll('.board-canvas [data-box-id]').length");
      ok(`[${name}] C8 Paste on bare ground makes no Card of words from outside`, n1 === n0, { n0, n1 });
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const pass = fails === 0 && count === EXPECTED;
console.log(pass ? `\nONE-RIGHT-CLICK-LIVE-DEC25 VERIFY: PASS (${count} checks)` : `\nONE-RIGHT-CLICK-LIVE-DEC25 VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(pass ? 0 : 1);
