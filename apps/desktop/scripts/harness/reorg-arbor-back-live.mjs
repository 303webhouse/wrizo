// THE REORG'S BACK MENU IN ARBOR, IN THE APP (Fable, Nov 21, 4:58 pm; claude/wrizors/arbor-reorg-spec.md section 5). The live Arbor (plateau, the redesign on by default), ?reorg=1 with the PREVIEW DOOR (&reorglift=plateau.back: reorg/themeGate.ts keeps plateau.back OFF in the table until
// Fable clears it; the door only shows the piece). The stylesheet's half is reorg-arbor-back-css-unit.mjs, the Tutor.tsx sites' reorg-arbor-back-sites-unit.mjs; this proves what only the app can.
// The fixture (seams only; WS_PLACE=1): a set she made, "Brief": two pages -> two Sections, ab-1 "Arrival" (its Plan is the canvas ab-own: three cards, one attached to it), ab-2 "The town"; the Page's own grafts: a page and a card.
//   AB1  the tab row reads PLAN, GRAFTS, TUTOR, in that order, and the drawer opens on GRAFTS (the Back menu opens on its grafts tab, as Machina's does)
//   AB2-B (parks AB2: the open tab is brass, the outline brass, the others keep their cloth)
//   AB2  the cloths: PLAN madder (#A8392F), GRAFTS cold blue (#7FA0BC), TUTOR olive (#56632E); the open tab comes forward and the drawer's edge takes its cloth (--arbor2-chosen-r)
//   AB3  the search door heads each tab in the drawer's own field style: 1 px, --arbor-line; and nothing is left raw (the sort row, the group heads and the "+" are drawn in Arbor's dress, no browser-grey fill or border)
//   AB4  Arbor's words show: "→ Section", "Grafts", "This Page"; the box's placeholder reads Arbor's
//   AB5  PAGE IS PRIMARY [1366, 1920]: the column, paper and editor rects are the same before and after opening the Back menu and moving through its three tabs; the editor is the same node
//   AB6  Free Write: PLAN and GRAFTS are locked and the note reads "In Free Write the Tutor only offers prompts."; only TUTOR is in use
//   AB7  Publish (top and uplink lifted through the door too): three tabs, none called Before you publish; "Before you publish" stands at the head of TUTOR
//   AB9  Free Write (the Wrizors' pass 1, REAL 1 and NIT 2): PLAN, GRAFTS and TUTOR are all seen, PLAN and GRAFTS greyed, and the opened panel sits clear of her writing line
//   AB8  OFF: without the door Arbor's own drawer stands (TUTOR | GRAFTS | BOARD, no Plan tab); with ?arbor2=0 (the classic Plateau) even the door gives no Back menu
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-arbor-back-live.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const press = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const PAGE = "(() => ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";
const PS = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }";
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const link = (id, boxId, toEntry) => ({ id, aEntryId: 'ab-own', aBoxId: boxId, bEntryId: toEntry, createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' });
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
//> const TABS = "(() => { const all = [...document.querySelectorAll('[id^=\"wz-tutor-tab-\"]')]; if (all.length === 0) return null; return all.map((b) => ({ id: b.id.replace('wz-tutor-tab-', ''), text: (b.textContent || '').trim(), on: b.getAttribute('data-on') === 'true', locked: b.getAttribute('data-locked') === 'true' })); })()";
const TABS = "[...document.querySelectorAll('[id^=wz-tutor-tab-]')].map((b) => ({ id: b.id.replace('wz-tutor-tab-', ''), text: (b.textContent || '').trim(), on: b.getAttribute('aria-selected') === 'true', locked: b.getAttribute('data-locked') === 'true' }))";
const CS = (sel, props, pseudo) => `(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const c = getComputedStyle(e${pseudo ? ', ' + q(pseudo) : ''}); return ${q(props)}.reduce((o, p) => { o[p] = c.getPropertyValue(p); return o; }, {}); })()`;

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + id.length % 10 + '.000Z', source: 'page', ...extra });
    const grants = W.wrizoCreateDrawer('Grants');
    const brief = W.wrizoCreateProject('Brief'); W.wrizoSetProjectDrawer(brief.id, grants.id);
    page('ab-own', 'Plan canvas', { origin: 'loose', pageType: 'board', boxes: ${q([card('c1', 'The opening image', 0, 0.05), card('c2', 'The turn', 1, 0.2), card('c3', 'The close', 2, 0.35)])} });
    page('ab-note', 'Field notes\\nThe rain came late.', { origin: 'loose' });
    page('ab-1', 'The harbour was quiet when she arrived. Nobody met her at the quay, and the ferry had already gone.', { origin: 'project', projectId: brief.id, orderIndex: 0 });
    page('ab-2', 'By the second week the town had decided what she was.', { origin: 'project', projectId: brief.id, orderIndex: 1 });
    W.wrizoPatchEntry('ab-1', { pageSettings: ${PS}, name: 'Arrival', level: 0 }, planBoardId: 'ab-own' });
    W.wrizoPatchEntry('ab-2', { pageSettings: ${PS}, name: 'The town', level: 0 } });
    W.wrizoPatchEntry('ab-own', { pageLinks: ${q([link('l1', 'c1', 'ab-1')])} });
    W.wrizoFlushNow();
    return null;
  })()`);
}
async function open(app, id, { w = 1366, lift = 'plateau.back', arbor2 = true } = {}) {
  await app.emulateDpr(1, w, 768);
  await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 });
  await app.evalJs("window.wrizoTheme.set('plateau'); null");
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1${arbor2 ? '' : '&arbor2=0'}${lift ? '&reorglift=' + lift : ''}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
}
const drawer = async (app) => { if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); } };
// PARKED, NOT DELETED (NOMAD, Dec 25: a press on the open menu's own icon shuts it). It stood as
//> const tab = async (app, id) => { await app.evalJs(`document.getElementById('wz-tutor-tab-${id}')?.click(); null`); await sleep(500); };
// PARKED, NOT DELETED (NOMAD, Dec 26: the icons are brought out by the pointer, as she does it):
//> const tab = async (app, id) => { await app.evalJs(`(() => { const b = document.getElementById('wz-tutor-tab-${id}'); if (b && !(b.getAttribute('aria-selected') === 'true' && document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true')) b.click(); })(); null`); await sleep(500); };
const tab = async (app, id) => { await menuAt(app, 'right', id); await sleep(400); };
const rgb = (id) => CS('#wz-tutor-tab-' + id, ['background-color', 'z-index']);

await withHarness(async (app) => {
  await seed(app);
  await open(app, 'ab-1');
  await app.evalJs("(() => { const D = window.wrizoDocSettings; D.addAsset('ab-1', { entryId: 'ab-note' }); D.addAsset('ab-1', { entryId: 'ab-own', boxId: 'c2' }); window.wrizoFlushNow(); return null; })()");
  await sleep(500);
  await drawer(app);
  const mark = await app.evalJs("document.querySelector('.forward-only-editor').__abMark = 1; " + PAGE);
  const tabs = await app.evalJs(TABS);
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the Back menu's tabs are The Plan, Sources, Feedback in every theme): the original, verbatim:
  // ok('AB1 the tab row reads PLAN, GRAFTS, TUTOR, in that order, and the drawer opens on GRAFTS',
  //   Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,GRAFTS,TUTOR' && tabs.map((x) => x.id).join(',') === 'plan,links,tutor' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED (POLISH, Dec 9; the NAME is "Plan" and a sentence takes "a Plan", "your Plan" or "its Plan" - Fable, 6:00 pm; mend asked 10:30 pm). The former, verbatim:
  //>ok('AB1 [successor] the tab row reads THE PLAN, SOURCES, FEEDBACK, in that order, and the drawer opens on SOURCES',
  //>  Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'THE PLAN,SOURCES,FEEDBACK' && tabs.map((x) => x.id).join(',') === 'plan,links,tutor' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED (TRUST, Dec 18; the middle tab of the Back menu is Notes in every theme, Notes slice 3, cleared by Fable Dec 17, 7:14 pm; its place of Sources is the group under From This Page). The former, verbatim:
  //>ok('AB1 [successor 2] the tab row reads PLAN, SOURCES, FEEDBACK, in that order, and the drawer opens on SOURCES',
  //>  Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,SOURCES,FEEDBACK' && tabs.map((x) => x.id).join(',') === 'plan,links,tutor' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
  //> ok('AB1 [successor 3] the tab row reads PLAN, NOTES, FEEDBACK, in that order, and the drawer opens on NOTES',
  //> Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,NOTES,FEEDBACK' && tabs.map((x) => x.id).join(',') === 'plan,links,tutor' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  ok('AB1 [successor 4] the icons are PLAN, NOTES, FEEDBACK, in that order, and the right side opens on PLAN the first time (Fable, Dec 25, 2:59 am)',
    Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,NOTES,FEEDBACK' && tabs.map((x) => x.id).join(',') === 'plan,links,tutor' && tabs.map((x) => x.on).join(',') === 'true,false,false', tabs);

  const cloth = {};
  // SUPERSEDED (Nov 22, arbor-keyflip: the Back menu's rules no longer set --arbor2-chosen-r on the stage; the edge is read from what is drawn). The original, verbatim:
  // for (const id of ['plan', 'links', 'tutor']) { await tab(app, id); cloth[id] = { tab: await app.evalJs(rgb(id)), edge: await app.evalJs("(() => { const s = document.querySelector('.desk-frame-stage'); return s ? getComputedStyle(s).getPropertyValue('--arbor2-chosen-r').trim() : null; })()") }; }
  for (const id of ['plan', 'links', 'tutor']) { await tab(app, id); cloth[id] = { tab: await app.evalJs(rgb(id)), edge: await app.evalJs("(() => { const s = document.querySelector('.wz-tutor-panel .wz-drawer-slide--right'); const m = s ? /rgb\\(\\d+, \\d+, \\d+\\)/.exec(getComputedStyle(s).boxShadow) : null; return m ? m[0] : null; })()") }; }
  // PARKED (Nick approved the wood, Nov 30: brass on her own choices; Fable, Dec 3, 9:25 pm; Nick's yes to the parking, Dec 3). The check, verbatim:
  // const want = { plan: ['rgb(168, 57, 47)', '#A8392F'], links: ['rgb(127, 160, 188)', '#7FA0BC'], tutor: ['rgb(86, 99, 46)', '#56632E'] };
  // // const clothOk = Object.entries(want).every(([id, [bg, hex]]) => cloth[id].tab && cloth[id].tab['background-color'] === bg && String(cloth[id].edge).toUpperCase() === hex && cloth[id].tab['z-index'] === '3');
  // const clothOk = Object.entries(want).every(([id, [bg]]) => cloth[id].tab && cloth[id].tab['background-color'] === bg && cloth[id].edge === bg && cloth[id].tab['z-index'] === '3');
  // ok('AB2 the cloths: PLAN madder, GRAFTS cold blue, TUTOR olive; the open tab comes forward (z-index 3) and the drawer\'s edge takes its cloth', clothOk, cloth);
  // PARKED (Nick, Dec 15, 1:40 pm: the border takes the open tab's colour again, thinner, and the open tab keeps its own colour; Fable's order of Dec 15, 1:45 pm). The check of his Nov 30 brass, verbatim:
  //  const room = await app.evalJs("document.documentElement.getAttribute('data-arbor2-room')");
  //  const edge = room === 'night' ? 'rgb(242, 162, 58)' : 'rgb(179, 107, 11)';
  //  const CLOTHS = { plan: 'rgb(168, 57, 47)', links: 'rgb(127, 160, 188)', tutor: 'rgb(86, 99, 46)' };
  //  const wood = {};
  //  for (const id of Object.keys(CLOTHS)) {
  //    await tab(app, id);
  //    const one = {};
  //    for (const t of Object.keys(CLOTHS)) one[t] = { ...await app.evalJs(CS('#wz-tutor-tab-' + t, ['background-color', '-webkit-text-fill-color', 'z-index'])), layer: await app.evalJs(CS('#wz-tutor-tab-' + t, ['content', 'background-color'], '::before')) };
  //    one.outline = await app.evalJs("(() => { const s = document.querySelector('.wz-tutor-panel .wz-drawer-slide--right'); return s ? getComputedStyle(s).boxShadow : null; })()");
  //    wood[id] = one;
  //  }
  //  const brass = (t) => (t.layer && t.layer.content !== 'none' ? t.layer['background-color'] : t['background-color']) === 'rgb(242, 162, 58)' && t['background-color'] === edge && t['-webkit-text-fill-color'] === 'rgb(43, 26, 12)' && t['z-index'] === '3';
  //  const woodOk = Object.keys(CLOTHS).every((id) => { const w = wood[id]; return !!w && brass(w[id]) && Object.keys(CLOTHS).filter((o) => o !== id).every((o) => w[o]['background-color'] === CLOTHS[o]) && String(w.outline).split(edge).length - 1 === 3; });
  //  ok('AB2-B the open tab is brass and comes forward (z-index 3), the others keep their cloth (PLAN madder, GRAFTS cold blue, TUTOR olive), and a brass outline runs round the drawer', woodOk, { room, wood });
  const CLOTHS = { plan: 'rgb(168, 57, 47)', links: 'rgb(127, 160, 188)', tutor: 'rgb(86, 99, 46)' };
  const wood = {};
  for (const id of Object.keys(CLOTHS)) {
    await tab(app, id);
    const one = {};
    for (const t of Object.keys(CLOTHS)) one[t] = await app.evalJs(CS('#wz-tutor-tab-' + t, ['background-color', 'z-index']));
    one.border = await app.evalJs("(() => { const s = document.querySelector('.wz-tutor-panel .wz-drawer-slide--right'); if (!s) return null; const c = getComputedStyle(s); return [c.borderTopColor, c.borderTopWidth, c.boxShadow]; })()");
    wood[id] = one;
  }
  const woodOk = Object.keys(CLOTHS).every((id) => { const w = wood[id], bg = CLOTHS[id]; return !!w && !!w.border && w[id]['z-index'] === '3' && Object.keys(CLOTHS).every((o) => w[o]['background-color'] === CLOTHS[o]) && w.border[0] === bg && w.border[1] === '1px' && String(w.border[2]) === 'none'; });
  // PARKED (Nick, Dec 16: 2 px became 1 px; AB2-C read the border as 1 px and 1 px inset in the cloth)
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
  //> ok('AB2-D the open tab keeps its own cloth and comes forward (z-index 3) (PLAN madder, GRAFTS cold blue, TUTOR olive), and the drawer\'s 1 px border is that cloth', woodOk, wood);
  const clothOk = Object.keys(CLOTHS).every((id) => { const w = wood[id], bg = CLOTHS[id]; return !!w && !!w.border && Object.keys(CLOTHS).every((o) => w[o]['background-color'] === CLOTHS[o]) && w.border[0] === bg && w.border[1] === '5px' && String(w.border[2]) === 'none'; });
  ok('AB2-E [successor] each menu\'s icon keeps its own cloth, open or shut (Plan madder, Notes cold blue, Feedback olive), and the open menu\'s head is a 5 px line of that cloth', clothOk, wood);

  await tab(app, 'plan');
  const door = await app.evalJs(CS('.reorg-search-door', ['border-top-width', 'border-top-style', 'border-top-color']));
  //> const line = await app.evalJs("(() => { const e = document.querySelector('.reorg-search-door'); const probe = document.createElement('i'); probe.style.borderTop = '1px solid var(--arbor-line)'; e.appendChild(probe); const c = getComputedStyle(probe).borderTopColor; probe.remove(); return c; })()");   // (the search door is gone: AB3-T)
  await tab(app, 'links');
  // PARKED (PRESETS-B, Nov 30; section 10: the group heads are the kinds', no Section head and no own-board head). Verbatim, then the successor
  //>  const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-back-part-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-back-part-head').length }; })()");
  const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-source-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-source-head').length }; })()");
  // PARKED (Fable, Dec 23: the Back menu wears the drawn look, so the search door is a fill with no line round it, as the Front menu's fields are; styles/61-back-drawn.css). Verbatim, then the successor:
  // ok('AB3 the search door heads each tab in the drawer\'s own field style (1 px --arbor-line); nothing is left raw (sort row, group heads, "+")',
  //   !!door && door['border-top-width'] === '1px' && door['border-top-style'] === 'solid' && door['border-top-color'] === line && !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1, { door, line, raw });
  //> const doorFill = await app.evalJs("(() => { const e = document.querySelector('.reorg-search-door'); const probe = document.createElement('i'); probe.style.background = 'var(--drawn-fill)'; e.appendChild(probe); const c = getComputedStyle(probe).backgroundColor; probe.remove(); const d = getComputedStyle(e); return { want: c, fill: d.backgroundColor, line: d.borderTopColor }; })()");
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: Search has one place, the top row (and Ctrl + F), since the menu build):
  //> ok('AB3-S [successor] the search door heads each tab as a fill with no line round it; nothing is left raw (sort row, group heads, "+")',
  //> !!doorFill && doorFill.fill === doorFill.want && /, 0\)$/.test(doorFill.line) && !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1, { doorFill, raw });
  ok('AB3-T [successor 2] no search door heads the Back menu (Search stands in the top row); nothing in it is left raw (sort row, group heads, "+")',
    !door && !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1, { door, raw });

  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: Grafts are "Sources"): the line, verbatim:
  // const words = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); const txt = (root.textContent || ''); return { grafts: /grafts/i.test(txt), thisPage: /this page/i.test(txt) }; })()");
  // PARKED, NOT DELETED (PRESETS-B, Nov 30; Nick's Nov 30 review, section 10, ordered by Fable at 3:00 pm: Sources are grouped by KIND, each group closed unless she opened it before; the Plan Board is not
  // listed there). The Nov 20 group per Section, its "+", its drop and the per-row kind icon are superseded. The old lines, verbatim, then their successors.
  //>  const words = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); const txt = (root.textContent || ''); return { grafts: /grafts/i.test(txt), thisPage: /this page/i.test(txt) }; })()");
  // SUPERSEDED (Nov 30, Sources by kind (PRESETS-B) and the one set of words landing together): the live lines of both, verbatim:
  // const words = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); const txt = (root.textContent || ''); return { grafts: /sources/i.test(txt), thisPage: /this page/i.test(txt) }; })()");
  // const words = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); const txt = (root.textContent || ''); return { grafts: /grafts/i.test(txt), boardsWord: /linked pages/i.test(txt) }; })()");
  const words = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); const txt = (root.textContent || ''); return { grafts: /sources/i.test(txt), boardsWord: /linked pages/i.test(txt) }; })()");
  await tab(app, 'plan');
  const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toSection: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Section$/.test((b.textContent || '').trim())), openSection: [...root.querySelectorAll('button')].some((b) => /^Open Section$/.test((b.textContent || '').trim())) }; })()");
  await tab(app, 'tutor');
  const ph = await app.evalJs("(() => { const i = [...document.querySelectorAll('.wz-tutor-panel textarea, .wz-tutor-panel input[placeholder]')].find((x) => (x.getAttribute('placeholder') || '') !== 'Search'); return i ? (i.getAttribute('placeholder') || '') : null; })()");
  // SUPERSEDED (Nov 30, as above): the original, verbatim:
  // ok('AB4 Arbor\'s words show: "→ Section", "Open Section", "Grafts", "This Page"; the lens box asks "Ask about this Page…"', !!words && words.grafts && words.thisPage && !!spine && spine.toSection && spine.openSection && ph === 'Ask about this Page…', { words, spine, ph });
  // PARKED, NOT DELETED (PRESETS-B, Nov 30; Nick's Nov 30 review, section 10, ordered by Fable at 3:00 pm: Sources are grouped by KIND, each group closed unless she opened it before; the Plan Board is not
  // listed there). The Nov 20 group per Section, its "+", its drop and the per-row kind icon are superseded. The old lines, verbatim, then their successors.
  //>  ok('AB4 Arbor\'s words show: "→ Section", "Open Section", "Grafts", "This Page"; the lens box asks "Ask about this Page…"', !!words && words.grafts && words.thisPage && !!spine && spine.toSection && spine.openSection && ph === 'Ask about this Page…', { words, spine, ph });
  // SUPERSEDED (Nov 30, Sources by kind (PRESETS-B) and the one set of words landing together): the live lines of both, verbatim:
  // ok('AB4 [successor] the words show: "→ Section", "Open Section", "Sources", "This Page"; the lens box asks "Ask about this Page…"', !!words && words.grafts && words.thisPage && !!spine && spine.toSection && spine.openSection && ph === 'Ask about this Page…', { words, spine, ph });
  // ok('AB4-S [successor] Arbor\'s words show: "→ Section", "Open Section", "Grafts", "Linked Pages"; the lens box asks "Ask about this Page…"', !!words && words.grafts && words.boardsWord && !!spine && spine.toSection && spine.openSection && ph === 'Ask about this Page…', { words, spine, ph });
  ok('AB4-S [successor] Arbor\'s words show: "→ Section", "Open Section", "Sources", "Linked Pages"; the lens box asks "Ask about this Page…"', !!words && words.grafts && words.boardsWord && !!spine && spine.toSection && spine.openSection && ph === 'Ask about this Page…', { words, spine, ph });

  await tab(app, 'plan'); await tab(app, 'links'); await tab(app, 'tutor');
  const after = await app.evalJs(PAGE);
  const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__abMark");
  const geo = { w1366: mark === after && same };
  await open(app, 'ab-1', { w: 1920 });
  await drawer(app);
  const m2 = await app.evalJs(PAGE);
  await tab(app, 'links'); await tab(app, 'tutor'); await tab(app, 'plan');
  geo.w1920 = m2 === (await app.evalJs(PAGE));
  ok('AB5 PAGE IS PRIMARY [1366, 1920]: the column, paper and editor rects are the same before and after opening the Back menu and moving through its three tabs; the editor is the same node', geo.w1366 && geo.w1920, { geo, mark, after, m2 });

  await open(app, 'ab-1');
  const mode = await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*free write\\s*$/i.test(b.textContent || '')); if (!el) return false; el.click(); return true; })()");
  await sleep(900);
  await drawer(app);
  const free = await app.evalJs(TABS);
  const note = await app.evalJs("(() => { const n = document.querySelector('.wz-sprint-note, [data-sprint-note]'); return n ? (n.textContent || '').trim() : [...document.querySelectorAll('.wz-tutor-panel *')].map((e) => (e.children.length === 0 ? (e.textContent || '').trim() : '')).find((x) => /free write/i.test(x)) || null; })()");
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: one set of words: the Tutor is the AI):
  //> ok('AB6 Free Write: PLAN and GRAFTS are locked and the note reads "In Free Write the Tutor only offers prompts."; TUTOR is the one in use',
  //> mode === true && Array.isArray(free) && free.find((x) => x.id === 'plan')?.locked === true && free.find((x) => x.id === 'links')?.locked === true && free.find((x) => x.id === 'tutor')?.on === true && note === 'In Free Write the Tutor only offers prompts.', { mode, free, note });
  ok('AB6-B [successor] Free Write: PLAN and NOTES are locked and the note reads "In Free Write the AI only offers prompts."; FEEDBACK is the one in use',
    mode === true && Array.isArray(free) && free.find((x) => x.id === 'plan')?.locked === true && free.find((x) => x.id === 'links')?.locked === true && free.find((x) => x.id === 'tutor')?.on === true && note === 'In Free Write the AI only offers prompts.', { mode, free, note });

  // AB9 (the Wrizors' pass 1, REAL 1 and NIT 2): in Free Write the three tabs are SEEN, PLAN and GRAFTS greyed (the frames showed no tabs at all), and the opened panel sits clear of her writing line (law 1: the line is the page)
  const seen = await app.evalJs(`(() => { const out = []; for (const b of document.querySelectorAll('[id^="wz-tutor-tab-"]')) { const r = b.getBoundingClientRect(); const c = getComputedStyle(b); let vis = true; for (let e = b; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) vis = false; } out.push({ id: b.id.replace('wz-tutor-tab-', ''), w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left), top: Math.round(r.top), opacity: c.opacity, locked: b.getAttribute('data-locked') === 'true', visible: vis && r.width > 4 && r.height > 4 && r.right > 0 && r.left < innerWidth }); } return out; })()`);
  // SUCCESSOR (#143): the opened panel is read as SEEN - the sliding layer clipped by .wz-tutor-panel, which Free Write caps at 38% so that it ends above her line (25-reorg-arbor-back.css).
  // The old read took the unclipped layer, content scrolled out of sight included; it passed only while the seeded line ended short of the panel. #143's line breaks put a longer line there. The original, verbatim:
  // const geoFree = await app.evalJs(`(() => { const ed = document.querySelector('.forward-only-editor'); const panel = document.querySelector('.wz-tutor-panel .wz-drawer-slide--right') || document.querySelector('.wz-tutor-panel'); if (!ed || !panel) return null; const rg = document.createRange(); rg.selectNodeContents(ed); const rects = [...rg.getClientRects()].filter((r) => r.width > 2 && r.height > 2); if (!rects.length) return { noLine: true }; const line = rects.reduce((a, r) => (r.bottom > a.bottom ? r : a), rects[0]); const p = panel.getBoundingClientRect(); const hit = !(p.right <= line.left || p.left >= line.right || p.bottom <= line.top || p.top >= line.bottom); return { panel: [p.left, p.top, p.right, p.bottom].map(Math.round), line: [line.left, line.top, line.right, line.bottom].map(Math.round), hit }; })()`);
  const geoFree = await app.evalJs(`(() => { const ed = document.querySelector('.forward-only-editor'); const panel = document.querySelector('.wz-tutor-panel .wz-drawer-slide--right') || document.querySelector('.wz-tutor-panel'); if (!ed || !panel) return null; const rg = document.createRange(); rg.selectNodeContents(ed); const rects = [...rg.getClientRects()].filter((r) => r.width > 2 && r.height > 2); if (!rects.length) return { noLine: true }; const line = rects.reduce((a, r) => (r.bottom > a.bottom ? r : a), rects[0]); const full = panel.getBoundingClientRect(), box = document.querySelector('.wz-tutor-panel').getBoundingClientRect(); const p = { left: Math.max(full.left, box.left), top: Math.max(full.top, box.top), right: Math.min(full.right, box.right), bottom: Math.min(full.bottom, box.bottom) }; const hit = !(p.right <= line.left || p.left >= line.right || p.bottom <= line.top || p.top >= line.bottom); return { panel: [p.left, p.top, p.right, p.bottom].map(Math.round), line: [line.left, line.top, line.right, line.bottom].map(Math.round), hit }; })()`);
  // SUPERSEDED (#149, Nick, Nov 28: no Front or Back menu in Free Write). The original, verbatim:
  //  ok('AB9 Free Write: PLAN, GRAFTS and TUTOR are all seen (PLAN and GRAFTS greyed) and the opened panel sits clear of her writing line',
  //  Array.isArray(seen) && seen.length === 3 && seen.every((x) => x.visible) && seen.filter((x) => x.locked).length === 2 && seen.filter((x) => x.locked).every((x) => Number(x.opacity) < 0.7) && !!geoFree && geoFree.hit === false, { seen, geoFree });
  const backGone = await app.evalJs("(() => { const g = [...document.querySelectorAll('.wz-tutor-grip, [id^=\"wz-tutor-tab-\"]')]; return { quiet: document.documentElement.hasAttribute('data-wz-write'), seen: g.filter((e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false; } return true; }).length }; })()");
  ok('AB9 [successor] Free Write draws no Back menu: neither its tab nor its panel tabs are seen', backGone.quiet === true && backGone.seen === 0, { backGone, seen, geoFree });

  await open(app, 'ab-1', { lift: 'plateau.back,plateau.top,plateau.uplink' });
  // the page may open in Free Write (AB6 left it there: the mode is remembered): the folded Before you publish is Draft's, so leave Free Write first
  await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*draft\\s*$/i.test(b.textContent || '')); if (el) el.click(); return null; })()"); await sleep(900);
  for (let i = 0; i < 3 && !(await app.evalJs("!!document.querySelector('[data-reorg-pub]')")); i += 1) { await app.evalJs(press('.reorg-top .desk-mode-tab[data-mode-key="publish"]')); await sleep(900); }
  await drawer(app); await tab(app, 'tutor'); await sleep(500);
  const pub = await app.evalJs("(() => { const all = [...document.querySelectorAll('[id^=\"wz-tutor-tab-\"]')]; const ids = all.length ? all.map((b) => b.id.replace('wz-tutor-tab-', '')) : null; const bx = document.querySelector('[data-back-export]'); const lens = document.querySelector('.wz-tutor-panel [data-lens], .wz-tutor-panel .wz-lens, .wz-tutor-panel [aria-label]'); return { ids, bx: !!bx, text: bx ? (bx.textContent || '').trim().slice(0, 60) : null, pub: !!document.querySelector('[data-reorg-pub]'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), top: !!document.querySelector('.reorg-top'), publishTab: !!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"publish\"]') }; })()");
  // SUCCESSOR (FIX; Dec 30; Nick, 5:26 pm: the tab last used stays at rest, so it leads the row and the others follow in their own order; Fable's shape, notes-s3 T1). The old line, verbatim:
  //> ok('AB7 Publish: three tabs (no tab called Before you publish) and "Before you publish" stands at the head of TUTOR', !!pub && Array.isArray(pub.ids) && pub.ids.join(',') === 'plan,links,tutor' && pub.bx === true, pub);
  const led = (ids, own) => ids.length === own.length && ids.join(',') === [ids[0], ...own.filter((x) => x !== ids[0])].join(',');
  ok('AB7 [successor] Publish: three tabs (no tab called Before you publish), one leading and the others in their order, and "Before you publish" stands at the head of TUTOR', !!pub && Array.isArray(pub.ids) && led(pub.ids, ['plan', 'links', 'tutor']) && pub.bx === true, pub);

  await open(app, 'ab-1', { lift: '' });
  await drawer(app);
  const off = await app.evalJs(TABS);
  await open(app, 'ab-1', { arbor2: false });
  await drawer(app);
  const classic = await app.evalJs("(() => { const all = [...document.querySelectorAll('[id^=\"wz-tutor-tab-\"]')]; return { tabs: all.length ? all.map((b) => b.id.replace('wz-tutor-tab-', '')) : null, reorg: !!document.querySelector('.reorg-search-door, .wz-back-assets'), arbor2: document.documentElement.hasAttribute('data-arbor2') }; })()");
  // SUPERSEDED (Nov 22, Fable 3:20 pm: all six Arbor cells are on and Arbor is on by default, so the cell is not off without the door): the original AB8, verbatim:
  // ok('AB8 OFF: without the door Arbor\'s own drawer stands (TUTOR | GRAFTS | BOARD, no Plan tab); with ?arbor2=0 even the door gives no Back menu',
  // Array.isArray(off) && off.map((x) => x.id).join(',') === 'tutor,links,board' && !!classic && Array.isArray(classic.tabs) && !classic.tabs.includes('plan') && classic.reorg === false, { off, classic });
  // SUCCESSOR (FIX; Dec 30; Nick, 5:26 pm: the tab last used stays at rest, so it leads the row and the others follow in their own order; Fable's shape, notes-s3 T1). The old lines, verbatim:
  //> ok('AB8 ON [successor]: without the door Arbor\'s Back menu stands (PLAN | GRAFTS | TUTOR, the Plan tab included: the cell is the table\'s); with ?arbor2=0 even the door gives no Back menu',
  //>   Array.isArray(off) && off.map((x) => x.id).join(',') === 'plan,links,tutor' && !!classic && Array.isArray(classic.tabs) && !classic.tabs.includes('plan') && classic.reorg === false, { off, classic });
  ok('AB8 ON [successor 2]: without the door Arbor\'s Back menu stands (PLAN, GRAFTS and TUTOR, one leading, the Plan tab included: the cell is the table\'s); with ?arbor2=0 even the door gives no Back menu',
    Array.isArray(off) && led(off.map((x) => x.id), ['plan', 'links', 'tutor']) && !!classic && Array.isArray(classic.tabs) && !classic.tabs.includes('plan') && classic.reorg === false, { off, classic });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 9;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nREORG-ARBOR-BACK-LIVE VERIFY: PASS (${checks.length} checks)`
  : `\nREORG-ARBOR-BACK-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
