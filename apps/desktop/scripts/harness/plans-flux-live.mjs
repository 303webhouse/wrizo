// PLANS AND MY PRESETS IN FLUX, LIVE (PRESETS-B; Fable, Dec 22, 3:16 pm: "Plans in Flux: the same dress as Arbor's, at both sizes, night only"). The Arbor check in Flux's night. "Dressed" is measured: the Plans sheets
// give these boxes their position, their ground and their edge, and an undressed one has none of them. Flux has a light page too (Themes, the Page row): one line keeps it readable, not a second dress.
//   night (a dark page), at 2560 x 1250 and 1366 x 768:
//     PLAN, BOARD, MINE, ANALYZE, TABLE, FIELDS as in Arbor
//   ROWS a Plan row's "no Section", tick or buttons stand on the name's line, at its right, in Flux and Arbor at both sizes, as in Machina (Fable, Dec 22, 3:57 pm)
//   once: ROOM · STORY · OFF ?plans=0: none of it · OTHERS Nomad (Dec 22: it has Plans now): the three doors on an empty Plan, and My Presets
//   once, on a light page: LIGHT the New Board door's words and an open Card's fields can be read (4.5 or better)
// Run (the Actions harness):  node apps/desktop/scripts/harness/plans-flux-live.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew, seedPreset } from './one-list/doors.mjs';

process.env.WS_PLACE = '1';
const WANT = 18;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, at, extra = {}) => ({ id, kind: 'text', x: 0.04 + (at % 4) * 0.23, y: 0.08, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const BOXES = [
  card('odren', 'Ser Odren', 0, { cardKind: 'p', fields: { role: 'Guild captain' } }),
  card('ilse', 'Ilse Varro', 1, { cardKind: 'p' }),
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT },
  def('p', 'Person', [{ id: 'role', name: 'Role', type: 'text' }]),
];

async function press(app, sel, wait = 600) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}

// open a Page or a Board in a theme, on a dark page unless a light one is asked; what the screen wears is returned
async function open(app, id, { theme = 'flux', page = 'dark', plans = null } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: ${q(page)}, fade: 'on' })); localStorage.removeItem('wrizo-plans'); localStorage.setItem('wrizo-mode-page-' + ${q(id)}, 'drafting'); history.replaceState(null, '', '/?reorg=1${plans === null ? '' : `&plans=${plans}`}#/page/' + ${q(id)}); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail], [data-box-id], [data-card-table]')", { label: `${id} in ${theme}`, timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }
  await sleep(900);
  return app.evalJs("[window.wrizoTheme.get(), document.documentElement.getAttribute('data-page')].join('|')");
}
const look = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(); const a = (s.backgroundColor.match(/[\\d.]+/g) || []).map(Number); return { position: s.position, display: s.display, solid: a.length === 3 || (a.length === 4 && a[3] > 0.9), edge: parseFloat(s.borderTopWidth) || 0, face: s.fontFamily, w: Math.round(r.width), h: Math.round(r.height) }; })()`);
const uiFace = (app) => app.evalJs("(() => { const p = document.createElement('i'); p.style.fontFamily = 'var(--font-ui)'; document.body.appendChild(p); const f = getComputedStyle(p).fontFamily; p.remove(); return f; })()");
const back = async (app, tab) => {
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-tutor-grip', 900);
  // SUCCESSOR (Fable, Dec 24: an open menu's own tab shuts it, so a tab is pressed only where it is not the one open).
  //> return press(app, `#wz-tutor-tab-${tab}`, 900);
  return (await app.evalJs(`document.querySelector('#wz-tutor-tab-${tab}')?.getAttribute('aria-selected') === 'true'`)) ? { pressed: true } : press(app, `#wz-tutor-tab-${tab}`, 900);
};
//> const docs = async (app) => { if (!(await app.evalJs("!!document.querySelector('[data-new-doors]')"))) await press(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };
const docs = async (app) => { if (!(await app.evalJs("!!document.querySelector('[data-onelist], [data-new-doors]')"))) await press(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100); };
const planHead = (app) => app.evalJs("(document.querySelector('.wz-plan-empty-head') || {}).textContent || null");
// SUCCESSOR (Fable, Dec 25, 3:11 am: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections): those two doors stand where plans are on, and are read by their own mark.
const planDoors = (app) => app.evalJs("(document.querySelector('[data-plan-empty-basics]') || {}).textContent || null");

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams' });
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: ${q(AT)}, source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'bd-1', text: 'People of Corrow', createdAt: ${q(AT)}, source: 'page', origin: 'loose', pageType: 'board', boxes: ${JSON.stringify(BOXES)} }); const W = window, drawer = W.wrizoCreateDrawer('Arbor drawer').id, doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id, id = W.wrizoParts.newPart(doc); W.wrizoPatchEntry(id, { text: 'one two three four five' }); W.wrizoParts.renamePart(id, 'Low Water'); W.wrizoSetBook = id; window.wrizoFlushNow(); null`);
  // the Analyze card stands on a Section of a book, so one is made through the seams
  const section = await app.evalJs('window.wrizoSetBook');

  for (const size of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, size[0], size[1]);
    const tag = ` [Flux, night, ${size[0]}]`, here = 'flux|dark';
    let worn = await open(app, 'pg-1');
    const tab = await back(app, 'plan');
    const head = await planHead(app), first = await look(app, '.wz-plan-empty-first');
    // SUPERSEDED (PRESETS-B, Dec 25: an empty Plan is her sentence, one line to type in, From a Preset and From My Sections (Fable, Dec 25, 3:11 am)). As it stood:
    //> ok(`PLAN an empty Plan says "This Page has no Plan yet." and its first door is a filled button${tag}`, worn === here && head === 'This Page has no Plan yet.' && !!first && first.solid, { worn, tab, head, first });
    ok(`PLAN [successor] an empty Plan is her sentence and a line to type in, with no "nothing yet" head and no filled button${tag}`, worn === here && !head && !first && !!(await look(app, '[data-back-plan] [data-plan-add]')), { worn, tab, head, first });

    worn = await open(app, 'pg-1');
    //> const boards = await press(app, '[data-reorg-rail] [data-category="plan"]', 1100);
    // SUPERSEDED (FIX, Dec 25: the menu review's piece E - the Boards tab is the list, whose + New makes a Board at once; the dialog that asks stands in her Project's own list, opened from its box)
    // SUCCESSOR (POLISH, Dec 25: `room` is no name in this file, so the run stopped here and read nothing after it). The call as it stood, on the line below's tail:
    //> await open(app, 'pg-2', { room });
    await app.evalJs("(() => { const W = window; const has = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').some((e) => e.id === 'pg-2'); if (!has) { const d = W.wrizoCreateDrawer('Board drawer'); const p = W.wrizoCreateBinder('A Doc', 'book', d.id); W.wrizoCreateJournalPage({ id: 'pg-2', text: 'A page in a Project', projectId: p.id, origin: 'project', source: 'page' }); W.wrizoFlushNow(); } return null; })()"); await open(app, 'pg-2');
    const boards = await press(app, '[data-reorg-rail] .wz-reorg-where-item', 1100);
    //> const door = await press(app, '.wz-cascade-panel .wz-cascade-action-door', 1100);
    const door = await press(app, '.wz-reorg-list [data-new="board"]', 1100);
    const scrim = await look(app, '.wz-newboard-scrim'), box = await look(app, '.wz-newboard'), name = await look(app, '.wz-newboard-name'), ui = await uiFace(app);
    ok(`BOARD the New Board door asks first, in a dialog over the screen on a solid ground, the name in the app's face${tag}`, worn === here && !!scrim && scrim.position === 'fixed' && !!box && box.solid && box.edge >= 1 && !!name && name.face === ui, { worn, boards, door, scrim, box, name, ui });

    worn = await open(app, 'pg-1');
    await seedPreset(app);
    await docs(app);
    //> const mineDoor = await press(app, '[data-new-kind="mine"]', 1100);
    const mineDoor = await newMine(app);
    const mine = await look(app, '.wz-mine');
    ok(`MINE the Pages pop-out has My Presets, and it opens a box on a solid ground${tag}`, worn === here && !!mineDoor.pressed && !!mine && mine.solid && mine.edge >= 1 && mine.display === 'flex', { worn, mineDoor, mine });

    worn = await open(app, section);
    const fb = await back(app, 'tutor');
    // SUCCESSOR (Fable, Dec 25, 12:16: Analyze stands under Checks).
    //> const anCard = await look(app, '[data-analyze-card]');
    if (!(await app.evalJs("!!document.querySelector('[data-analyze-card]')"))) await press(app, '[data-fb-foot="checks"] .wz-fb-foot-head[aria-expanded="false"]', 900);
    const anCard = await look(app, '[data-analyze-card]');
    const anOpen = await press(app, '[data-analyze-card]', 1100);
    const drawer = await look(app, '[data-analyze]');
    ok(`ANALYZE Feedback has the Analyze My Project card with its edge, and it opens the drawer over the Page${tag}`, worn === here && !!anCard && anCard.edge >= 1 && !!anOpen.pressed && !!drawer && drawer.position === 'fixed' && drawer.solid, { worn, fb, anCard, anOpen, drawer });

    worn = await open(app, 'bd-1');
    // SUCCESSOR (Fable, Dec 25, 12:16: Table stands under More).
    //> const view = (await app.evalJs("!!document.querySelector('[data-card-table]')")) ? { pressed: true } : await press(app, '.show-as [data-board-mode-tab="table"]', 1100);
    if (!(await app.evalJs("!!document.querySelector('[data-card-table], .show-as [data-board-mode-tab=\"table\"]')"))) await press(app, '[data-board-more]', 700);
    const view = (await app.evalJs("!!document.querySelector('[data-card-table]')")) ? { pressed: true } : await press(app, '[data-board-mode-tab="table"]', 1100);
    const table = await look(app, '.board-table'), ui2 = await uiFace(app);
    ok(`TABLE a Board with kinds of Card has the Table view, in the app's face${tag}`, worn === here && !!view.pressed && !!table && table.display === 'flex' && table.face === ui2, { worn, view, table, ui: ui2 });
    const rowOpen = await press(app, '[data-table-row="odren"] .wz-ct-name', 1300);
    // SUCCESSOR (VISUAL-B, Dec 26; Fable: a kind's set-up stands behind a press now): "Fields" under the last field opens the list; pressed only where it is shut.
    await app.evalJs(`(() => { document.querySelector('.board-popup [data-kind-setup] button[aria-expanded="false"]')?.click(); return null; })()`); await sleep(900);
    // PARKED (PRESETS-B, Dec 22, the face: a Person's Card draws its kind above her name, so the first row is no field). A field's row is what is read. The former line, verbatim:
    //>const facts = await look(app, '.wz-cf-row'), panel = await look(app, '.wz-cf-panel'), popup = await look(app, '.board-popup--fields');
    // SUCCESSOR (FIX, Jan 1: L137's note window puts a kind's field list under its blanks, not in a second column). The old line:
    //> const facts = await look(app, '.wz-cf-row[data-card-field]'), panel = await look(app, '.wz-cf-panel'), popup = await look(app, '.board-popup--fields');
    const facts = await look(app, '.wz-cf-row[data-card-field]'), panel = await look(app, '.wz-cf-panel'), popup = await look(app, '.board-popup.wz-nw');
    //> ok(`FIELDS a row of it opens the Card with its fields in a second column${tag}`, !!rowOpen.pressed && !!facts && facts.display === 'grid' && !!panel && !!popup && popup.display === 'grid', { rowOpen, facts, panel, popup });
    ok(`FIELDS a row of it opens the Card with its fields and their list in its window${tag}`, !!rowOpen.pressed && !!facts && facts.display === 'grid' && !!panel && !!popup && popup.display !== 'none', { rowOpen, facts, panel, popup });
  }

  // ---------------------------------------------------------------- the Project room, then Session to Story
  await app.emulateDpr(1, 1920, 1080);
  let worn = await open(app, 'pg-1');
  const steps = [
    await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 900),
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await press(app, '[data-new=project]', 900),
    await press(app, '[data-new=project]', 900), await press(app, '[data-project-guide]', 700),
    await press(app, '[data-guide] [data-guide-more]'),
    await press(app, '[data-guide] [data-guide-option=game]', 800),
    await press(app, '[data-guide] [data-guide-start]', 2800),
  ];
  const roomBox = await look(app, '.wz-room'), sheet = await look(app, '.wz-room-sheet');
  ok('ROOM Game then Start opens the Project room, dressed [Flux, night]', worn === 'flux|dark' && !!roomBox && roomBox.position === 'fixed' && roomBox.solid && !!sheet && sheet.edge >= 1, { worn, steps, roomBox, sheet });
  const session = await app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const set = g('writer-studio-projects').find((p) => p.title === 'Session Notes'); const e = set && g('writer-studio-journal-entries').find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; })()");
  worn = session ? await open(app, session) : null;
  const storyBtn = session ? await press(app, `[data-story-open=${q(session)}]`, 900) : { why: 'no Session Notes Page' };
  const storyBox = await look(app, '.wz-story-box');
  ok('STORY Session to Story stands on the Session Notes Page and opens its box [Flux, night]', worn === 'flux|dark' && !!storyBtn.pressed && !!storyBox && storyBox.position === 'fixed' && storyBox.solid, { worn, session, storyBtn, storyBox });

  // ---------------------------------------------------------------- a Plan row stands on one line, its end at the right
  const bible = await app.evalJs("(() => { window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const set = g('writer-studio-projects').find((p) => p.title === 'Campaign Bible'); const e = set && g('writer-studio-journal-entries').find((x) => x.projectId === set.id && x.pageType !== 'board'); return e ? e.id : null; })()");
  const seen = [];
  for (const theme of ['flux', 'plateau']) for (const size of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, size[0], size[1]);
    if (!bible) break;
    await open(app, bible, { theme });
    await back(app, 'plan');
    await sleep(500);
    seen.push({ theme, size: size[0], rows: await app.evalJs(`[...document.querySelectorAll('.wz-back-plan[data-plan-basics] .wz-back-plan-row')].map((row) => { const n = row.querySelector('.wz-back-plan-name'); if (!n) return null; const a = n.getBoundingClientRect(), w = row.getBoundingClientRect(); const rest = [...row.children].filter((c) => c !== n && getComputedStyle(c).position !== 'absolute').map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0); const right = Math.max(a.right, ...rest.map((r) => r.right)); return { on: rest.every((r) => (r.top + r.height / 2) > a.top - 2 && (r.top + r.height / 2) < a.bottom + 2), n: rest.length, end: Math.round(w.right - right), name: Math.round(a.width) }; }).filter(Boolean)`) });
  }
  ok('ROWS a Plan row stands on one line, its end at the right, in Flux and Arbor, at 2560 and 1366', seen.length === 4 && seen.every((s) => s.rows.length >= 3 && s.rows.every((r) => r.on && r.n >= 1 && r.name >= 60)), seen.map((s) => ({ theme: s.theme, size: s.size, rows: s.rows.slice(0, 2) })));
  await app.emulateDpr(1, 1920, 1080);

  // ---------------------------------------------------------------- the switch, and the theme that waits for its dress
  worn = await open(app, 'pg-1', { plans: 0 });
  await back(app, 'plan');
  //> const offHead = await planHead(app);
  const offHead = await planDoors(app);
  worn = await open(app, 'pg-1', { plans: 0 });
  await docs(app);
  //> const offMine = await app.evalJs("!!document.querySelector('[data-new-kind=\"mine\"]')");
  const offMine = await newHasMine(app);
  ok('OFF ?plans=0 in Flux: no three doors on an empty Plan, no My Presets', worn === 'flux|dark' && offHead === null && !offMine, { worn, offHead, offMine });
  const tap = async (what, wait = 1000) => { await app.evalJs(`(() => { const e = ${what}; if (e) e.click(); return !!e; })()`); await sleep(wait); };
  for (const [id, name] of [['nomad', 'Nomad']]) {
    // ?plans=1 takes the ?plans=0 above back, and is what a device that asked for Plans says
    worn = await open(app, 'pg-1', { theme: id, plans: 1 });
    // PARKED, NOT DELETED (as above: a press on a folded control reaches nothing, and what is asked now is that they are there), verbatim:
    //>await back(app, 'plan');
    // SUCCESSOR (Fable, Dec 24: an open menu's own tab shuts it, so the Plan tab is pressed only where it is not the one open).
    //> await tap("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' ? null : document.querySelector('.wz-tutor-grip')"); await tap("document.querySelector('#wz-tutor-tab-plan')");
    await tap("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' ? null : document.querySelector('.wz-tutor-grip')"); await tap("document.querySelector('#wz-tutor-tab-plan[aria-selected=\"true\"]') ? null : document.querySelector('#wz-tutor-tab-plan')");
    //> const h = await planHead(app);
    const h = await planDoors(app);
    worn = await open(app, 'pg-1', { theme: id, plans: 1 });
    //>await docs(app);
    //> await tap("document.querySelector('[data-new-doors]') ? null : document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')");
    await tap("document.querySelector('[data-onelist], [data-new-doors]') ? null : document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')");
    //> const m = await app.evalJs("!!document.querySelector('[data-new-kind=\"mine\"]')");
    await seedPreset(app); const m = await newHasMine(app);
    // PARKED, NOT DELETED (NOMAD, Dec 22, Plans in Nomad: Nomad has Plans now, as Machina, Arbor and Flux do). The former line, verbatim:
    //>ok(`OTHERS ${name}, even asked for: no three doors on an empty Plan, no My Presets`, worn.startsWith(`${id}|`) && h === null && !m, { worn, h, m });
    ok(`OTHERS ${name} [successor]: it has Plans too (Dec 22): the three doors on an empty Plan, and My Presets`, worn.startsWith(`${id}|`) && !!h && m, { worn, h, m });
  }

  // ---------------------------------------------------------------- a light page keeps its words readable
  const ratios = (sel) => app.evalJs(`(() => { const rgb = (v) => { const n = (v.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return v.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]] : [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    return [...document.querySelectorAll(${q(sel)})].map((e) => { let back = null; for (let p = e; p && !back; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 0.6) back = c; } back = back || [255, 255, 255, 1];
      const ink = rgb(getComputedStyle(e).color); const seen = [0, 1, 2].map((i) => ink[i] * ink[3] + back[i] * (1 - ink[3])); const x = lum(seen), y = lum(back); return { what: (e.textContent || e.value || '').trim().slice(0, 20), ratio: Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100 }; }); })()`);
  worn = await open(app, 'pg-1', { page: 'light' });
  await press(app, '[data-reorg-rail] [data-category="plan"]', 1100);
  // SUCCESSOR (board-every and the one list: a new Board is made from New's window, so its words are read there).
  //> await press(app, '.wz-cascade-panel .wz-cascade-action-door', 1100);
  await press(app, '[data-onelist] [data-new="window"]', 1300);
  //> const board = await ratios('.wz-newboard-title, .wz-newboard-tile-name, .wz-newboard-tile-line, .wz-newboard-btn');
  const board = await ratios('[data-new-window] .wz-new-tile b, [data-new-window] .wz-new-tile span');
  const worn2 = await open(app, 'bd-1', { page: 'light' });
  //> if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) await press(app, '.show-as [data-board-mode-tab="table"]', 1100);
  if (!(await app.evalJs("!!document.querySelector('[data-card-table], .show-as [data-board-mode-tab=\"table\"]')"))) await press(app, '[data-board-more]', 700);
  if (!(await app.evalJs("!!document.querySelector('[data-card-table]')"))) await press(app, '[data-board-mode-tab="table"]', 1100);
  await press(app, '[data-table-row="odren"] .wz-ct-name', 1300);
  const card = await ratios('.wz-cf-row dt, .wz-cf-value, .wz-cf-head, .wz-cf-note, .wz-cf-add');
  //> ok('LIGHT on a light page the New Board door and an open Card\'s fields can be read (4.5 or better)', worn === 'flux|light' && worn2 === 'flux|light' && board.length >= 6 && card.length >= 4 && [...board, ...card].every((x) => x.ratio >= 4.5), { worn, worn2, low: [...board, ...card].filter((x) => x.ratio < 4.5).slice(0, 6) });
  // SUCCESSOR (FIX, Jan 1: L137, the note's window draws no Kind row, so an opened card shows her field and its value). The old line:
  //> ok('LIGHT on a light page New\'s window and an open Card\'s fields can be read (4.5 or better)', worn === 'flux|light' && worn2 === 'flux|light' && board.length >= 6 && card.length >= 4 && [...board, ...card].every((x) => x.ratio >= 4.5), { worn, worn2, low: [...board, ...card].filter((x) => x.ratio < 4.5).slice(0, 6) });
  ok('LIGHT on a light page New\'s window and an open Card\'s fields can be read (4.5 or better)', worn === 'flux|light' && worn2 === 'flux|light' && board.length >= 6 && card.length >= 2 && [...board, ...card].every((x) => x.ratio >= 4.5), { worn, worn2, low: [...board, ...card].filter((x) => x.ratio < 4.5).slice(0, 6) });
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === WANT ? `\nPLANS-FLUX-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPLANS-FLUX-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === WANT ? 0 : 1);
