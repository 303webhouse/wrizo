// ONE WORD SHE CHOSE HAS THE PAGE'S OWN MENU (Fable, Dec 31). A right-click on one chosen word gave the browser's menu, so a single word could not be commented on, highlighted or made a note that way (two words could).
//   W1  a word chosen by a double press, then a right-click on it: our menu, with Comment, Highlight and New Note
//   W2  Comment from it stands on that one word; chosen again, its menu holds Delete Comment, and one press takes it away
//   W3  a word the press itself picks (a Mac's right-click) keeps the browser's menu, with its spellings; so does a word with nothing chosen
//   W4  the menu key on one chosen word opens ours
// Run: node scripts/harness/one-word-menu-dec31.mjs   (from apps/desktop)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0, bad = 0;
const ok = (name, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1536, 864);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d); W.wrizoCreateJournalPage({ id: 'ow-1', text: 'Mara counted the lanterns twice.', projectId: p.id ?? p, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      localStorage.setItem('wrizo-mode-page-ow-1', 'drafting'); W.wrizoFlushNow(); W.wrizoTheme.set('machina'); return null; })()`);
    await ev("location.hash = '#/page/ow-1'; null"); await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 }); await sleep(900);
    // where the word stands
    const at = () => ev("(() => { for (const ed of document.querySelectorAll('.forward-only-editor')) { const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.data.indexOf('lanterns'); if (i < 0) continue; const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 8); const q = r.getBoundingClientRect(); if (q.left > 0 && q.width > 4) return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; } } return null; })()");
    // the right press as the browser sends it: the button down, (where asked) the browser's own pick of the word, then the menu's event; true where ours took it
    const right = (p, picks) => ev(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); const o = { bubbles: true, cancelable: true, clientX: ${p.x}, clientY: ${p.y}, button: 2, buttons: 2 }; e.dispatchEvent(new MouseEvent('mousedown', o));
      ${picks ? `{ const c = document.caretRangeFromPoint(${p.x}, ${p.y}), s = getSelection(); s.removeAllRanges(); s.addRange(c); s.modify('move', 'backward', 'word'); s.modify('extend', 'forward', 'word'); }` : ''}
      const m = new MouseEvent('contextmenu', o); e.dispatchEvent(m); return m.defaultPrevented; })()`);
    const menu = () => ev("[...document.querySelectorAll('.wz-ctx [role=menuitem]')].map((e) => (e.getAttribute('aria-label') || e.textContent || '').trim())");
    const pick = async (word) => { await ev(`[...document.querySelectorAll('.wz-ctx [role=menuitem]')].find((e) => (e.getAttribute('aria-label') || e.textContent || '').trim() === ${JSON.stringify(word)})?.click(); null`); await sleep(700); };
    const twice = async (p) => { await app.doubleClick(p.x, p.y); await sleep(400); return ev('String(getSelection()).trim()'); };
    const comments = () => ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ow-1'); return JSON.stringify(e?.pageSettings?.marks ?? []); })()");
    const away = async () => { await app.key('Escape'); await sleep(250); await app.key('Escape'); await sleep(250); await ev('getSelection().removeAllRanges(); null'); await sleep(150); };

    let p = await at();
    const chose = await twice(p), took = await right(p, false); await sleep(400); const list = await menu();
    ok('W1 one word she chose opens the page\'s own menu', chose === 'lanterns' && took && ['Comment', 'New Note'].every((w) => list.includes(w)) && list.some((w) => w.startsWith('Bold')), { chose, took, list });
    await pick('Comment'); await app.typeKeys('How many?'); await sleep(900); const noted = await comments(); await away();
    p = await at(); await twice(p); await right(p, false); await sleep(400); const held = await menu(); await pick('Delete Comment'); const gone = await comments(); await away();
    ok('W2 Comment stands on that one word, and Delete Comment takes it away', /How many\?/.test(noted) && held.includes('Delete Comment') && !/How many\?/.test(gone), { noted: noted.slice(0, 200), held, gone: gone.slice(0, 200) });
    p = await at(); await ev('getSelection().removeAllRanges(); null'); await sleep(200);
    const picked = await right(p, true); await sleep(300); const own = await menu(); await away();
    p = await at(); const bare = await right(p, false); await sleep(300); const none = await menu(); await away();
    ok('W3 a word the press itself picks, and a word with nothing chosen, keep the browser\'s own menu', !picked && !own.length && !bare && !none.length, { picked, own, bare, none });
    p = await at(); await twice(p); await ev("document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true })); null"); await sleep(400); const byKey = await menu();
    ok('W4 the menu key on one chosen word opens ours', byKey.includes('Comment'), byKey);
  });
} catch (e) {
  n += 1; bad += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 900));
}
console.log(bad ? `ONE-WORD-MENU-DEC31 VERIFY: FAIL - ${bad}/${n}` : `ONE-WORD-MENU-DEC31 VERIFY: PASS (${n} checks)`);
process.exit(bad ? 1 : 0);
