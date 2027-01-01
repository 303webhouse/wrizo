// THE TABLE OF A BOARD'S CARDS, ON THE SCREEN (PRESETS-B; Fable, Dec 10, 7:31 am: GO on the twelve lines; mockup G22b). ?plans=1, Machina. Red first: before the view exists the lines
// about it fail. Seeded through the app's own seams, never raw storage. A Board "People of Corrow": four Persons, two Places, one loose thought.
//   O1  switch off: no Table among the Board's views, though the Board has kinds; O2 Arbor with the switch on: none either
//   V1  a Board with no kind offers no Table; V2 a Board with one kind opens its Table with that kind chosen
//   V3  two kinds: an icon named "Table"; Name and Kind, every text Card, by name, "7 of 7 Cards · sorted by Name"
//   F1  + Filter, Kind Person: the chip, the kind's fields as columns, "4 of 7 Cards"
//   S1  a column's head sorts by it, again turns it round, the empty cell stays last
//   F2  + Filter, a value of a field: only those rows; pressing the chip takes it off
//   C1  a row opens the Card's box; a value changed there is in the table and saved, and the Card's updatedAt is untouched
//   L1  a link in a cell opens the Card it names
//   D1  the Delete key takes no Card while the Table shows, after a box closes or after a Card was selected on the Board
//   N1  Add Card while the Table shows: the new Card's box opens, and no order number is written
//   M1  filters are gone after another view; looking writes nothing to the Board
//   K1  after a reload the Board shows as the Table again on this device, its own opening view unchanged; K2 with the switch off it opens as before
//   B1  the Board's own filter (?notes=1): the Table shows the Cards it lets through
//   P1  at 1366×768 the table is inside the screen and under no rail
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/card-table-live.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.04 + (at % 4) * 0.23, y: 0.08 + Math.floor(at / 4) * 0.2, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const PERSON = def('p', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'home', name: 'Home', type: 'link', to: 'pl' }]);
const PLACE = def('pl', 'Place', []);
const boardOf = (here) => [
  card('odren', 'Ser Odren', 0, { cardKind: 'p', fields: { role: 'Guild captain', home: { e: here, b: 'greyholm' } } }),
  card('ilse', 'Ilse Varro', 1, { cardKind: 'p', fields: { role: 'Smith', home: { e: here, b: 'corrow' } } }),
  card('anon', 'A stranger', 2, { cardKind: 'p' }),
  card('brea', 'Brea\n#guild', 3, { cardKind: 'p', fields: { role: 'Cook', home: { e: here, b: 'greyholm' } } }),
  card('greyholm', 'Greyholm', 4, { cardKind: 'pl' }),
  card('corrow', 'Corrow', 5, { cardKind: 'pl' }),
  card('loose', 'A loose thought', 6),
  META, PERSON, PLACE,
];
const ONE = [card('a', 'Ser Odren', 0, { cardKind: 'p' }), META, PERSON];
const NONE = [card('a', 'Ser Odren', 0), META];

const boxesJs = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).boxes || []; })()`;
// the Board saves 2 s after the last change (AUTOSAVE_MS): the store is read after it
const saved = async (app, id) => { await sleep(2600); return app.evalJs(boxesJs(id)); };
const textCards = (boxes) => boxes.filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt);
// SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
//> box: t(document.querySelector('.board-popup .board-popup-editor')),
const SCREEN = `(() => {
  const t = (e) => (e ? (e.textContent || '').replace(/\\s+/g, ' ').trim() : null);
  const table = document.querySelector('[data-card-table]');
  const add = document.querySelector('[data-table-add]');
  return {
    theme: document.documentElement.getAttribute('data-theme'),
    // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
    //> views: [...document.querySelectorAll('.show-as [data-board-mode-tab]')].map((e) => e.getAttribute('data-board-mode-tab')),
    views: [...new Set([...document.querySelectorAll('[data-board-mode-tab]')].map((e) => e.getAttribute('data-board-mode-tab')))],
    // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
    //> tableName: document.querySelector('.show-as [data-board-mode-tab="table"]')?.getAttribute('aria-label') ?? null,
    tableName: (document.querySelector('[data-board-mode-tab="table"]')?.getAttribute('aria-label') ?? document.querySelector('[data-board-mode-tab="table"]')?.textContent?.trim()) || null,
    canvas: !!document.querySelector('.board-canvas [data-box-id]'),
    table: !!table,
    heads: table ? [...table.querySelectorAll('thead [data-table-sort]')].map((e) => t(e.querySelector('span'))) : [],
    rows: table ? [...table.querySelectorAll('tbody [data-table-row]')].map((r) => r.getAttribute('data-table-row')) : [],
    cells: table ? Object.fromEntries([...table.querySelectorAll('tbody [data-table-row]')].map((r) => [r.getAttribute('data-table-row'), [...r.querySelectorAll('td')].map(t)])) : {},
    chips: [...document.querySelectorAll('[data-table-chip]')].map((e) => t(e.querySelector('span'))),
    count: t(document.querySelector('[data-table-count]')),
    offer: add ? [...add.querySelectorAll('optgroup')].map((g) => g.label + ':' + [...g.querySelectorAll('option')].map((o) => o.textContent).join('/')) : [],
    none: t(document.querySelector('[data-table-none]')),
    box: t(document.querySelector('.board-popup .board-popup-editor')), named: document.querySelector('.board-popup [data-note-name]')?.value ?? null,
    open: !!document.querySelector('.board-popup'),
  };
})()`;
// SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
//> const screen = async (app) => (await app.evalJs(SCREEN)) || { views: [], heads: [], rows: [], chips: [], cells: {}, offer: [] };
const screen = async (app) => {
  // the views under More are read with More open (never over an opened Card: Escape would shut it)
  const more = await app.evalJs("(() => { const b = document.querySelector('[data-board-more]'); if (!b || document.querySelector('.board-popup') || document.querySelector('[data-board-more-menu]')) return false; b.click(); return true; })()");
  if (more) await sleep(300);
  const got = (await app.evalJs(SCREEN)) || { views: [], heads: [], rows: [], chips: [], cells: {}, offer: [] };
  if (more) { await app.key('Escape'); await sleep(300); }
  return got;
};

async function open(app, id, { plans = 1, theme = 'machina', notes = 0 } = {}) {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}&notes=${notes}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-box-id], [data-card-table]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(1000);
}
// a REAL pointer: the control is seen and nothing covers its middle
async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : { why: 'covered by ' + (hit && hit.className) }; })()`);
  if (!at || at.why) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(500);
  return true;
}
// SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
//> const view = (app, v) => press(app, `.show-as [data-board-mode-tab="${v}"]`);
const view = async (app, v) => {
  await app.evalJs(`(() => { if (!document.querySelector('.show-as [data-board-mode-tab="${v}"]')) document.querySelector('[data-board-more]')?.click(); return true; })()`); await new Promise((r) => setTimeout(r, 300));
  return press(app, `[data-board-mode-tab="${v}"]`);
};
const choose = async (app, label) => { const done = await app.evalJs(`(() => { const s = document.querySelector('[data-table-add]'); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return [...s.options].map((x) => x.textContent); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(500); return done; };
const closeCard = async (app) => { await press(app, '.board-popup-done'); await sleep(900); };
const type = async (app, text) => { for (const ch of text) { await app.typeKeys(ch); await sleep(25); } await sleep(350); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  const BOARDS = { 'ct-off': boardOf('ct-off'), 'ct-main': boardOf('ct-main'), 'ct-notes': boardOf('ct-notes'), 'ct-one': ONE, 'ct-none': NONE };
  await app.evalJs(`(() => { const B = ${J(BOARDS)}; for (const id of Object.keys(B)) window.wrizoCreateJournalPage({ id, text: 'People of Corrow', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: B[id] }); window.wrizoFlushNow(); return null; })()`);

  await open(app, 'ct-off', { plans: 0 });
  const off = await screen(app);
  ok('O1: switch off: no Table among the views, though the Board has kinds', off.views.length >= 3 && !off.views.includes('table') && !off.table && off.canvas, J(off));
  await open(app, 'ct-off', { theme: 'plateau' });   // Arbor
  const arbor = await screen(app);
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor has the Table view). The former line, verbatim:
  //>ok('O2: Arbor with the switch on: none either', arbor.theme !== 'machina' && arbor.views.length >= 3 && !arbor.views.includes('table') && !arbor.table, J(arbor));
  // PARKED (PRESETS-B, Dec 22: Arbor offers Lineage after Table now, on a Board with the Person kind; Fable, 8:10 pm). The former line, verbatim:
  //>ok('O2 [successor]: Arbor with the switch on: the Table is among the views, as in Machina', arbor.theme === 'plateau' && arbor.views.length >= 3 && arbor.views[arbor.views.length - 1] === 'table' && arbor.tableName === 'Table', J(arbor));
  //> ok('O2 [successor]: Arbor with the switch on: the Table is among the views, as in Machina', arbor.theme === 'plateau' && arbor.views.length >= 3 && arbor.views.filter((v) => v !== 'chart').pop() === 'table' && arbor.tableName === 'Table', J(arbor));   // PARKED (Fable, Dec 24, L115: the Web comes after the Chart)
  ok('O2 [successor]: Arbor with the switch on: the Table is among the views, as in Machina', arbor.theme === 'plateau' && arbor.views.length >= 3 && arbor.views.filter((v) => v !== 'chart' && v !== 'web').pop() === 'table' && arbor.tableName === 'Table', J(arbor));

  await open(app, 'ct-none');
  const none = await screen(app);
  ok('V1: a Board with no kind offers no Table', none.theme === 'machina' && none.views.length >= 3 && !none.views.includes('table'), J(none));
  await open(app, 'ct-one');
  await view(app, 'table');
  const one = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('V2: one kind: the Table opens with it chosen', one.table && one.chips.join() === 'Kind: Person' && one.heads.join() === 'Name,Kind,Role,Home' && one.rows.join() === 'a' && one.count === '1 of 1 Card · sorted by Name', J(one));
  ok('V2: one kind: the Table opens with it chosen', one.table && one.chips.join() === 'Kind: Person' && one.heads.join() === 'Name,Kind,Role,Home' && one.rows.join() === 'a' && one.count === '1 of 1 Note · sorted by Name', J(one));

  await open(app, 'ct-main');
  const beforeLook = J(await app.evalJs(boxesJs('ct-main')));
  const offered = await screen(app);
  const went = await view(app, 'table');
  const all = await screen(app);
  // PARKED (PRESETS-B, Dec 22: a Board with the Person kind also offers Lineage, after Table). The former line's opening, verbatim:
  //>ok('V3: an icon named "Table"; Name and Kind, every text Card by name, "7 of 7 Cards · sorted by Name"', offered.views[offered.views.length - 1] === 'table' && offered.tableName === 'Table' && went && all.table && !all.canvas
  //> ok('V3 [successor]: an icon named "Table"; Name and Kind, every text Card by name, "7 of 7 Cards · sorted by Name"', offered.views.filter((v) => v !== 'chart').pop() === 'table' && offered.tableName === 'Table' && went && all.table && !all.canvas   // PARKED (Fable, Dec 24, L115: the Web comes after the Chart)
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('V3 [successor]: an icon named "Table"; Name and Kind, every text Card by name, "7 of 7 Cards · sorted by Name"', offered.views.filter((v) => v !== 'chart' && v !== 'web').pop() === 'table' && offered.tableName === 'Table' && went && all.table && !all.canvas
  // SUCCESSOR (FIX, Jan 1: L137's More lists the views in its own order, so the Table no longer stands last). The old line:
  //> ok('V3 [successor]: an icon named "Table"; Name and Kind, every text Note by name, "7 of 7 Notes · sorted by Name"', offered.views.filter((v) => v !== 'chart' && v !== 'web').pop() === 'table' && offered.tableName === 'Table' && went && all.table && !all.canvas
  // SUCCESSOR (FIX, Jan 1: L137's More gives each view a line under its name, so the Table's words are its name and that line). The old line:
  //> ok('V3 [successor]: an icon named "Table"; Name and Kind, every text Note by name, "7 of 7 Notes · sorted by Name"', offered.views.includes('table') && offered.tableName === 'Table' && went && all.table && !all.canvas
  ok('V3 [successor]: an icon named "Table"; Name and Kind, every text Note by name, "7 of 7 Notes · sorted by Name"', offered.views.includes('table') && (offered.tableName || '').startsWith('Table') && went && all.table && !all.canvas
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> && all.heads.join() === 'Name,Kind' && all.rows.join() === 'loose,anon,brea,corrow,greyholm,ilse,odren' && all.chips.length === 0 && all.count === '7 of 7 Cards · sorted by Name'
    && all.heads.join() === 'Name,Kind' && all.rows.join() === 'loose,anon,brea,corrow,greyholm,ilse,odren' && all.chips.length === 0 && all.count === '7 of 7 Notes · sorted by Name'
    && J(all.cells.corrow) === J(['Corrow', 'Place']) && J(all.cells.loose) === J(['A loose thought', '—']) && all.offer.join() === 'Kind:Person/Place', J({ offered: offered.views, named: offered.tableName, went, all }));

  await choose(app, 'Person');
  const people = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('F1: + Filter, Kind Person: the chip, its fields as columns, 4 of 7', people.chips.join() === 'Kind: Person' && people.heads.join() === 'Name,Kind,Role,Home' && people.rows.join() === 'anon,brea,ilse,odren' && people.count === '4 of 7 Cards · sorted by Name'
  ok('F1: + Filter, Kind Person: the chip, its fields as columns, 4 of 7', people.chips.join() === 'Kind: Person' && people.heads.join() === 'Name,Kind,Role,Home' && people.rows.join() === 'anon,brea,ilse,odren' && people.count === '4 of 7 Notes · sorted by Name'
    && J(people.cells.odren) === J(['Ser Odren', 'Person', 'Guild captain', 'Greyholm']) && J(people.cells.anon) === J(['A stranger', 'Person', '—', '—']), J(people));

  await press(app, '[data-table-sort="home"]');
  const upHome = await screen(app);
  await press(app, '[data-table-sort="home"]');
  const downHome = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('S1: a head sorts by its column, again turns it round, the empty cell stays last', upHome.rows.join() === 'ilse,brea,odren,anon' && upHome.count === '4 of 7 Cards · sorted by Home' && downHome.rows.join() === 'brea,odren,ilse,anon', J({ up: upHome.rows, down: downHome.rows, count: upHome.count }));
  ok('S1: a head sorts by its column, again turns it round, the empty cell stays last', upHome.rows.join() === 'ilse,brea,odren,anon' && upHome.count === '4 of 7 Notes · sorted by Home' && downHome.rows.join() === 'brea,odren,ilse,anon', J({ up: upHome.rows, down: downHome.rows, count: upHome.count }));
  await press(app, '[data-table-sort="name"]');

  await choose(app, 'Greyholm');
  const grey = await screen(app);
  await press(app, '[data-table-chip="home"]');
  const ungrey = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('F2: a value of a field keeps only its rows; pressing the chip takes it off', grey.rows.join() === 'brea,odren' && grey.chips.join() === 'Kind: Person,Home: Greyholm' && grey.count === '2 of 7 Cards · sorted by Name' && ungrey.rows.join() === 'anon,brea,ilse,odren' && ungrey.chips.join() === 'Kind: Person', J({ grey, after: ungrey.rows }));
  ok('F2: a value of a field keeps only its rows; pressing the chip takes it off', grey.rows.join() === 'brea,odren' && grey.chips.join() === 'Kind: Person,Home: Greyholm' && grey.count === '2 of 7 Notes · sorted by Name' && ungrey.rows.join() === 'anon,brea,ilse,odren' && ungrey.chips.join() === 'Kind: Person', J({ grey, after: ungrey.rows }));

  await press(app, '[data-table-row="ilse"] [data-table-open]');
  const boxOpen = await app.evalJs("!!document.querySelector('.board-popup [data-card-facts]')");
  await press(app, '[data-card-field="role"] input');
  await app.evalJs("document.querySelector('[data-card-field=\"role\"] input')?.select(); null");
  await type(app, 'Mason');
  await closeCard(app);
  const changed = await screen(app);
  let boxes = await saved(app, 'ct-main');
  const ilse = boxes.find((b) => b.id === 'ilse');
  ok('C1: a row opens the Card\'s box; a value changed there is in the table and saved; the Card\'s updatedAt is untouched', boxOpen && !changed.open && changed.table && changed.cells.ilse && changed.cells.ilse[2] === 'Mason' && !!ilse && ilse.fields.role === 'Mason' && ilse.updatedAt === AT && ilse.text === 'Ilse Varro', J({ boxOpen, cells: changed.cells.ilse, ilse }));

  await press(app, '[data-table-row="odren"] [data-table-link]');
  const linked = await screen(app);
  await closeCard(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('L1: a link in a cell opens the Card it names', linked.open && linked.box === 'Greyholm', J({ open: linked.open, box: linked.box }));
  ok('L1: a link in a cell opens the Card it names', linked.open && linked.named === 'Greyholm', J({ open: linked.open, box: linked.box, named: linked.named }));

  await app.key('Delete'); await sleep(500);
  await view(app, 'open'); await sleep(700);
  const picked = await press(app, '.board-canvas [data-box-id="anon"]');
  const wasSelected = await app.evalJs("!!document.querySelector('.board-canvas [data-box-id=\"anon\"].selected, .board-canvas [data-box-id=\"anon\"][data-selected], .board-canvas .selected[data-box-id=\"anon\"]')");
  await view(app, 'table'); await sleep(500);
  await app.key('Delete'); await app.key('Backspace'); await sleep(600);
  boxes = await saved(app, 'ct-main');
  const after = await screen(app);
  ok('D1: the Delete key takes no Card while the Table shows', picked && textCards(boxes).length === 7 && after.table, J({ picked, wasSelected, left: textCards(boxes).map((b) => b.id) }));
  ok('M1: filters are gone after another view', after.chips.length === 0 && after.rows.length === 7, J(after));

  // SUPERSEDED (Dec 25, piece H: a Board's side handles are gone; its tools are the squares on its edges, its other views and its filter stand under More), verbatim:
  //> const added = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find((x) => /^\\s*Add Card\\s*$/i.test(x.textContent || '')); if (!b) return false; b.click(); return true; })()");
  const added = await app.evalJs("(() => { const b = document.querySelector('[data-board-edge=\"card\"]'); if (!b) return false; b.click(); return true; })()");
  await sleep(900);
  const madeScreen = await screen(app);
  await type(app, 'New face');
  await closeCard(app);
  boxes = await saved(app, 'ct-main');
  const made = textCards(boxes).find((b) => b.text === 'New face');
  const withNew = await screen(app);
  ok('N1: Add Card while the Table shows: its box opens, no order number is written, and it is a row', added && madeScreen.open && !!made && made.seq === undefined && withNew.table && !!made && withNew.rows.includes(made.id), J({ added, open: madeScreen.open, made, rows: withNew.rows }));

  await open(app, 'ct-notes', { notes: 1 });
  const untouched = J(await app.evalJs(boxesJs('ct-notes')));
  await view(app, 'table');
  await press(app, '[data-table-sort="name"]');
  await choose(app, 'Person');
  // SUPERSEDED (Dec 25, piece H: no funnel stands until she asks; the filter is Filter Cards, under More), verbatim:
  //> await press(app, '[data-filter-funnel]');
  await press(app, '[data-board-more]'); await press(app, '[data-board-filter-door]');
  await press(app, '[data-filter-tag-add]');
  await press(app, '[data-filter-tag="guild"]');
  const tagged = await screen(app);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('B1: the Board\'s own filter: the Table shows the Cards it lets through', tagged.table && tagged.rows.join() === 'brea' && tagged.count === '1 of 7 Cards · sorted by Name', J(tagged));
  ok('B1: the Board\'s own filter: the Table shows the Cards it lets through', tagged.table && tagged.rows.join() === 'brea' && tagged.count === '1 of 7 Notes · sorted by Name', J(tagged));
  await choose(app, 'Smith');
  const empty = await screen(app);
  const looked = J(await saved(app, 'ct-notes'));
  ok('M1b: sorting and filtering write nothing to the Board', looked === untouched && looked.length > 100, J({ same: looked === untouched, offerAfter: empty.offer }));

  await open(app, 'ct-main');
  const again = await screen(app);
  boxes = await app.evalJs(boxesJs('ct-main'));
  ok('K1: after a reload the Board shows as the Table on this device; its opening view is unchanged', again.table && boxes.find((b) => b.id === 'meta').homeView === 'open' && beforeLook.includes('"homeView":"open"'), J({ table: again.table, meta: boxes.find((b) => b.id === 'meta') }));

  const place = await app.evalJs("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom) }; }; const tb = r('[data-card-table]'); const covered = [...document.querySelectorAll('[data-card-table] [data-table-sort], [data-card-table] [data-table-row=\"loose\"] [data-table-open], [data-table-add]')].filter((e) => { const b = e.getBoundingClientRect(); const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !(h && (h === e || e.contains(h))); }).length; return { tb, covered, w: innerWidth, h: innerHeight, side: document.documentElement.scrollWidth > innerWidth }; })()");
  ok('P1: at 1366×768 the table is inside the screen and under no rail', !!place && !!place.tb && place.tb.l >= 0 && place.tb.r <= place.w && place.covered === 0 && !place.side, J(place));

  await open(app, 'ct-main', { plans: 0 });
  const back = await screen(app);
  ok('K2: with the switch off it opens as before', !back.table && back.canvas && !back.views.includes('table'), J(back));
}).catch((e) => ok('the run did not finish', false, String((e && e.stack) || e)));

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-TABLE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCARD-TABLE-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
