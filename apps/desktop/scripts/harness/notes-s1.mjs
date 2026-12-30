// TRUST - NOTES, SLICE 1, ON THE SCREEN (Fable, Dec 16, 6:29 pm and Dec 17, 4:05 am; the pictures wrizors-dec16-notes R1 and R5): Notes stands in the Journal's place on the rail, New Note is a box over her Page, and every door that made a
// Journal Page opens it. What is kept is notes-s1-unit.mjs. Read live on the redesign (?reorg=1) at 1366 x 768. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/notes-s1.mjs
//
//   R1  the rail's door in the Journal's place is named Notes, to the eye's word and to a screen reader
//   R2  its pop-out has New Note and Open Notes, and no New Page
//   T1  the top bar has a New Note button: an icon alone, named on hover and to a screen reader
//   B1  New Note opens a box with the caret in it, and her Page stays where it was: the same editor, the same rect
//   B2  the box says which Page she is on
//   B3  Ctrl + Enter keeps the note: the box goes, the note has her words, the time and that Page, and nothing is added to the Page
//   B4  her caret is back in the Page
//   B5  she is told it was kept, with Undo; Undo takes it back, and nothing is left in the Trash
//   B5b the words she took back are in the box again
//   B6  Escape shuts the box and keeps nothing; the words are there when she opens it again
//   B7  Keep with nothing written keeps nothing
//   P1  the pop-out lists her newest notes, newest first
//   P2  Open Notes shows them on the Notes Board
//   P3  the Notes Board cannot be named as the Journal
//   D1  /journal goes to the same Board
//   D2  narrow, off a writing surface: Catch is New Note and opens the box; the Journal's item is Notes
//   D3  Drawers, Create New: New Note, which opens the box
//   D4  no Notebook among her Projects
//   S1  a Page born in the Journal is on the Shelf's list
//   M1  after the move she is told once, with how many, and Put Them Back
//   M2  until she has been told, Empty Trash's question names them
//   M3  Put Them Back brings them back and the line goes
//   M4  told, it does not come again
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const there = (app, sel) => app.evalJs(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (app, sel) => app.evalJs(`(document.querySelector(${JSON.stringify(sel)})?.textContent || '').trim()`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const notes = (app) => app.evalJs('window.wrizoNotes ? window.wrizoNotes.list().map((n) => n.box) : null');
const settle = async (app) => {
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1400);
};
async function onPage(app) {
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/nt-a'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await settle(app);
}
// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J)
const byNoteKey = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74, nativeVirtualKeyCode: 74, modifiers: 1 }); return true; };

const boxOpen = async (app) => { await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 4000 }).catch(() => {}); await sleep(250); return there(app, '[data-new-note] textarea'); };
const boxShut = async (app) => { if (await there(app, '[data-new-note]')) { await click(app, '[data-new-note] [data-new-note-close]'); await sleep(300); } };
const keep = async (app, words) => {
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
  //> await click(app, '[data-top-notes]');
  await byNoteKey(app);
  if (!(await boxOpen(app))) return false;
  await app.type(words); await sleep(150);
  await key(app, 'Enter', 'Enter', 13, 2); await sleep(500);
  return true;
};
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateDrawer('Grants');
    W.wrizoCreateJournalPage({ id: 'nt-a', text: 'Salt on his coat when he came in.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await onPage(app);

  await one('R1: the rail door is named Notes', async () => {
    const got = await app.evalJs(`(() => { const b = document.querySelector('${door('journal')}'); return b ? { word: b.getAttribute('data-rail-word'), label: (b.querySelector('.wz-strip-label')?.textContent || '').trim() } : null; })()`);
    ok('R1: the rail door is named Notes', got?.word === 'Notes' && got?.label === 'Notes', got);
  });
  await one('R2: its pop-out has New Note and Open Notes, and no New Page', async () => {
    await click(app, door('journal')); await sleep(1100);
    const got = await app.evalJs(`(() => { const p = document.querySelector('.wz-cascade-panel[data-category="journal"]'); return p ? { add: !!p.querySelector('[data-notes-new]'), open: !!p.querySelector('[data-notes-open]'), words: p.textContent } : null; })()`);
    // SUCCESSOR (TRUST, Dec 26: with no note yet the Notes pop-out is New Note alone, no search box and no Open Notes (Fable, Dec 26); P2 below presses Open Notes once she has two). As it stood, verbatim:
    //> ok('R2: its pop-out has New Note and Open Notes, and no New Page', got?.add && got?.open && !/New (Page|Doc)/.test(got.words), got);
    ok('R2: its pop-out has New Note alone with no note yet, and no New Page', got?.add && !got?.open && !/New (Page|Doc)/.test(got.words), got);
    await click(app, door('journal')); await sleep(650);
  });
  // PARKED, NO SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row's New Note button is gone, and this asked for the button itself). The lines, verbatim:
  //> await one('T1: the top bar has a New Note button: an icon alone, named', async () => {
  //>   const got = await app.evalJs(`(() => { const b = document.querySelector('.reorg-top [data-top-notes]'); if (!b) return null; const r = b.getBoundingClientRect(); return { words: (b.textContent || '').trim(), icon: !!b.querySelector('svg'), aria: b.getAttribute('aria-label'), title: b.getAttribute('title'), w: r.width }; })()`);
  //>   ok('T1: the top bar has a New Note button: an icon alone, named', got?.words === '' && got?.icon && got?.aria === 'New Note' && got?.title === 'New Note' && got?.w > 0, got);
  //> });
  await one('B1-B5: keep a note from a Page', async () => {
    const before = await app.evalJs(`(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; window.__ed = e; e.focus(); const r = e.getBoundingClientRect(); return { rect: [r.left, r.top, r.width, r.height].map(Math.round).join(), focused: document.activeElement === e }; })()`);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
    //> await click(app, '[data-top-notes]');
    await byNoteKey(app);
    const open = await boxOpen(app);
    const during = await app.evalJs(`(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const r = e.getBoundingClientRect(); return { same: e === window.__ed, rect: [r.left, r.top, r.width, r.height].map(Math.round).join(), inBox: !!document.activeElement?.closest?.('[data-new-note]') && document.activeElement.tagName === 'TEXTAREA' }; })()`);
    ok('B1: New Note opens a box with the caret in it, and her Page stays where it was', open && during?.same && during?.inBox && before?.rect === during?.rect, { before, during, open });
    const from = await text(app, '[data-new-note] [data-new-note-from]');
    ok('B2: the box says which Page she is on', /Salt on his coat/.test(from), from);
    await app.type('the lamp in chapter two'); await sleep(200);
    await key(app, 'Enter', 'Enter', 13, 2); await sleep(600);
    const list = await notes(app);
    const page = await app.evalJs("window.__ed ? window.__ed.textContent : null");
    ok('B3: Ctrl + Enter keeps the note, with her words, the time and that Page, and nothing is added to the Page', !(await there(app, '[data-new-note]')) && list?.length === 1 && list[0].text === 'the lamp in chapter two' && !!list[0].madeAt && list[0].fromPage === 'nt-a' && !/lamp/.test(page || 'lamp'), { list, page });
    const focus = await app.evalJs("document.activeElement === window.__ed");
    ok('B4: her caret is back in the Page', focus === true, { focus });
    const told = await text(app, '[data-notes-kept]');
    const undid = await click(app, '[data-notes-kept] [data-notes-undo]'); await sleep(500);
    const after = await notes(app);
    ok('B5: she is told it was kept, with Undo; Undo takes it back', /Kept in Notes/.test(told) && undid && Array.isArray(after) && after.length === 0 && !(await there(app, '[data-notes-kept]')), { told, undid, after });
  });
  await one('B6: Escape shuts the box and keeps nothing; the words are there when she opens it again', async () => {
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
    //> await click(app, '[data-top-notes]'); await boxOpen(app);
    await byNoteKey(app); await boxOpen(app);
    const undone = await app.evalJs("document.querySelector('[data-new-note] textarea')?.value ?? null");
    ok('B5b: the words she took back are in the box again', undone === 'the lamp in chapter two', { undone });
    await app.evalJs(`(() => { const t = document.querySelector('[data-new-note] textarea'); if (!t) return; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, ''); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); })()`);
    await sleep(200);
    await app.type('half a thought'); await sleep(200);
    await key(app, 'Escape', 'Escape', 27); await sleep(400);
    const shut = !(await there(app, '[data-new-note]')), none = (await notes(app))?.length === 0;
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
    //> await click(app, '[data-top-notes]'); await boxOpen(app);
    await byNoteKey(app); await boxOpen(app);
    const still = await app.evalJs("document.querySelector('[data-new-note] textarea')?.value ?? null");
    ok('B6: Escape shuts the box and keeps nothing; the words are there when she opens it again', shut && none && still === 'half a thought', { shut, none, still });
    await app.evalJs(`(() => { const t = document.querySelector('[data-new-note] textarea'); if (!t) return; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, ''); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await sleep(250);
  });
  await one('B7: Keep with nothing written keeps nothing', async () => {
    const open = await there(app, '[data-new-note]');
    await key(app, 'Enter', 'Enter', 13, 2); await sleep(400);
    ok('B7: Keep with nothing written keeps nothing', open && (await notes(app))?.length === 0, { open });
    await boxShut(app);
  });
  // THE KEY (Fable, Dec 17, 6:22 am): Alt J, Option J on a Mac, matched on the key's place (a Mac types a character for it), and never from a field that is not her Page or a Card.
  await one('K1: Alt J on her Page opens New Note, and types nothing', async () => {
    const before = await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; window.__ed = e; e.focus(); window.__jTaken = null; window.addEventListener('keydown', (ev) => { if (ev.code === 'KeyJ') window.__jTaken = ev.defaultPrevented; }); return { words: e.textContent, focused: document.activeElement === e }; })()");
    await key(app, '\u2206', 'KeyJ', 74, 1);
    const open = await boxOpen(app);
    const got = await app.evalJs("({ taken: window.__jTaken, words: window.__ed ? window.__ed.textContent : null })");
    ok('K1: Alt J on her Page opens New Note, and types nothing', before?.focused && open && got.taken === true && got.words === before.words, { before, open, got });
    await boxShut(app);
  });
  await one('K2: Alt J with nothing focused opens it too', async () => {
    await app.evalJs("document.activeElement && document.activeElement.blur(); null");
    await key(app, 'j', 'KeyJ', 74, 1);
    const open = await boxOpen(app);
    ok('K2: Alt J with nothing focused opens it too', open);
    await boxShut(app);
  });
  await one('K3: Alt J in any other field opens nothing and takes nothing', async () => {
    const got = [];
    for (const make of ["document.createElement('input')", "document.createElement('textarea')", "Object.assign(document.createElement('div'), { contentEditable: 'true', textContent: 'x' })"]) {
      await app.evalJs(`(() => { const f = ${make}; f.id = 'nt-other'; f.style.cssText = 'position:fixed;left:4px;top:4px;width:80px;height:24px;z-index:99999'; document.body.appendChild(f); f.focus(); window.__jTaken = null; })()`);
      await key(app, 'j', 'KeyJ', 74, 1);
      await sleep(500);
      got.push(await app.evalJs("(() => { const r = { on: document.activeElement?.id === 'nt-other', open: !!document.querySelector('[data-new-note]'), taken: window.__jTaken }; document.getElementById('nt-other')?.remove(); return r; })()"));
      await boxShut(app);
    }
    ok('K3: Alt J in any other field opens nothing and takes nothing', got.length === 3 && got.every((g) => g.on && !g.open && g.taken === false), got);
  });
  await one('K4: only Alt and that key: not with Ctrl (AltGr) and not with Shift', async () => {
    const got = [];
    for (const mods of [3, 9, 5]) {
      await app.evalJs("document.activeElement && document.activeElement.blur(); null");
      await key(app, 'j', 'KeyJ', 74, mods);
      await sleep(500);
      got.push(await there(app, '[data-new-note]'));
      await boxShut(app);
    }
    ok('K4: only Alt and that key: not with Ctrl (AltGr) and not with Shift', got.length === 3 && got.every((open) => !open), got);
  });
  await one('P1: the pop-out lists her newest notes, newest first', async () => {
    await keep(app, 'first of two'); await keep(app, 'second of two');
    await click(app, door('journal')); await sleep(1100);
    const rows = await app.evalJs("[...document.querySelectorAll('.wz-cascade-panel[data-category=\"journal\"] [data-notes-row]')].map((r) => r.textContent)");
    ok('P1: the pop-out lists her newest notes, newest first', rows?.length === 2 && /second of two/.test(rows[0]) && /first of two/.test(rows[1]), rows);
  });
  let boardPath = null;
  await one('P2: Open Notes shows them on the Notes Board', async () => {
    await click(app, '[data-notes-open]'); await sleep(2200);
    const got = await app.evalJs("({ path: location.hash, words: document.body.innerText })");
    boardPath = got.path;
    ok('P2: Open Notes shows them on the Notes Board', /^#\/page\//.test(got.path) && got.path !== '#/page/nt-a' && /first of two/.test(got.words) && /second of two/.test(got.words), { path: got.path, words: got.words.slice(0, 300) });
    ok('P3: the Notes Board is not called the Journal', /Notes/i.test(got.words) && !/Journal|Notebook/i.test(got.words), got.words.slice(0, 500));
  });
  await one('D1: /journal goes to the same Board', async () => {
    await app.evalJs("location.hash = '#/page/nt-a'; null"); await sleep(1500);
    await app.evalJs("location.hash = '#/journal'; null"); await sleep(1800);
    const at = await app.evalJs('location.hash');
    ok('D1: /journal goes to the same Board', !!boardPath && boardPath !== '#/page/nt-a' && at === boardPath, { at, boardPath });
  });
  await one('D4: no Notebook among her Projects', async () => {
    await onPage(app);
    await click(app, door('reorg-projects')); await sleep(1100);
    const got = await app.evalJs("({ rows: document.querySelectorAll('[data-reorg-project]').length, notebook: !!document.querySelector('[data-reorg-project=\"notebook\"]') })");
    ok('D4: no Notebook among her Projects', got.rows > 0 && !got.notebook, got);
    await click(app, door('reorg-projects')); await sleep(650);
  });
  await one('M1: after the move she is told once, with how many, and Put Them Back', async () => {
    await app.evalJs("window.wrizoCreateJournalPage({ id: 'nt-j', text: 'Kept from the old Journal', source: 'page', origin: 'journal' }); window.wrizoCreateJournalPage({ id: 'nt-k', text: 'Another from the old Journal', source: 'page', origin: 'journal' }); window.wrizoNotes && window.wrizoNotes.unmark(); window.wrizoNotes && window.wrizoNotes.move(); null");   // the harness has the automatic move off (__wrizoNoBootstrap); big-projects-1a E6 holds it on
    await onPage(app);
    const n = await app.evalJs("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => (e.id === 'nt-j' || e.id === 'nt-k') && e.deletedAt).length");
    const said = await text(app, '[data-notes-moved]');
    ok('M1: after the move she is told once, with how many, and Put Them Back', n === 2 && /\b2\b/.test(said) && /Journal/.test(said) && (await there(app, '[data-notes-moved] [data-notes-put-back]')), { n, said });
  });
  await one('M2: until she has been told, Empty Trash names them', async () => {
    await app.evalJs("location.hash = '#/trash'; null"); await sleep(2200);
    await app.evalJs(`(() => { const c = document.querySelector('.board-canvas') || document.querySelector('[data-board-canvas]'); if (!c) return; const r = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + r.width - 30, clientY: r.top + r.height - 30 })); })()`);
    await sleep(500);
    await app.evalJs(`(() => { const b = [...document.querySelectorAll('button, [role="menuitem"]')].find((x) => /Empty Trash/.test(x.textContent || '')); if (b) b.click(); })()`);
    await sleep(600);
    const words = await app.evalJs('document.body.innerText');
    ok('M2: until she has been told, Empty Trash names them', /for good\?/.test(words) && /2 of them are from your Journal/.test(words), words.slice(0, 600));
    await key(app, 'Escape', 'Escape', 27); await sleep(400);
  });
  await one('M3: Put Them Back brings them back and the line goes', async () => {
    await onPage(app);
    const pressed = await click(app, '[data-notes-moved] [data-notes-put-back]'); await sleep(700);
    const back = await app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => (e.id === 'nt-j' || e.id === 'nt-k') && !e.deletedAt).length`);
    ok('M3: Put Them Back brings them back and the line goes', pressed && back === 2 && !(await there(app, '[data-notes-moved]')), { pressed, back });
  });
  await one('M4: told, it does not come again', async () => {
    await onPage(app);
    ok('M4: told, it does not come again', (await app.evalJs("!!window.wrizoNotes && window.wrizoNotes.told()")) === true && !(await there(app, '[data-notes-moved]')));
  });
  await one('S1: a Page born in the Journal is on the Shelf\'s list', async () => {
    await onPage(app);
    await click(app, door('reorg-unfiled')); await sleep(1200);
    const words = await app.evalJs(`document.querySelector('.wz-cascade-panel[data-category="reorg-unfiled"]')?.textContent || ''`);
    ok('S1: a Page born in the Journal is on the Shelf\'s list', /Kept from the old Journal/.test(words), words.slice(0, 400));
    await click(app, door('reorg-unfiled')); await sleep(650);
  });
  await one('D3: Drawers, Create New: New Note', async () => {
    await app.evalJs("location.hash = '#/drawers'; null"); await sleep(1800);
    await app.evalJs(`(() => { const c = [...document.querySelectorAll('.dz-caret')].find((x) => x.textContent === '▸'); if (c) (c.closest('button') || c).click(); })()`);
    await sleep(500);
    await app.evalJs(`(() => { const b = [...document.querySelectorAll('button')].find((x) => /Create New/.test(x.textContent || '')); if (b) b.click(); })()`);
    await sleep(400);
    const got = await app.evalJs(`(() => { const all = [...document.querySelectorAll('.dz-createnew button')].map((b) => (b.textContent || '').trim()); const b = [...document.querySelectorAll('.dz-createnew button')].find((x) => (x.textContent || '').trim() === 'New Note'); if (b) b.click(); return all; })()`);
    const open = await boxOpen(app);
    ok('D3: Drawers, Create New: New Note', open && !got.some((w) => /New Page/.test(w)), { got, open });
    await boxShut(app);
  });
  await one('D2: narrow: Catch is New Note; the Journal\'s item is Notes', async () => {
    await app.emulateDpr(1, 1000, 768);
    await app.evalJs("location.hash = '#/drawers'; null");
    await app.reload(); await settle(app);
    const got = await app.evalJs(`(() => { const r = document.querySelector('.desk-rail'); if (!r) return null; return { words: [...r.querySelectorAll('.desk-rail-label')].map((e) => (e.textContent || '').trim()) }; })()`);
    await click(app, '.desk-rail .desk-rail-catch');
    const open = await boxOpen(app);
    ok('D2: narrow: Catch is New Note; the Journal\'s item is Notes', open && got?.words.includes('New Note') && got?.words.includes('Notes') && !got?.words.includes('Catch') && !got?.words.includes('Journal'), { got, open });
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nNOTES-S1 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNOTES-S1 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
