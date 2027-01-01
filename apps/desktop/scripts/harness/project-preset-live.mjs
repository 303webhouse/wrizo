// PROJECT PRESETS ON SCREEN (PRESETS-B; Fable, Dec 10, 6:25 pm: GO on the plan's five lines, with four answers). Under ?plans=1, Machina.
//
// OFF   O1 switch off: no "Save as Preset" at the foot of Projects, and the New Project guide has no "My Presets"
//       O2 switch on, a loose Page (no Project): no "Save as Preset"
// SAVE  S1 the save box says Project, lists the Pages and Boards by the names she typed (a Page named only by its first words has none), the Plan's rows kept, every other first line unticked
//       S2 her account holds the shape: those names, Sections, Plan rows and question, Board layouts, links, the box's colour and letters, the one ticked line, and no other word of hers; the Project is unchanged
// MINE  M1 New Project guide, "My Presets": a Project card, "Start Project", Rename, Duplicate and Delete, and no "None of your writing"
//       M2 Rename, Duplicate, Delete with Undo
//       M3 Start Project: a NEW Project named for the preset with those Pages, Sections, Boards, links and Plan; every id new; the first one unchanged; Back returns her
// PLANS X1 a series Plan is never copied into a Page's rows; X2 a Page keeps its own Plan SHOWING (Fable, Dec 10; found after 7091bed35)
// CAP   C1 the one cap is shared: when Project presets fill it, only the few Page presets that fit the remainder are taken, and the next Project preset is refused with the sentence
//
// Run (the Actions harness):  node apps/desktop/scripts/harness/project-preset-live.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: Fable, 4:05 am: "Box Settings and Save as Preset are in a Project's right-click and its …"): the two left the Projects pop-out's foot for the Project's menu in the one list.
// Each old line is kept verbatim (//>) with its successor.
import { rowMenu, pick, shutMenu } from './one-list/doors.mjs';
// does that Project's menu hold the line? (and the menu is shut again)
const offers = async (app, id, word) => { if (!(await rowMenu(app, id))) return false; const has = await app.evalJs(`[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].some((b) => b.textContent.trim() === ${JSON.stringify(word)})`); await shutMenu(app); return has; };
const choose = async (app, id, re) => { await rowMenu(app, id); return pick(app, re); };
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes; the brief: "New makes a thing... My Presets lives under New"): the Pages pop-out is the one list; its door cards give way to + New,
// and My Presets is in that window. Each old line is kept verbatim (//>) with its successor.
import { newMine, newMineDoor, newHasMine, shutNew } from './one-list/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 1400)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.1, w: 0.24, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const BEATS = [card('pp-r1', 'Inciting turn', 0.05, { seq: 1 }), card('pp-r2', 'Climax turn\nunderrowword', 0.35, { seq: 2, planHint: 'What breaks?' })];
const MAP = [
  card('pp-m1', 'Harrowword\nmapbodyword', 0.05, { color: 'b', laneId: 'pp-l1', seq: 1 }),
  card('pp-m2', 'Vexword', 0.35, { laneId: 'pp-l1', seq: 2 }),
  { id: 'pp-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, lanes: [{ id: 'pp-l1', title: 'North' }] },
];
const HERS = ['Zorbword', 'Quillword', 'Gribbleword', 'underrowword', 'mapbodyword', 'Vexword', 'pp-'];

function allJs(key) { return `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('${key}') || '[]'); })()`; }
const entries = (app) => app.evalJs(allJs('writer-studio-journal-entries'));
const FACT = (name) => `(() => { const raw = Object.keys(localStorage).map((k) => localStorage.getItem(k)).map((v) => { try { return JSON.parse(v); } catch { return null; } }).find((v) => v && typeof v === 'object' && v.${name}); return raw ? raw.${name} : null; })()`;
const held = async (app) => Object.entries((await app.evalJs(FACT('projectPresets'))) || {}).filter(([k]) => k !== 'at' && k !== 'fieldAt');
const live = async (app) => (await held(app)).filter(([, v]) => v);
function drawers(app) { return app.evalJs("window.wrizoProjectPresets ? window.wrizoProjectPresets.drawers() : []"); }

async function press(app, sel, wait = 600) {
  const at = await app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return { why: 'absent' }; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return { why: 'no box' }; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!at || at.why) return at || { why: 'null' };
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
  return { pressed: true };
}
const has = (app, sel) => app.evalJs(`!!document.querySelector(${J(sel)})`);
const text = (app, sel) => app.evalJs(`document.querySelector(${J(sel)})?.textContent.trim() || null`);
const type = async (app, words) => { for (const ch of words) { await app.typeKeys(ch); await sleep(20); } await sleep(200); };
const key = async (app, name, vk) => {
  const p = { key: name, code: name, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, ...(name === 'Enter' ? { text: '\r' } : {}) };
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...p });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
  await sleep(500);
};

async function open(app, id, plans = '1') {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting')`);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
const openProjects = async (app) => { if (!(await has(app, '.wz-reorg-projects'))) await press(app, '[data-reorg-rail] [data-category=reorg-projects]', 800); return has(app, '.wz-reorg-projects'); };
//> const openMine = async (app) => { await open(app, 'pp-loose'); await openProjects(app); await press(app, '.wz-reorg-projects [data-new="project"]'); await press(app, '[data-guide-mine]'); };
// SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?; My Presets has its door there). The old line, verbatim:
//> const openMine = async (app) => { await open(app, 'pp-loose'); await openProjects(app); await press(app, '[data-onelist] [data-new="project"]'); await press(app, '[data-guide-mine]'); };
const openMine = async (app) => { await open(app, 'pp-loose'); await openProjects(app); await press(app, '[data-onelist] [data-new="project"]'); await press(app, '[data-project-new] [data-new-mine]'); };
const BOX = `(() => { const d = document.querySelector('[data-my-presets]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
  return { cards: [...d.querySelectorAll('[data-mine-card]')].map((c) => [t(c.querySelector('.wz-mine-name')), t(c.querySelector('[data-mine-kind]')), c.hasAttribute('data-mine-project')]),
    use: t(d.querySelector('[data-mine-use]')), sum: t(d.querySelector('[data-mine-sum]')), acts: [...d.querySelectorAll('.wz-mine-act')].map((a) => a.getAttribute('aria-label')), neu: !!d.querySelector('[data-mine-new]') }; })()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-done', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  const drawerId = await app.evalJs(`(() => { const W = window;
    const d = W.wrizoCreateDrawer('Kingdom');
    const saga = W.wrizoCreateBinder('Saga Draft', undefined, d.id);
    const raw = W.wrizoCreateBinder('Gribbleword begins it', undefined, d.id);
    const maps = W.wrizoCreateBinder('Maps', undefined, d.id);
    const page = (id, projectId, words, order) => W.wrizoCreateJournalPage({ id, projectId, text: words, createdAt: '${AT}', source: 'page', origin: 'project', orderIndex: order });
    page('pp-s1', saga.id, 'Zorbword opens the first part\\nmore', 0);
    page('pp-s2', saga.id, 'Quillword opens the second', 1);
    page('pp-g1', raw.id, 'Gribbleword begins it', 0);
    W.wrizoCreateJournalPage({ id: 'pp-beats', projectId: saga.id, text: 'Beats', pageType: 'board', boxes: ${J(BEATS)}, createdAt: '${AT}', source: 'page', origin: 'project' });
    W.wrizoCreateJournalPage({ id: 'pp-map', projectId: maps.id, text: 'World Map', pageType: 'board', boxes: ${J(MAP)}, createdAt: '${AT}', source: 'page', origin: 'project' });
    const s1 = W.wrizoPatchEntry('pp-s1', { planBoardId: 'pp-beats' });
    W.wrizoPatchEntry('pp-s1', { pageSettings: { ...(s1.pageSettings || {}), name: 'Part One' } });
    W.wrizoAddPageLink('pp-beats', { aBoxId: 'pp-r2', bEntryId: 'pp-s2' });
    W.wrizoAddPageLink('pp-s1', { bEntryId: 'pp-map' });
    W.wrizoCreateJournalPage({ id: 'pp-loose', text: 'A loose page', createdAt: '${AT}', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return d.id; })()`);

  // ---------------------------------------------------------------- switch off, and a Page with no Project
  await open(app, 'pp-s1', '0');
  await openProjects(app);
  //> const offFoot = await has(app, '[data-project-save-preset]');
  const offFoot = await offers(app, drawerId, 'Save as Preset');
  //> await press(app, '.wz-reorg-projects [data-new="project"]');
  await press(app, '[data-onelist] [data-new="project"]');
  // SUCCESSOR (Fable, Jan 1: + New in Projects opens the gallery (reorg/newWindow/ProjectNew.tsx), and the Guide is behind its Not Sure?; My Presets has its door there). The old line, verbatim:
  //> const offGuide = await app.evalJs("({ guide: !!document.querySelector('[data-guide]'), mine: !!document.querySelector('[data-guide-mine]') })");
  const offGuide = await app.evalJs("({ guide: !!document.querySelector('[data-project-new]'), mine: !!document.querySelector('[data-new-mine]') })");
  ok('O1: switch OFF - no "Save as Preset" in Projects and no "My Presets" in the New Project guide', !offFoot && offGuide.guide && !offGuide.mine, J({ offFoot, offGuide }));

  await open(app, 'pp-loose');
  const panel = await openProjects(app);
  //> ok('O2: a loose Page, in no Project: no "Save as Preset"', panel && !await has(app, '[data-project-save-preset]'), J({ panel }));
  ok('O2 [successor]: a loose Page, in no Project: no Project\'s menu is hers there, so no "Save as Preset" stands in the list', panel && !await has(app, '[data-project-save-preset], .wz-one-project'), J({ panel }));

  // ---------------------------------------------------------------- the box's look, then save
  await open(app, 'pp-s1');
  await openProjects(app);
  //> await press(app, '.wz-reorg-box-settings-head');
  await choose(app, drawerId, '/^Box Settings$/'); await sleep(400);
  await app.evalJs("document.querySelector('[data-box-letters]')?.select(); null");
  await press(app, '[data-box-letters]'); await app.evalJs("document.querySelector('[data-box-letters]')?.select(); null"); await type(app, 'KG');
  const colour = await app.evalJs("document.querySelectorAll('[data-box-settings] [data-swatch]')[2]?.getAttribute('data-swatch') || null");
  await press(app, '[data-box-settings] [data-swatch]:nth-of-type(3)');
  const before = (await entries(app)).filter((e) => e.id.startsWith('pp-')).map((e) => [e.id, e.text, e.boxes, e.pageLinks, e.planBoardId, e.projectId]);
  //> const door = await text(app, '[data-project-save-preset]');
  await rowMenu(app, drawerId); const words = await app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())"); await shutMenu(app); const door = words.includes('Save as Preset') ? 'Save as Preset' : JSON.stringify({ words, list: await app.evalJs("[...document.querySelectorAll('[data-onelist] [data-row-more]')].map((b) => b.getAttribute('data-row-more')).join()"), id: drawerId, gate: await app.evalJs("localStorage.getItem('wrizo-plans')") });
  //> await press(app, '[data-project-save-preset]');
  await choose(app, drawerId, '/^Save as Preset$/'); await sleep(500);
  const s1 = await app.evalJs(`(() => { const d = document.querySelector('[data-save-project-preset]'); if (!d) return null; const t = (e) => (e ? e.textContent.trim() : null);
    return { kind: t(d.querySelector('[data-sap-kind]')), pages: [...d.querySelectorAll('[data-sap-page]')].map((e) => t(e.querySelector('.wz-pfs-name'))),
      boards: [...d.querySelectorAll('[data-sap-board]')].map((g) => [t(g.querySelector('.wz-psap-board')), [...g.querySelectorAll('[data-sap-line]')].map((l) => [t(l.querySelector('.wz-pfs-name')), l.querySelector('input').checked, l.querySelector('input').disabled])]),
      kept: t(d.querySelector('[data-sap-kept]')), all: d.textContent }; })()`);
  ok('S1: the box says Project, lists Pages and Boards by the names she typed, the Plan rows kept, every other line unticked',
    door === 'Save as Preset' && !!s1 && (s1.kind || '').toLowerCase() === 'project' && J(s1.pages) === J(['Saga Draft', 'Page with no name'])
    && J(s1.boards) === J([['Beats', [['Inciting turn', true, true], ['Climax turn', true, true]]], ['World Map', [['Harrowword', false, false], ['Vexword', false, false]]]])
    && /names you typed/i.test(s1.kept || '') && !/None of your writing/.test(s1.all) && /All but what is listed under Kept/.test(s1.all), J({ door, s1: s1 && { ...s1, all: undefined } }));

  // SUCCESSOR (FIX, Dec 31; as Fable's successor in preset-inside-live: the name comes filled in since Dec 27, so it is chosen first, as a hand would). The old line, verbatim:
//>   await press(app, '[data-sap-name]'); await type(app, 'Kingdom Starter');
  await press(app, '[data-sap-name]'); await app.evalJs("document.querySelector('[data-sap-name]').select(); null"); await type(app, 'Kingdom Starter');
  await press(app, '[data-save-project-preset] [data-sap-board]:nth-of-type(2) [data-sap-line]:nth-of-type(1) [data-sap-tick]');
  await press(app, '[data-save-preset-save]', 900);
  const one = await live(app);
  const p = one[0]?.[1];
  const after = (await entries(app)).filter((e) => e.id.startsWith('pp-')).map((e) => [e.id, e.text, e.boxes, e.pageLinks, e.planBoardId, e.projectId]);
  const beats = p?.boards?.[0], map = p?.boards?.[1];
  ok('S2: her account holds the shape, the box\'s colour and letters, the one ticked line and no other word; the Project is unchanged',
    one.length === 1 && p.kind === 'project' && p.name === 'Kingdom Starter' && p.box?.letters === 'KG' && p.box?.colour === colour
    && J(p.pages.map((x) => x.name ?? null)) === J(['Saga Draft', null]) && J(p.pages[0].sections.map((x) => x.name ?? null)) === J(['Part One', null]) && p.pages[0].rows.length === 0
    && beats?.name === 'Beats' && beats.planOf === 0 && beats.at === 0 && J(beats.cards.map((c) => c.title)) === J(['Inciting turn', 'Climax turn']) && beats.cards[1].hint === 'What breaks?' && J(beats.joins) === J([[1, 1]])
    && map?.name === 'World Map' && J(map.links) === J([0]) && map.at === undefined && J(map.lanes) === J(['North']) && J(map.cards.map((c) => c.title ?? null)) === J(['Harrowword', null])
    && HERS.every((w) => !J(p).includes(w)) && J(after) === J(before) && !(await app.evalJs(FACT('presets'))) && !(await app.evalJs(FACT('boardPresets'))) && !await has(app, '[data-save-project-preset]'),
    J({ one, colour, same: J(after) === J(before) }));

  // ---------------------------------------------------------------- My Presets
  await openMine(app);
  const m1 = await app.evalJs(BOX);
  ok('M1: New Project guide, "My Presets": a Project card, "Start Project", Rename, Duplicate and Delete, and no "None of your writing"',
    !!m1 && J(m1.cards) === J([['Kingdom Starter', 'Project · 2 Pages, 2 Boards', true]]) && m1.use === 'Start Project' && !m1.neu
    // [WHAT'S IN IT, Fable Dec 10 11:29 pm: a fourth button; SUCCESSOR below] && J(m1.acts) === J(['Rename “Kingdom Starter”', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && !!m1.sum && !/None of your writing/.test(m1.sum), J(m1));
    // PARKED (PRESETS-B, Dec 24: Save as File beside Duplicate on a preset card; Fable, wave four 5.3). The former line, verbatim:
    //>&& J(m1.acts) === J(['What’s in “Kingdom Starter”', 'Rename “Kingdom Starter”', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && !!m1.sum && !/None of your writing/.test(m1.sum), J(m1));
    && J(m1.acts) === J(['What’s in “Kingdom Starter”', 'Rename “Kingdom Starter”', 'Save “Kingdom Starter” as a File', 'Duplicate “Kingdom Starter”', 'Delete “Kingdom Starter”']) && !!m1.sum && !/None of your writing/.test(m1.sum), J(m1));

  await press(app, '[data-mine-rename]'); await app.evalJs("document.querySelector('[data-mine-rename-field]')?.select(); null"); await type(app, 'Realm'); await key(app, 'Enter', 13);
  const named = (await live(app))[0]?.[1].name;
  await press(app, '[data-mine-copy]');
  const two = (await live(app)).map(([, v]) => v.name).sort();
  await press(app, '[data-mine-delete]');
  const marked = (await held(app)).filter(([, v]) => v === null).length;
  await press(app, '[data-mine-undo]');
  const back = (await live(app)).map(([, v]) => v.name).sort();
  ok('M2: Rename, Duplicate, Delete with Undo', named === 'Realm' && J(two) === J(['Realm', 'Realm (copy)']) && marked === 1 && J(back) === J(two), J({ named, two, marked, back }));

  // ---------------------------------------------------------------- Start Project
  const wasDrawers = await drawers(app);
  const wasIds = new Set((await entries(app)).map((e) => e.id));
  const picked = await text(app, '[data-my-presets] [data-mine-card][aria-pressed="true"] .wz-mine-name');
  await press(app, '[data-mine-use]', 1600);
  const hash = await app.evalJs('location.hash');
  const all = await entries(app);
  const fresh = all.filter((e) => !wasIds.has(e.id) && !e.deletedAt);
  const made = (await drawers(app)).filter((d) => !wasDrawers.some((w) => w.id === d.id));
  const projects = await app.evalJs(allJs('writer-studio-projects'));
  const sets = projects.filter((s) => made[0] && s.drawerId === made[0].id);
  const pages = fresh.filter((e) => e.pageType !== 'board');
  const bBeats = fresh.find((e) => e.pageType === 'board' && e.text === 'Beats');
  const bMap = fresh.find((e) => e.pageType === 'board' && e.text === 'World Map');
  const first = pages.find((e) => e.planBoardId === bBeats?.id);
  const second = pages.find((e) => first && e.projectId === first.projectId && e.id !== first.id);
  const look = made[0] ? await app.evalJs(`window.wrizoProjectPresets.look(${J(made[0].id)})`) : null;
  const joined = bBeats ? (bBeats.pageLinks || []).filter((l) => !l.deletedAt && l.aBoxId) : [];
  const linked = first ? (first.pageLinks || []).some((l) => !l.deletedAt && !l.aBoxId && l.bEntryId === bMap?.id) : false;
  const cardsOf = (b) => (b?.boxes || []).filter((x) => x.kind === 'text');
  const way = await text(app, '[data-back-box]');
  const here = hash.includes(first?.id || 'nothing');
  await press(app, '[data-back-box]', 900);
  const returned = await app.evalJs('location.hash');
  const originals = all.filter((e) => e.id.startsWith('pp-')).map((e) => [e.id, e.text, e.boxes, e.pageLinks, e.planBoardId, e.projectId]);
  ok('M3: Start Project makes a NEW Project with those Pages, Sections, Boards, links and Plan; every id new; the first unchanged; Back returns her',
    made.length === 1 && made[0].name === picked && look?.letters === 'KG' && look?.colour === colour && pages.length === 3 && !!first && !!second && here
    && sets.some((s) => s.title === 'Saga Draft') && first.pageSettings?.name === 'Part One' && J(cardsOf(bBeats).map((c) => c.text)) === J(['Inciting turn', 'Climax turn']) && cardsOf(bBeats)[1].planHint === 'What breaks?'
    && joined.length === 1 && joined[0].aBoxId === cardsOf(bBeats)[1].id && joined[0].bEntryId === second.id && linked && J(cardsOf(bMap).map((c) => c.text)) === J(['Harrowword', ''])
    && fresh.every((e) => !J(e).includes('pp-')) && J(originals) === J(before) && !!way && returned.includes('pp-loose'),
    J({ made: made.map((d) => d.name), picked, look, pages: pages.map((e) => [e.id, e.pageSettings?.name ?? null]), sets: sets.map((s) => s.title), beats: cardsOf(bBeats).map((c) => c.text), joined, linked, map: cardsOf(bMap).map((c) => c.text), hash, way, returned }));

  // ---------------------------------------------------------------- a series Plan, and a second Plan showing: only a Page's OWN Plan is its rows; every other Board's words need her tick
  const cycleId = await app.evalJs(`(() => { const W = window;
    const d = W.wrizoCreateDrawer('Cycle');
    const one = W.wrizoCreateBinder('Book One', undefined, d.id);
    const two = W.wrizoCreateBinder('Book Two', undefined, d.id);
    const board = (id, projectId, name, kind, words) => W.wrizoCreateJournalPage({ id, projectId, text: name, pageType: 'board', createdAt: '${AT}', source: 'page', origin: projectId ? 'project' : 'loose',
      boxes: [{ id: id + '-c', kind: 'text', x: 0.1, y: 0.1, w: 0.24, h: 0.14, z: 1, seq: 1, text: words, updatedAt: '${AT}' }, { id: id + '-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '${AT}', ...(kind ? { boardKind: kind } : {}) }] });
    W.wrizoCreateJournalPage({ id: 'cy-a', projectId: one.id, text: 'The first book begins', createdAt: '${AT}', source: 'page', origin: 'project' });
    W.wrizoCreateJournalPage({ id: 'cy-b', projectId: two.id, text: 'The second book begins', createdAt: '${AT}', source: 'page', origin: 'project' });
    board('cy-series', one.id, 'Series Plan', 'series-plan', 'Seriesword turn');
    board('cy-first', two.id, 'First Plan Board', 'plan', 'Firstword turn');
    board('cy-second', null, 'Plan 2', 'plan', 'Secondword turn');
    W.wrizoPatchEntry('cy-b', { planBoardId: 'cy-first' });
    W.wrizoAddPageLink('cy-b', { bEntryId: 'cy-second' });
    localStorage.setItem('wrizo-plan-showing-' + two.id, 'cy-second');   // PARKED (Fable, Dec 25: a Plan is the Page's, not a Section's, so the choice is kept by the Page): localStorage.setItem('wrizo-plan-showing-cy-b', 'cy-second');
    W.wrizoFlushNow(); return d.id; })()`);
  await app.evalJs(`window.wrizoProjectPresets ? window.wrizoProjectPresets.save(${J(cycleId)}, 'Cycle Starter') : null`);
  const cycle = (await live(app)).map(([, v]) => v).find((v) => v.name === 'Cycle Starter') || null;
  const rowsIn = (name) => (cycle?.pages.find((p) => p.name === name)?.rows || null)?.map((r) => r.name);
  ok('X1: a Page with no Plan of its own keeps no rows: the Project’s series Plan is a Board, and its words are not kept without a tick',
    J(rowsIn('Book One')) === J([]) && !!cycle && !J(cycle).includes('Seriesword'), J({ rows: rowsIn('Book One'), series: !!cycle && J(cycle).includes('Seriesword') }));
  ok('X2: a Page showing its second Plan keeps THAT Plan’s rows; the first, a Board of the Project, is an ordinary Board whose words need a tick',
    J(rowsIn('Book Two')) === J(['Secondword turn']) && !J(cycle).includes('Firstword') && cycle.boards.find((b) => b.name === 'First Plan Board')?.planOf === undefined,
    J({ rows: rowsIn('Book Two'), first: J(cycle || {}).includes('Firstword'), boards: cycle?.boards.map((b) => [b.name, b.planOf ?? null]) }));

  // ---------------------------------------------------------------- the one cap
  const filled = await app.evalJs(`(() => { let n = 0, why = null; for (; window.wrizoProjectPresets && n < 400; n += 1) { const r = window.wrizoProjectPresets.save(${J(drawerId)}, 'Fill ' + n); if (!r.ok) { why = r.why; break; } } let pages = 0, page = null; for (; window.wrizoProjectPresets && pages < 400; pages += 1) { const r = window.wrizoMyPresets.save('pp-s1', 'Page ' + pages); if (!r.ok) { page = r.why; break; } } return { n, why, pages, page }; })()`);
  await open(app, 'pp-s1');
  await openProjects(app);
  //> await press(app, '[data-project-save-preset]');
  await choose(app, drawerId, '/^Save as Preset$/'); await sleep(500);
  await press(app, '[data-sap-name]'); await type(app, 'No room'); await press(app, '[data-save-preset-save]', 700);
  const said = await text(app, '[data-save-project-preset] [data-sap-foot]');
  const bytes = await app.evalJs('window.wrizoProjectPresets ? window.wrizoProjectPresets.bytes() : 0');
  ok('C1: the one cap is shared: after Project presets fill it, only a few Page presets fit, and the next Project preset is refused with the sentence',
    filled.n > 5 && filled.why === 'full' && filled.page === 'full' && filled.pages < 20 && /My Presets is full/.test(said || '') && bytes <= 64 * 1024, J({ filled, said, bytes }));

  // ---------------------------------------------------------------- the numbers Fable asked for (a note, never a verdict)
}, { timeout: 240000 });

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPROJECT-PRESET-LIVE VERIFY: ${failed || !checks.length ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}`);
process.exit(failed || !checks.length ? 1 : 0);
