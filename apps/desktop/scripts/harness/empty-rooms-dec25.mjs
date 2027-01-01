// INK - THE EMPTY PLACES (the menus, piece P; Fable, Dec 25, 2:51 am). An empty place shows the blank thing itself and one press, never a zero or a "yet". Read live on the redesign (?reorg=1) at 1366 x 768, in Machina.
// Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/empty-rooms-dec25.mjs
//   E1  Notes with none: one blank note stands first, ready to type in; no count, no "This Project, Everything", no line saying there is nothing, and nothing written yet
//   E2  her first word saves the note; the field stays in her hands and the count arrives
//   E3  leaving the field leaves the Card, with her words exactly
//   E4  a blank note left with no words leaves nothing behind: no Card, nothing in the Trash
//   E5  notes elsewhere but none in this Project: the blank note and the switch stand, no "0 notes"
//   E6  words brought in from outside are not pasted into the blank note
//   T1  the Trash, empty, says what waits there, and nothing about a Board: no "Connect Page", no place line, no zoom
//   T2  with something in the Trash the line is gone
//   T3  the control: an ordinary Board keeps Connect Page and its zoom
//   B1  a new Timeline asks its question with no Card window standing over it
//   B2  a new Family Board opens with its one blank Card standing on it, chosen (Fable, Dec 25, 9:44 pm: a Board opens as a Board, no window by itself)
//   B3  Draw on a Board: the Board opens with her pen out and its tools in reach, and no Card window over them
//   F1  in Flux the empty Trash has no hint about dragging Cards and no counts of zero
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 13;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const go = async (app, hash, ms = 1800) => { await js(app, `location.hash = ${JSON.stringify(hash)}; null`); await sleep(ms); };
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };
const room = (app) => js(app, "(() => { const h = document.querySelector('[data-notes-home]'), f = h && h.querySelector('[data-note-blank] textarea'); return { home: !!h, blank: !!f, ready: !!f && document.activeElement === f, value: f ? f.value : null, count: (h?.querySelector('[data-notes-count]')?.textContent || '').trim(), reach: !!h?.querySelector('[data-notes-reach]'), cards: h ? h.querySelectorAll('[data-note-card]').length : -1, says: (h?.querySelector('.wz-tagview-none')?.textContent || '').trim(), words: h ? h.innerText : '' }; })()");
const kept = (app) => js(app, "(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const notes = all.filter((e) => (e.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'notes')); const live = notes.flatMap((e) => (e.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt)); return { texts: live.map((b) => b.text), all: notes.flatMap((e) => (e.boxes || []).filter((b) => b.kind === 'text')).map((b) => ({ gone: !!(b.deletedAt || b.purgedAt), trashed: !!b.deletedAt && !b.purgedAt, text: b.text })) }; })()");
const fresh = async (app) => {
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await js(app, "window.wrizoCreateJournalPage({ id: 'er-loose', text: 'A loose Page', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await js(app, "history.replaceState(null, '', '/?reorg=1#/page/er-loose'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(900);
};
const type = async (app, text) => { await app.cdp('Input.insertText', { text }); await sleep(500); };
const away = async (app) => { await js(app, "document.activeElement && document.activeElement.blur(); null"); await sleep(700); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);

  await one('E1', async () => {
    await fresh(app);
    await go(app, '#/journal', 2200);
    const got = await room(app);
    const stored = await kept(app);
    ok('E1: with no notes, one blank note stands ready to type in; no count, no reach switch, no line saying there is nothing, and nothing written', got.blank && got.ready && got.count === '' && !got.reach && got.cards === 0 && got.says === '' && !/\byet\b|\b0 /i.test(got.words) && stored.all.length === 0, { got, stored });
  });
  await one('E2', async () => {
    await type(app, 'Salt on the sill');
    const got = await room(app);
    const stored = await kept(app);
    ok('E2: her first words are saved, the field stays in her hands, and the count arrives', got.blank && got.ready && got.value === 'Salt on the sill' && got.cards === 0 && got.count === '1 note' && stored.texts.join('|') === 'Salt on the sill', { got, stored });
  });
  await one('E3', async () => {
    await type(app, ', again.');
    await away(app);
    const got = await room(app);
    const stored = await kept(app);
    // SUCCESSOR (FIX, Jan 1: L137, the New Note box stands in Notes whenever nothing is filtered, and empties when she leaves it). The old line:
    //> ok('E3: leaving the field leaves the Card, with her words exactly', !got.blank && got.cards === 1 && stored.texts.join('|') === 'Salt on the sill, again.' && got.words.includes('Salt on the sill, again.'), { got, stored });
    ok('E3: leaving the field leaves the Card, with her words exactly', got.blank && got.value === '' && got.cards === 1 && stored.texts.join('|') === 'Salt on the sill, again.' && got.words.includes('Salt on the sill, again.'), { got, stored });
  });
  await one('E4', async () => {
    await fresh(app);
    await go(app, '#/journal', 2200);
    await type(app, 'x');
    const made = await kept(app);
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
    await sleep(300);
    await away(app);
    const got = await room(app);
    const stored = await kept(app);
    ok('E4: a blank note left with no words leaves nothing behind, in Notes or in the Trash', made.texts.join('|') === 'x' && got.blank && got.cards === 0 && stored.texts.length === 0 && stored.all.every((b) => b.gone && !b.trashed), { made, got, stored });
  });
  await one('E5', async () => {
    await fresh(app);
    await js(app, `(() => {
      const W = window, d = W.wrizoCreateDrawer('Salt Crown'), p = W.wrizoCreateProject('Tidebreak');
      W.wrizoSetProjectDrawer(p.id, d.id);
      W.wrizoCreateJournalPage({ id: 'er-ch1', text: 'Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
      W.wrizoCreateJournalPage({ id: 'er-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [
        { id: 'er-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' },
        { id: 'er-n1', kind: 'text', x: 0.05, y: 0, w: 0.3, h: 0.08, z: 1, text: 'A note with no Page', madeAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' },
      ] });
      W.wrizoFlushNow(); localStorage.setItem('wrizo-notes-journal-told', '1'); return true;
    })()`);
    await go(app, '#/page/er-ch1', 1800);
    await go(app, '#/page/er-notes', 2200);
    const got = await room(app);
    // SUCCESSOR (FIX, Jan 1: L137, the New Note box stands in Notes whenever nothing is filtered, and empties when she leaves it). The old line:
    //> ok('E5: with notes elsewhere and none in this Project, the blank note and the switch stand, and no "0 notes"', got.blank && got.reach && got.count === '' && got.cards === 0 && got.says === '' && !/\byet\b|\b0 /i.test(got.words), got);
    ok('E5: with notes elsewhere and none in this Project, the blank note and the switch stand over the note elsewhere, and no "0 notes"', got.blank && got.reach && got.count === '1 note' && got.cards === 1 && got.says === '' && !/\byet\b|\b0 /i.test(got.words), got);
  });
  await one('E6', async () => {
    await fresh(app);
    await go(app, '#/journal', 2200);
    const stopped = await js(app, "(() => { const f = document.querySelector('[data-note-blank] textarea'); if (!f) return null; const data = new DataTransfer(); data.setData('text/plain', 'Words written by somebody else, a whole sentence of them, brought in from outside.'); const e = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }); f.dispatchEvent(e); return e.defaultPrevented; })()");
    const stored = await kept(app);
    ok('E6: words from outside are not pasted into the blank note', stopped === true && stored.texts.length === 0, { stopped, stored });
  });

  const board = (app) => js(app, "(() => ({ line: (document.querySelector('[data-trash-empty]')?.textContent || '').trim(), connect: !!document.querySelector('[data-top-connect]'), place: !!document.querySelector('[data-top-place]'), zoom: !!document.querySelector('[data-board-zoom]'), canvas: !!document.querySelector('.board-canvas'), head: (document.querySelector('.reorg-top')?.innerText || '').replace(/\\s+/g, ' ').trim() }))()");
  await one('T1', async () => {
    await fresh(app);
    await go(app, '#/trash', 2600);
    const got = await board(app);
    ok('T1: the empty Trash says what waits there, with no Connect Page, no place line and no zoom', got.canvas && got.line === 'What you delete waits here.' && !got.connect && !got.place && !got.zoom, got);
  });
  await one('T2', async () => {
    await app.waitFor("typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams' });
    await js(app, "window.wrizoPatchEntry('er-loose', { deletedAt: new Date().toISOString() }); window.wrizoFlushNow(); null");
    await go(app, '#/journal', 1500);
    await go(app, '#/trash', 2600);
    const got = await board(app);
    ok('T2: with something in the Trash the line is gone', got.canvas && got.line === '' && !got.connect && !got.zoom, got);
  });
  await one('T3', async () => {
    await app.waitFor("typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams' });
    await js(app, "window.wrizoCreateJournalPage({ id: 'er-board', text: 'Harbour', source: 'page', origin: 'loose', pageType: 'board' }); window.wrizoFlushNow(); null");
    await go(app, '#/page/er-board', 2600);
    const got = await board(app);
    ok('T3: an ordinary Board keeps Connect Page, its place line and its zoom', got.canvas && got.connect && got.place && got.zoom && got.line === '', got);
  });
  const born = (app) => js(app, "(() => ({ question: !!document.querySelector('.deck-wizard-strip'), card: !!document.querySelector('.board-popup-editor'), ready: !!document.querySelector('.board-popup-editor') && document.querySelector('.board-popup-editor').contains(document.activeElement) }))()");
  await one('B1', async () => {
    await fresh(app);
    await go(app, '#/page/new?kind=board&deck=timeline', 3000);
    const got = await born(app);
    ok('B1: a new Timeline asks its question, with no Card window over it', got.question && !got.card, got);
  });
  await one('B2', async () => {
    await fresh(app);
    await go(app, '#/page/new?kind=board&deck=people-and-houses', 3000);
    const got = await born(app);
    const one = await js(app, "({ cards: document.querySelectorAll('.board-canvas [data-box-id]').length, chosen: document.querySelector('.board-canvas [data-box-id]')?.getAttribute('data-selected') })");
    ok('B2: a new Family Board opens with its one blank Card standing on it, chosen, and no window over it', !got.card && !got.question && one.cards === 1 && one.chosen === 'true', { ...got, ...one });
  });
  await one('B3', async () => {
    await fresh(app);
    await js(app, "localStorage.setItem('wrizo-mode-page-er-loose', 'drafting'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const press = async (sel) => { const at = await js(app, "(() => { const e = document.querySelector(" + JSON.stringify(sel) + "); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()"); if (!at) return false; await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700); return true; };
    const menu = await menuAt(app, 'left', 'ink');
    if (await js(app, "document.querySelector('.wz-ink-studio')?.getAttribute('aria-expanded') === 'false'")) await press('.wz-ink-studio');
    const door = await press('.wz-ink-door');
    await sleep(2500);
    const got = await js(app, "({ board: !!document.querySelector('.board-canvas'), card: !!document.querySelector('.board-popup-editor'), pen: document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') === 'true', tools: !!document.querySelector('.wz-sliver-panel[data-open=\"true\"] .wz-ink-face') })");
    ok('B3: Draw on a Board opens the Board with her pen out and its tools in reach, and no Card window over them', door && got.board && got.pen && got.tools && !got.card, { menu, door, ...got });
  });
  await one('F1', async () => {
    await fresh(app);
    await app.waitFor("!!window.wrizoTheme", { label: 'the theme seam' });
    await js(app, "window.wrizoTheme.set('flux'); null");
    await go(app, '#/trash', 3000);
    const got = await js(app, "({ theme: document.documentElement.getAttribute('data-theme'), line: (document.querySelector('[data-trash-empty]')?.textContent || '').trim(), words: document.body.innerText.split(String.fromCharCode(10)).join(' ') })");
    ok('F1: in Flux the empty Trash says what waits there, with no drag hint and no count of zero', got.theme === 'flux' && got.line !== '' && !/drag a|cards 0|connections 0/i.test(got.words), got);
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nEMPTY-ROOMS-DEC25 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nEMPTY-ROOMS-DEC25 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
