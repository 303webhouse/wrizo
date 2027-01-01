// A TABLETOP CAMPAIGN, OPENED IN THE THEMES THAT DO NOT OFFER IT (Fable, Dec 17, 1:51 pm: "a Tabletop Campaign Project made in Machina and then opened in Arbor, Flux or Nomad still opens with every Board and Page, and is
// a Tabletop Campaign again back in Machina. Nothing about it may be rewritten by the visit"). Nothing saves a Project's type; what is saved is its Drawer, its four sets (Session Notes with the kind Session to Story reads),
// its Sections and its five Boards. All of those rows are compared whole, deleted ones included.
//   MADE          Machina, a device that asked for nothing: Projects, New, Something Else, Game, Start makes the Project (4 sets, 14 Sections, 5 Boards)
//   MACHINA       every Section and Board of it opens (19) and Session to Story stands on the Session Notes Page. The rows as they are now are what every visit is compared with
//   per theme     Arbor (plateau), Flux, Nomad: OPEN every Section and Board opens, each Board with every Card it holds · AWAY Session to Story is offered in Arbor (Plans is on there from Dec 17) and, from Dec 22, in Flux and Nomad · KEPT not one row of the Project differs, and none was added
//   BACK          Machina again: all 19 open, Session to Story is on the Session Notes Page again, Threads is still the Campaign Bible's Plan Board, and not one row differs
// Every press is a trusted pointer event on a control shown to be reached first. Seeding goes through the app's seams.
// Run (the Actions harness):  node apps/desktop/scripts/harness/tabletop-theme-visit.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1100)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const ALL = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); return { drawers: g('writer-studio-drawers'), sets: g('writer-studio-projects'), entries: g('writer-studio-journal-entries') }; })()";
// every row of the Project, deleted or not, in one fixed order
const rowsOf = (s) => {
  const drawers = s.drawers.filter((d) => d.name === 'Tabletop Campaign');
  const ids = new Set(drawers.map((d) => d.id));
  const sets = s.sets.filter((p) => ids.has(p.drawerId));
  const setIds = new Set(sets.map((p) => p.id));
  const entries = s.entries.filter((e) => setIds.has(e.projectId));
  const out = {};
  for (const [kind, list] of [['drawer', drawers], ['set', sets], ['entry', entries]]) for (const r of list) out[`${kind}:${r.id}`] = r;
  return { drawers, sets, entries, out };
};
const keysSorted = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((n) => [n, x[n]])) : x));
const differs = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().flatMap((id) => {
  if (!(id in a)) return [`added ${id}`];
  if (!(id in b)) return [`gone ${id}`];
  if (keysSorted(a[id]) === keysSorted(b[id])) return [];
  return [`changed ${id}: ${[...new Set([...Object.keys(a[id]), ...Object.keys(b[id])])].filter((f) => keysSorted(a[id][f]) !== keysSorted(b[id][f])).join(', ')}`];
});

async function press(app, sel, wait = 500) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return { why: 'absent' }; const r0 = e.getBoundingClientRect(); const x0 = Math.round(r0.left + r0.width / 2), y0 = Math.round(r0.top + r0.height / 2); const h0 = r0.width && r0.height ? document.elementFromPoint(x0, y0) : null; if (!(h0 && (e === h0 || e.contains(h0)))) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return (hit && (e === hit || e.contains(hit))) ? { x, y } : { why: 'covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'), at: [x, y] }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}

async function wear(app, theme, at) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoFlushNow && window.wrizoFlushNow(); window.wrizoTheme.set(${q(theme)}); localStorage.setItem('wrizo-mode-page-' + ${q(at)}, 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/' + ${q(at)}); null`);
  await app.reload();
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam again', timeout: 20000 });
  await sleep(900);
  return app.evalJs("[window.wrizoTheme.get(), document.documentElement.getAttribute('data-theme')].join('|')");
}

// open one row by its address; a Section shows its editor, a Board shows every Card it holds
async function openRow(app, e) {
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-' + ${q(e.id)}, 'drafting'); location.hash = '#/page/' + ${q(e.id)}; null`);
  const cards = e.pageType === 'board' ? (e.boxes || []).filter((x) => !x.deletedAt && !x.purgedAt && x.kind === 'text').map((x) => x.id) : null;
  const there = cards
    ? `(() => { const c = document.querySelector('.board-canvas'); if (!c || !location.hash.includes(${q(e.id)})) return false; const drawn = new Set([...c.querySelectorAll('.board-box[data-box-id]')].map((b) => b.dataset.boxId)); const want = ${JSON.stringify(cards)}; return want.length ? want.every((id) => drawn.has(id)) : drawn.size === 0; })()`
    : `location.hash.includes(${q(e.id)}) && !document.querySelector('.board-canvas') && !!document.querySelector('.forward-only-editor, .mode-page [contenteditable]')`;
  try { await app.waitFor(there, { label: `opens ${e.id}`, timeout: 12000 }); } catch { return false; }
  await sleep(350);
  return true;
}
async function openAll(app, entries) {
  const failed = [];
  for (const e of entries) if (!(await openRow(app, e))) failed.push({ id: e.id, board: e.pageType === 'board', name: (e.pageSettings && e.pageSettings.name) || (e.text || '').split('\n')[0] });
  return failed;
}
async function storyOn(app, id) {
  await openRow(app, { id });
  await sleep(700);
  return app.evalJs(`!!document.querySelector('[data-story-open=' + ${q(q(id))} + ']')`);
}
async function rowsNow(app) {
  await sleep(700);
  return rowsOf(await app.evalJs(ALL));
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'pg-1', text: 'A page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  // ---------------------------------------------------------------- MADE
  await wear(app, 'machina', 'pg-1');
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  const steps = [
    await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800),
    // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?). The old line, verbatim:
    //> await press(app, '[data-new=project]', 800),
    await press(app, '[data-new=project]', 800), await press(app, '[data-project-guide]', 600),
    await press(app, '[data-guide] [data-guide-more]'),
    await press(app, '[data-guide] [data-guide-option=game]', 700),
    await press(app, '[data-guide] [data-guide-start]', 2500),
  ];
  const made = await rowsNow(app);
  const boards = made.entries.filter((e) => !e.deletedAt && e.pageType === 'board');
  const sections = made.entries.filter((e) => !e.deletedAt && e.pageType !== 'board');
  const notesSet = made.sets.find((p) => p.title === 'Session Notes');
  const session = notesSet && sections.find((e) => e.projectId === notesSet.id);
  ok('MADE in Machina, on a device that asked for nothing, Game then Start makes the Tabletop Campaign: four sets (Session Notes with its kind), 14 Sections, five Boards',
    made.drawers.length === 1 && made.sets.length === 4 && !!notesSet && notesSet.kind === 'session-notes' && sections.length === 14 && boards.length === 5 && !!session, { steps, sets: made.sets.map((p) => [p.title, p.kind ?? null]), sections: sections.length, boards: boards.length });
  if (!session) return checks;
  const all = [...sections, ...boards];

  // ---------------------------------------------------------------- MACHINA: opened once at home first, so what is compared is only what a visit does
  const home = { failed: await openAll(app, all), story: await storyOn(app, session.id) };
  ok('MACHINA all 19 open at home, and Session to Story stands on the Session Notes Page', home.failed.length === 0 && home.story, home);
  const before = await rowsNow(app);

  // ---------------------------------------------------------------- THE VISITS
  for (const [id, name] of [['plateau', 'Arbor'], ['flux', 'Flux'], ['nomad', 'Nomad']]) {
    const worn = await wear(app, id, 'pg-1');
    const failed = await openAll(app, all);
    ok(`OPEN ${name}: every Section and every Board of the Tabletop Campaign opens, each Board with all its Cards`, worn === `${id}|${id}` && failed.length === 0, { worn, failed });
    const story = await storyOn(app, session.id);
    // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor, so its Session Notes Page has Session to Story as in Machina). The former line, verbatim:
    //>ok(`AWAY ${name}: the Session Notes Page opens as a plain Page, with no Session to Story`, !story);
    // PARKED (PRESETS-B, Dec 22, Plans in Flux: Flux has Plans now, as Machina and Arbor do). The former line, verbatim:
    //>ok(`AWAY ${name}: the Session Notes Page opens ${id === 'plateau' ? 'with Session to Story, as in Machina (Arbor has Plans from Dec 17)' : 'as a plain Page, with no Session to Story'}`, id === 'plateau' ? story : !story);
    // PARKED, NOT DELETED (NOMAD, Dec 22, Plans in Nomad: Nomad has Plans now, as Machina, Arbor and Flux do). The former line, verbatim:
    //>ok(`AWAY ${name}: the Session Notes Page opens ${id === 'plateau' || id === 'flux' ? 'with Session to Story, as in Machina (Arbor has Plans from Dec 17, Flux from Dec 22)' : 'as a plain Page, with no Session to Story'}`, id === 'plateau' || id === 'flux' ? story : !story);
    ok(`AWAY ${name}: the Session Notes Page opens with Session to Story, as in Machina (Arbor has Plans from Dec 17, Flux and Nomad from Dec 22)`, !!story);
    const d = differs(before.out, (await rowsNow(app)).out);
    ok(`KEPT ${name}: the visit rewrote nothing: the Drawer, the four sets, the Sections and the Boards are as they were, and no row was added`, d.length === 0, d);
  }

  // ---------------------------------------------------------------- BACK
  const worn = await wear(app, 'machina', 'pg-1');
  const failed = await openAll(app, all);
  const story = await storyOn(app, session.id);
  const after = await rowsNow(app);
  const bibleSet = after.sets.find((p) => p.title === 'Campaign Bible');
  const threads = after.entries.find((e) => e.pageType === 'board' && (e.text || '').split('\n')[0] === 'Threads');
  const planned = after.entries.find((e) => bibleSet && e.projectId === bibleSet.id && e.pageType !== 'board' && e.planBoardId);
  const d = differs(before.out, after.out);
  ok('BACK in Machina it is a Tabletop Campaign again: all 19 open, Session to Story is back, Threads is still the Campaign Bible\'s Plan Board, and not one row differs',
    worn === 'machina|machina' && failed.length === 0 && story && !!threads && !!planned && planned.planBoardId === threads.id && d.length === 0, { worn, failed, story, plan: planned && planned.planBoardId, threads: threads && threads.id, d });
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 12 ? `\nTABLETOP-THEME-VISIT VERIFY: PASS (${checks.length} checks)` : `\nTABLETOP-THEME-VISIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 12 ? 0 : 1);
