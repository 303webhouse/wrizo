// INK - THE NOTES HOME (Notes slice 2; Fable, Dec 17, 1:51 pm; the picture wrizors-dec16-notes R3). Notes opens as her notes, newest first, each with its date and the Page it came from. Read live on the redesign (?reorg=1) at
// 1366 x 768, in Machina. Run on Actions (never on the box without a grant):  node apps/desktop/scripts/harness/notes-home-dec17.mjs
//   H1  the crumb reads Notes, with no Project or Shelf before it
//   H2  in a Project it opens on This Project: only the notes from that Project's Pages, and the count is theirs
//   H3  Everything shows all of them, newest first by when each was made (not by where its Card lies), and the count is all
//   H4  each note shows its date, and "From <Page>" only where it has a Page
//   H5  none of the Board's doors: no Start Pages, From a Deck, + Filed Pages, New Page or Add card
//   H6  New Note stands on the home and opens the box; what she keeps is first
//   H7  List shows the same notes as rows; Grid brings the columns back
//   H8  two notes selected: the bar says 2 and holds Move, Make Plan Rows and Remove Tag, each named, and nothing else but the way out
//   H9  Remove Tag takes the tag out of the selected notes' words and no other's; Undo puts it back
//   H10 Move puts the note's Card on a Board of hers and takes it off Notes; Undo brings it back
//   H11 Make Plan Rows writes a row on the Plan she picks, and the note stays
//   H12 a double press opens the note; what she writes is kept, and the note keeps the time it was made
//   H13 Delete sends the selected note to the Trash, and Undo brings it back
//   H14 "From <Page>" opens that Page
//   H15 a Notes Board holding a Card that is not words offers Open as a Board, and that shows the Board
//   H16 with no Project round her it opens on Everything, and This Project cannot be pressed
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 16;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => app.evalJs(code);
const click = (app, sel) => js(app, `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => js(app, `!!document.querySelector(${JSON.stringify(sel)})`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const settle = async (app) => {
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1400);
};
const go = async (app, hash, ms = 1800) => { await js(app, `location.hash = ${JSON.stringify(hash)}; null`); await sleep(ms); };
const home = (app) => go(app, '#/page/nh-notes');
const shown = (app) => js(app, "[...document.querySelectorAll('[data-notes-home] [data-note-card]')].map((e) => e.dataset.noteCard)");
const count = (app) => js(app, "(document.querySelector('[data-notes-count]')?.textContent || '').trim()");
const notes = (app) => js(app, 'window.wrizoNotes ? window.wrizoNotes.list().map((n) => n.box) : null');
const pick = async (app, id) => {
  const got = await js(app, `(() => { const c = document.querySelector('[data-notes-home] [data-note-card=${JSON.stringify(id)}]'); if (!c) return false; if (c.getAttribute('aria-pressed') !== 'true') c.click(); return true; })()`);
  await sleep(250);
  return got;
};
const clear = async (app) => { await click(app, '[data-notes-home] [data-view-clear]'); await sleep(250); };
const reach = async (app, which) => { await click(app, `[data-notes-home] [data-notes-reach="${which}"]`); await sleep(400); };
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await js(app, `(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Salt Crown');
    const p = W.wrizoCreateProject('Tidebreak');
    W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'nh-ch1', text: 'Low Water', projectId: p.id, source: 'page', origin: 'project', pageType: 'chapter' });
    W.wrizoCreateJournalPage({ id: 'nh-loose', text: 'A grocery Page', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'nh-board', text: 'Harbour', source: 'page', origin: 'loose', pageType: 'board' });
    const c = (id, y, text, madeAt, from) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.08, z: 1, text, madeAt, updatedAt: madeAt, ...(from ? { fromPage: from } : {}) });
    W.wrizoCreateJournalPage({ id: 'nh-notes', text: 'Notes', source: 'page', origin: 'system', pageType: 'board', boxes: [
      { id: 'nh-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-01-01T00:00:00.000Z' },
      c('n-old', 0.0, 'Book Two opens in drought. #idea', '2026-11-02T10:00:00.000Z', 'nh-ch1'),
      c('n-new', 0.1, 'Salt dried white on the shoulders. #idea', '2026-12-14T10:00:00.000Z', 'nh-ch1'),
      c('n-mid', 0.2, 'Ask about the bargain scene. #idea', '2026-12-05T10:00:00.000Z', 'nh-loose'),
      c('n-bare', 0.3, 'Names for the Guild captains.', '2026-10-20T10:00:00.000Z', null),
    ] });
    W.wrizoFlushNow();
    localStorage.setItem('wrizo-notes-journal-told', '1');
    return true;
  })()`);
  await js(app, "history.replaceState(null, '', '/?reorg=1#/page/nh-ch1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await settle(app);
  await home(app);

  await one('H1', async () => {
    const got = await js(app, "({ crumb: (document.querySelector('.reorg-top .reorg-top-names')?.textContent || '').trim(), project: !!document.querySelector('.reorg-top .reorg-top-names [data-top-name=\"project\"]') })");
    ok('H1: the crumb reads Notes, with no Project or Shelf before it', got.crumb === 'Notes' && !got.project, got);
  });
  await one('H2', async () => {
    const got = { on: await js(app, "document.querySelector('[data-notes-home] [data-notes-reach=\"project\"]')?.getAttribute('aria-pressed')"), ids: await shown(app), count: await count(app) };
    ok('H2: in a Project it opens on This Project: only the notes from its Pages, and the count is theirs', got.on === 'true' && got.ids.join() === 'n-new,n-old' && got.count === '2 notes', got);
  });
  await one('H3', async () => {
    await reach(app, 'all');
    const got = { ids: await shown(app), count: await count(app) };
    ok('H3: Everything shows all of them, newest first by when each was made', got.ids.join() === 'n-new,n-mid,n-old,n-bare' && got.count === '4 notes', got);
  });
  await one('H4', async () => {
    const got = await js(app, "[...document.querySelectorAll('[data-notes-home] [data-note-card]')].map((e) => ({ id: e.dataset.noteCard, when: (e.querySelector('[data-note-when]')?.textContent || '').trim(), from: (e.querySelector('[data-note-from]')?.textContent || '').trim() }))");
    const from = Object.fromEntries(got.map((g) => [g.id, g.from]));
    ok('H4: each note shows its date, and "From <Page>" only where it has a Page', got.length === 4 && got.every((g) => g.when.length > 1) && from['n-new'] === 'From Low Water' && from['n-mid'] === 'From A grocery Page' && from['n-bare'] === '', got);
  });
  await one('H5', async () => {
    const got = await js(app, `(() => { const all = [...document.querySelectorAll('.desk-frame-host button, .desk-frame-host [role=button]')].map((b) => [b.textContent, b.getAttribute('aria-label'), b.getAttribute('title'), b.getAttribute('data-tip')].join(' | ')); return { home: !!document.querySelector('[data-notes-home]'), bad: all.filter((s) => /Start Pages|From a Deck|Filed Pages|New Page|Add card/i.test(s) && !/wz-strip/.test(s)), pair: !!document.querySelector('.board-pair'), door: !!document.querySelector('[data-board-door="page"]') }; })()`);
    ok('H5: none of the Board\'s doors: no Start Pages, From a Deck, + Filed Pages, New Page or Add card', got.home && got.bad.length === 0 && !got.pair && !got.door, got);
  });
  await one('H6', async () => {
    // SUCCESSOR (FIX, Jan 1: L137 writes the button's name on it, New Note, so it needs no other label). The old line:
    //> const named = await js(app, "(() => { const b = document.querySelector('[data-notes-home] [data-notes-add]'); return b ? b.getAttribute('aria-label') : null; })()");
    const named = await js(app, "(() => { const b = document.querySelector('[data-notes-home] [data-notes-add]'); return b ? (b.getAttribute('aria-label') ?? b.textContent.trim()) : null; })()");
    await click(app, '[data-notes-home] [data-notes-add]');
    await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 4000 }).catch(() => {});
    await sleep(300);
    const open = await there(app, '[data-new-note] textarea');
    if (open) { await app.type('Kept from the home'); await sleep(150); await key(app, 'Enter', 'Enter', 13, 2); await sleep(900); }
    const first = await js(app, "(document.querySelector('[data-notes-home] [data-note-card]')?.textContent || '')");
    ok('H6: New Note stands on the home and opens the box; what she keeps is first', named === 'New Note' && open && /Kept from the home/.test(first), { named, open, first });
    await click(app, '[data-notes-kept] [data-notes-undo]'); await sleep(500);
    if (await there(app, '[data-new-note]')) { await click(app, '[data-new-note] [data-new-note-close]'); await sleep(300); }
    await reach(app, 'all');
  });
  await one('H7', async () => {
    const look = () => js(app, "(() => { const r = [...document.querySelectorAll('[data-notes-home] [data-note-card]')].map((e) => Math.round(e.getBoundingClientRect().left)); return { n: r.length, columns: new Set(r).size }; })()");
    await click(app, '[data-notes-view="list"]'); await sleep(400);
    const list = await look();
    await click(app, '[data-notes-view="grid"]'); await sleep(400);
    const grid = await look();
    ok('H7: List shows the same notes as rows; Grid brings the columns back', list.n === 4 && list.columns === 1 && grid.n === 4 && grid.columns > 1, { list, grid });
  });
  await one('H8', async () => {
    await pick(app, 'n-new'); await pick(app, 'n-mid');
    const got = await js(app, "(() => { const bar = document.querySelector('[data-notes-home] [data-view-bar]'); if (!bar) return null; return { many: (bar.querySelector('[data-view-many]')?.textContent || '').trim(), acts: [...bar.querySelectorAll('button')].map((b) => b.dataset.viewAct || (b.hasAttribute('data-view-clear') ? 'clear' : '?')), names: [...bar.querySelectorAll('button[data-view-act]')].map((b) => b.getAttribute('aria-label') + '/' + b.dataset.tip), words: [...bar.querySelectorAll('button')].map((b) => (b.textContent || '').trim()).join('') }; })()");
    ok('H8: two notes selected: the bar says 2 and holds Move, Make Plan Rows and Remove Tag, each named', got && got.many === '2 selected' && got.acts.join() === 'move,rows,remove,clear' && got.names.join() === 'Move/Move,Make Plan Rows/Make Plan Rows,Remove Tag/Remove Tag' && got.words === '', got);
  });
  await one('H9', async () => {
    await click(app, '[data-notes-home] [data-view-act="remove"]'); await sleep(600);
    if (await there(app, '[data-notes-home] [data-notes-tag-choice="idea"]')) { await click(app, '[data-notes-home] [data-notes-tag-choice="idea"]'); await sleep(600); }
    const read = async () => Object.fromEntries((await notes(app)).map((b) => [b.id, b.text]));
    const after = await read();
    const undid = await click(app, '[data-notes-home] [data-view-undo]'); await sleep(700);
    const back = await read();
    ok('H9: Remove Tag takes the tag out of the selected notes\' words and no other\'s; Undo puts it back', !/#idea/.test(after['n-new']) && !/#idea/.test(after['n-mid']) && /#idea/.test(after['n-old']) && undid && /#idea/.test(back['n-new']) && /#idea/.test(back['n-mid']), { after, undid, back });
    await clear(app);
  });
  await one('H10', async () => {
    const on = () => js(app, "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'nh-board')?.boxes?.filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt && /Guild captains/.test(b.text || '')).length || 0");
    await pick(app, 'n-bare');
    await click(app, '[data-notes-home] [data-view-act="move"]'); await sleep(400);
    const offered = await click(app, '[data-notes-home] [data-view-choice="nh-board"]'); await sleep(800);
    await js(app, 'window.wrizoFlushNow(); null');
    const moved = { there: await on(), ids: await shown(app) };
    const undid = await click(app, '[data-notes-home] [data-view-undo]'); await sleep(900);
    await js(app, 'window.wrizoFlushNow(); null');
    const back = { there: await on(), ids: await shown(app) };
    ok('H10: Move puts the note\'s Card on a Board of hers and takes it off Notes; Undo brings it back', offered && moved.there === 1 && !moved.ids.includes('n-bare') && undid && back.there === 0 && back.ids.includes('n-bare'), { offered, moved, undid, back });
    await clear(app);
  });
  await one('H11', async () => {
    const plan = await js(app, "(() => { const W = window; W.wrizoCreateJournalPage({ id: 'nh-plan', text: 'Plan for Low Water', source: 'page', origin: 'project', pageType: 'board' }); return !!W.wrizoPatchEntry('nh-ch1', { planBoardId: 'nh-plan' }); })()");
    await go(app, '#/page/nh-loose', 1500); await go(app, '#/page/nh-ch1', 1500); await home(app);
    await reach(app, 'all');
    await pick(app, 'n-old');
    await click(app, '[data-notes-home] [data-view-act="rows"]'); await sleep(400);
    const offered = await click(app, '[data-notes-home] [data-view-choice="nh-plan"]'); await sleep(800);
    // item141 (CHAT 1, Dec 17, 11:25 pm): a sleep is not a settle. The seam is waited for, then read; the line it replaces is kept below.
    await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam', timeout: 15000 });
    //> await js(app, 'window.wrizoFlushNow(); null');
    await js(app, 'window.wrizoFlushNow(); null');
    const rows = await js(app, "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'nh-plan')?.boxes?.filter((b) => /Book Two opens in drought/.test(b.text || '')).length || 0");
    ok('H11: Make Plan Rows writes a row on the Plan she picks, and the note stays', plan && offered && rows === 1 && (await shown(app)).includes('n-old'), { plan, offered, rows });
    await clear(app);
  });
  await one('H12', async () => {
    await js(app, `document.querySelector('[data-notes-home] [data-note-card="n-bare"]')?.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); null`);
    await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'the note open', timeout: 5000 }).catch(() => {});
    await sleep(700);
    const open = await there(app, '.board-popup-editor');
    if (open) {
      await app.type(' Hask'); await sleep(1500);
      await key(app, 'Escape', 'Escape', 27); await sleep(900);
    }
    const b = (await notes(app)).find((x) => x.id === 'n-bare');
    ok('H12: a double press opens the note; what she writes is kept, and the note keeps the time it was made', open && /Hask/.test(b?.text || '') && b?.madeAt === '2026-10-20T10:00:00.000Z', { open, b });
  });
  await one('H13', async () => {
    await clear(app);
    await pick(app, 'n-mid');
    await js(app, `document.querySelector('[data-notes-home] [data-note-card="n-mid"]')?.focus(); null`);
    await key(app, 'Delete', 'Delete', 46); await sleep(500);
    if (await there(app, '.wz-delete-confirm, [data-delete-confirm]')) { await click(app, '.wz-delete-confirm [data-confirm], [data-delete-confirm] [data-confirm]'); await sleep(500); }
    // PARKED (CHAT 1, Dec 22: a press that sends to the Trash says "Trash" - Fable's ticket, INK ff86d8b27). As it stood: await js(app, `(() => { const b = [...document.querySelectorAll('[role=dialog] button, [role=alertdialog] button')].find((x) => (x.textContent || '').trim() === 'Delete'); if (b) b.click(); })()`);
    await js(app, `(() => { const b = [...document.querySelectorAll('[role=dialog] button, [role=alertdialog] button')].find((x) => (x.textContent || '').trim() === 'Trash'); if (b) b.click(); })()`);
    await sleep(700);
    const gone = !(await shown(app)).includes('n-mid');
    const undid = await click(app, '[data-notes-home] [data-view-undo]'); await sleep(900);
    ok('H13: Delete sends the selected note to the Trash, and Undo brings it back', gone && undid && (await shown(app)).includes('n-mid'), { gone, undid, ids: await shown(app) });
    await clear(app);
  });
  await one('H14', async () => {
    const pressed = await click(app, '[data-notes-home] [data-note-card="n-mid"] [data-note-from]'); await sleep(1800);
    const at = await js(app, 'location.hash');
    ok('H14: "From <Page>" opens that Page', pressed && at === '#/page/nh-loose', { pressed, at });
  });
  await one('H15', async () => {
    await home(app);
    const before = await there(app, '[data-notes-as-board]');
    await js(app, "(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'nh-notes'); window.wrizoPatchEntry('nh-notes', { boxes: [...e.boxes, { id: 'nh-pin', kind: 'page-pin', entryId: 'nh-loose', x: 0.4, y: 0.4, w: 0.2, h: 0.1, z: 9 }] }); window.wrizoFlushNow(); return null; })()");
    await go(app, '#/page/nh-loose', 1500); await home(app);
    const offered = await click(app, '[data-notes-home] [data-notes-as-board]'); await sleep(1800);
    const board = await there(app, '.board-canvas');
    ok('H15: a Notes Board holding a Card that is not words offers Open as a Board, and that shows the Board', !before && offered && board, { before, offered, board });
  });
  await one('H16', async () => {
    await go(app, '#/page/nh-loose', 1800);
    await home(app);
    const got = await js(app, "(() => { const p = document.querySelector('[data-notes-home] [data-notes-reach=\"project\"]'), a = document.querySelector('[data-notes-home] [data-notes-reach=\"all\"]'); return { off: p ? p.disabled : null, all: a ? a.getAttribute('aria-pressed') : null }; })()");
    ok('H16: with no Project round her it opens on Everything, and This Project cannot be pressed', got.off === true && got.all === 'true', got);
  });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nNOTES-HOME-DEC17 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNOTES-HOME-DEC17 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
