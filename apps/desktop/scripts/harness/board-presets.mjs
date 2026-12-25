// PRESETS-B - A BOARD'S PRESETS: DOORS AND CARDS (Fable, Dec 4, 5:05 pm, on Nick's "organized, made more visual and intuitive, less overwhelming and 'listy'"). Every press is a real pointer on a control first seen to be reachable, and
// the keyboard lines use real keys. 1366 x 768; each theme is read back, and Arbor in both of its rooms, each chosen here and read back.
//   D1 [t]  the picker opens as "Presets": a search field and the doors Story, Script, Paper, Work, Visual, Guide, each reachable, and no preset card yet
//   D2 [t]  a door opens its presets in place, as cards: one door open, the others still in view and unmoved; another door switches; the panel stays inside the window
//   D3 [t]  every card in every door: a name, one sentence with its full stop, and what it makes in words ("Makes 6 to 9 Cards"); never a bare number, never a times sign
//   D4 [t]  no "Forms", "Intake", "Agenda", "Blocks", "deck", "librarian" or "LOAD" anywhere she reads, in the panel or in the Guide
//   D5 [t]  the Guide is a door: three questions, and its result is pressed with "Use This Preset"
//   D6 [t]  typing in the search narrows to matching cards from any door; clearing it returns to the doors
//   M1 [t]  resting on a card shows "It Makes" with the Cards it deals; leaving the card closes it; the card does not move
//   K1 [t]  the keyboard: arrows walk the doors and the cards, Enter opens and presses, Esc closes the open door and then the panel
//   H1 [t]  the Guide's door on a Board reads "Three questions, then a Preset." (Flux keeps its readout) (Fable, 6:26 pm)
//   Q1 [t]  Story Circle, and no other deck's card, has a "?"; it opens the Plan's own note, and Esc shuts the note and not the panel
//   C1 [t]  every "?" can be made out on its card (3:1 at least)
//   V1 [t]  cards that share a row are one height
//   W1 [t]  at 1280 x 720 the panel stays inside the window with a door open, and its last card can be reached
//   R1 [t]  Back from a Preset's question returns to the door she came from, its cards standing
//   U1 [t]  under the pointer a card answers (its border or ground changes) and does not move; Flux's light page and Machina's light room too
//   S1      a press on Three-Act deals the Cards its question asks for, as before, and saves no new field
//   N1      the new-project door: the same view with no Guide and no Visual
//   P0      every press above was one a pointer could make
// VERIFY: the verdict line at the foot (BOARD-PRESETS VERIFY).
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-presets.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const DOORS = ['story', 'script', 'paper', 'work', 'visual', 'guide'];
const LISTS = ['story', 'script', 'paper', 'work', 'visual'];
const LOOKS = [['plateau', 'night'], ['plateau', 'day'], ['flux', null], ['machina', null]];
const OLD = /\b(forms?|intake|agenda|blocks?|decks?|librarian|load)\b|(three|\b3) fields/i;
const MAKES = /^Makes (\d+( to \d+)? Cards|a Card for each Page you pick)$/;
// PARKED (PRESETS-B, Dec 24, one Map: the Map makes New Board's Map Board; Fable, next wave two 1a). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'An open Board with a compass and a scale bar.'];
// PARKED (PRESETS-B, Dec 24: four more presets under Visual; Fable, next wave two 1c). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.'];
// PARKED (Fable, Dec 24, L117: PRESETS-B wave three, four more under Visual). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.'];
// PARKED (Fable, Dec 25, L118: the four comics layouts). The former line, verbatim:
//>const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.'];
const VISUAL_MAKES = ['Small page Sheets, eight to a row, each with a note.', 'Full-size page Sheets, four to a row, ready for panels.', 'Twelve 16:9 frames, each with a note.', 'A Map Board, with Randomize Terrain and Draw Terrain waiting.', 'Three upright Sheets, six frames for faces, and a note.', 'A frame for each row of your Plan, or twelve.', 'A cover and sixteen spreads, four to a row.', 'One spread and a note.', 'Four upright Sheets, five frames down the left of each, and a notes Card beside it.', 'Four wide frames with a faint shape in each, and a note under each.', 'One upright Sheet with five frames, and a note beside it.', 'Three lanes of Cards: every minute, every session, the whole game.', 'Full-size page Sheets: one big panel over two strips.', 'Full-size page Sheets with five panels each, set out right to left.', 'Full-size page Sheets with four equal panels down each, set out right to left.', 'Tall panels with room between them, one Sheet under the next.'];
const PANEL = '.deck-wizard-dialog';

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.emulateDpr(1, 1366, 768);
  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const KEYS = { Escape: 27, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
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
  const open = async (theme, room, hash = '#/page/new?kind=board&deck=library') => {
    await run(app, "location.hash = '#/';");
    await sleep(500);
    await dress(theme, room);
    await run(app, `location.hash = ${JSON.stringify(hash)};`);
    await wait(`!!document.querySelector('${PANEL}')`, 12000);
    if (room) await run(app, `document.documentElement.setAttribute('data-room', ${JSON.stringify(room === 'day' ? 'light' : 'dark')});`);
    await sleep(1400);
  };
  const door = (id) => `${PANEL} [data-door="${id}"]`;
  const state = () => run(app, `const p = document.querySelector('${PANEL}'); if (!p) return { panel: false };
    const b = p.getBoundingClientRect();
    const seen = (e) => { const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width > 0 && r.height > 0 && !!hit && (hit === e || e.contains(hit)); };
    const doors = [...p.querySelectorAll('[data-door]')];
    const active = document.activeElement;
    return { panel: true, heading: (p.querySelector('.deck-wizard-eyebrow')?.textContent || '').trim(), search: !!p.querySelector('input[type=search]'),
      doors: doors.map((d) => d.getAttribute('data-door')), doorsSeen: doors.length > 0 && doors.every(seen), open: doors.filter((d) => d.getAttribute('aria-expanded') === 'true').map((d) => d.getAttribute('data-door')),
      at: doors.map((d) => { const r = d.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); }),
      cards: p.querySelectorAll('[data-deck-id], [data-visual-id]').length, inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1, box: [Math.round(b.top), Math.round(b.height)],
      focus: active && p.contains(active) ? (active.getAttribute('data-door') || active.getAttribute('data-deck-id') || active.getAttribute('data-visual-id') || active.tagName.toLowerCase()) : '' };`);
  const cards = () => run(app, `return [...document.querySelectorAll('${PANEL} .wz-bp-card')].map((c) => ({ id: c.getAttribute('data-deck-id') || c.getAttribute('data-visual-id'), visual: c.hasAttribute('data-visual-id'),
    name: (c.querySelector('.wz-bp-name')?.textContent || '').trim(), map: c.querySelector('.wz-bp-map')?.childElementCount || 0, line: (c.querySelector('.wz-bp-line')?.textContent || '').trim(), makes: (c.querySelector('.wz-bp-makes')?.textContent || '').trim() }));`);
  const cardGood = (c) => !!c.name && c.map > 0 && /^[A-Z].*[.?]$/.test(c.line) && (c.visual ? VISUAL_MAKES.includes(c.makes) : MAKES.test(c.makes)) && !c.makes.includes('×') && !c.line.includes('×');
  const read = () => run(app, `return [...document.querySelectorAll('${PANEL}, .help-panel')].map((e) => e.innerText + ' ' + [...e.querySelectorAll('[aria-label], [placeholder]')].map((x) => (x.getAttribute('aria-label') || '') + ' ' + (x.getAttribute('placeholder') || '')).join(' ')).join(' ').replace(/\\s+/g, ' ');`);
  const type = async (text) => {
    await press(`${PANEL} input[type=search]`, 200);
    await app.cdp('Input.insertText', { text });
    await sleep(500);
  };
  const clear = () => run(app, "const i = document.querySelector('.deck-wizard-dialog input[type=search]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 300)); return true;");
  const plate = () => run(app, `const n = document.querySelector('[data-it-makes]'); if (!n) return null; const b = n.getBoundingClientRect();
    return { id: n.getAttribute('data-it-makes'), label: (n.querySelector('.wz-plate-label')?.textContent || '').trim(), parts: [...n.querySelectorAll('.wz-plate-part-name')].map((e) => e.textContent.trim()), inside: b.width > 0 && b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 };`);
  const spot = (sel) => run(app, `const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];`);

  // every "?" in the panel: whose it is, and how far its ink stands off the card under it
  const marks = () => run(app, `const parse = (s) => { const n = (s.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); if (s.startsWith('color(')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]]; return [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    return [...document.querySelectorAll('${PANEL} .wz-bp-item .wz-drawer-note-btn')].map((b) => { const item = b.closest('.wz-bp-item'); const card = item.querySelector('.wz-bp-card');
      const ground = parse(getComputedStyle(card).backgroundColor); const ink = parse(getComputedStyle(b).color); let o = ink[3]; for (let e = b; e && e !== item.parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
      const seen = [0, 1, 2].map((i) => ink[i] * o + ground[i] * (1 - o)); const a = lum(seen), z = lum(ground); const r = b.getBoundingClientRect(), k = card.getBoundingClientRect();
      return { id: card.getAttribute('data-deck-id') || card.getAttribute('data-visual-id'), visual: card.hasAttribute('data-visual-id'), ratio: Math.round((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05) * 100) / 100, onCard: r.left >= k.left && r.right <= k.right + 1 && r.top >= k.top && r.bottom <= k.bottom + 1 }; });`);
  const heights = () => run(app, `const rows = {}; for (const c of document.querySelectorAll('${PANEL} .wz-bp-card')) { const r = c.getBoundingClientRect(); const item = c.closest('.wz-bp-item').getBoundingClientRect(); const key = c.closest('.wz-bp-grid') ? Math.round(item.top) : 0; (rows[key] ||= []).push([Math.round(r.top), Math.round(r.height)]); } return Object.values(rows);`);

  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    await open(theme, room);
    const w = await worn();
    const dressed = w.theme === theme && (!room || w.room === room);

    const s0 = await state();
    const heading = (s0.heading || '').toLowerCase();
    ok(`D1 [${tag}] "Presets": a search field and the six doors, each reachable, no card yet`, dressed && heading === 'presets' && s0.search && same(s0.doors, DOORS) && s0.doorsSeen && s0.cards === 0, { w, s0 });
    let words = await read();
    const hint = await run(app, `return (document.querySelector('${PANEL} [data-door="guide"] .wz-door-hint')?.textContent || '').trim();`);
    ok(`H1 [${tag}] the Guide's door reads "Three questions, then a Preset."`, dressed && (theme === 'flux' ? /^3 questions$/i.test(hint) : hint.toLowerCase() === 'three questions, then a preset.'), { hint });

    await press(door('story'), 600);
    const s1 = await state();
    await press(door('paper'), 600);
    const s2 = await state();
    ok(`D2 [${tag}] a door opens its cards in place, one door at a time, the doors unmoved and the panel inside the window`,
      dressed && same(s1.open, ['story']) && s1.cards >= 10 && same(s2.open, ['paper']) && s2.cards === 5 && same(s1.at, s0.at) && same(s2.at, s0.at) && s2.doorsSeen && s0.inside && s1.inside && s2.inside, { s0: s0.box, s1: [s1.open, s1.cards, s1.box], s2: [s2.open, s2.cards, s2.box] });

    const all = [];
    const noted = [];
    const rows = [];
    for (const d of LISTS) {
      if (!same((await state()).open, [d])) await press(door(d), 500);
      all.push(...await cards());
      noted.push(...await marks());
      rows.push(...await heights());
      words += ' ' + await read();
    }
    // PARKED (PRESETS-B, Dec 22, People and Houses): Machina's Story door holds one card that makes no Card, People and Houses, saying what it adds instead. The former line, verbatim:
    //>const bad = all.filter((c) => !cardGood(c));
    const peopleGood = (c) => !c.id && !c.visual && c.name === 'People and Houses' && c.map > 0 && /^[A-Z].*\.$/.test(c.line) && c.makes === 'Adds two kinds of Card';
    const bad = all.filter((c) => !cardGood(c) && !peopleGood(c));
    // PARKED (PRESETS-B, Dec 22, People and Houses): the same, and the one card is there in Machina alone. The former line, verbatim:
    //>ok(`D3 [${tag}] every card: a name, a sentence, and what it makes in words`, dressed && all.length >= 24 && bad.length === 0, { count: all.length, bad: bad.slice(0, 4) });
    // PARKED (PRESETS-B, Dec 22: Flux and Arbor have Plans now, so People and Houses stands in their panels too; this holds once Plans' dresses and B1 are on one tree). The former line, verbatim:
    //>ok(`D3 [people successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses once in Machina and nowhere else`, dressed && all.length >= 24 && bad.length === 0 && all.filter(peopleGood).length === (theme === 'machina' ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    // PARKED (PRESETS-B, Dec 22: the Places row stands beside People and Houses; Nick's yes of 8:16 pm). The former line, verbatim:
    //>ok(`D3 [Plans successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses once where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && bad.length === 0 && all.filter(peopleGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    const placesGood = (c) => !c.id && !c.visual && c.name === 'Places' && c.map > 0 && /^[A-Z].*\.$/.test(c.line) && c.makes === 'Adds a kind of Card';
    // PARKED (PRESETS-B, Dec 24: Rules, Canon and Factions stand after Places; Fable, next wave 1). The former line, verbatim:
    //>ok(`D3 [Places successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses and Places once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c)).length === 0 && all.filter(peopleGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0) && all.filter(placesGood).length === (['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0), { count: all.length, people: all.filter(peopleGood).length, bad: bad.slice(0, 4) });
    const worldGood = (c) => !c.id && !c.visual && ['Rules', 'Canon', 'Factions', 'Words'].includes(c.name) && c.map > 0 && /^[A-Z].*\.$/.test(c.line) && c.makes === 'Adds a kind and one Card';
    const once = ['machina', 'plateau', 'flux'].includes(theme) ? 1 : 0;
    // PARKED (Fable, Dec 24, L116: Words, the Glossary's preset, stands with them). The former two lines, verbatim:
    //>const worldGood = (c) => !c.id && !c.visual && ['Rules', 'Canon', 'Factions'].includes(c.name) && c.map > 0 && /^[A-Z].*\.$/.test(c.line) && c.makes === 'Adds a kind and one Card';
    //>ok(`D3 [world kinds successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses, Places, Rules, Canon and Factions once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c) && !worldGood(c)).length === 0 && all.filter(peopleGood).length === once && all.filter(placesGood).length === once && all.filter(worldGood).length === 3 * once && new Set(all.filter(worldGood).map((c) => c.name)).size === 3 * once, { count: all.length, people: all.filter(peopleGood).length, world: all.filter(worldGood).map((c) => c.name), bad: bad.filter((c) => !placesGood(c) && !worldGood(c)).slice(0, 4) });
    ok(`D3 [Words successor] [${tag}] every card: a name, a sentence, and what it makes in words; People and Houses, Places, Rules, Canon, Factions and Words once each where Plans is (Machina, Arbor, Flux)`, dressed && all.length >= 24 && all.filter((c) => !cardGood(c) && !peopleGood(c) && !placesGood(c) && !worldGood(c)).length === 0 && all.filter(peopleGood).length === once && all.filter(placesGood).length === once && all.filter(worldGood).length === 4 * once && new Set(all.filter(worldGood).map((c) => c.name)).size === 4 * once, { count: all.length, people: all.filter(peopleGood).length, world: all.filter(worldGood).map((c) => c.name), bad: bad.filter((c) => !placesGood(c) && !worldGood(c)).slice(0, 4) });

    const deckNoted = noted.filter((m) => !m.visual).map((m) => m.id);
    const faint = noted.filter((m) => !(m.ratio >= 3 && m.onCard));
    ok(`C1 [${tag}] every "?" can be made out on its card`, dressed && noted.length >= 4 && faint.length === 0, { noted: noted.length, faint: faint.slice(0, 4) });
    const uneven = rows.filter((row) => row.some(([top, h]) => top !== row[0][0] || h !== row[0][1]));
    ok(`V1 [${tag}] cards that share a row are one height`, dressed && rows.length >= 8 && uneven.length === 0, { rows: rows.length, uneven: uneven.slice(0, 3) });

    await press(door('story'), 600);
    const mark = `${PANEL} [data-preset-note="story-circle"] .wz-drawer-note-btn`;
    const hasMark = await run(app, `return !!document.querySelector(${JSON.stringify(mark)});`);
    let noteText = '', after = null;
    if (hasMark) {
      await press(mark, 600);
      noteText = await run(app, "return (document.querySelector('[data-preset-note=\"story-circle\"] [role=\"note\"]')?.textContent || '').trim();");
      await key('Escape', 500);
      after = await run(app, `return { note: !!document.querySelector('[data-preset-note="story-circle"] [role="note"]'), panel: !!document.querySelector('${PANEL}'), cards: document.querySelectorAll('${PANEL} .wz-bp-card').length };`);
    }
    ok(`Q1 [${tag}] only Story Circle's card has a "?", it opens the Plan's note, Esc shuts the note alone`,
      dressed && same(deckNoted, ['story-circle']) && noteText.startsWith('A character leaves what they know') && !!after && !after.note && after.panel && after.cards >= 10, { deckNoted, note: noteText.slice(0, 60), after });

    // ---- the search ----
    await type('source');
    const found = await cards();
    const during = await state();
    words += ' ' + await read();
    await clear();
    const cleared = await state();
    ok(`D6 [${tag}] "source" narrows to matching cards across doors; cleared, the doors stand as before`,
      dressed && found.some((c) => c.id === 'source-map') && found.some((c) => c.id === 'literature-map') && found.length < 10 && same(during.doors, DOORS) && same(cleared.doors, DOORS), { found: found.map((c) => c.id), cleared: [cleared.open, cleared.cards] });

    // ---- "It Makes" ----
    await press(`${PANEL} .deck-wizard-eyebrow`, 200);
    await open(theme, room);
    await press(door('story'), 600);
    const card = `${PANEL} [data-deck-id="three-act"]`;
    const before = await spot(card);
    if (before) await app.mouseMove(before[0] + before[2] / 2, before[1] + before[3] / 2);
    await sleep(900);
    const shown = await plate();
    const during2 = await spot(card);
    await app.mouseMove(20, 750);
    await sleep(600);
    const gone = await plate();
    ok(`M1 [${tag}] resting on a card shows "It Makes" with its Cards; leaving closes it; the card does not move`,
      dressed && !!shown && shown.id === 'three-act' && shown.label.toLowerCase() === 'it makes' && shown.parts.length >= 6 && shown.inside && same(before, during2) && gone === null, { shown, before, during2, gone });

    // ---- the keyboard ----
    await open(theme, room);
    const trail = [];
    const note = async () => { const s = await state(); trail.push(s.panel ? [s.focus, s.open[0] || '', s.cards] : 'closed'); return s; };
    await key('ArrowRight'); const a = await note();          // into the doors
    await key('ArrowRight'); const b = await note();
    await key('ArrowRight'); const c = await note();          // Paper
    await key('Enter', 600); const d = await note();          // opens it
    await key('ArrowDown'); const e = await note();           // its first card
    await key('ArrowRight'); const f = await note();
    await key('Escape'); const g = await note();              // the door closes, the panel stays
    await key('Escape', 700); const h = await note();         // the panel closes
    await open(theme, room);
    await key('ArrowRight'); await key('Enter', 600); await key('ArrowDown'); await key('Enter', 900);
    const dealt = await run(app, "return { question: !!document.querySelector('.deck-wizard-question'), panel: !!document.querySelector('.deck-wizard-dialog'), cards: document.querySelectorAll('.board-canvas .board-box').length };");
    ok(`K1 [${tag}] arrows walk the doors and cards, Enter opens and presses, Esc closes the door then the panel`,
      dressed && a.focus === 'story' && b.focus === 'script' && c.focus === 'paper' && same(d.open, ['paper']) && d.cards === 5 && e.focus === 'thesis' && f.focus === 'argument-essay'
        && g.panel && g.open.length === 0 && g.focus === 'paper' && !h.panel && (dealt.question || dealt.cards > 0), { trail, dealt });

    // ---- Back from a question ----
    await open(theme, room);
    await press(door('story'), 600);
    await press(`${PANEL} [data-deck-id="three-act"]`, 700);
    const asked = await run(app, "return !!document.querySelector('.deck-wizard-question');");
    await press('.deck-wizard-back', 700);
    const back = await state();
    ok(`R1 [${tag}] Back from a question returns to the door she came from`, dressed && asked && same(back.open, ['story']) && back.cards >= 10, { asked, open: back.open, cards: back.cards });

    // ---- the Guide ----
    await open(theme, room);
    await press(door('guide'), 900);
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
    ok(`D5 [${tag}] the Guide asks and its result is pressed with "Use This Preset"`, dressed && steps >= 2 && steps <= 3 && begin.toLowerCase() === 'use this preset', { steps, begin });
    const old = words.match(new RegExp(OLD.source, 'gi')) || [];
    ok(`D4 [${tag}] none of the old words, in the panel or the Guide`, dressed && words.length > 400 && old.length === 0, { old: [...new Set(old)] });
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
    await press(door('story'), 600);
    await app.mouseMove(20, 750);
    await sleep(400);
    const look = () => run(app, `const c = document.querySelector('${PANEL} [data-deck-id="three-act"]'); if (!c) return null; const s = getComputedStyle(c); const r = c.getBoundingClientRect(); return { paint: [s.borderTopColor, s.backgroundColor, s.boxShadow].join(' '), at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };`);
    const rest = await look();
    if (rest) await app.mouseMove(rest.at[0] + rest.at[2] / 2, rest.at[1] + rest.at[3] / 2);
    await sleep(600);
    const under = await look();
    ok(`U1 [${tag}] under the pointer a card answers and does not move`, lit && !!rest && !!under && rest.paint !== under.paint && same(rest.at, under.at), { lit, rest, under });
    if (light === 'page') await run(app, "window.wrizoThemePrefs.set({ page: 'dark' });");
  }
  await app.mouseMove(20, 750);

  // ---- W1: the smaller window ----
  await app.emulateDpr(1, 1280, 720);
  for (const [theme, room] of LOOKS) {
    const tag = room ? `${theme}, ${room}` : theme;
    await open(theme, room);
    const w = await worn();
    await press(door('story'), 600);
    const s = await state();
    const last = await run(app, `const c = [...document.querySelectorAll('${PANEL} .wz-bp-card')].pop(); if (!c) return false; c.scrollIntoView({ block: 'nearest' }); await new Promise((r) => setTimeout(r, 300)); const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && c.contains(hit) && r.bottom <= innerHeight;`);
    ok(`W1 [${tag}] 1280 x 720: the panel inside the window, the doors in view, the last card reached`, w.theme === theme && (!room || w.room === room) && s.inside && s.doorsSeen && s.cards >= 10 && last === true, { box: s.box, inside: s.inside, doorsSeen: s.doorsSeen, last });
  }
  await app.emulateDpr(1, 1366, 768);

  // ---- S1: what a Preset deals is as it was ----
  await run(app, `window.wrizoCreateJournalPage(${JSON.stringify({ id: 'bp-deal', text: 'Board deal', pageType: 'board', boxes: [], createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow();`);
  const rows = () => run(app, "await new Promise((r) => setTimeout(r, 2600)); window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board');");
  await open('machina', null);
  const had = (await rows()).map((e) => e.id);
  const keysBefore = await run(app, 'return Object.keys(localStorage).sort();');
  await press(door('story'), 600);
  await press(`${PANEL} [data-deck-id="three-act"]`, 700);
  await press('.deck-wizard-option-btn', 1500);
  const made = (await rows()).filter((e) => !had.includes(e.id));
  const dealtCards = made[0] ? (made[0].boxes || []).filter((x) => x.kind === 'text' && !x.deletedAt) : [];
  const fields = made[0] ? Object.keys(made[0]).sort() : [];
  const keysAfter = await run(app, 'return Object.keys(localStorage).sort();');
  ok('S1 Three-Act deals its Cards as before and nothing new is saved', made.length === 1 && dealtCards.length >= 6 && dealtCards.length <= 9 && same(keysAfter.filter((k) => !keysBefore.includes(k)).filter((k) => /preset|door|picker/i.test(k)), []),
    { made: made.length, cards: dealtCards.length, fields, newKeys: keysAfter.filter((k) => !keysBefore.includes(k)) });

  // ---- N1: the new-project door ----
  await run(app, "location.hash = '#/';");
  await sleep(500);
  await run(app, "location.hash = '#/project/new';");
  await sleep(1600);
  const opener = await run(app, "const b = [...document.querySelectorAll('button')].find((x) => /^Start from a/.test(x.textContent.trim())); if (b) b.setAttribute('data-bp-new', ''); return !!b;");
  await press('[data-bp-new]', 900);
  const n = await state();
  await press(door('story'), 600);
  const n2 = await state();
  ok('N1 the new-project door: the same view, no Guide and no Visual', opener && n.panel && n.search && same(n.doors, ['story', 'script', 'paper', 'work']) && n2.cards >= 9 && n2.inside, { opener, doors: n.doors, cards: n2.cards });

  ok('P0 every press was one a pointer could make', unreached.length === 0, unreached.slice(0, 6));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`BOARD-PRESETS VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
