// PRESETS-B - A BOARD'S PRESETS: DOORS AND CARDS (Fable, Dec 4, 5:05 pm, on Nick's "organized, made more visual and intuitive, less overwhelming and 'listy'"). Every press is a real pointer on a control first seen to be reachable, and
// the keyboard lines use real keys. 1366 x 768; each theme is read back, and Arbor in both of its rooms, each chosen here and read back.
// SUPERSEDED (PRESETS-B, Dec 26: a Board's Presets is New's own Every Preset (presets-b/board-every; Fable, Dec 25, 7:49 am: "One window for presets, everywhere"; live with L122). A Board has no doors, cards
// or "It Makes" plates now: each old line is parked where its successor stands. The new-project door is the old picker still, and N1 reads it as it did. As the list stood:
//>   D1 [t]  the picker opens as "Presets": a search field and the doors Story, Script, Paper, Work, Visual, Guide, each reachable, and no preset card yet
//>   D2 [t]  a door opens its presets in place, as cards: one door open, the others still in view and unmoved; another door switches; the panel stays inside the window
//>   D3 [t]  every card in every door: a name, one sentence with its full stop, and what it makes in words ("Makes 6 to 9 Cards"); never a bare number, never a times sign
//>   D4 [t]  no "Forms", "Intake", "Agenda", "Blocks", "deck", "librarian" or "LOAD" anywhere she reads, in the panel or in the Guide
//>   D5 [t]  the Guide is a door: three questions, and its result is pressed with "Use This Preset"
//>   D6 [t]  typing in the search narrows to matching cards from any door; clearing it returns to the doors
//>   M1 [t]  resting on a card shows "It Makes" with the Cards it deals; leaving the card closes it; the card does not move
//>   K1 [t]  the keyboard: arrows walk the doors and the cards, Enter opens and presses, Esc closes the open door and then the panel
//>   H1 [t]  the Guide's door on a Board reads "Three questions, then a Preset." (Flux keeps its readout) (Fable, 6:26 pm)
//>   Q1 [t]  Story Circle, and no other deck's card, has a "?"; it opens the Plan's own note, and Esc shuts the note and not the panel
//>   C1 [t]  every "?" can be made out on its card (3:1 at least)
//>   V1 [t]  cards that share a row are one height
//>   W1 [t]  at 1280 x 720 the panel stays inside the window with a door open, and its last card can be reached
//>   R1 [t]  Back from a Preset's question returns to the door she came from, its cards standing
//>   U1 [t]  under the pointer a card answers (its border or ground changes) and does not move; Flux's light page and Machina's light room too
//>   S1      a press on Three-Act deals the Cards its question asks for, as before, and saves no new field
//>   N1      the new-project door: the same view with no Guide and no Visual
//>   P0      every press above was one a pointer could make
// What stands, in each look:
//   D1 [t]  New's view: "Every Preset", the search holding the caret, the five families by name, every preset already a row, no door and no card
//   H1 [t]  the Guide's button reads "Not Sure?"
//   D2 [t]  the families stand at once, inside the window
//   D3 [t]  every row has a name and says on resting what it makes in words; People and Houses, Places, Rules, Canon, Factions and Words once each
//   D4 [t]  no "Forms", "Intake", "Agenda", "Blocks", "deck", "librarian" or "LOAD" anywhere she reads, in the window or in the Guide
//   D5 [t]  the Guide asks two or three questions, and its result is pressed with "Use This Preset"
//   D6 [t]  typing in the search narrows the rows from any family; clearing it brings the families back
//   M1 [t]  resting on a row says what it makes, and the row does not move; no plate
//   K1 [t]  Tab walks from the search to a row, Enter asks its question, Esc shuts the window
//   Q1 [t]  Story Circle, and no other deck's row, has a "?"; it opens the Plan's note, and Esc shuts the note and not the window
//   C1 [t]  every "?" can be made out (3:1 at least)
//   V1 [t]  the rows are one height
//   W1 [t]  at 1280 x 720 the window stays inside and its last row can be reached
//   R1 [t]  Back from a Preset's question is this window again, that preset's row on screen
//   U1 [t]  under the pointer a row answers and does not move; Flux's light page and Machina's light room too
//   S1      a press on Three-Act deals the Cards its question asks for, and saves no new field
//   N1      the new-project door: the old picker, with no Guide and no Visual
//   P0      every press above was one a pointer could make
// VERIFY: the verdict line at the foot (BOARD-PRESETS VERIFY).
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-presets.mjs
import path from 'node:path';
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

// SUCCESSOR (FIX, Jan 1: L137's gallery groups a Board's presets by what she needs). The old line:
//> const FAMILIES = ['story', 'script', 'paper', 'work', 'visual'];
const FAMILIES = ['start', 'shape', 'people', 'world', 'case', 'win', 'sort', 'draw'];
const LOOKS = [['plateau', 'night'], ['plateau', 'day'], ['flux', null], ['machina', null]];
const OLD = /\b(forms?|intake|agenda|blocks?|decks?|librarian|load)\b|(three|\b3) fields/i;
// PARKED (PRESETS-B, Dec 24, one Map: the Map makes New Board's Map Board; Fable, next wave two 1a). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'An open Board with a compass and a scale bar.'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.'];
// PARKED (Fable, Dec 24, L117: PRESETS-B wave three, four more under Visual). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.'];
// PARKED (Fable, Dec 25, L118: the four comics layouts). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.'];
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
//> const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.'];
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
//> const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.'];
// SUCCESSOR (FIX, Jan 1: Interior Map is a Visual Preset (L138)). The old line:
//> const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a Note beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.'];
const VISUAL_MAKES = ['A Board whose notes are rooms', 'Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a Note beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three rows of Notes: every minute, every session, the whole game.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.'];
const PANEL = '.deck-wizard-dialog';
const NEW = '[data-new-window][data-view="board"]';
const DECK_TIP = /^(It [Mm]akes: \S.*|Makes a Card for each [Pp]age you pick)$/;
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
//> const KIND_TIP = { 'People and Houses': 'Adds two kinds of Card', Places: 'Adds a kind of Card', Rules: 'Adds a kind and one Card', Canon: 'Adds a kind and one Card', Factions: 'Adds a kind and one Card', Words: 'Adds a kind and one Card' };
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
//> const KIND_TIP = { 'People and Houses': 'Adds two kinds of Card', Places: 'Adds a kind of Note', Rules: 'Adds a kind and one Note', Canon: 'Adds a kind and one Note', Factions: 'Adds a kind and one Note', Words: 'Adds a kind and one Note' };
const KIND_TIP = { 'People and Houses': 'Adds two kinds of Note', Places: 'Adds a kind of Note', Rules: 'Adds a kind and one Note', Canon: 'Adds a kind and one Note', Factions: 'Adds a kind and one Note', Words: 'Adds a kind and one Note' };

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.emulateDpr(1, 1366, 768);
  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const KEYS = { Tab: 9, Escape: 27, Enter: 13 };
  const key = async (name, ms = 350) => {
    const base = { key: name, code: name, windowsVirtualKeyCode: KEYS[name], ...(name === 'Enter' ? { text: '\r' } : {}) };
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...base });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: KEYS[name] });
    await sleep(ms);
  };
  // the room is chosen here, never left to the clock, and read back
  const worn = () => run(app, "const r = document.documentElement; return { theme: r.getAttribute('data-theme'), room: r.getAttribute('data-arbor2-room') };");
  const dress = async (theme, room) => {
    await run(app, `window.wrizoTheme.set(${JSON.stringify(theme)});`);
    await sleep(300);
    if (room) await run(app, `document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')});`);
    await sleep(400);
  };
  // New's view, opened as she opens it: a blank Board, its preset square
  const open = async (theme, room) => {
    if (await run(app, "return !!document.querySelector('[data-new-window]');")) await key('Escape', 500);
    await run(app, "location.hash = '#/';");
    await sleep(500);
    await dress(theme, room);
    await run(app, "location.hash = '#/page/new?kind=board';");
    await wait("!!document.querySelector('.board-canvas')", 12000);
    if (room) await run(app, `document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')});`);
    await sleep(900);
    await openBoardPresets(app, press);
    await wait(`!!document.querySelector('${NEW}')`, 8000);
    // SUCCESSOR (FIX, Jan 1: L137's gallery groups a Board's presets by what she needs). The old line:
    //> rows: [...w.querySelectorAll('[data-new-group] :is([data-deck-id], [data-visual-id], [data-kinds-preset])')].map((r) => ({ id: id(r), kind: r.hasAttribute('data-visual-id') ? 'visual' : r.hasAttribute('data-kinds-preset') ? 'kinds' : 'deck', name: r.innerText.trim(), tip: r.title, h: Math.round(r.getBoundingClientRect().height) })),
    await sleep(800);
  };
  const state = () => run(app, `const w = document.querySelector('${NEW}'); if (!w) return { panel: false, rows: [], families: [], found: [] };
    const b = w.getBoundingClientRect();
    const id = (r) => r.getAttribute('data-deck-id') || r.getAttribute('data-visual-id') || r.getAttribute('data-kinds-preset');
    return { panel: true, heading: (w.querySelector('h2')?.textContent || '').trim(), search: !!w.querySelector('[data-new-search]'), caret: document.activeElement === w.querySelector('[data-new-search]'),
      guide: (w.querySelector('[data-preset="help-me-choose"]')?.textContent || '').trim(), families: [...w.querySelectorAll('[data-new-group]')].map((s) => s.getAttribute('data-new-group')),
      per: Object.fromEntries([...w.querySelectorAll('[data-new-group]')].map((s) => [s.getAttribute('data-new-group'), s.querySelectorAll('li').length])),
      doors: w.querySelectorAll('[data-door]').length, cards: w.querySelectorAll('.wz-bp-card').length,
      rows: [...w.querySelectorAll('[data-new-group] :is([data-deck-id], [data-visual-id], [data-kinds-preset])')].map((r) => ({ id: id(r), kind: r.hasAttribute('data-visual-id') ? 'visual' : r.hasAttribute('data-kinds-preset') ? 'kinds' : 'deck', name: (r.querySelector('b') || r).textContent.trim(), tip: r.title, h: Math.round(r.getBoundingClientRect().height) })),
      found: [...w.querySelectorAll('[data-new-found] :is([data-deck-id], [data-visual-id], [data-kinds-preset])')].map(id),
      inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, box: [Math.round(b.top), Math.round(b.height)] };`);
  const read = () => run(app, `return [...document.querySelectorAll('${NEW}, ${PANEL}, .help-panel')].map((e) => e.innerText + ' ' + [...e.querySelectorAll('[aria-label], [placeholder], [title]')].map((x) => (x.getAttribute('aria-label') || '') + ' ' + (x.getAttribute('placeholder') || '') + ' ' + (x.getAttribute('title') || '')).join(' ')).join(' ').replace(/\\s+/g, ' ');`);
  const type = async (text) => {
    await press(`${NEW} [data-new-search]`, 200);
    await app.cdp('Input.insertText', { text });
    await sleep(500);
  };
  const clear = () => run(app, `const i = document.querySelector('${NEW} [data-new-search]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 300)); return true;`);
  const spot = (sel) => run(app, `const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];`);
  const ROW = `${NEW} [data-new-group] [data-deck-id="three-act"]`;
  // every "?" in the window: whose it is, and how far its ink stands off the ground under it
  const marks = () => run(app, `const parse = (s) => { const n = (s.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); if (s.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]]; return [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const under = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c[3] > 0.5) return c; } return [0, 0, 0, 1]; };
    // SUPERSEDED (PRESETS-B, Dec 27: a "?" comes on the row she points at or reaches; Fable, 1:53 am, 5B): each is read with its row reached. As it stood:
    //> return [...document.querySelectorAll('${NEW} [data-new-group] [data-preset-note] .wz-drawer-note-btn')].map((b) => { const li = b.closest('li'); const ground = under(b); const ink = parse(getComputedStyle(b).color); let o = ink[3]; for (let e = b; e && e !== li; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    return [...document.querySelectorAll('${NEW} [data-new-group] [data-preset-note] .wz-drawer-note-btn')].map((b) => { const li = b.closest('li'); li.querySelector(':scope > button')?.focus({ preventScroll: true }); const ground = under(b); const ink = parse(getComputedStyle(b).color); let o = ink[3]; for (let e = b; e && e !== li; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
      const seen = [0, 1, 2].map((i) => ink[i] * o + ground[i] * (1 - o)); const a = lum(seen), z = lum(ground); const r = b.getBoundingClientRect(), k = li.getBoundingClientRect();
      return { id: b.closest('[data-preset-note]').getAttribute('data-preset-note'), visual: !!li.querySelector('[data-visual-id]'), ratio: Math.round((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05) * 100) / 100, onRow: r.width > 0 && r.top >= k.top - 1 && r.bottom <= k.bottom + 1 }; });`);

  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    await open(theme, room);
    const w = await worn();
    const dressed = w.theme === theme && (!room || w.room === room);

    const s0 = await state();
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D1 [${tag}] "Presets": a search field and the six doors, each reachable, no card yet`, dressed && heading === 'presets' && s0.search && same(s0.doors, DOORS) && s0.doorsSeen && s0.cards === 0, { w, s0 });
    // SUCCESSOR (FIX, Jan 1: L137's gallery groups a Board's presets by what she needs). The old line:
    //> ok(`D1 [New successor] [${tag}] "Every Preset": the search holding the caret, the five families, every preset a row, no door and no card`, dressed && s0.heading === 'Every Preset' && s0.search && s0.caret && same(s0.families, FAMILIES) && s0.doors === 0 && s0.cards === 0 && s0.rows.length >= 30, { w, heading: s0.heading, caret: s0.caret, families: s0.families, doors: s0.doors, cards: s0.cards, rows: s0.rows.length });
    ok(`D1 [New successor] [${tag}] "Every Preset": the search holding the caret, the eight needs, every preset a tile, no door and no card`, dressed && s0.heading === 'Every Preset' && s0.search && s0.caret && same(s0.families, FAMILIES) && s0.doors === 0 && s0.cards === 0 && s0.rows.length >= 30, { w, heading: s0.heading, caret: s0.caret, families: s0.families, doors: s0.doors, cards: s0.cards, rows: s0.rows.length });
    let words = await read();
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`H1 [${tag}] the Guide's door reads "Three questions, then a Preset."`, dressed && (theme === 'flux' ? /^3 questions$/i.test(hint) : hint.toLowerCase() === 'three questions, then a preset.'), { hint });
    ok(`H1 [New successor] [${tag}] the Guide's button reads "Not Sure?"`, dressed && s0.guide === 'Not Sure?', { guide: s0.guide });
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D2 [${tag}] a door opens its cards in place, one door at a time, the doors unmoved and the panel inside the window`,
    // SUCCESSOR (FIX, Jan 1: L137's gallery groups a Board's presets by what she needs). The old line:
    //> ok(`D2 [New successor] [${tag}] the families stand at once, inside the window`, dressed && s0.inside && s0.per?.story >= 10 && s0.per?.paper === 5 && s0.per?.visual >= 16, { per: s0.per, box: s0.box });
    ok(`D2 [New successor] [${tag}] the needs stand at once, inside the window`, dressed && s0.inside && s0.per?.shape >= 6 && s0.per?.case === 5 && s0.per?.draw >= 13, { per: s0.per, box: s0.box });

    // PARKED (PRESETS-B, Dec 22, People and Houses): Machina's Story door holds one card that makes no Card, People and Houses, saying what it adds instead. The former line, verbatim:
    //>const bad = all.filter((c) => !cardGood(c));
    // PARKED (PRESETS-B, Dec 22, People and Houses): the same, and the one card is there in Machina alone. The former line, verbatim:
    //>ok(`D3 [${tag}] every card: a name, a sentence, and what it makes in words`, dressed && all.length >= 24 && bad.length === 0, { count: all.length, bad: bad.slice(0, 4) });
    // PARKED (PRESETS-B, Dec 22: Flux and Arbor have Plans now, so People and Houses stands in their panels too; this holds once Plans' dresses and B1 are on one tree). The former line, verbatim:
    //>ok(`D3 [people successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses once in Machina and nowhere else`, dressed && all.length >= 24 && bad.length === 0 && all.filter(peopleGood).length === (theme === 'machina' ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    // PARKED (PRESETS-B, Dec 22: the Places row stands beside People and Houses; Nick's yes of 8:16 pm). The former line, verbatim:
    //>ok(`D3 [Plans successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses once where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && bad.length === 0 && all.filter(peopleGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    // PARKED (PRESETS-B, Dec 24: Rules, Canon and Factions stand after Places; Fable, next wave 1). The former line, verbatim:
    //>ok(`D3 [Places successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses and Places once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c)).length === 0 && all.filter(peopleGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0) && all.filter(placesGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    // PARKED (Fable, Dec 24, L116: Words, the Glossary's preset, stands with them). The former two lines, verbatim:
    //>const worldGood = (c) => !c.id && !c.visual && ['Rules', 'Canon', 'Factions'].includes(c.name) && c.map > 0 && /^[A-Z].*\.$/.test(c.line) && c.makes === 'Adds a kind and one Card';
    //>ok(`D3 [world kinds successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses, Places, Rules, Canon and Factions once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c) && !worldGood(c)).length === 0 && all.filter(peopleGood).length === once && all.filter(placesGood).length === once && all.filter(worldGood).length === 3 * once && new Set(all.filter(worldGood).map((c) => c.name)).size === 3 * once, { count: all.length, people: all.filter(peopleGood).length, world: all.filter(worldGood).map((c) => c.name), bad: bad.filter((c) => !placesGood(c) && !worldGood(c)).slice(0, 4) });
    const once = ['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0;
    const rowGood = (r) => !!r.name && !r.tip.includes('×') && (r.kind === 'deck' ? DECK_TIP.test(r.tip) : r.kind === 'visual' ? VISUAL_MAKES.includes(r.tip) : r.tip === KIND_TIP[r.name]);
    const kinds = s0.rows.filter((r) => r.kind === 'kinds');
    const bad = s0.rows.filter((r) => !rowGood(r));
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D3 [Words successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses, Places, Rules, Canon, Factions and Words once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c) && !worldGood(c)).length === 0 && all.filter(peopleGood).length === once && all.filter(placesGood).length === once && all.filter(worldGood).length === 4 * once && new Set(all.filter(worldGood).map((c) => c.name)).size === 4 * once, { count: all.length, people: all.filter(peopleGood).length, world: all.filter(worldGood).map((c) => c.name), bad: bad.filter((c) => !placesGood(c) && !worldGood(c)).slice(0, 4) });
    ok(`D3 [New successor] [${tag}] every row: a name, and what it makes in words; People and Houses, Places, Rules, Canon, Factions and Words once each`, dressed && s0.rows.length >= 30 && bad.length === 0 && kinds.length === 6 * once && new Set(kinds.map((r) => r.name)).size === 6 * once, { rows: s0.rows.length, bad: bad.slice(0, 4), kinds: kinds.map((r) => r.name) });

    // SUCCESSOR (FIX, Jan 1: L137 keeps a preset's "?" in the large view beside the gallery, for the one she points at). The old line:
    //> const noted = await marks();
    const noted = [];
    for (const r of s0.rows) {
      const tile = `${NEW} [data-new-group] :is([data-deck-id="${r.id}"], [data-visual-id="${r.id}"], [data-kinds-preset="${r.id}"])`;
      await run(app, `document.querySelector(${JSON.stringify(tile)})?.scrollIntoView({ block: 'nearest' });`);
      const p = await spot(tile); if (!p) continue;
      // SUCCESSOR (FIX, Jan 2: a tile she comes into going right waits 140 ms before it takes the preview (reorg/newWindow/aim.ts; Fable, Jan 1)). The old line:
      //> await app.mouseMove(p[0] + p[2] / 2, p[1] + p[3] / 2); await sleep(120);
      await app.mouseMove(p[0] + p[2] / 2, p[1] + p[3] / 2); await sleep(220);
      const m = await run(app, `const b = document.querySelector('${NEW} .wz-pg-look [data-preset-note] .wz-drawer-note-btn'); if (!b) return null; const parse = (s) => { const n = (s.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); if (s.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]]; return [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        let g = [0, 0, 0, 1]; for (let n = b; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c[3] > 0.5) { g = c; break; } }
        const ink = parse(getComputedStyle(b).color); let o = ink[3]; for (let e = b; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
        const seen = [0, 1, 2].map((i) => ink[i] * o + g[i] * (1 - o)); const a = lum(seen), z = lum(g), r = b.getBoundingClientRect();
        return { id: b.closest('[data-preset-note]').getAttribute('data-preset-note'), ratio: Math.round((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05) * 100) / 100, shown: r.width > 0 && r.bottom <= innerHeight + 1 };`);
      if (m && m.id === r.id) noted.push({ ...m, visual: r.kind === 'visual' });
    }
    const deckNoted = noted.filter((m) => !m.visual).map((m) => m.id);
    //> const faint = noted.filter((m) => !(m.ratio >= 3 && m.onRow));
    const faint = noted.filter((m) => !(m.ratio >= 3 && m.shown));
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`C1 [${tag}] every "?" can be made out on its card`, dressed && noted.length >= 4 && faint.length === 0, { noted: noted.length, faint: faint.slice(0, 4) });
    ok(`C1 [New successor] [${tag}] every "?" can be made out`, dressed && noted.length >= 4 && faint.length === 0, { noted: noted.length, faint: faint.slice(0, 4) });
    // SUCCESSOR (FIX, Jan 1: L137's tiles are pictures over their words: the ones on a line are one height). The old line:
    //> const tall = [...new Set(s0.rows.map((r) => r.h))];
    const tall = await run(app, `const by = {}; for (const e of document.querySelectorAll('${NEW} [data-new-group] :is([data-deck-id], [data-visual-id], [data-kinds-preset])')) { const r = e.getBoundingClientRect(); const k = e.closest('[data-new-group]').getAttribute('data-new-group') + ':' + Math.round(r.top); (by[k] = by[k] || []).push(Math.round(r.height)); } return Object.values(by).filter((h) => new Set(h).size > 1);`);
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`V1 [${tag}] cards that share a row are one height`, dressed && rows.length >= 8 && uneven.length === 0, { rows: rows.length, uneven: uneven.slice(0, 3) });
    //> ok(`V1 [New successor] [${tag}] the rows are one height`, dressed && s0.rows.length >= 30 && tall.length === 1 && tall[0] >= 36, { heights: tall });
    ok(`V1 [New successor] [${tag}] the tiles of a line are one height`, dressed && s0.rows.length >= 30 && tall.length === 0, { uneven: tall.slice(0, 4) });

    // SUCCESSOR (FIX, Jan 1: L137 keeps the "?" in the large view; she points at the tile first). The old line:
    //> const mark = `${NEW} [data-new-group] [data-preset-note="story-circle"] .wz-drawer-note-btn`;
    const mark = `${NEW} .wz-pg-look [data-preset-note="story-circle"] .wz-drawer-note-btn`;
    const sc = `${NEW} [data-new-group] [data-deck-id="story-circle"]`;
    await run(app, `document.querySelector(${JSON.stringify(sc)}).scrollIntoView({ block: 'nearest' });`);
    { const p = await spot(sc); if (p) await app.mouseMove(p[0] + p[2] / 2, p[1] + p[3] / 2); await sleep(300); }
    const hasMark = await run(app, `return !!document.querySelector(${JSON.stringify(mark)});`);
    let noteText = '', after = null;
    if (hasMark) {
      await run(app, `document.querySelector(${JSON.stringify(mark)}).scrollIntoView({ block: 'nearest' });`);
      await press(mark, 600);
      noteText = await run(app, "return (document.querySelector('[data-new-window] [data-preset-note=\"story-circle\"] [role=\"note\"]')?.textContent || '').trim();");
      await key('Escape', 500);
      after = await run(app, `return { note: !!document.querySelector('[data-preset-note="story-circle"] [role="note"]'), panel: !!document.querySelector('${NEW}') };`);
    }
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`Q1 [${tag}] only Story Circle's card has a "?", it opens the Plan's note, Esc shuts the note alone`,
    ok(`Q1 [New successor] [${tag}] only Story Circle's row has a "?", it opens the Plan's note, Esc shuts the note alone`,
      dressed && same(deckNoted, ['story-circle']) && noteText.startsWith('A character leaves what they know') && !!after && !after.note && after.panel, { deckNoted, note: noteText.slice(0, 60), after });

    // ---- the search ----
    await open(theme, room);
    await type('source');
    const during = await state();
    words += ' ' + await read();
    await clear();
    const cleared = await state();
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D6 [${tag}] "source" narrows to matching cards across doors; cleared, the doors stand as before`,
    ok(`D6 [New successor] [${tag}] "source" narrows to matching rows across families; cleared, the families stand as before`,
      dressed && during.found.includes('source-map') && during.found.includes('literature-map') && during.found.length < 10 && same(during.families, []) && same(cleared.families, FAMILIES), { found: during.found, cleared: cleared.families });

    // ---- resting on a row ----
    await run(app, `document.querySelector(${JSON.stringify(ROW)})?.scrollIntoView({ block: 'nearest' });`);
    await sleep(300);
    const before = await spot(ROW);
    if (before) await app.mouseMove(before[0] + before[2] / 2, before[1] + before[3] / 2);
    await sleep(900);
    const rested = await run(app, `return { tip: document.querySelector(${JSON.stringify(ROW)})?.title || '', plate: !!document.querySelector('[data-it-makes]') };`);
    const during2 = await spot(ROW);
    await app.mouseMove(20, 750);
    await sleep(300);
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`M1 [${tag}] resting on a card shows "It Makes" with its Cards; leaving closes it; the card does not move`,
    ok(`M1 [New successor] [${tag}] resting on a row says what it makes, and the row does not move; no plate`, dressed && !!before && same(before, during2) && /^It [Mm]akes: .+ · /.test(rested.tip) && !rested.plate, { rested, before, during2 });

    // ---- the keyboard, and Back from a question ----
    await open(theme, room);
    let hops = 0, on = '';
    for (; hops < 90 && on !== 'three-act'; hops += 1) { await key('Tab', 40); on = await run(app, "return document.activeElement?.getAttribute('data-deck-id') || '';"); }
    await key('Enter', 900);
    const asked = await run(app, "return { question: !!document.querySelector('.deck-wizard-question'), window: !!document.querySelector('[data-new-window]') };");
    await press('.deck-wizard-back', 900);
    const back = await state();
    const seen = await run(app, `return [...document.querySelectorAll('${NEW} [data-deck-id="three-act"]')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; });`);   // under Recent, or in its family
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`R1 [${tag}] Back from a question returns to the door she came from`, dressed && asked && same(back.open, ['story']) && back.cards >= 10, { asked, open: back.open, cards: back.cards });
    ok(`R1 [New successor] [${tag}] Back from a question is this window again, the preset on screen`, dressed && asked.question && back.panel && same(back.families, FAMILIES) && seen === true, { asked, panel: back.panel, seen });
    await key('Escape', 700);
    const shut = await run(app, `return !document.querySelector('${NEW}') && !document.querySelector('${PANEL}');`);
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`K1 [${tag}] arrows walk the doors and cards, Enter opens and presses, Esc closes the door then the panel`,
    ok(`K1 [New successor] [${tag}] Tab walks from the search to a row, Enter asks its question, Esc shuts the window`, dressed && on === 'three-act' && asked.question && !asked.window && shut, { hops, on, asked, shut });

    // ---- the Guide ----
    await open(theme, room);
    await press(`${NEW} [data-preset="help-me-choose"]`, 900);
    words += ' ' + await read();
    const answer = async () => {
      const sel = await run(app, "const o = [...document.querySelectorAll('.help-panel [data-help-option]')].find((x) => x.getBoundingClientRect().width > 0); if (!o) return null; document.querySelectorAll('[data-bp-next]').forEach((x) => x.removeAttribute('data-bp-next')); o.setAttribute('data-bp-next', ''); return '[data-bp-next]';");
      if (sel) await press(sel, 800);
      return !!sel;
    };
    let steps = 0;
    while (steps < 4 && !(await run(app, "return !!document.querySelector('[data-help-begin]');"))) { if (!await answer()) break; steps += 1; words += ' ' + await read(); }
    const begin = await run(app, "return (document.querySelector('[data-help-begin]')?.textContent || '').trim();");
    words += ' ' + await read();
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D5 [${tag}] the Guide asks and its result is pressed with "Use This Preset"`, dressed && steps >= 2 && steps <= 3 && begin.toLowerCase() === 'use this preset', { steps, begin });
    ok(`D5 [New successor] [${tag}] the Guide asks and its result is pressed with "Use This Preset"`, dressed && steps >= 2 && steps <= 3 && begin.toLowerCase() === 'use this preset', { steps, begin });
    const old = words.match(new RegExp(OLD.source, 'gi')) || [];
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`D4 [${tag}] none of the old words, in the panel or the Guide`, dressed && words.length > 400 && old.length === 0, { old: [...new Set(old)] });
    ok(`D4 [New successor] [${tag}] none of the old words, in the window or the Guide`, dressed && words.length > 400 && old.length === 0, { old: [...new Set(old)] });
  }

  // ---- U1: under the pointer ----
  for (const [theme, room, light] of [['plateau', 'night'], ['plateau', 'day'], ['flux', null], ['flux', null, 'page'], ['machina', null], ['machina', null, 'room']]) {
    const tag = room ? `${theme}, ${room}` : light ? `${theme}, light ${light}` : theme;
    await app.mouseMove(20, 750);
    await open(theme, room);
    if (light === 'page') await run(app, "window.wrizoThemePrefs.set({ page: 'light' });");
    if (light === 'room') await run(app, "document.documentElement.setAttribute('data-room', 'light');");
    await sleep(600);
    const lit = !light || await run(app, light === 'page' ? "return document.documentElement.getAttribute('data-page') === 'light';" : "return document.documentElement.getAttribute('data-machina2-room') === 'light';");
    await run(app, `document.querySelector(${JSON.stringify(ROW)})?.scrollIntoView({ block: 'nearest' });`);
    await app.mouseMove(20, 750);
    await sleep(400);
    const look = () => run(app, `const c = document.querySelector(${JSON.stringify(ROW)}); if (!c) return null; const s = getComputedStyle(c); const r = c.getBoundingClientRect(); return { paint: [s.borderTopColor, s.backgroundColor, s.boxShadow, s.color].join(' '), at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };`);
    const rest = await look();
    if (rest) await app.mouseMove(rest.at[0] + rest.at[2] / 2, rest.at[1] + rest.at[3] / 2);
    await sleep(600);
    const under = await look();
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`U1 [${tag}] under the pointer a card answers and does not move`, lit && !!rest && !!under && rest.paint !== under.paint && same(rest.at, under.at), { lit, rest, under });
    ok(`U1 [New successor] [${tag}] under the pointer a row answers and does not move`, lit && !!rest && !!under && rest.paint !== under.paint && same(rest.at, under.at), { lit, rest, under });
    if (light === 'page') await run(app, "window.wrizoThemePrefs.set({ page: 'dark' });");
  }
  await app.mouseMove(20, 750);

  // ---- W1: the smaller window ----
  await app.emulateDpr(1, 1280, 720);
  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    await open(theme, room);
    const w = await worn();
    const s = await state();
    const last = await run(app, `const c = [...document.querySelectorAll('${NEW} [data-new-group] :is([data-deck-id], [data-visual-id], [data-kinds-preset])')].pop(); if (!c) return false; c.scrollIntoView({ block: 'nearest' }); await new Promise((r) => setTimeout(r, 300)); const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && c.contains(hit) && r.bottom <= innerHeight;`);
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>    ok(`W1 [${tag}] 1280 x 720: the panel inside the window, the doors in view, the last card reached`, w.theme === theme && (!room || w.room === room) && s.inside && s.doorsSeen && s.cards >= 10 && last === true, { box: s.box, inside: s.inside, doorsSeen: s.doorsSeen, last });
    ok(`W1 [New successor] [${tag}] 1280 x 720: the window inside, the last row reached`, w.theme === theme && (!room || w.room === room) && s.inside && s.rows.length >= 30 && last === true, { box: s.box, inside: s.inside, rows: s.rows.length, last });
  }
  await app.emulateDpr(1, 1366, 768);

  // ---- S1: what a Preset deals is as it was ----
  await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: 'bp-deal', text: 'Board deal', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  const rows = () => run(app, "await new Promise((r) => setTimeout(r, 2600)); window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board');");
  await open('machina', null);
  const had = (await rows()).map((e) => e.id);
  const keysBefore = await run(app, 'return Object.keys(localStorage).sort();');
  await run(app, `document.querySelector(${JSON.stringify(ROW)})?.scrollIntoView({ block: 'nearest' });`);
  await press(ROW, 900);
  await press('.deck-wizard-option-btn', 1500);
  const made = (await rows()).filter((e) => !had.includes(e.id));
  // every Card on the Board after the deal: the blank one a new Board opens with is gone by now (the Preset takes its place)
  const dealtCards = made[0] ? (made[0].boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt) : [];
  const fields = made[0] ? Object.keys(made[0]).sort() : [];
  const keysAfter = await run(app, 'return Object.keys(localStorage).sort();');
// SUPERSEDED (PRESETS-B, Dec 26). As it stood:
//>  ok('S1 Three-Act deals its Cards as before and nothing new is saved', made.length === 1 && dealtCards.length >= 6 && dealtCards.length <= 9 && same(keysAfter.filter((k) => !keysBefore.includes(k)).filter((k) => /preset|door|picker/i.test(k)), []),
  ok('S1 [New successor] Three-Act pressed in New\'s view deals its Cards as before, no empty one among them, and nothing new is saved', made.length === 1 && dealtCards.length >= 6 && dealtCards.length <= 9 && dealtCards.every((x) => (x.text || '').trim()) && same(keysAfter.filter((k) => !keysBefore.includes(k)).filter((k) => /preset|door|picker/i.test(k)), []),
    { made: made.length, cards: dealtCards.length, empty: dealtCards.filter((x) => !(x.text || '').trim()).length, fields, newKeys: keysAfter.filter((k) => !keysBefore.includes(k)) });

  // ---- N1: the new-project door (the old picker still) ----
  const door = (id) => `${PANEL} [data-door="${id}"]`;
  const oldState = () => run(app, `const p = document.querySelector('${PANEL}'); if (!p) return { panel: false };
    const b = p.getBoundingClientRect();
    return { panel: true, search: !!p.querySelector('input[type=search]'), doors: [...p.querySelectorAll('[data-door]')].map((d) => d.getAttribute('data-door')), cards: p.querySelectorAll('[data-deck-id], [data-visual-id]').length, inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 };`);
  await run(app, "location.hash = '#/';");
  await sleep(500);
  await run(app, "location.hash = '#/project/new';");
  await sleep(1600);
  // SUCCESSOR (FIX, Jan 1: L138 takes "a" out of names, buttons and lists). The old line:
  //> const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => /^Start from a/.test(x.textContent.trim())); if (b) b.setAttribute('data-bp-new', ''); return !!b;");
  const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => /^Start from /.test(x.textContent.trim())); if (b) b.setAttribute('data-bp-new', ''); return !!b;");
  await press('[data-bp-new]', 900);
  const n = await oldState();
  await press(door('story'), 600);
  const n2 = await oldState();
  ok('N1 the new-project door: the same view, no Guide and no Visual', opener && n.panel && n.search && same(n.doors, ['story', 'script', 'paper', 'work']) && n2.cards >= 9 && n2.inside, { opener, doors: n.doors, cards: n2.cards });

  ok('P0 every press was one a pointer could make', unreached.length === 0, unreached.slice(0, 6));
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const bad = checks.filter((c) => !c.pass).length;
console.log(`BOARD-PRESETS VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
