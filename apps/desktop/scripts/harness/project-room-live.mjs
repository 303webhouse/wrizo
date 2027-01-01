// THE PROJECT ROOM, LIVE (build step 3's last slice, T3; Fable, Dec 9, 1:19 pm; mockup C11). Machina, ?reorg=1, behind ?plans=1. A read-only room laid over the open Page: a Project's Pages, then its Boards, as cards.
//   ARRIVE   a Tabletop Campaign made through the guide (real pointer) arrives with the room up: the name, "Tabletop Campaign · new · ...", Pages · 4 and Boards · 5 in order, each card with its tag and the type's line, the one foot
//            line; no "Lay Out a Novel" button; the foot's Session to Story line (C11)
//   UNDER    the Page under the room stays mounted and unmoved, keys pressed while the room is up do not reach it, and Escape closes the room
//   ROW      a Project's row in the Projects list has a door, named for a screen reader and on hover; the Notebook's row has none. Opened from the row: no type line, no "new", no card lines, no foot; each card says what it holds
//   SAVES    opening and closing the room writes nothing: every stored collection is the same, byte for byte
//   WORDS    a card shows her first words once there are some
//   OPENS    a Board card opens that Board, a Page card that Page, and the room is gone
//   CLOSES   the close button closes it; so does a press outside it, and that press still does its own job
//   ORDER    Boards made in the same instant are listed in the order they were made
//   OTHERS   another type (a Serial) arrives on its Page as before, with no room
//            PARKED (Dec 10, Fable 7:31 am: a Serial brings four things and now arrives with the room up, project-room-four SERIAL); its successor below is a Screenplay, which brings three
//   OFF      the switch off, and Arbor and Flux with it on: no door on any row
// Every press is a trusted pointer event on a control shown to be reached first (no scripted click). Seeding goes through the app's seams.
// Run (the Actions harness):  node apps/desktop/scripts/harness/project-room-live.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's piece E - the list's rows carry one ⋯): a Project's room is a line of its row's menu. Each old line is kept verbatim (//>) with its successor.
import { roomByMenu, roomDoors } from './one-list/doors.mjs';

process.env.WS_PLACE = '1';
const TOTAL = 10;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1400)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const J = (v) => JSON.stringify(v);

const STORE = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers').filter((d) => !d.deletedAt), sets: g('writer-studio-projects').filter((p) => !p.deletedAt), entries: g('writer-studio-journal-entries').filter((e) => !e.deletedAt) }; })()";
// the room as drawn; `seen` is whether a real pointer at a card's middle reaches that card
const ROOM = `(() => {
  const r = document.querySelector('[data-project-room]'); if (!r) return null;
  const text = (root, sel) => { const e = root.querySelector(sel); return e ? e.textContent.trim() : null; };
  // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
  //> const group = (g) => { const s = r.querySelector('[data-room-group=' + g + ']'); if (!s) return null; return { head: text(s, '[data-room-head]'), cards: [...s.querySelectorAll('[data-room-card]')].map((c) => { const b = c.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { id: c.dataset.roomCard, name: text(c, '[data-room-card-name]'), tag: text(c, '[data-room-card-tag]'), line: text(c, '[data-room-card-line]'), count: text(c, '[data-room-card-count]'), words: text(c, '[data-room-card-words]'), list: [...c.querySelectorAll('[data-room-card-item]')].map((i) => i.textContent), seen: !!hit && c.contains(hit) }; }) }; };
  const group = (g) => { const s = r.querySelector('[data-room-group=' + g + ']'); if (!s) return null; return { head: text(s, '[data-room-head]'), cards: [...s.querySelectorAll('[data-room-card]')].map((c) => { const b = c.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { id: c.dataset.roomCard, name: text(c, '[data-room-card-name]'), picture: c.querySelector('.wz-pp-stand svg') ? 'board' : c.querySelector('.wz-sheets') ? 'sheet' : c.querySelector('.wz-room-words') ? 'words' : null, notes: c.querySelectorAll('.wz-shape-note').length, line: text(c, '[data-room-card-line]'), count: text(c, '[data-room-card-count]'), words: text(c, '[data-room-card-words]'), list: [...c.querySelectorAll('[data-room-card-item]')].map((i) => i.textContent), seen: !!hit && c.contains(hit) }; }) }; };
  const box = r.getBoundingClientRect(), rail = document.querySelector('[data-reorg-rail]'), rr = rail ? rail.getBoundingClientRect() : null;
  return { id: r.dataset.projectRoom, name: text(r, '[data-room-name]'), line: text(r, '[data-room-line]'), foot: text(r, '[data-room-foot]'), tip: text(r, '[data-room-tip]'), all: r.textContent, pages: group('pages'), boards: group('boards'), clearOfRail: !!rr && box.left >= rr.right - 1, fits: box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1 };
})()`;
const UNDER = "(() => { const e = document.querySelector('.forward-only-editor, .mode-page [contenteditable]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })()";

// a REAL pointer press, after showing the control is seen and reached: it has a box, nothing covers its middle
async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}

async function open(app, plans, { theme = 'machina', page = 'pg-1' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-mode-page-' + ${q(page)}, 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=${plans}#/page/' + ${q(page)}); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
async function openProjects(app) {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) return press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800);
  return { pressed: true };
}
async function openFromRow(app, drawerId) {
  await openProjects(app);
  //> return press(app, `[data-room-door=${q(drawerId)}]`, 900);
  return roomByMenu(app, drawerId);
}
async function startFromGuide(app, path) {
  await openProjects(app);
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
  //> const steps = [await press(app, '[data-new=project]', 800)];
  const steps = [await press(app, '[data-new=project]', 800), await press(app, '[data-project-guide]', 600)];
  for (const sel of path) steps.push(await press(app, sel, 700));
  steps.push(await press(app, '[data-guide] [data-guide-start]', 2500));
  return steps;
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  // (inside the run, after the seams are up: item141, the settle guard)
  const RAW = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return ['writer-studio-drawers', 'writer-studio-projects', 'writer-studio-journal-entries'].map((k) => localStorage.getItem(k) || ''); })()";
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  // ---------------------------------------------------------------- ARRIVE
  await open(app, '1');
  const steps = await startFromGuide(app, ['[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=game]']);
  const a = await app.evalJs(ROOM);
  const s = await app.evalJs(STORE);
  const drawer = s.drawers.find((d) => d.name === 'Tabletop Campaign') || { id: 'none' };
  const sets = s.sets.filter((p) => p.drawerId === drawer.id);
  const entries = s.entries.filter((e) => sets.some((p) => p.id === e.projectId));
  const firstPage = (title) => { const set = sets.find((p) => p.title === title); return set ? entries.filter((e) => e.projectId === set.id && e.pageType !== 'board').sort((x, y) => (x.orderIndex ?? 0) - (y.orderIndex ?? 0))[0] : null; };
  const boardOf = (name) => entries.find((e) => e.pageType === 'board' && (e.text || '').split('\n')[0] === name) || { id: 'none' };
  const PAGE_NAMES = ['Campaign Bible', 'Session Notes', 'House Rules', 'Player Handout'];
  const BOARD_NAMES = ['World', 'People', 'Places', 'Threads', 'Session Prep'];
  const PAGE_LINES = ["The world in brief, the tone, the lines you won’t cross", 'One Section per session, dated', "Your table’s rulings, kept in one place", 'What the players know, ready to print'];
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> const PAGE_LINES = ["The world in brief, the tone, the lines you won't cross", 'One Section per session, dated', "Your table's rulings, kept in one place", 'What the players know, ready to print'];
  const BOARD_LINES = ['Cultures, history, gods, from the World decks', 'Player characters, the cast you run, factions', 'Towns, roads, dungeons', 'Open plots, promises made, clocks ticking', "Tonight’s scenes, encounters, secrets"];
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> const BOARD_LINES = ['Cultures, history, gods, from the World decks', 'Player characters, the cast you run, factions', 'Towns, roads, dungeons', 'Open plots, promises made, clocks ticking', "Tonight's scenes, encounters, secrets"];
  // PARKED (VISUAL-B, Dec 9, 3:14 pm, Fable: Session to Story and the room now ride one tip, so C11's foot line joins the arrival). The original, verbatim:
  //>ok('ARRIVE the Tabletop Campaign arrives with the room up: name, the type\'s line with "new", Pages · 4 and Boards · 5 in order with their tags and lines, the foot line; no Lay Out button, no Session to Story',
  //>steps.every((x) => x.pressed) && !!a && a.id === drawer.id && a.name === 'Tabletop Campaign' && a.line === 'Tabletop Campaign · new · for game masters, campaigns and one-shots'
  //>&& a.pages.head === 'Pages · 4' && J(a.pages.cards.map((c) => c.name)) === J(PAGE_NAMES) && J(a.pages.cards.map((c) => c.line)) === J(PAGE_LINES) && a.pages.cards.every((c) => c.tag === 'Page' && c.seen)
  //>&& a.boards.head === 'Boards · 5' && J(a.boards.cards.map((c) => c.name)) === J(BOARD_NAMES) && J(a.boards.cards.map((c) => c.line)) === J(BOARD_LINES) && a.boards.cards.every((c) => c.tag === 'Board' && c.seen)
  //>&& a.foot === 'No rules, monsters or settings from any published game.' && !/Lay Out|Session to Story/.test(a.all) && a.clearOfRail && a.fits,
  //>{ steps, room: a && { ...a, all: undefined } });
  ok('ARRIVE the Tabletop Campaign arrives with the room up: name, the type\'s line with "new", Pages · 4 and Boards · 5 in order with their tags and lines, the foot line and the Session to Story line; no Lay Out button',
    // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
    //> steps.every((x) => x.pressed) && !!a && a.id === drawer.id && a.name === 'Tabletop Campaign' && a.line === 'Tabletop Campaign · new · for game masters, campaigns and one-shots'
    steps.every((x) => x.pressed) && !!a && a.id === drawer.id && a.name === 'Tabletop Campaign' && a.line === 'For game masters, campaigns and one-shots'
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); each Page is a sheet). The old line, verbatim:
      //> && a.pages.head === 'Pages · 4' && J(a.pages.cards.map((c) => c.name)) === J(PAGE_NAMES) && J(a.pages.cards.map((c) => c.line)) === J(PAGE_LINES) && a.pages.cards.every((c) => c.tag === 'Page' && c.seen)
      && a.pages.head === '4 Pages' && J(a.pages.cards.map((c) => c.name)) === J(PAGE_NAMES) && J(a.pages.cards.map((c) => c.line)) === J(PAGE_LINES) && a.pages.cards.every((c) => c.picture === 'sheet' && c.seen)
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); each Board is its own picture). The old line, verbatim:
      //> && a.boards.head === 'Boards · 5' && J(a.boards.cards.map((c) => c.name)) === J(BOARD_NAMES) && J(a.boards.cards.map((c) => c.line)) === J(BOARD_LINES) && a.boards.cards.every((c) => c.tag === 'Board' && c.seen)
      && a.boards.head === '5 Boards' && J(a.boards.cards.map((c) => c.name)) === J(BOARD_NAMES) && J(a.boards.cards.map((c) => c.line)) === J(BOARD_LINES) && a.boards.cards.every((c) => c.picture === 'board' && c.seen)
      && a.foot === 'No rules, monsters or settings from any published game.' && a.tip === 'When a session is worth telling, open it in Session Notes and use Session to Story.' && !/Lay Out/.test(a.all) && a.clearOfRail && a.fits,
    { steps, room: a && { ...a, all: undefined } });

  // ---------------------------------------------------------------- UNDER
  const bible = firstPage('Campaign Bible') || { id: 'none', text: '' };
  const under = await app.evalJs(UNDER);
  const at = await app.evalJs('location.hash');
  const held = await app.evalJs("(() => { const r = document.querySelector('[data-project-room]'); return !!r && r.contains(document.activeElement); })()");
  await app.typeKeys('zzz'); await sleep(900);
  const typed = (await app.evalJs(STORE)).entries.find((e) => e.id === bible.id);
  await app.key('Escape'); await sleep(700);
  const gone = await app.evalJs(ROOM);
  const after = await app.evalJs(UNDER);
  ok('UNDER the Campaign Bible stays mounted under the room and does not move; keys pressed while the room is up do not reach it; Escape closes the room',
    !!a && held && !!under && at.includes(bible.id) && !!typed && !/zzz/.test(typed.text || '') && gone === null && J(under) === J(after), { held, under, after, at, text: typed && typed.text, gone: gone === null });

  // ---------------------------------------------------------------- ROW
  await openProjects(app);
  //> const doors = await app.evalJs("(() => [...document.querySelectorAll('.wz-reorg-projects [data-reorg-project]')].map((li) => { const d = li.querySelector('[data-room-door]'); return { row: li.dataset.reorgProject, notebook: li.dataset.notebook === 'true', door: d ? { label: d.getAttribute('aria-label'), tip: d.getAttribute('data-tip'), words: d.textContent.trim() } : null }; }))()");
  const doors = await roomDoors(app);
  const mine = doors.find((d) => d.row === drawer.id);
  const book = doors.find((d) => d.notebook);
  const rowPress = await openFromRow(app, drawer.id);
  const later = await app.evalJs(ROOM);
  const lc = (g) => (later ? later[g].cards : []);
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> ok('ROW her Project\'s row has a door named for it (the Notebook\'s has none); opened from the row there is no type line, no "new", no card lines and no foot, and each card says what it holds',
  //>   !!mine && !!mine.door && mine.door.label === 'Open the Project Room for Tabletop Campaign' && mine.door.tip === mine.door.label && mine.door.words === '' && !!book && book.door === null
  ok('ROW [Notes successor] her Project\'s row has a door named for it (and no Notebook row is listed: the Journal is gone); opened from the row there is no type line, no "new", no card lines and no foot, and each card says what it holds',
    // SUPERSEDED (Fable, Dec 26, a Project's own list: the Room's line no longer says the Project's name). As it stood:
    //>   !!mine && !!mine.door && mine.door.label === 'Open the Project Room for Tabletop Campaign' && mine.door.tip === mine.door.label && mine.door.words === '' && !book
    !!mine && !!mine.door && mine.door.label === 'Open the Project Room' && mine.door.tip === mine.door.label && mine.door.words === '' && !book
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
      //> && !!rowPress.pressed && !!later && later.line === 'Project' && later.foot === null && later.tip === null && [...lc('pages'), ...lc('boards')].every((c) => c.line === null)
      && !!rowPress.pressed && !!later && later.line === null && later.foot === null && later.tip === null && [...lc('pages'), ...lc('boards')].every((c) => c.line === null)
      && J(lc('pages').map((c) => c.name)) === J(PAGE_NAMES) && J(lc('boards').map((c) => c.name)) === J(BOARD_NAMES)
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); one Section and no Notes are not counted). The old line, verbatim:
      //> && J(lc('pages').map((c) => c.count)) === J(['6 Sections', '1 Section', '3 Sections', '4 Sections'])
      && J(lc('pages').map((c) => c.count)) === J(['6 Sections', null, '3 Sections', '4 Sections'])
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> && lc('boards')[2]?.count === '0 Cards' && lc('boards')[3]?.count === '3 Cards' && lc('boards')[4]?.count === '4 Cards'
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); no Notes are not counted). The old line, verbatim:
      //> && lc('boards')[2]?.count === '0 Notes' && lc('boards')[3]?.count === '3 Notes' && lc('boards')[4]?.count === '4 Notes'
      && lc('boards')[2]?.count === null && lc('boards')[3]?.count === '3 Notes' && lc('boards')[4]?.count === '4 Notes'
      // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); a Board's picture has a note for every note, and no list of names). The old line, verbatim:
      //> && J(lc('pages')[0]?.list.slice(0, 3)) === J(['The Pitch', 'Tone and Lines', 'The World in Brief']) && J(lc('boards')[3]?.list) === J(['Open Plots', 'Promises Made', 'Clocks Ticking']),
      && lc('pages')[0]?.picture === 'sheet' && lc('boards')[3]?.notes === 3 && lc('boards')[2]?.picture === 'board' && lc('boards')[2]?.notes === 0,
    { doors, rowPress, room: later && { ...later, all: undefined } });
  await app.key('Escape'); await sleep(500);

  // ---------------------------------------------------------------- SAVES
  const before = await app.evalJs(RAW);
  const again = await openFromRow(app, drawer.id);
  const up = await app.evalJs(ROOM);
  await sleep(3200);
  const shut = await press(app, '[data-project-room] [data-room-close]', 900);
  const afterRaw = await app.evalJs(RAW);
  ok('SAVES opening the room and closing it writes nothing: the Drawers, the sets and the entries are the same byte for byte',
    !!again.pressed && !!up && !!shut.pressed && before.length === 3 && before[2].length > 100 && J(before) === J(afterRaw), { again, shut, same: before.map((v, i) => v === afterRaw[i]) });

  // ---------------------------------------------------------------- WORDS
  const notes = firstPage('Session Notes') || { id: 'none' };
  await app.evalJs(`window.wrizoPatchEntry(${q(notes.id)}, { text: 'The bridge at Kell fell in the night and nobody on the east bank would say who cut it' }); null`);
  await open(app, '1');
  await openFromRow(app, drawer.id);
  const w = await app.evalJs(ROOM);
  const wNotes = w && w.pages.cards.find((c) => c.name === 'Session Notes');
  // SUCCESSOR (Fable, Jan 1: the room is pictures, and its line says what the Project is for, without "new" (reorg/room/ProjectRoomView.tsx); her first lines stand on the sheet as they are). The old line, verbatim:
  //> ok('WORDS a Page card shows her first words once there are some, in place of the Section names', !!wNotes && !!wNotes.words && wNotes.words.startsWith('The bridge at Kell fell in the night') && wNotes.words.length < 80 && wNotes.list.length === 0, wNotes);
  ok('WORDS a Page card shows her first words once there are some, in place of the Section names', !!wNotes && !!wNotes.words && wNotes.words.startsWith('The bridge at Kell fell in the night') && wNotes.picture === 'words' && wNotes.list.length === 0, wNotes);

  // ---------------------------------------------------------------- OPENS
  const threads = boardOf('Threads');
  const toBoard = await press(app, `[data-project-room] [data-room-card=${q(threads.id)}]`, 1800);
  const onBoard = { hash: await app.evalJs('location.hash'), room: await app.evalJs(ROOM), canvas: await app.evalJs("!!document.querySelector('.board-canvas')") };
  const rules = firstPage('House Rules') || { id: 'none' };
  const fromBoard = await openFromRow(app, drawer.id);
  const toPage = await press(app, `[data-project-room] [data-room-card=${q(rules.id)}]`, 1800);
  const onPage = { hash: await app.evalJs('location.hash'), room: await app.evalJs(ROOM) };
  ok('OPENS a Board card opens that Board and a Page card that Page, and the room is gone',
    !!toBoard.pressed && onBoard.hash.includes(threads.id) && onBoard.room === null && onBoard.canvas && !!fromBoard.pressed && !!toPage.pressed && onPage.hash.includes(rules.id) && onPage.room === null,
    { toBoard, onBoard: { hash: onBoard.hash, gone: onBoard.room === null }, fromBoard, toPage, onPage: { hash: onPage.hash, gone: onPage.room === null } });

  // ---------------------------------------------------------------- CLOSES
  const o1 = await openFromRow(app, drawer.id);
  const byButton = await press(app, '[data-project-room] [data-room-close]', 700);
  const g1 = await app.evalJs(ROOM);
  const o2 = await openFromRow(app, drawer.id);
  const outside = await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 900);
  const g2 = await app.evalJs(ROOM);
  const panel = await app.evalJs("!!document.querySelector('.wz-reorg-projects')");
  ok('CLOSES the close button closes the room; a press on the rail closes it too and still opens the Projects list',
    !!o1.pressed && !!byButton.pressed && g1 === null && !!o2.pressed && !!outside.pressed && g2 === null && panel, { o1, byButton, o2, outside, panel });

  // ---------------------------------------------------------------- ORDER
  const made = await app.evalJs("(() => { const d = window.wrizoCreateDrawer('Order Test'); const set = window.wrizoCreateBinder('Order Set', undefined, d.id); window.wrizoCreateJournalPage({ id: 'ob-page', projectId: set.id, text: '', createdAt: '2026-05-01T00:00:00.000Z', source: 'page', origin: 'project' }); ['ob-z', 'ob-y', 'ob-x', 'ob-w', 'ob-v'].forEach((id, i) => window.wrizoCreateJournalPage({ id, projectId: set.id, pageType: 'board', text: 'Board ' + 'ABCDE'[i], boxes: [], createdAt: '2026-05-02T00:00:00.000Z', source: 'page', origin: 'project' })); window.wrizoFlushNow(); return { d: d.id, set: set.id }; })()");
  await open(app, '1');
  const o3 = await openFromRow(app, made.d);
  const ord = await app.evalJs(ROOM);
  ok('ORDER five Boards made in the same instant are listed in the order they were made', !!o3.pressed && !!ord && J(ord.boards.cards.map((c) => c.name)) === J(['Board A', 'Board B', 'Board C', 'Board D', 'Board E']), { o3, got: ord && ord.boards.cards.map((c) => c.name) });
  await app.key('Escape'); await sleep(500);

  // ---------------------------------------------------------------- OTHERS
  // PARKED (VISUAL-B, Dec 10; Fable, 7:31 am: the room opens by itself when four or more things arrived, so a Serial now arrives with it up: project-room-four SERIAL). The original, verbatim:
  //>const serial = await startFromGuide(app, ['[data-guide] [data-guide-option=serial]', '[data-guide] [data-guide-option=web]']);
  //>const s2 = await app.evalJs(STORE);
  //>const sd = s2.drawers.find((d) => d.name === 'Serial');
  //>const noRoom = await app.evalJs(ROOM);
  //>ok('OTHERS a Serial made through the guide arrives on its Page as before, with no room', !!sd && serial[serial.length - 1].pressed && noRoom === null && (await app.evalJs("location.hash.startsWith('#/page/')")), { serial, drawer: !!sd, room: noRoom && noRoom.name });
  const three = await startFromGuide(app, ['[data-guide] [data-guide-more]', '[data-guide] [data-guide-option=screenplay]']);
  const s2 = await app.evalJs(STORE);
  const sd = s2.drawers.find((d) => d.name === 'Screenplay');
  const noRoom = await app.evalJs(ROOM);
  ok('OTHERS a type of three things (a Screenplay) arrives on its Page as before, with no room', !!sd && three[three.length - 1].pressed && noRoom === null && (await app.evalJs("/^#[/](page|script)[/]/.test(location.hash)")), { three, drawer: !!sd, room: noRoom && noRoom.name });

  // ---------------------------------------------------------------- OFF
  const seen = {};
  for (const [key, plans, theme] of [['off', '0', 'machina'], ['arbor', '1', 'plateau'], ['flux', '1', 'flux']]) {
    await open(app, plans, { theme });
    await openProjects(app);
    //> seen[key] = await app.evalJs("({ theme: document.documentElement.dataset.theme, rows: document.querySelectorAll('.wz-reorg-projects [data-reorg-project]').length, doors: document.querySelectorAll('[data-room-door]').length })");
    seen[key] = { ...(await app.evalJs("({ theme: document.documentElement.dataset.theme, rows: document.querySelectorAll('[data-onelist] li[data-reorg-project]').length })")), doors: (await roomDoors(app)).filter((d) => d.door).length };
  }
  await open(app, '1');
  await openProjects(app);
  //> seen.on = await app.evalJs("({ doors: document.querySelectorAll('[data-room-door]').length })");
  seen.on = { doors: (await roomDoors(app)).filter((d) => d.door).length };
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor draws the room doors). The former lines, verbatim:
  //>ok('OFF the switch off, and Arbor and Flux with it on, draw no door on any row (Machina with it on does)',
  //>['off', 'arbor', 'flux'].every((k) => seen[k].rows > 1 && seen[k].doors === 0) && seen.arbor.theme === 'plateau' && seen.flux.theme === 'flux' && seen.on.doors > 1, seen);
  // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
  //>ok('OFF [successor] the switch off, and Flux with it on, draw no door on any row; Arbor with it on draws them, as Machina does (Dec 17)',
  ok('OFF [flux successor] the switch off draws no door on any row; Arbor (Dec 17) and Flux (Dec 22) with it on draw them, as Machina does',
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>['off', 'flux'].every((k) => seen[k].rows > 1 && seen[k].doors === 0) && seen.arbor.rows > 1 && seen.arbor.doors > 1 && seen.arbor.theme === 'plateau' && seen.flux.theme === 'flux' && seen.on.doors > 1, seen);
    ['off'].every((k) => seen[k].rows > 1 && seen[k].doors === 0) && seen.flux.rows > 1 && seen.flux.doors > 1 && seen.arbor.rows > 1 && seen.arbor.doors > 1 && seen.arbor.theme === 'plateau' && seen.flux.theme === 'flux' && seen.on.doors > 1, seen);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === TOTAL ? `\nPROJECT-ROOM-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPROJECT-ROOM-LIVE VERIFY: FAIL - ${checks.length - passed}/${TOTAL} failed`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
