// MY PRESETS, THE DOOR (PRESETS-B, step 2 P2; build brief of Dec 6: "The My Presets door (A1) in the New Page picker and in the Plan tab's Presets list: her presets as cards, Make Page, and filling a Plan from one"; Fable, Dec 9, 4:03 pm:
// P1 and P2 are one tip, and a preset keeps the Plan SHOWING). Behind ?plans=1, Machina.
//
// The fixture, through the app's own seams: a Doc with three named Sections ("Act One" colour b, narrow margins, a header with words in it; "The Stone Road" a level down, a hex colour; "Bibliography"), style guide Chicago,
// a Plan made by From My Sections plus a typed row, with a question and a colour on it; a loose page with no Plan. Two presets saved from them: "Mystery · Fair-Play Clues" and "Weekly Column".
//
// OFF  O1 switch off: no "My Presets" door under the New Page doors, none in the Plan tab's list
// ONLY M1 Arbor and Flux with the switch on: no door in either place
// DOOR D1 "My Presets" under More, with the count; it opens the box of mockup A1: New Page, Search presets, the doors with My Presets chosen, two cards newest first, the sentence, Make Page
//      D2 a card draws the shape and never a word of a row or a Section
//      D3 search finds by name and says so when none does; typing there leaves the panel behind it open
//      D4 looking, Escape and × write nothing
//      D5 a door with presets shows them in the box (my-presets-one-picker.mjs); Blank and Guide take her to that door
// MAKE K1 Make Page: a new Page whose Sections have the preset's names, levels, colours and kinds, in order, with no words
//      K2 its page setup (the header on, empty) and style guide
//      K3 its Plan: the rows in order and level, the question as the row's hint, the colour, each row joined to its Section
//      K4 she lands on its first Section, ready to write; nothing of hers that was there changed; the made Page holds no mark of the preset, and deleting the preset changes nothing made
// FILL F1 the Plan tab's "My Presets" (under the structures): no doors column, "Fill Plan"; a preset with no rows cannot fill
//      F2 filling adds the rows after hers, with the question and the colour, makes no Section, and one Undo takes back exactly those
//      F3 with two Plans the preset keeps, and fills, the Plan SHOWING
// DELETE X1 (Fable, Dec 9, 7:10 pm) the chosen card alone carries Delete, an icon named for the preset; pressing it removes that preset only, leaves its mark, shows one line with Undo, and writes nothing else
//         and leaves NOTHING chosen, so no Delete slides under her pointer (a double press would take a second one)
//      X3 the account has no room (413): the box says so; the line goes when there is room
//      X2 Undo brings the same preset back under the same id, stamped after the mark
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/my-presets-use.mjs
import { withHarness } from '../runtime-verify.mjs';
const { menuAt } = await import('../menu-at.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, newHas, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const MYSTERY = 'Mystery · Fair-Play Clues';
const COLUMN = 'Weekly Column';
const CLUE = 'Every Clue in Plain Sight';

function allJs() { return "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()"; }
const ENTRY = (id) => `(() => (${allJs()}).find((x) => x.id === ${J(id)}) || null)()`;
function listJs() { return '(() => (window.wrizoMyPresets ? window.wrizoMyPresets.list() : null))()'; }
const DOCS = "!!document.querySelector('.desk-frame-cascade-anchor .wz-reorg-docs')";

async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(600);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(20); } };

async function open(app, id, { plans = '1', theme = 'machina' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}')`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}${theme === 'flux' ? '' : '&flux3=0'}&plans=${plans}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
async function openPlan(app, id, opts) {
  await open(app, id, opts);
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
  //> if (!await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) { await press(app, '.wz-tutor-grip'); await sleep(500); }
  //> await press(app, '#wz-tutor-tab-plan');
  await menuAt(app, 'right', 'plan');
  await app.waitFor("!!document.querySelector('[data-back-plan]')", { label: 'the Plan tab', timeout: 10000 }).catch(() => {});
  await sleep(400);
}
const openDocs = async (app) => { if (!await app.evalJs(DOCS)) { await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(800); } return app.evalJs(DOCS); };
const openList = async (app) => { if (!await has(app, '[data-plan-preset-list]')) await press(app, '[data-plan-presets]'); await sleep(300); };
const card = (name) => `(() => [...document.querySelectorAll('[data-mine-card]')].find((e) => e.querySelector('.wz-mine-name')?.textContent === ${J(name)}))()`;
const pickCard = async (app, name) => { const id = await app.evalJs(`${card(name)}?.getAttribute('data-mine-card') || null`); if (id) await press(app, `[data-mine-card="${id}"]`); return id; };
const planRows = async (app, boardId) => { const b = await app.evalJs(ENTRY(boardId)); return ((b && b.boxes) || []).filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt).sort((a, c) => a.seq - c.seq); };

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  return app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Preset drawer').id;
    const doc = W.wrizoCreateBinder('The Doc', 'book', drawer).id;
    const texts = ['The tide went out.', 'three small words', 'A book.'];
    const names = ['Act One', 'The Stone Road', 'Bibliography'];
    const parts = [];
    for (let i = 0; i < texts.length; i += 1) { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: texts[i] }); P.renamePart(id, names[i]); parts.push(id); }
    P.setPartLevel(doc, parts[1], 1); P.setPartColor(parts[0], 'b'); P.setPartColor(parts[1], '#AA3344'); P.setPartTemplate(parts[2], 'bibliography');
    const was = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === parts[0]).pageSettings || {};
    W.wrizoPatchEntry(parts[0], { pageSettings: Object.assign({}, was, { margins: 'narrow', lineSpacing: 2, headers: { on: true, text: 'HEADWORDS' } }) });
    W.wrizoCreateJournalPage({ id: 'mu-loose', text: 'A loose page', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return { doc, parts };
  })()`);
}

await withHarness(async (app) => {
  const { parts } = await seed(app);
  const p0 = parts[0];

  // ---------------------------------------------------------------- OFF
  await open(app, p0, { plans: '0' });
  //> const o1 = { docs: await openDocs(app), door: await has(app, '[data-new-kind="mine"]'), more: await has(app, '[data-new-kind="more"]') };
  //> const o1 = { docs: await openDocs(app), door: await newHasMine(app), more: await has(app, '[data-new-kind="more"]') };
  const o1 = { docs: await openDocs(app), door: await newHasMine(app), more: await newHas(app, '[data-new-every]') };   // [successor: More is the window's Every Preset]
  await openPlan(app, p0, { plans: '0' });
  await openList(app);
  ok('O1: switch OFF - no "My Presets" under the New Page doors and none in the Plan tab\'s Presets list', o1.docs && o1.more && !o1.door && await has(app, '[data-plan-preset-list]') && !await has(app, '[data-plan-my-presets]'), J(o1));

  // ---------------------------------------------------------------- her Plan and two presets, made by the app
  await openPlan(app, p0);
  await app.evalJs(`window.wrizoDocSettings.set(${J(p0)}, { styleGuide: 'chicago' })`);
  await openList(app); await press(app, '[data-plan-from-sections="presets"]'); await press(app, '[data-plan-sections-make]'); await sleep(500);
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus()"); await sleep(150);
  await type(app, CLUE); await app.key('Enter'); await sleep(700);
  const boardId = (await app.evalJs(ENTRY(p0)))?.planBoardId;
  await app.evalJs(`(() => { const b = (${allJs()}).find((x) => x.id === ${J(boardId)}); const first = b.boxes.find((x) => x.text === 'Act One'); const boxes = b.boxes.map((x) => x.text === ${J(CLUE)} ? Object.assign({}, x, { color: 'c', planHint: 'Where does she see it first?' }) : x.text === 'The Stone Road' ? Object.assign({}, x, { parentId: first.id }) : x); window.wrizoPatchEntry(${J(boardId)}, { boxes }); window.wrizoFlushNow(); return null; })()`);
  await openPlan(app, p0);
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save('mu-loose', ${J(COLUMN)})`);
  await sleep(30);
  await app.evalJs(`window.wrizoMyPresets && window.wrizoMyPresets.save(${J(p0)}, ${J(MYSTERY)})`);
  const saved = (await app.evalJs(listJs())) || [];
  const mystery = saved.find((x) => x.preset.name === MYSTERY);
  ok('FIXTURE: two presets of hers - one of three Sections and four Plan rows, one of one Section and no Plan', saved.length === 2 && !!mystery && mystery.preset.sections.length === 3 && mystery.preset.rows.length === 4 && saved[0].preset.name === MYSTERY, J(saved.map((x) => [x.preset.name, x.preset.sections.length, x.preset.rows.length])));

  // ---------------------------------------------------------------- the New Page door
  await open(app, p0);
  await openDocs(app);
  //> const door = await app.evalJs("(() => { const b = document.querySelector('[data-new-kind=\"mine\"]'); const more = document.querySelector('[data-new-kind=\"more\"]'); return b ? { word: b.querySelector('span')?.textContent.trim(), count: b.querySelector('[data-mine-count]')?.textContent, under: !!more && b.getBoundingClientRect().top >= more.getBoundingClientRect().bottom } : null; })()");
  const door = await newMineDoor(app);
  const before = J(await app.evalJs(allJs()));
  //> await press(app, '[data-new-kind="mine"]');
  await newMine(app);
  const box = await app.evalJs(`(() => { const d = document.querySelector('[data-my-presets]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
    return { title: t(d.querySelector('.wz-pfs-title')), search: d.querySelector('[data-mine-search]')?.placeholder, doors: [...d.querySelectorAll('[data-mine-door]')].map(t), here: t(d.querySelector('[data-mine-here]')),
      cards: [...d.querySelectorAll('[data-mine-card]')].map((c) => [t(c.querySelector('.wz-mine-name')), t(c.querySelector('[data-mine-kind]')), t(c.querySelector('[data-mine-asks]')), t(c.querySelector('[data-mine-made]')), c.getAttribute('aria-pressed')]),
      maps: [...d.querySelectorAll('.wz-mine-map')].map((m) => [m.textContent, m.querySelectorAll('.wz-mine-bar').length]), sum: t(d.querySelector('[data-mine-sum]')), use: t(d.querySelector('[data-mine-use]')), x: d.querySelector('[data-mine-close]')?.getAttribute('data-tip') }; })()`);
  ok('D1: "My Presets" stands under More with its count; it opens the box of mockup A1 - New Page, Search presets, the doors with My Presets chosen, her two cards newest first (the first chosen), the sentence and Make Page; the × names itself',
    // SUPERSEDED (PRESETS-B, Dec 25: "Guide" is "Not Sure?" in My Presets’ column, one name for one thing (Fable, 11:09 am)). As it stood:
    //> !!door && door.word === 'My Presets' && door.count === '2' && door.under && !!box && box.title === 'New Page' && box.search === 'Search presets' && J(box.doors) === J(['Blank Page', 'Story', 'Script', 'Paper', 'Work', 'Guide']) && box.here === 'My Presets2'
    !!door && door.word === 'My Presets' && door.count === '2' && door.under && !!box && box.title === 'New Page' && box.search === 'Search presets' && J(box.doors) === J(['Blank Page', 'Story', 'Script', 'Paper', 'Work', 'Not Sure?']) && box.here === 'My Presets2'
    && box.cards.length === 2 && J(box.cards[0].slice(0, 3)) === J([MYSTERY, 'Page · 4 rows', 'Questions']) && /^Made [A-Z][a-z]{2} \d{1,2}$/.test(box.cards[0][3]) && box.cards[0][4] === 'true' && J(box.cards[1].slice(0, 3)) === J([COLUMN, 'Page · 1 Section', null]) && box.cards[1][4] === 'false'
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> && box.sum === `${MYSTERY}: 4 rows with your questions, 2 Section colours, US Letter. None of your writing.` && box.use === 'Make Page' && box.x === 'Cancel', J({ door, box }));
    && box.sum === `${MYSTERY}: 4 rows with your questions, 2 Section colors, US Letter. None of your writing.` && box.use === 'Make Page' && box.x === 'Cancel', J({ door, box }));
  ok('D2: a card draws the shape (a bar for each row or Section) and not one word of them', !!box && J(box.maps) === J([['', 4], ['', 1]]), J(box && box.maps));

  await app.evalJs("document.querySelector('[data-mine-search]')?.focus()");
  await type(app, 'week');
  const found = await app.evalJs("[...document.querySelectorAll('[data-mine-card] .wz-mine-name')].map((e) => e.textContent)");
  await type(app, 'zzz');
  const none = await app.evalJs("document.querySelector('[data-mine-none]')?.textContent.trim() || null");
  const behind = await app.evalJs(DOCS);
  ok('D3: search finds by name, says when none does, and typing there leaves the panel behind it open', J(found) === J([COLUMN]) && none === 'No preset by that name.' && behind === true && await has(app, '[data-my-presets]'), J({ found, none, behind }));
  await app.key('Escape'); await sleep(400);
  const gone1 = !await has(app, '[data-my-presets]');
  //> await openDocs(app); await press(app, '[data-new-kind="mine"]'); await press(app, '[data-mine-close]');
  await openDocs(app); await newMine(app); await press(app, '[data-mine-close]');
  ok('D4: looking, Escape and × write nothing', gone1 && !await has(app, '[data-my-presets]') && J(await app.evalJs(allJs())) === before);
  //> await openDocs(app); await press(app, '[data-new-kind="mine"]'); await press(app, '[data-mine-door="story"]');
  await openDocs(app); await newMine(app); await press(app, '[data-mine-door="story"]');
  // PARKED (PRESETS-B, Dec 15; Fable, 2:16 pm: My Presets as one picker, mockup A1). The line as it stood, verbatim:
  // const listed = !await has(app, '[data-my-presets]') && await has(app, '[data-door-list="story"]');
  const listed = await has(app, '[data-my-presets] [data-mine-builtins="story"]') && !await has(app, '[data-door-list="story"]');
  await press(app, '[data-mine-close]');
  //> await openDocs(app); await press(app, '[data-new-kind="mine"]'); await press(app, '[data-mine-door="guide"]');
  await openDocs(app); await newMine(app); await press(app, '[data-mine-door="guide"]');
  const guided = !await has(app, '[data-my-presets]') && await has(app, '.guide-backdrop');
  await app.key('Escape'); await sleep(500);
  // PARKED (the same order). The name as it stood, verbatim:
  // ok('D5: a built-in door in the box closes it and goes to that door: Story opens its list, Guide opens the Guide',
  ok('D5 [successor]: in the box, Story shows its presets there and then; Guide closes the box and opens the Guide', listed && guided && !await has(app, '.guide-backdrop'), J({ listed, guided }));

  // ---------------------------------------------------------------- Make Page
  const idsBefore = (await app.evalJs(allJs())).map((e) => e.id);
  const mineBefore = J((await app.evalJs(allJs())).filter((e) => parts.includes(e.id) || e.id === boardId));
  //> await openDocs(app); await press(app, '[data-new-kind="mine"]'); await pickCard(app, MYSTERY); await press(app, '[data-mine-use]'); await sleep(1500);
  await openDocs(app); await newMine(app); await pickCard(app, MYSTERY); await press(app, '[data-mine-use]'); await sleep(1500);
  const born = (await app.evalJs(allJs())).filter((e) => !idsBefore.includes(e.id));
  const bornPages = born.filter((e) => e.pageType !== 'board');
  const docId = bornPages[0]?.projectId;
  const made = docId ? await app.evalJs(`window.wrizoParts.partsOfDoc(${J(docId)}).map((p) => ({ id: p.id, name: p.name, named: p.named, level: p.level, colour: p.color || p.hex || null, template: p.template || null, words: p.words }))`) : [];
  ok('K1: Make Page - a new Page of three empty Sections with the preset\'s names, levels, colours and kinds, in order',
    made.length === 3 && J(made.map((s) => [s.name, s.named, s.level, s.colour, s.template, s.words])) === J([['Act One', true, 0, 'b', null, 0], ['The Stone Road', true, 1, '#AA3344', null, 0], ['Bibliography', true, 0, null, 'bibliography', 0]]), J(made));
  const first = made[0] ? await app.evalJs(ENTRY(made[0].id)) : null;
  const guide = made[0] ? await app.evalJs(`window.wrizoDocSettings.styleGuideOf(${J(made[0].id)})`) : null;
  const ps = (first && first.pageSettings) || {};
  ok('K2: its page setup (narrow, double spaced, the header on and EMPTY) and its style guide', ps.margins === 'narrow' && ps.lineSpacing === 2 && J(ps.headers) === J({ on: true, text: '' }) && guide === 'chicago' && !J(born).includes('HEADWORDS'), J({ ps, guide }));
  const rows = first && first.planBoardId ? await planRows(app, first.planBoardId) : [];
  const board = first && first.planBoardId ? await app.evalJs(ENTRY(first.planBoardId)) : null;
  const links = ((board && board.pageLinks) || []).filter((l) => !l.deletedAt);
  const linkOf = (r) => { const l = links.find((x) => x.aBoxId === r.id); return l ? made.findIndex((s) => s.id === l.bEntryId) : null; };
  ok('K3: its Plan - the four rows in order and level, the question as the row\'s grey hint, the colour, and each row that had a Section joined to the new one',
    J(rows.map((r) => r.text)) === J(['Act One', 'The Stone Road', 'Bibliography', CLUE]) && rows[1].parentId === rows[0].id && !rows[2].parentId && rows[3].planHint === 'Where does she see it first?' && rows[3].color === 'c' && J(rows.map(linkOf)) === J([0, 1, 2, null]), J({ rows: rows.map((r) => [r.text, r.parentId ? 'child' : '', r.planHint || '', r.color || '']), links: rows.map(linkOf) }));
  const where = await app.evalJs("({ hash: location.hash, editor: !!document.querySelector('.forward-only-editor') })");
  const mineAfter = J((await app.evalJs(allJs())).filter((e) => parts.includes(e.id) || e.id === boardId));
  const noMark = !!mystery && born.length >= 4 && !J(born).includes(mystery.id);
  const bornBefore = J(born.map((e) => e.id).sort());
  await app.evalJs(`window.wrizoMyPresets.save(${J(p0)}, 'Spare')`);
  await app.evalJs(`(() => { const s = window.wrizoMyPresets.list().find((x) => x.preset.name === 'Spare'); window.wrizoMyPresets.remove(s.id); window.wrizoMyPresets.remove(${J(mystery && mystery.id)}); return null; })()`);
  const stillThere = J((await app.evalJs(allJs())).filter((e) => !idsBefore.includes(e.id) && !e.deletedAt).map((e) => e.id).sort());
  ok('K4: she lands on its first Section ready to write; nothing of hers that was there changed; the made Page holds no mark of the preset, and deleting the preset changes nothing made',
    !!made[0] && where.hash.includes(made[0].id) && where.editor && mineAfter === mineBefore && noMark && stillThere === bornBefore, J({ where, noMark, same: mineAfter === mineBefore }));
  await app.evalJs(`window.wrizoMyPresets.save(${J(p0)}, ${J(MYSTERY)})`);

  // ---------------------------------------------------------------- Fill the Plan (on the loose page, which has one row of its own)
  await openPlan(app, 'mu-loose');
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus()"); await sleep(150);
  await type(app, 'Her own row'); await app.key('Enter'); await sleep(700);
  await openList(app);
  const order = await app.evalJs("[...document.querySelectorAll('[data-plan-preset-list] button')].map((b) => b.hasAttribute('data-plan-my-presets') ? 'MINE' : b.hasAttribute('data-plan-compare') ? 'COMPARE' : b.hasAttribute('data-plan-from-sections') ? 'SECTIONS' : b.hasAttribute('data-plan-save-preset') ? 'SAVE' : '').filter(Boolean)");
  await press(app, '[data-plan-my-presets]');
  await pickCard(app, COLUMN);
  const f1 = await app.evalJs("(() => { const d = document.querySelector('[data-my-presets]'); return d ? { title: d.querySelector('.wz-pfs-title')?.textContent, doors: d.querySelectorAll('[data-mine-door]').length, use: d.querySelector('[data-mine-use]')?.textContent, off: d.querySelector('[data-mine-use]')?.disabled } : null; })()");
  // [THE OTHER PICKERS, Fable Dec 15 6:45 pm: the Plan tab's box is the one picker, with its structures and sets beside My Presets; SUCCESSOR below]
  // ok('F1: the Plan tab\'s "My Presets" stands under the structures; its box has no doors column and says "Fill Plan"; a preset with no rows cannot fill', J(order) === J(['COMPARE', 'MINE', 'SECTIONS', 'SAVE']) && !!f1 && f1.title === 'My Presets' && f1.doors === 0 && f1.use === 'Fill Plan' && f1.off === true, J({ order, f1 }));
  ok('F1: the Plan tab\'s "My Presets" stands under the structures; its box has Structures and Genre Sets beside her presets and says "Fill Plan"; a preset with no rows cannot fill', J(order) === J(['COMPARE', 'MINE', 'SECTIONS', 'SAVE']) && !!f1 && f1.title === 'Presets' && f1.doors === 2 && f1.use === 'Fill Plan' && f1.off === true, J({ order, f1 }));
  await pickCard(app, MYSTERY);
  const pagesBefore = (await app.evalJs(allJs())).filter((e) => e.pageType !== 'board' && !e.deletedAt).length;
  await press(app, '[data-mine-use]'); await sleep(900);
  const looseBoard = (await app.evalJs(ENTRY('mu-loose')))?.planBoardId;
  const filled = await planRows(app, looseBoard);
  const line = await app.evalJs("(() => { const u = document.querySelector('[data-graft-undo]'); return u ? u.querySelector('span')?.textContent.trim() : null; })()");
  const pagesAfter = (await app.evalJs(allJs())).filter((e) => e.pageType !== 'board' && !e.deletedAt).length;
  await press(app, '[data-graft-undo] button'); await sleep(900);
  const undone = await planRows(app, looseBoard);
  ok('F2: filling adds the preset\'s rows after hers with the question and the colour and makes no Section; one Undo takes back exactly those',
    J(filled.map((r) => r.text)) === J(['Her own row', 'Act One', 'The Stone Road', 'Bibliography', CLUE]) && filled[4].planHint === 'Where does she see it first?' && filled[4].color === 'c' && line === `4 rows added from “${MYSTERY}”.` && pagesAfter === pagesBefore && J(undone.map((r) => r.text)) === J(['Her own row']),
    J({ filled: filled.map((r) => r.text), line, undone: undone.map((r) => r.text) }));

  // ---------------------------------------------------------------- two Plans: the one SHOWING
  await openPlan(app, 'mu-loose');
  const neu = await press(app, '[data-plan-new]'); await sleep(500);
  await app.evalJs("document.querySelector('[data-plan-add]')?.focus()"); await sleep(150);
  await type(app, 'Second Plan row'); await app.key('Enter'); await sleep(700);
  await app.evalJs(`window.wrizoMyPresets.save('mu-loose', 'Of the second')`);
  const second = ((await app.evalJs(listJs())) || []).find((x) => x.preset.name === 'Of the second');
  await openList(app); await press(app, '[data-plan-my-presets]'); await pickCard(app, MYSTERY); await press(app, '[data-mine-use]'); await sleep(900);
  const firstPlan = await planRows(app, looseBoard);
  const shown = await app.evalJs("window.wrizoMyPresets.shape('mu-loose').rows.map((r) => r.name)");   // what the Plan SHOWING holds, by the app's own reader (a row's name is a field's value, not its text)
  ok('F3: with two Plans, a preset keeps the rows of the Plan SHOWING, and filling puts them on it, not on the first',
    neu.pressed === true && !!second && J(second.preset.rows.map((r) => r.name)) === J(['Second Plan row']) && J(firstPlan.map((r) => r.text)) === J(['Her own row']) && J(shown) === J(['Second Plan row', 'Act One', 'The Stone Road', 'Bibliography', CLUE]),
    J({ neu, second: second && second.preset.rows.map((r) => r.name), firstPlan: firstPlan.map((r) => r.text), shown }));

  // ---------------------------------------------------------------- Delete
  await open(app, p0);
  //> await openDocs(app); await press(app, '[data-new-kind="mine"]');
  await openDocs(app); await newMine(app);
  const target = await pickCard(app, MYSTERY);
  const had = await app.evalJs(listJs());
  const entriesWere = J(await app.evalJs(allJs()));
  const icon = await app.evalJs("(() => { const all = [...document.querySelectorAll('[data-mine-delete]')]; const b = all[0]; return b ? { n: all.length, id: b.getAttribute('data-mine-delete'), label: b.getAttribute('aria-label'), tip: b.getAttribute('data-tip'), word: b.textContent.trim() } : null; })()");
  const pressed = await press(app, '[data-mine-delete]');
  const left = await app.evalJs(listJs());
  const after = await app.evalJs("(() => ({ line: document.querySelector('[data-mine-gone] span')?.textContent.trim() || null, onUndo: !!document.activeElement?.matches('[data-mine-undo]'), cards: document.querySelectorAll('[data-mine-card]').length, total: document.querySelector('[data-mine-total]')?.textContent, chosen: document.querySelectorAll('[data-mine-card][aria-pressed=\"true\"]').length, dels: document.querySelectorAll('[data-mine-delete]').length, use: document.querySelector('[data-mine-use]')?.disabled }))()");
  const marked = await app.evalJs(`(() => { for (let i = 0; i < localStorage.length; i += 1) { try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && v.presets && v.presets.at) return { gone: v.presets[${J(target)}], at: v.presets.fieldAt[${J(target)}] }; } catch { /* not JSON */ } } return null; })()`);
  ok('X1: the chosen card alone carries Delete, an icon that names the preset; pressing it removes that one, leaves its mark, shows one line with Undo (focused) and changes none of her pages',
    !!icon && icon.n === 1 && icon.id === target && icon.label === `Delete “${MYSTERY}”` && icon.tip === icon.label && icon.word === '' && pressed.pressed === true
    && J(left.map((x) => x.id)) === J(had.map((x) => x.id).filter((i) => i !== target)) && !!marked && marked.gone === null
    && after.chosen === 0 && after.dels === 0 && after.use === true && after.line === `“${MYSTERY}” deleted.` && after.onUndo && after.cards === had.length - 1 && after.total === String(had.length - 1) && J(await app.evalJs(allJs())) === entriesWere,
    J({ icon, pressed, left: left.length, had: had.length, marked, after }));
  await press(app, '[data-mine-undo]');
  const back = await app.evalJs(listJs());
  const again = await app.evalJs(`(() => { for (let i = 0; i < localStorage.length; i += 1) { try { const v = JSON.parse(localStorage.getItem(localStorage.key(i))); if (v && v.presets && v.presets.at) return v.presets.fieldAt[${J(target)}]; } catch { /* not JSON */ } } return null; })()`);
  ok('X2: Undo brings the same preset back under the same id, stamped after the mark, and the line goes',
    J(back) === J(had) && !!marked && String(again) > String(marked.at) && !await has(app, '[data-mine-gone]') && await app.evalJs("document.querySelector('[data-mine-card][aria-pressed=\"true\"]')?.getAttribute('data-mine-card')") === target,
    J({ same: J(back) === J(had), again, marked }));

  // ---------------------------------------------------------------- the account has no room (TRUST's 413; Fable, Dec 9: the warning in the My Presets box too)
  const heldJs = "(() => document.querySelector('[data-my-presets] [data-presets-held]')?.textContent.trim() || null)()";
  const quiet = await app.evalJs(heldJs);
  // a stand-in for the account's preferences alone: it refuses every write for size until `room` is made
  await app.evalJs("(() => { const real = window.fetch; window.__fetchWas = real; window.__room = false; window.fetch = (u, o) => { if (!String(u).includes('/api/prefs')) return real(u, o); const put = !!o && o.method === 'PUT'; const body = put ? (window.__room ? { prefs: JSON.parse(o.body).prefs } : { error: 'too large' }) : { prefs: null }; return Promise.resolve(new Response(JSON.stringify(body), { status: put && !window.__room ? 413 : 200, headers: { 'content-type': 'application/json' } })); }; return null; })()");
  const round = async (want) => {
    for (let i = 0; i < 20; i += 1) {
      await app.evalJs('window.wrizoPrefs ? window.wrizoPrefs.sync() : null');
      await sleep(250);
      const now = await app.evalJs(heldJs);
      if ((now !== null) === want) return now;
    }
    return app.evalJs(heldJs);
  };
  const full = await round(true);
  const cardsStill = await app.evalJs("document.querySelectorAll('[data-my-presets] [data-mine-card]').length");
  await app.evalJs('window.__room = true; null');
  const roomy = await round(false);
  await app.evalJs('window.fetch = window.__fetchWas; null');
  ok('X3: when the account has no room, the box says so in the ruled words, her cards still listed; the line goes when there is room',
    quiet === null && full === 'Some presets are on this device only. Your account has no room for them. Delete a preset to make room.' && cardsStill === had.length && roomy === null, J({ quiet, full, cardsStill, had: had.length, roomy }));
  await press(app, '[data-mine-close]');

  // ---------------------------------------------------------------- other themes
  for (const theme of ['plateau', 'flux']) {
    await open(app, p0, { theme });
    const docs = await openDocs(app);
    //> const inDocs = await has(app, '[data-new-kind="mine"]');
    const inDocs = await newHasMine(app);
    await openPlan(app, p0, { theme });
    await openList(app);
    // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has the My Presets door; Flux does not yet). The former line, verbatim:
    //>ok(`M1 [${theme}]: with the switch ON there is no "My Presets" door here (Machina first)`, docs && !inDocs && await has(app, '[data-plan-preset-list]') && !await has(app, '[data-plan-my-presets]'), J({ docs, inDocs }));
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>const mine = theme === 'plateau';   // Arbor has it from Dec 17; Flux waits for its dress
    const mine = theme === 'plateau' || theme === 'flux';   // Arbor has it from Dec 17, Flux from Dec 22
    ok(`M1 [${theme}] [successor]: with the switch ON ${mine ? 'the My Presets door is here' : 'there is no "My Presets" door here'}`, docs && inDocs === mine && await has(app, '[data-plan-preset-list]') && (await has(app, '[data-plan-my-presets]')) === mine, J({ docs, inDocs }));
  }
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nMY-PRESETS-USE VERIFY: PASS (${checks.length} checks)` : `\nMY-PRESETS-USE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
