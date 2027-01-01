// PRESETS-B - A BOARD'S FOUR VISUAL PRESETS: THE ROWS, LIVE (Fable, Dec 4, 12:19 and 12:53 am; load-sheet-visual.md). Every press is a real pointer on a control first seen to be reachable. 1366 x 768; each theme is read back.
// What each preset lays out (shapes, places, the grey line painted) is visual-presets.mjs, VISUAL-B's own; here: the rows, their words, the question, the press, and that hers is left alone.
//   P1 [theme]  the "Load Deck" picker ends with a "Visual" group: the four rows in order, each with its name and "It Makes", each seen and reachable
//   P2 [theme]  a row's "?" opens its note, whole inside the window and on top; Escape shuts the note and leaves the picker standing
//   P3 [theme]  Thumbnail Sheet asks "How many pages?" with Eight / Sixteen / Twenty-four, and Back returns to the rows
//   P4 [theme]  each row's "?" at rest reads 4.5:1 or better on the picker's card (added Dec 4 from the frames: Arbor's guide green was faint on the cream)
//   B1 [theme]  the Boards tab's Presets list ends with the same "Visual" heading, rows, "It Makes" and "?"; the "?" is on top and goes nowhere
//   A1  Thumbnail, Sixteen, onto a Board with a card and a stroke of hers: 16 Sheets and 16 note cards arrive with the prompt; hers are as they were; the Board shows its canvas and its home view is unwritten
//   A2  Storyboard from the Boards tab: no question; a new Board of twelve frames, shown as its canvas (never the Walk a deck is born into)
//   A3  Comic Pages from the Boards tab: asks, and Four makes four page Sheets with no grey line
//   A4  Map from the Boards tab: the new Board is saved with its five strokes and its one card, both
//   N1  the new-project door's deck picker offers no Visual preset
// PRESETS successors (Dec 4; Fable, 5:05 pm): the picker stands as doors, so P1 to P4, A1 and N1 reach the four through the Visual door; the former lines are kept (//>). Arbor is read in both of its rooms, each chosen here and read back.
//   P0  every press above was one a pointer could make
// VERIFY: the verdict line at the foot (VISUAL-PRESET-ROWS VERIFY).
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/visual-preset-rows.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

//>const THEMES = ['plateau', 'flux', 'machina'];
const LOOKS = [['plateau', 'night'], ['plateau', 'day'], ['flux', null], ['machina', null]];
// PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
//>const IDS = ['visual-thumbnail', 'visual-comic', 'visual-storyboard', 'visual-map'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
//>const IDS = ['visual-map', 'visual-thumbnail', 'visual-comic', 'visual-storyboard'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
//>const IDS = ['visual-map', 'visual-thumbnail', 'visual-comic', 'visual-storyboard', 'visual-character', 'visual-beats', 'visual-dummy', 'visual-spread'];
// PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
//>const IDS = ['visual-map', 'visual-thumbnail', 'visual-comic', 'visual-storyboard', 'visual-character', 'visual-beats', 'visual-dummy', 'visual-spread', 'visual-ekonte', 'visual-chart', 'visual-graphic', 'visual-loop'];
// SUCCESSOR (FIX, Jan 1: L138’s Interior Map, beside the Map). The old line:
//> const IDS = ['visual-map', 'visual-thumbnail', 'visual-comic', 'visual-splash', 'visual-manga', 'visual-yonkoma', 'visual-scroll', 'visual-storyboard', 'visual-character', 'visual-beats', 'visual-dummy', 'visual-spread', 'visual-ekonte', 'visual-chart', 'visual-graphic', 'visual-loop'];
const IDS = ['visual-map', 'visual-inside', 'visual-thumbnail', 'visual-comic', 'visual-splash', 'visual-manga', 'visual-yonkoma', 'visual-scroll', 'visual-storyboard', 'visual-character', 'visual-beats', 'visual-dummy', 'visual-spread', 'visual-ekonte', 'visual-chart', 'visual-graphic', 'visual-loop'];
// PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
//>const NAMES = ['Thumbnail Sheet', 'Comic Pages', 'Storyboard', 'Map'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
//>const NAMES = ['Map', 'Thumbnail Sheet', 'Comic Pages', 'Storyboard'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
//>const NAMES = ['Map', 'Thumbnail Sheet', 'Comic Pages', 'Storyboard', 'Character Sheet', 'Beat Board', 'Book Dummy', 'Spread'];
// PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
//>const NAMES = ['Map', 'Thumbnail Sheet', 'Comic Pages', 'Storyboard', 'Character Sheet', 'Beat Board', 'Book Dummy', 'Spread', 'E-konte (Anime Sheet)', 'Chart Sketch', 'Graphic Layout', 'Loop Wall'];
// SUCCESSOR (FIX, Jan 1: L138’s Interior Map, beside the Map). The old line:
//> const NAMES = ['Map', 'Thumbnail Sheet', 'Comic Pages', 'Splash and Strips', 'Manga Five', 'Yonkoma (Four Panels Down)', 'Scroll Strip', 'Storyboard', 'Character Sheet', 'Beat Board', 'Book Dummy', 'Spread', 'E-konte (Anime Sheet)', 'Chart Sketch', 'Graphic Layout', 'Loop Wall'];
const NAMES = ['Map', 'Interior Map', 'Thumbnail Sheet', 'Comic Pages', 'Splash and Strips', 'Manga Five', 'Yonkoma (Four Panels Down)', 'Scroll Strip', 'Storyboard', 'Character Sheet', 'Beat Board', 'Book Dummy', 'Spread', 'E-konte (Anime Sheet)', 'Chart Sketch', 'Graphic Layout', 'Loop Wall'];
// PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
//>const MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'An open Board with a compass and a scale bar.'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
//>const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
//>const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.'];
// PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
//>const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.'];
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
//> const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.'];
// SUCCESSOR (FIX, Jan 1: L137 calls the Card a Note, here in what E-konte makes). The old line:
//> const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.'];
// SUCCESSOR (FIX, Jan 1: L138’s Interior Map, beside the Map). The old line:
//> const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a Note beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.'];
const MAKES = ['A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'A Board whose notes are rooms', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.', 'Twelve 16:9 frames, each with a note.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a Note beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.'];
const COMIC_LINE = 'Blank comic pages to rough in, one Sheet for each page.';
const COMIC_MUST = 'These are for roughs. Take a page out with Export when you are ready to finish it in your art app.';
const THUMB_ASK = 'What is the one thing this page must show?';
const MAP_ASK = 'How far does this line stand for?';
const HERS = { id: 'vr-hers', kind: 'text', x: 0.1, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Hers' };
const STROKE = { points: [{ x: 0.5, y: 0.1, p: 0.5 }, { x: 0.7, y: 0.2, p: 0.5 }], width: 2 };

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.emulateDpr(1, 1366, 768);
  await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: 'vr-used', text: 'Board used', pageType: 'board', boxes: [HERS], strokes: [STROKE], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  const { press, unreached } = presser(app, sleep);

  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const worn = () => run(app, "return document.documentElement.getAttribute('data-theme');");
  const roomIs = () => run(app, "return document.documentElement.getAttribute('data-arbor2-room');");
  const choose = async (room) => { if (!room) return; await run(app, `document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')});`); await sleep(500); };
  const go = async (theme, hash, ready) => {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)}); location.hash = '#/';`);
    await sleep(500);
    await run(app, `location.hash = ${JSON.stringify(hash)};`);
    await wait(`!!document.querySelector(${JSON.stringify(ready)})`, 12000);
    await sleep(1600);
  };
  const escape = async () => {
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(500);
  };
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)): the old list's readers. The former, verbatim:
  //>// the Visual group inside `root`: its heading, its rows, whether each row and its "?" are on top where a pointer would go
  //>const group = (root, heading) => run(app, `const r = document.querySelector(${JSON.stringify(root)}); if (!r) return null;
    //>const g = r.querySelector('[data-visual-group]'); if (!g) return { group: false };
    //>const onTop = (e) => { if (!e) return false; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return b.width > 0 && b.height > 0 && !!hit && (hit === e || e.contains(hit)); };
    //>const rows = [...g.querySelectorAll('[data-visual-id]')].map((b) => { const id = b.getAttribute('data-visual-id'); return { id,
      //>name: (b.querySelector('.wz-visual-name')?.textContent || '').trim(), makes: (b.querySelector('.wz-visual-makes')?.textContent || '').trim(),
      //>row: onTop(b), q: onTop(g.querySelector('[data-preset-note="' + id + '"] .wz-drawer-note-btn')) }; });
    //>return { group: true, heading: (g.querySelector(${JSON.stringify(heading)})?.textContent || '').trim(), rows, last: !g.nextElementSibling };`);
  //>// each "?" at rest, the pointer elsewhere: its ink against the first solid ground behind it (a color-mix computes as color(srgb 0..1))
  //>const marks = async () => {
    //>await app.mouseMove(40, 750);
    //>await sleep(500);
    //>return run(app, `const rgb = (v) => { const n = (v.match(/-?[0-9.]+(e-?[0-9]+)?/g) || []).map(Number); return v.startsWith('color(') ? n.slice(0, 3).map((c) => c * 255).concat(n.slice(3)) : n; };
      //>const lum = (c) => c.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((m, v, i) => m + v * [0.2126, 0.7152, 0.0722][i], 0);
      //>return [...document.querySelectorAll('[data-visual-group] .wz-drawer-note-btn')].map((b) => {
        //>let back = null; for (let n = b.parentElement; n && !back; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] > 0.5) back = c; }
        //>const fore = rgb(getComputedStyle(b).color);
        //>return back ? Math.round(((Math.max(lum(fore), lum(back)) + 0.05) / (Math.min(lum(fore), lum(back)) + 0.05)) * 100) / 100 : 0;
      //>});`);
  //>};
  //>const rowsGood = (g) => !!g && g.group && g.heading === 'Visual' && g.last && same(g.rows.map((r) => r.id), IDS) && same(g.rows.map((r) => r.name), NAMES) && same(g.rows.map((r) => r.makes), MAKES) && g.rows.every((r) => r.row && r.q);
  //>const note = () => run(app, `const n = document.querySelector('[data-visual-group] [role=note]'); if (!n) return null;
  const note = (root = '[data-visual-group]') => run(app, `const n = document.querySelector('${root} [role=note]'); if (!n) return null;
    const b = n.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + Math.min(b.height / 2, 40));
    return { parts: Object.fromEntries([...n.querySelectorAll('[data-note-part]')].map((e) => [e.getAttribute('data-note-part'), e.textContent])),
      inside: b.width > 100 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, top: !!hit && n.contains(hit) };`);
  const noteGood = (n) => !!n && n.inside && n.top && n.parts.line === COMIC_LINE && n.parts.must === COMIC_MUST;
  //>const qOf = (id) => `[data-visual-group] [data-preset-note="${id}"] .wz-drawer-note-btn`;
  const qOf = (id, root = '[data-visual-group]') => `${root} [data-preset-note="${id}"] .wz-drawer-note-btn`;
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> const PICKER = '.deck-wizard-dialog';
  const PICKER = '[data-new-window][data-view=board]';
  const ASK = '.deck-wizard-dialog';   // a preset's own questions
  const FAMILY = `${PICKER} [data-new-group="visual"]`;
  const TAB = '.wz-sections[data-kind=boards]';
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions). The former lines, verbatim:
  //> const door = d.querySelector('[data-door="visual"]');
  //> const rows = [...d.querySelectorAll('[data-visual-id]')].map((b) => { const id = b.getAttribute('data-visual-id'); return { id,
  //> name: (b.querySelector('.wz-visual-name')?.textContent || '').trim(), makes: (b.querySelector('.wz-visual-makes')?.textContent || '').trim(),
  //> row: onTop(b), q: onTop(d.querySelector('[data-preset-note="' + id + '"] .wz-drawer-note-btn')) }; });
  //> return { doors: [...d.querySelectorAll('[data-door]')].map((e) => e.getAttribute('data-door')), word: (door?.querySelector('.wz-door-word')?.textContent || '').trim(), open: door?.getAttribute('aria-expanded'), rows, decks: d.querySelectorAll('[data-deck-id]').length };`);
  //> const pickerGood = (p) => !!p && p.word === 'Visual' && p.open === 'true' && p.doors.indexOf('visual') === p.doors.length - 2 && p.doors[p.doors.length - 1] === 'guide' && p.decks === 0
  //> && same(p.rows.map((r) => r.id), IDS) && same(p.rows.map((r) => r.name), NAMES) && same(p.rows.map((r) => r.makes), MAKES) && p.rows.every((r) => r.row && r.q);
  // SUCCESSOR (FIX, Jan 1: L137 stands Board presets by eight parts, with no Visual family; a tile names itself in its bold word, and the one "?" is beside the tile she points at). In the script below, the old words were:
  // d.querySelector('[data-new-group="visual"]'); family.querySelectorAll('[data-visual-id]'); name: (b.textContent || '').trim()
  const picker = (root = PICKER) => run(app, `const d = document.querySelector('${root}'); if (!d) return null;
    const onTop = (e) => { if (!e) return false; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return b.width > 0 && b.height > 0 && !!hit && (hit === e || e.contains(hit)); };
    const family = d.querySelector('[data-board-presets] .wz-pg-list'); if (!family) return { family: false };
    const rows = [...family.querySelectorAll('[data-need] [data-visual-id]')].map((b) => { const id = b.getAttribute('data-visual-id'); return { id,
      name: (b.querySelector('b')?.textContent || '').trim(), makes: (b.getAttribute('title') || '').trim(),
      row: onTop(b), q: onTop(family.querySelector('[data-preset-note="' + id + '"] .wz-drawer-note-btn')) }; });
    return { family: true, word: (family.querySelector('h3')?.textContent || '').trim(), rows };`);
  const byId = (a, b) => a.localeCompare(b);
  // SUCCESSOR (FIX, Jan 1: L137 stands Board presets by eight parts, with no Visual family; a tile names itself in its bold word, and the one "?" is beside the tile she points at). The old lines:
  //> const pickerGood = (p) => !!p && p.family && p.word === 'Visual' && same(p.rows.map((r) => r.id).sort(byId), [...IDS].sort(byId))
  //> && p.rows.every((r) => r.name === NAMES[IDS.indexOf(r.id)] && r.makes === MAKES[IDS.indexOf(r.id)] && r.row && r.q);
  const pickerGood = (p) => !!p && p.family && same(p.rows.map((r) => r.id).sort(byId), [...IDS].sort(byId))
    && p.rows.every((r) => r.name === NAMES[IDS.indexOf(r.id)] && r.makes === MAKES[IDS.indexOf(r.id)] && r.row);
  // on a card the "?" stands beside it, so its ground is the card's
  // SUCCESSOR (FIX, Jan 1: L137 stands Board presets by eight parts, with no Visual family; a tile names itself in its bold word, and the one "?" is beside the tile she points at): Comic Pages is pointed first, so its one "?" is beside it. Old selector: [data-new-group="visual"] .wz-drawer-note-btn
  const pickerMarks = async (root = PICKER) => {
    await run(app, `document.querySelector('${root} [data-need] [data-visual-id="visual-comic"]')?.focus(); return null;`);
    await app.mouseMove(40, 750);
    await sleep(500);
    return run(app, `const rgb = (v) => { const n = (v.match(/-?[0-9.]+(e-?[0-9]+)?/g) || []).map(Number); return v.startsWith('color(') ? n.slice(0, 3).map((c) => c * 255).concat(n.slice(3)) : n; };
      const lum = (c) => c.slice(0, 3).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((m, v, i) => m + v * [0.2126, 0.7152, 0.0722][i], 0);
      // SUCCESSOR (VISUAL-B, Dec 26; New's view has rows, no cards), verbatim:
      //> return [...document.querySelectorAll('${root} .wz-visual-row .wz-drawer-note-btn')].map((b) => {
      return [...document.querySelectorAll('${root} .wz-pg-look .wz-drawer-note-btn')].map((b) => {
        // SUCCESSOR (VISUAL-B, Dec 26; the "?" stands on the window's own ground), verbatim:
        //> const back = rgb(getComputedStyle(b.closest('.wz-visual-row').querySelector('.wz-bp-card')).backgroundColor); const fore = rgb(getComputedStyle(b).color);
        let under = 'rgb(255, 255, 255)'; for (let x = b; x; x = x.parentElement) { const bg = getComputedStyle(x).backgroundColor, n = rgb(bg); if (bg !== 'transparent' && n.length >= 3 && (n.length < 4 || n[3] > 0.5)) { under = bg; break; } }
        const back = rgb(under); const fore = rgb(getComputedStyle(b).color);
        return Math.round(((Math.max(lum(fore), lum(back)) + 0.05) / (Math.min(lum(fore), lum(back)) + 0.05)) * 100) / 100;
      });`);
  };
  const stored = () => run(app, "await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board').map((e) => ({ id: e.id, boxes: (e.boxes || []).filter((b) => !b.deletedAt && !b.purgedAt), strokes: e.strokes || [] }));");
  const cardsOf = (e) => (e ? e.boxes.filter((b) => b.kind === 'text' && !b.sheet) : []);
  const sheetsOf = (e) => (e ? e.boxes.filter((b) => b.sheet) : []);
  const walked = (e) => !!e && e.boxes.some((b) => b.kind === 'board-meta' && b.homeView === 'walk');
  const canvas = () => run(app, "return !!document.querySelector('.board-canvas') && !document.querySelector('[data-walk]');");

  // ---- the picker ----
  // PARKED (PRESETS-B, Dec 4: doors, not a list). The former loop, verbatim:
  //>for (const theme of THEMES) {
  //>await go(theme, '#/page/new?kind=board&deck=library', '.deck-wizard-dialog');
  //>const w = await worn();
  //>const g = await group('.deck-wizard-dialog', '.forms-kicker, .deck-wizard-room-heading');
  //>ok(`P1 [${theme}] the picker ends with "Visual": four rows, each with its name and "It Makes", each reachable`, w === theme && rowsGood(g), { worn: w, g });
  //>const ratios = await marks();
  //>ok(`P4 [${theme}] each row's "?" at rest reads 4.5:1 or better on the picker's card`, w === theme && ratios.length === 4 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
  //>await press(qOf('visual-comic'));
  //>const n = await note();
  //>await escape();
  //>const after = await run(app, "return { note: !!document.querySelector('[data-visual-group] [role=note]'), dialog: !!document.querySelector('.deck-wizard-dialog [data-visual-group]') };");
  //>ok(`P2 [${theme}] a row's "?" shows its note inside the window and on top; Escape shuts the note only`, w === theme && noteGood(n) && !after.note && after.dialog, { n, after });
  //>await press('[data-visual-group] [data-visual-id="visual-thumbnail"]');
  //>const q = await run(app, "return { q: (document.querySelector('.deck-wizard-question')?.textContent || '').trim(), options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) };");
  //>await press('.deck-wizard-back');
  //>const back = await run(app, "return !!document.querySelector('.deck-wizard-dialog [data-visual-group]');");
  //>ok(`P3 [${theme}] Thumbnail Sheet asks "How many pages?" Eight / Sixteen / Twenty-four, and Back returns`, q.q === 'How many pages?' && same(q.options, ['Eight', 'Sixteen', 'Twenty-four']) && back, { q, back });
  //>await press('.deck-wizard-close');
  //>}
  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    // SUCCESSOR (VISUAL-B, Dec 26; her way in is the Board's preset square), verbatim:
    //> await go(theme, '#/page/new?kind=board&deck=library', PICKER);
    await go(theme, '#/page/vr-used', '.board-canvas'); await openBoardPresets(app, press); await wait(`!!document.querySelector('${PICKER}')`, 6000);
    await choose(room);
    const w = await worn();
    const dressed = w === theme && (!room || await roomIs() === room);
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> await press(`${PICKER} [data-door="visual"]`, 700);
    const p = await picker();
    // SUCCESSOR (FIX, Jan 1: L137 stands Board presets by eight parts, with no Visual family; a tile names itself in its bold word, and the one "?" is beside the tile she points at). The old line:
    //> ok(`P1 [${tag}] [PRESETS successor] the Visual door stands before the Guide and opens the four presets, each with its name and "It Makes", each reachable`, dressed && pickerGood(p), { worn: w, p });
    ok(`P1 [${tag}] [PRESETS successor] Board presets stand the drawing presets among the eight parts, each with its name and "It Makes", each reachable`, dressed && pickerGood(p), { worn: w, p });
    const ratios = await pickerMarks();
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
    //>ok(`P4 [${tag}] [PRESETS successor] each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 4 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
    // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
    //>ok(`P4 [${tag}] [PRESETS successor] each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 8 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
    // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
    //>ok(`P4 [${tag}] [PRESETS successor] each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 12 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
    // SUCCESSOR (FIX, Jan 1: L137 stands Board presets by eight parts, with no Visual family; a tile names itself in its bold word, and the one "?" is beside the tile she points at). The old line:
    //> ok(`P4 [${tag}] [PRESETS successor] each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 16 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
    ok(`P4 [${tag}] [PRESETS successor] the "?" at rest reads 4.5:1 or better beside its preset`, dressed && ratios.length === 1 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
    await press(qOf('visual-comic', PICKER));
    const n = await note(PICKER);
    await escape();
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> const after = await run(app, "return { note: !!document.querySelector('.deck-wizard-dialog [role=note]'), dialog: !!document.querySelector('.deck-wizard-dialog [data-visual-id]') };");
    const after = await run(app, `return { note: !!document.querySelector('${PICKER} [role=note]'), dialog: !!document.querySelector('${PICKER} [data-visual-id]') };`);
    ok(`P2 [${tag}] a preset's "?" shows its note inside the window and on top; Escape shuts the note only`, dressed && noteGood(n) && !after.note && after.dialog, { n, after });
    await press(`${PICKER} [data-visual-id="visual-thumbnail"]`);
    const q = await run(app, "return { q: (document.querySelector('.deck-wizard-question')?.textContent || '').trim(), options: [...document.querySelectorAll('.deck-wizard-option-btn')].map((b) => b.textContent.trim()) };");
    await press('.deck-wizard-back');
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> const back = await run(app, "return !!document.querySelector('.deck-wizard-dialog [data-visual-id]');");
    const back = await run(app, `return !!document.querySelector('${PICKER} [data-visual-id]');`);
    ok(`P3 [${tag}] Thumbnail Sheet asks "How many pages?" Eight / Sixteen / Twenty-four, and Back returns`, dressed && q.q === 'How many pages?' && same(q.options, ['Eight', 'Sixteen', 'Twenty-four']) && back, { q, back });
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> await press('.deck-wizard-close');
    await press(`${PICKER} [data-new-close]`);
  }

  // RETIRED (FIX, Dec 25: the menu review's piece E - Nick's yes; the brief's rule 5: "Presets" stops being a door word): the rail's Boards tab is the one list and holds no Presets block, so a new Board is
  // no longer made from a visual preset in one press there. The four stand on a Board (From a Preset): the picker cases above and A1/A5 hold them. The cases as they stood, verbatim (//>):
  //> // ---- the Boards tab ----
  //> const popout = async (theme) => {
  //>   await go(theme, '#/page/vr-used', '.board-canvas');
  //>   await press('.wz-strip [data-category="plan"]', 900);
  //>   await wait("!!document.querySelector('.wz-sections[data-kind=boards]')", 6000);
  //> };
  //> // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //> //>const pressRow = async (id) => { const had = (await stored()).map((e) => e.id); await press(`.wz-sections [data-visual-id="${id}"]`, 1800); return had; };
  //> const pressRow = async (id) => { const had = (await stored()).map((e) => e.id); await press('.wz-sections [data-door="visual"]', 700); await press(`.wz-sections [data-visual-id="${id}"]`, 1800); return had; };
  //> const born = async (had) => (await stored()).filter((e) => !had.includes(e.id));

  //> //>for (const theme of THEMES) {
  //> for (const [theme, room] of LOOKS) {
  //>   const tag = room ? `${theme}, ${room}` : theme;
  //>   await popout(theme);
  //>   await choose(room);
  //>   const w = await worn();
  //>   const dressed = w === theme && (!room || await roomIs() === room);
  //>   // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are the Board's own doors and cards (Fable, Dec 4, 8:32 pm)). The former, verbatim:
  //>   //>const g = await group('.wz-sections[data-kind=boards]', '.wz-sections-heading');
  //>   //>const hash = await run(app, 'return location.hash;');
  //>   //>await press(qOf('visual-comic'));
  //>   //>const n = await note();
  //>   //>const still = await run(app, 'return location.hash;');
  //>   //>ok(`B1 [${tag}] the Boards tab's Presets end with "Visual": four rows with "It Makes" and "?"; the "?" shows on top and goes nowhere`, dressed && rowsGood(g) && noteGood(n) && still === hash, { worn: w, g, n, hash, still });
  //>   const hash = await run(app, 'return location.hash;');
  //>   await press(`${TAB} [data-door="visual"]`, 700);
  //>   const p = await picker(TAB);
  //>   const ratios = await pickerMarks(TAB);
  //>   await press(qOf('visual-comic', TAB));
  //>   const n = await note(TAB);
  //>   const still = await run(app, 'return location.hash;');
  //>   ok(`B1 [${tag}] [PRESETS successor] in the Boards tab the Visual door opens the four, each with its name and "It Makes" and "?"; the "?" shows on top and goes nowhere`, dressed && pickerGood(p) && noteGood(n) && still === hash, { worn: w, p, n, hash, still });
  //>   // PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
  //>   //>ok(`B2 [${tag}] in the Boards tab each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 4 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
  //>   // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
  //>   //>ok(`B2 [${tag}] in the Boards tab each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 8 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
  //>   // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
  //>   //>ok(`B2 [${tag}] in the Boards tab each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 12 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
  //>   ok(`B2 [${tag}] in the Boards tab each "?" at rest reads 4.5:1 or better on its card`, dressed && ratios.length === 16 && ratios.every((r) => r >= 4.5), { worn: w, ratios });
  //>   await escape();
  //> }

  const born = async (had) => (await stored()).filter((e) => !had.includes(e.id));

  // ---- A1: onto a Board of hers, from its own deck door ----
  await go('machina', '#/page/vr-used', '.board-canvas');
  const before = (await stored()).find((e) => e.id === 'vr-used');
  // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
  //> await press('.wz-sliver-grip', 900);
  // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): the line as it stood, verbatim:
  // const door = await run(app, "const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => x.textContent.trim() === 'From a deck…'); if (b) b.setAttribute('data-vp-door', ''); return !!b;");
  //> const door = await run(app, "const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /^From a (deck|Preset)…$/.test(x.textContent.trim())); if (b) b.setAttribute('data-vp-door', ''); return !!b;");
  //> await press('[data-vp-door]', 900);
  const door = await openBoardPresets(app, press);
  //>await press('[data-visual-group] [data-visual-id="visual-thumbnail"]', 700);
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> await press(`${PICKER} [data-door="visual"]`, 700);
  await press(`${PICKER} [data-visual-id="visual-thumbnail"]`, 700);
  await press('.deck-wizard-option-btn[data-option-id="16"]', 1500);
  const shown1 = await canvas();
  const used = (await stored()).find((e) => e.id === 'vr-used');
  const mine = used?.boxes.find((b) => b.id === HERS.id);
  const was = before?.boxes.find((b) => b.id === HERS.id);
  ok('A1 Thumbnail, Sixteen, onto her Board: 16 Sheets, 16 notes with the prompt; her card and stroke as they were; the canvas, no home view written',
    door && !!used && !!mine && same([mine.x, mine.y, mine.w, mine.h, mine.text], [was.x, was.y, was.w, was.h, was.text]) && same(used.strokes, before.strokes)
      && sheetsOf(used).length === 16 && cardsOf(used).filter((b) => b.id !== HERS.id && b.prompt === THUMB_ASK && b.text === '').length === 16
      && sheetsOf(used).every((b) => b.y > mine.y + mine.h) && !walked(used) && shown1, { door, sheets: sheetsOf(used).length, cards: cardsOf(used).length, strokes: used?.strokes.length, shown1 });

  // RETIRED (FIX, Dec 25: the menu review's piece E - Nick's yes; the brief's rule 5: "Presets" stops being a door word): the rail's Boards tab is the one list and holds no Presets block, so a new Board is
  // no longer made from a visual preset in one press there. The four stand on a Board (From a Preset): the picker cases above and A1/A5 hold them. The cases as they stood, verbatim (//>):
  //> // ---- A2 to A4: from the Boards tab, a new Board each ----
  //> await popout('plateau');
  //> let had = await pressRow('visual-storyboard');
  //> const asked2 = await run(app, "return !!document.querySelector('.deck-wizard-dialog');");
  //> const shown2 = await canvas();
  //> let made = await born(had);
  //> ok('A2 Storyboard: no question; one new Board of twelve frames, shown as its canvas, never born into the Walk', !asked2 && made.length === 1 && sheetsOf(made[0]).length === 12 && sheetsOf(made[0]).every((b) => b.sheet === 'frame') && !walked(made[0]) && shown2, { asked2, made: made.length, sheets: sheetsOf(made[0]).length, shown2, wore: await worn() });

  //> await popout('flux');
  //> had = await pressRow('visual-comic');
  //> const asked3 = await run(app, "return (document.querySelector('.deck-wizard-question')?.textContent || '').trim();");
  //> await press('.deck-wizard-option-btn[data-option-id="4"]', 1500);
  //> const shown3 = await canvas();
  //> made = await born(had);
  //> ok('A3 Comic Pages: asks, and Four makes four page Sheets whose notes carry no grey line, on the canvas', asked3 === 'How many pages?' && made.length === 1 && sheetsOf(made[0]).length === 4 && sheetsOf(made[0]).every((b) => b.sheet === 'page') && cardsOf(made[0]).length === 4 && cardsOf(made[0]).every((b) => !b.prompt) && !walked(made[0]) && shown3, { asked3, made: made.length, sheets: sheetsOf(made[0]).length, shown3 });

  //> await popout('machina');
  //> had = await pressRow('visual-map');
  //> const shown4 = await canvas();
  //> made = await born(had);
  //> // PARKED (PRESETS-B, Dec 24, one Map: Visual's Map makes New Board's Map Board and stands first; Fable, next wave two 1a). The former line, verbatim:
  //> //>ok('A4 Map: the new Board is saved with its five strokes and its one card, both, on the canvas', made.length === 1 && made[0].strokes.length === 5 && cardsOf(made[0]).length === 1 && cardsOf(made[0])[0].prompt === MAP_ASK && sheetsOf(made[0]).length === 0 && !walked(made[0]) && shown4, { made: made.length, strokes: made[0]?.strokes.length, cards: cardsOf(made[0]).length, shown4 });
  //> const meta = made[0]?.boxes.find((b) => b.kind === 'board-meta');
  //> const doors = () => run(app, "return [!!document.querySelector('[data-beginning=terrain]'), !!document.querySelector('[data-beginning=draw]')];");
  //> const d4 = await doors();
  //> ok('A4 Map from the Boards tab: the new Board is New Board\u2019s Map Board, with Randomize Terrain and Draw Terrain waiting and nothing dealt on it', made.length === 1 && meta?.boardKind === 'map' && made[0].strokes.length === 0 && cardsOf(made[0]).length === 0 && sheetsOf(made[0]).length === 0 && d4[0] && d4[1] && shown4, { made: made.length, kind: meta?.boardKind, d4, shown4 });

  // PRESETS-B, Dec 25: A4 above was parked with this helper in it, and A5 below still reads it (the check had stopped short of A5 until now)
  const doors = () => run(app, "return [!!document.querySelector('[data-beginning=terrain]'), !!document.querySelector('[data-beginning=draw]')];");
  let had = [];

  // ---- A5: the same press on a Board of hers that holds something: it is left as it was, and the Map Board is made beside it ----
  await go('machina', '#/page/vr-used', '.board-canvas');
  const held = (await stored()).find((e) => e.id === 'vr-used');
  had = (await stored()).map((e) => e.id);
  // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
  //> await press('.wz-sliver-grip', 900);
  //> await run(app, "const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /^From a (deck|Preset)\u2026$/.test(x.textContent.trim())); if (b) b.setAttribute('data-vp-door2', ''); return !!b;");
  //> await press('[data-vp-door2]', 900);
  await openBoardPresets(app, press);
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> await press(`${PICKER} [data-door="visual"]`, 700);
  await press(`${PICKER} [data-visual-id="visual-map"]`, 1800);
  const there = await run(app, 'return location.hash;');
  const d5 = await doors();
  const backBox = await run(app, "return !!document.querySelector('[data-back-box]');");
  const after = (await stored()).find((e) => e.id === 'vr-used');
  const beside = await born(had);
  ok('A5 Map on her Board that holds a Card: that Board is left as it was; a Map Board opens with its two buttons and one tap back', beside.length === 1 && beside[0].boxes.some((b) => b.kind === 'board-meta' && b.boardKind === 'map') && same(after.boxes.filter((b) => b.kind !== 'board-meta'), held.boxes.filter((b) => b.kind !== 'board-meta')) && same(after.strokes, held.strokes) && there.includes(beside[0].id) && d5[0] && d5[1] && backBox, { beside: beside.length, there, d5, backBox });

  // ---- N1: the new-project door ----
  await go('machina', '#/project/new', 'input, button');
  // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): the line as it stood, verbatim:
  // const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Start from a deck…'); if (b) b.setAttribute('data-vp-new', ''); return !!b;");
  // PARKED (PRESETS-B, Dec 4: the decks stand behind doors). The former lines, verbatim:
  //>const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Start from a deck…'); if (b) b.setAttribute('data-vp-new', ''); return !!b;");
  //>await press('[data-vp-new]', 900);
  //>const door2 = await run(app, "return { dialog: !!document.querySelector('.deck-wizard-dialog'), decks: document.querySelectorAll('.deck-wizard-dialog [data-deck-id]').length, visual: document.querySelectorAll('.deck-wizard-dialog [data-visual-id]').length };");
  //>ok('N1 the new-project door offers its decks and no Visual preset', opener && door2.dialog && door2.decks >= 20 && door2.visual === 0, { opener, door2 });
  // SUCCESSOR (FIX, Jan 1: L138 took "a" out of the button). The old line:
  //> const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => /^Start from a (deck|Preset)…$/.test(x.textContent.trim())); if (b) b.setAttribute('data-vp-new', ''); return !!b;");
  const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => /^Start from (deck|Preset)…$/.test(x.textContent.trim())); if (b) b.setAttribute('data-vp-new', ''); return !!b;");
  await press('[data-vp-new]', 900);
  const door2 = await run(app, "const d = document.querySelector('.deck-wizard-dialog'); if (!d) return { dialog: false }; let decks = 0, visual = 0; const doors = [...d.querySelectorAll('[data-door]')].map((e) => e.getAttribute('data-door')); for (const id of doors) { d.querySelector('[data-door=' + id + ']').click(); await new Promise((r) => setTimeout(r, 300)); decks += d.querySelectorAll('[data-deck-id]').length; visual += d.querySelectorAll('[data-visual-id]').length; } return { dialog: true, doors, decks, visual };");
  ok('N1 [PRESETS successor] the new-project door offers its decks behind its doors and no Visual preset', opener && door2.dialog && !door2.doors.includes('visual') && !door2.doors.includes('guide') && door2.decks >= 20 && door2.visual === 0, { opener, door2 });

  ok('P0 every press was one a pointer could make', unreached.length === 0, unreached.slice(0, 6));
}, process.env.WR_DIST ? { dist: (await import('node:path')).resolve(process.env.WR_DIST) } : undefined);   // WR_DIST: another built app, for seeing a new check red on the one before

const bad = checks.filter((c) => !c.pass).length;
console.log(`VISUAL-PRESET-ROWS VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
