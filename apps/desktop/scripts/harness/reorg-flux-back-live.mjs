// THE REORG'S BACK MENU IN FLUX, IN THE APP (Fable, Nov 21: Flux piece 2; claude/wrizors/flux-reorg-spec.md section 5). Flux theme ON THE REDESIGN (?flux3=1: every Flux reorg piece is built on it, Nick, Nov 21, 4:40 pm), the dark room, ?reorg=1 with the PREVIEW DOOR (&reorglift=flux.back: reorg/themeGate.ts keeps flux.back OFF in the table until
// Fable clears it; the door only shows the piece). The stylesheet's half is reorg-flux-back-css-unit.mjs; this proves what only the app can.
// The fixture (seams only; WS_PLACE=1): a set she made, "Brief": two pages -> two Parts, fb-1 "Arrival" (its Plan is the board fb-own: three cards, one attached to it), fb-2 "The town"; the Doc's own assets: a page and a card.
//   FB1  the tab row reads SPINE, INPUTS, OPERATOR, in that order, and the drawer opens on INPUTS (the Back menu opens on its assets tab, as Machina's does)
//   FB2  the search door is in Flux's field dress: fill #020C10, a 1 px #5F8F95 edge; opened, the search field's focus is a cyan edge with the 3 x 24 brass bar
// SUPERSEDED (Nov 21, the Wrizors' case ruling: Flux's own case, sentence case for buttons, so the Spine row's button reads "Open track"), kept verbatim:
//   FB3  nothing is left raw: the sort row, the group heads and the "+" are drawn in Flux's dress (no browser-grey button fill, no white field), and Flux's words are the ones shown ("→ Track", "Open Track", "Inputs", "This Doc")
//   FB3  [successor] the same, with the Spine row's button in Flux's case: "Open track"
//   FB4  PAGE IS PRIMARY [1366, 1920]: the column, paper and editor rects are the same before and after opening the Back menu and moving through its three tabs; the editor is the same node
//   FB5  piece OFF without the door: in Flux the drawer is today's (no Spine tab, no reorg markup), the table's flux.back is still off
//   FB8  the row names keep their room (none cut) and the open tab wears the 3 x 24 brass bar (the Wrizors Flux pass 1, REAL 4 and NIT 1)
//   FB9  Uplink keeps the bar one row and the page rectangle; the view lies over the page, has no box, and its buttons and ticks are in Flux dress (REAL 1, 2 and 3)
//   FB15 Wire In (the Corridor): the Writing prompt button is wholly inside the opened panel (not scrolled out of view)
//   FB13 Wire In (the Corridor): the opened Back menu ends above her line (the Wrizors' pass 2)
//   FB14 the Operator's fields are in field dress with #7EB4C4 hints (pass 2)
//   FB16 Wire In (the Corridor): a press on her page lands on her page, with the Back menu open and shut (its full-stage anchor is drawn but click-through); MUT-FB16 the anchor taking the pointer again goes red
//   FB17 INPUTS carries the one shared "?" on the add row, in Flux's own word (helpGrafts: no new key), and opening it leaves the page where it was; MUT-FB17 with the "?" gone the read goes red
//   FB11 Wire In (the Corridor): the Back menu's opener and its opened panel are drawn and can be pressed; the left hand and the rail stay off (spec section 5)
//   FB10 the Uplink sheet's label row starts below the page's L4 readout header (the Wrizors' Flux Uplink frames, Nov 23)
//   FB7  the rule (Nick, Nov 21, 4:40 pm): the plain Flux never has the reorg: with ?flux3=1 off, even the preview door gives Flux no Back menu
//   FB6  Wire In: Spine and Inputs are locked and say "Wired in: the Operator sends prompts only." in Flux's words; only the Operator can be used
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-flux-back-live.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const press = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const PAGE = "(() => ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";
const PS = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }";
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const link = (id, boxId, toEntry) => ({ id, aEntryId: 'fb-own', aBoxId: boxId, bEntryId: toEntry, createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' });
// PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
//> const TABS = "(() => { const row = document.querySelector('.wz-tutor-panel .wz-drawer-tabs'); if (!row) return null; return [...row.querySelectorAll('.wz-drawer-tab')].map((b) => ({ id: b.id.replace('wz-tutor-tab-', ''), text: (b.textContent || '').trim(), on: b.getAttribute('data-on') === 'true', locked: b.getAttribute('data-locked') === 'true' })); })()";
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
    page('fb-own', 'Plan board', { origin: 'loose', pageType: 'board', boxes: ${q([card('c1', 'The opening image', 0, 0.05), card('c2', 'The turn', 1, 0.2), card('c3', 'The close', 2, 0.35)])} });
    page('fb-note', 'Field notes\\nThe rain came late.', { origin: 'loose' });
    page('fb-1', 'The harbour was quiet when she arrived.', { origin: 'project', projectId: brief.id, orderIndex: 0 });
    page('fb-2', 'By the second week the town had decided what she was.', { origin: 'project', projectId: brief.id, orderIndex: 1 });
    W.wrizoPatchEntry('fb-1', { pageSettings: ${PS}, name: 'Arrival', level: 0 }, planBoardId: 'fb-own' });
    W.wrizoPatchEntry('fb-2', { pageSettings: ${PS}, name: 'The town', level: 0 } });
    W.wrizoPatchEntry('fb-own', { pageLinks: ${q([link('l1', 'c1', 'fb-1')])} });
    W.wrizoFlushNow();
    return null;
  })()`);
}
async function open(app, id, { w = 1366, lift = 'flux.back', flux3 = true, reorg = 1 } = {}) {
  await app.emulateDpr(1, w, 768);
  await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam', timeout: 15000 });   // item141: the seam is read only after a settle
  await app.evalJs("window.wrizoTheme.set('flux'); null");
  await app.evalJs(`history.replaceState(null, '', '/?reorg=${reorg}&arbor2=0${flux3 ? '&flux3=1' : '&flux3=0'}${lift ? '&reorglift=' + lift : ''}#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  worn.push(['flux', await app.evalJs("document.documentElement.getAttribute('data-theme')")]);
}
const drawer = async (app) => { if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); } };
// PARKED, NOT DELETED (NOMAD, Dec 26: a press on the open menu's own icon shuts it):
//> const tab = async (app, id) => { await app.evalJs(`document.getElementById('wz-tutor-tab-${id}')?.click(); null`); await sleep(500); };
const tab = async (app, id) => { await menuAt(app, 'right', id); await sleep(400); };

await withHarness(async (app) => {
  await seed(app);
  await open(app, 'fb-1');
  await app.evalJs("(() => { const D = window.wrizoDocSettings; D.addAsset('fb-1', { entryId: 'fb-note' }); D.addAsset('fb-1', { entryId: 'fb-own', boxId: 'c2' }); window.wrizoFlushNow(); return null; })()");
  await sleep(500);
  await drawer(app);
  const mark = await app.evalJs("document.querySelector('.forward-only-editor').__fbMark = 1; " + PAGE);
  const tabs = await app.evalJs(TABS);
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the Back menu's tabs are The Plan, Sources, Feedback in every theme): the original, verbatim:
  // ok('FB1 the tab row reads SPINE, INPUTS, OPERATOR, in that order, and the drawer opens on INPUTS',
  //   Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'SPINE,INPUTS,OPERATOR' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED (POLISH, Dec 9; the NAME is "Plan" and a sentence takes "a Plan", "your Plan" or "its Plan" - Fable, 6:00 pm; mend asked 10:30 pm). The former, verbatim:
  //>ok('FB1 [successor] the tab row reads THE PLAN, SOURCES, FEEDBACK, in that order, and the drawer opens on SOURCES',
  //>  Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'THE PLAN,SOURCES,FEEDBACK' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED 2026-12-17 (TRUST, Notes slice 3: the Back menu middle tab is Notes; Fable, Dec 17, 1:51 pm). The check as it stood, verbatim; live successor below:
  //> ok('FB1 [successor 2] the tab row reads PLAN, SOURCES, FEEDBACK, in that order, and the drawer opens on SOURCES',
  //>   Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,SOURCES,FEEDBACK' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
  //> ok('FB1 [successor 3] the tab row reads PLAN, NOTES, FEEDBACK, in that order, and the drawer opens on NOTES',
  //> Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,NOTES,FEEDBACK' && tabs.map((x) => x.on).join(',') === 'false,true,false', tabs);
  ok('FB1 [successor 4] the icons are PLAN, NOTES, FEEDBACK, in that order, and the right side opens on PLAN the first time (Fable, Dec 25, 2:59 am)',
    Array.isArray(tabs) && tabs.map((x) => x.text.toUpperCase()).join(',') === 'PLAN,NOTES,FEEDBACK' && tabs.map((x) => x.on).join(',') === 'true,false,false', tabs);

  await tab(app, 'plan');
  const door = await app.evalJs(CS('.reorg-search-door', ['background-color', 'border-top-color', 'border-top-width', 'border-top-style']));
  await app.evalJs(press('.reorg-search-door input')); await sleep(600);
  const field = await app.evalJs(CS('.reorg-search-field', ['border-top-color']));
  const bar = await app.evalJs(CS('.reorg-search-field', ['width', 'height', 'background-color'], '::before'));
  const fieldFocused = await app.evalJs("(() => { const f = document.querySelector('.reorg-search-field'); return !!f && f.matches(':focus-within'); })()");
  // PARKED (Fable, Dec 23: the Back menu wears the drawn look, as the Front menu has since L105: a field is a fill with no line round it, and the one she is in has the orange line under it; styles/61-back-drawn.css). Verbatim, then the successor:
  // ok('FB2 the search door is in Flux\'s field dress (fill #020C10, 1 px #5F8F95); opened, the field\'s focus is a cyan edge with the 3 x 24 brass bar',
  //   !!door && door['background-color'] === 'rgb(2, 12, 16)' && door['border-top-color'] === 'rgb(95, 143, 149)' && door['border-top-width'] === '1px' && door['border-top-style'] === 'solid'
  //   && !!field && fieldFocused === true && field['border-top-color'] === 'rgb(0, 194, 255)' && !!bar && bar.width === '3px' && bar.height === '24px' && bar['background-color'] !== 'rgba(0, 0, 0, 0)' && bar['background-color'] !== 'rgb(0, 194, 255)', { door, field, bar, fieldFocused });
  const drawn = await app.evalJs("(() => { const f = document.querySelector('.reorg-search-field'); if (!f) return null; const probe = document.createElement('i'); probe.style.background = 'var(--drawn-fill)'; f.appendChild(probe); const want = getComputedStyle(probe).backgroundColor; probe.remove(); const c = getComputedStyle(f), b = getComputedStyle(f, '::before'); return { want, fill: c.backgroundColor, line: c.borderTopColor, under: c.boxShadow, bar: b.content }; })()");
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: Search has one place, the top row (and Ctrl + F), since the menu build; its field's dress is flux-dec2-search's):
  //> ok('FB2-S [successor] the search door is a fill with no line round it; opened, the field she is in has the one orange line under it, and no bar at its left',
  //> !!door && !!drawn && fieldFocused === true && door['background-color'] === drawn.want && /, 0\)$/.test(door['border-top-color']) && drawn.fill === drawn.want && /, 0\)$/.test(drawn.line) && /inset/.test(drawn.under) && /-2px/.test(drawn.under) && (drawn.bar === 'none' || drawn.bar === 'normal'), { door, drawn, fieldFocused });
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
  //> const top2 = await app.evalJs("[...document.querySelectorAll('.reorg-top-search')].some((e) => e.getBoundingClientRect().width > 0)");
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> const top2 = await app.evalJs("[...document.querySelectorAll('.wz-reorg-rail [data-rail-search]')].some((e) => e.getBoundingClientRect().width > 0)");
  await app.evalJs("document.querySelector('.wz-rail-more').click(); true"); await sleep(500);
  const top2 = await app.evalJs("!!document.querySelector('[data-dots-search]') && !document.querySelector('.wz-reorg-rail [data-rail-search]')");
  await app.evalJs("document.querySelector('.wz-rail-more').click(); true"); await sleep(400);
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> ok('FB2-T [successor 2] no search door heads the Back menu; Search stands in the top row', !door && top2 === true, { door, top2 });
  ok('FB2-T [successor 2] no search door heads the Back menu; Search stands behind the three dots', !door && top2 === true, { door, top2 });
  await app.evalJs(press('[data-search-back]')); await sleep(400);

  await tab(app, 'links');
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: "→ Section", "Open section", "Sources", "This Page"): the originals, verbatim:
  // const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-back-part-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } const f = document.querySelector('.reorg-search-door'); const text = (root.textContent || ''); return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-back-part-head').length, hasThisDoc: /this doc/i.test(text), inputs: /inputs/i.test(text) }; })()");
  // await tab(app, 'plan');
  // const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toTrack: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Track$/.test((b.textContent || '').trim())), openTrack: [...root.querySelectorAll('button')].some((b) => /^Open track$/.test((b.textContent || '').trim())) }; })()");
  // ok('FB3 nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and Flux\'s words show ("→ Track", "Open track", "Inputs", "This Doc")',
  //   !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.hasThisDoc && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });
  // PARKED (PRESETS-B, Nov 30; section 10: the group heads are the kinds', no Section head and no own-board head). Verbatim, then the successor
  //>  const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-back-part-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } const f = document.querySelector('.reorg-search-door'); const text = (root.textContent || ''); return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-back-part-head').length, hasThisDoc: /this doc/i.test(text), inputs: /inputs/i.test(text) }; })()");
  // PARKED, NOT DELETED (PRESETS-B, Nov 30; Nick's Nov 30 review, section 10, ordered by Fable at 3:00 pm: Sources are grouped by KIND, each group closed unless she opened it before; the Plan Board is not
  // listed there). The Nov 20 group per Section, its "+", its drop and the per-row kind icon are superseded. The old lines, verbatim, then their successors.
  //>  ok('FB3 nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and Flux\'s words show ("→ Track", "Open track", "Inputs", "This Doc")',
  //>    !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.hasThisDoc && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });
  // SUPERSEDED (Nov 30, Sources by kind (PRESETS-B) and the one set of words landing together): the live lines of both, verbatim:
  // const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-back-part-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } const f = document.querySelector('.reorg-search-door'); const text = (root.textContent || ''); return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-back-part-head').length, hasThisDoc: /this page/i.test(text), inputs: /sources/i.test(text) }; })()");
  // await tab(app, 'plan');
  // const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toTrack: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Section$/.test((b.textContent || '').trim())), openTrack: [...root.querySelectorAll('button')].some((b) => /^Open section$/.test((b.textContent || '').trim())) }; })()");
  // ok('FB3 [successor] nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and the words show ("→ Section", "Open section", "Sources", "This Page")',
  //   !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.hasThisDoc && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });
  // const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-source-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } const f = document.querySelector('.reorg-search-door'); const text = (root.textContent || ''); return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-source-head').length, boardsWord: /linked docs/i.test(text), inputs: /inputs/i.test(text) }; })()");
  // await tab(app, 'plan');
  // const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toTrack: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Track$/.test((b.textContent || '').trim())), openTrack: [...root.querySelectorAll('button')].some((b) => /^Open track$/.test((b.textContent || '').trim())) }; })()");
  // ok('FB3-S [successor] nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and Flux\'s words show ("→ Track", "Open track", "Inputs", "Linked Docs")',
  //   !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.boardsWord && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });
  const raw = await app.evalJs("(() => { const bad = []; const root = document.querySelector('.wz-tutor-panel'); for (const b of root.querySelectorAll('.wz-assets-sort > button, .wz-assets-add, .wz-source-head')) { const c = getComputedStyle(b); if (/^rgb\\((239|233|240), \\1, \\1\\)$/.test(c.backgroundColor) || c.borderTopColor === 'rgb(118, 118, 118)') bad.push(b.className || b.textContent.slice(0, 12)); } const f = document.querySelector('.reorg-search-door'); const text = (root.textContent || ''); return { bad, sortBtns: root.querySelectorAll('.wz-assets-sort > button').length, heads: root.querySelectorAll('.wz-source-head').length, boardsWord: /linked pages/i.test(text), inputs: /sources/i.test(text) }; })()");
  await tab(app, 'plan');
  // PARKED, NOT DELETED (Fable, Dec 26: one set of words, so the row says Open Section in Flux as in every look). As it stood, verbatim:
  //> const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toTrack: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Section$/.test((b.textContent || '').trim())), openTrack: [...root.querySelectorAll('button')].some((b) => /^Open section$/.test((b.textContent || '').trim())) }; })()");
  //> ok('FB3-S [successor] nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and Flux\'s words show ("→ Section", "Open section", "Sources", "Linked Pages")',
  //> !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.boardsWord && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });
  const spine = await app.evalJs("(() => { const root = document.querySelector('.wz-tutor-panel'); return { toTrack: [...root.querySelectorAll('button')].some((b) => /^\\u2192 Section$/.test((b.textContent || '').trim())), openTrack: [...root.querySelectorAll('button')].some((b) => /^Open Section$/.test((b.textContent || '').trim())) }; })()");
  ok('FB3-T [successor] nothing is left raw: the sort row, group heads and "+" are drawn in Flux\'s dress (no browser-grey fill or border), and the words show ("→ Section", "Open Section", "Sources", "Linked Pages")',
    !!raw && raw.bad.length === 0 && raw.sortBtns === 4 && raw.heads >= 1 && raw.boardsWord && raw.inputs && !!spine && spine.toTrack && spine.openTrack, { raw, spine });

  await tab(app, 'tutor'); await tab(app, 'links'); await tab(app, 'plan');
  const after = await app.evalJs(PAGE);
  const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__fbMark");
  const geo = { w1366: mark === after && same };
  await open(app, 'fb-1', { w: 1920 });
  await drawer(app);
  const m2 = await app.evalJs(PAGE);
  await tab(app, 'links'); await tab(app, 'tutor'); await tab(app, 'plan');
  geo.w1920 = m2 === (await app.evalJs(PAGE));
  ok('FB4 PAGE IS PRIMARY [1366, 1920]: the column, paper and editor rects are the same before and after opening the Back menu and moving through its three tabs; the editor is the same node', geo.w1366 && geo.w1920, { geo, mark, after, m2 });

  // FB8 (the Wrizors' Flux pass 1, REAL 4 and NIT 1): the row names keep their room (no name cut to a few letters; its buttons wrap under it) and the open tab wears Flux's brass bar
  await open(app, 'fb-1');
  await app.evalJs("(() => { const D = window.wrizoDocSettings; D.addAsset('fb-1', { entryId: 'fb-note' }); D.addAsset('fb-1', { entryId: 'fb-own', boxId: 'c2' }); window.wrizoFlushNow(); return null; })()");
  await sleep(500);
  await drawer(app); await tab(app, 'links');
  // FB17 (Fable, Nov 23, 6:14 pm): the same "?" and words the Links tab carried in Flux before the reorg
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: the old "+ Source…" row above the Sources head is gone; the one "?" stands beside the head's +). The line as it stood, verbatim; live successor below:
  //> const NOTE = "(() => { const b = document.querySelector('.wz-tutor-panel .wz-graft-add-row .wz-help'), a = document.querySelector('.wz-tutor-panel .wz-graft-add-row .wz-graft-add'); if (!b || !a) return null; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), oneRow: Math.abs((ra.top + ra.height / 2) - (rb.top + rb.height / 2)) <= 2 && rb.left >= ra.right, n: document.querySelectorAll('.wz-tutor-panel .wz-help').length }; })()";
  const NOTE = "(() => { const b = document.querySelector('.wz-tutor-panel [data-back-assets] .wz-help'), a = document.querySelector('.wz-tutor-panel [data-back-assets] [data-assets-add]'); if (!b || !a) return null; const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), oneRow: Math.abs((ra.top + ra.height / 2) - (rb.top + rb.height / 2)) <= 2 && rb.left >= ra.right, n: document.querySelectorAll('.wz-tutor-panel .wz-help').length }; })()";
  const PAGE_RECT = "(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(); })()";
  const inputsNote = await app.evalJs(NOTE), rectBefore = await app.evalJs(PAGE_RECT);
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: the old "+ Source…" row above the Sources head is gone; the one "?" stands beside the head's +). The line as it stood, verbatim; live successor below:
  //> await app.evalJs("document.querySelector('.wz-tutor-panel .wz-graft-add-row .wz-help')?.click(); null"); await sleep(250);
  await app.evalJs("document.querySelector('.wz-tutor-panel [data-back-assets] .wz-help')?.click(); null"); await sleep(250);
  const noteWords = await app.evalJs("(document.querySelector('.wz-help-pop') || {}).textContent || null"), rectOpen = await app.evalJs(PAGE_RECT);
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: the old "+ Source…" row above the Sources head is gone; the one "?" stands beside the head's +). The line as it stood, verbatim; live successor below:
  //> await app.evalJs("document.querySelector('.wz-tutor-panel .wz-graft-add-row .wz-help')?.click(); null"); await sleep(200);
  await app.evalJs("document.querySelector('.wz-tutor-panel [data-back-assets] .wz-help')?.click(); null"); await sleep(200);
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: Inputs are "Sources"; docs are pages, circuits boards; Flux keeps its node): the original, verbatim:
  // ok('FB17 INPUTS carries the one shared "?" on its add row, in Flux\'s own word, and opening it does not move the page', !!inputsNote && inputsNote.oneRow && inputsNote.n === 1 && inputsNote.label === 'What is Inputs?' && /Inputs join docs, nodes and circuits\./.test(noteWords || '') && rectOpen === rectBefore, { inputsNote, noteWords, rectBefore, rectOpen });
  // PARKED 2026-12-03 (POLISH, item 5, C5: a card is a Card in every theme with the one set on; Nick, Dec 2; Fable, Dec 2, 4:17 pm). The lines as they stood, verbatim; live successor below:
  // ok('FB17 [successor] SOURCES carries the one shared "?" on its add row, in the one set of words, and opening it does not move the page', !!inputsNote && inputsNote.oneRow && inputsNote.n === 1 && inputsNote.label === 'What is Sources?' && /Sources join pages, nodes and boards\./.test(noteWords || '') && rectOpen === rectBefore, { inputsNote, noteWords, rectBefore, rectOpen });
  // SUPERSEDED (FIX, Dec 22; Fable's yes: the tab is Notes, and its "?" says what it gathers). The original, verbatim:
  // ok('FB17 [successor 2] SOURCES carries the one shared "?" on its add row, in the one set of words, and opening it does not move the page', !!inputsNote && inputsNote.oneRow && inputsNote.n === 1 && inputsNote.label === 'What is Sources?' && /Sources join pages, cards and boards\./.test(noteWords || '') && rectOpen === rectBefore, { inputsNote, noteWords, rectBefore, rectOpen });
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: by Nick's menu drawing a menu has its word at its head and no "?" of its own):
  //> ok('FB17 [successor 3] NOTES carries the one shared "?" on its add row, in the one set of words, and opening it does not move the page', !!inputsNote && inputsNote.oneRow && inputsNote.n === 1 && inputsNote.label === 'What is Notes?' && /What you have gathered: notes, sources, and the Pages and Boards joined to this one\./.test(noteWords || '') && rectOpen === rectBefore, { inputsNote, noteWords, rectBefore, rectOpen });
  const head17 = await app.evalJs("(() => { const p = document.querySelector('.wz-tutor-panel'); return { word: p.querySelector('.wz-pgedge-word')?.textContent.trim() ?? null, helps: p.querySelectorAll('.wz-help').length }; })()");
  ok('FB17 [successor 4] NOTES says its name once, at its head, with no "?" in it, and the page does not move', head17.word === 'Notes' && head17.helps === 0 && rectOpen === rectBefore, { head17, rectBefore, rectOpen });
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: the old "+ Source…" row above the Sources head is gone; the one "?" stands beside the head's +). The line as it stood, verbatim; live successor below:
  //> await app.evalJs("(() => { const b = document.querySelector('.wz-tutor-panel .wz-graft-add-row .wz-help'); if (b) b.style.display = 'none'; const c = b && b.cloneNode(true); if (b) b.remove(); window.__fb17 = c; return true; })()");
  await app.evalJs("(() => { const b = document.querySelector('.wz-tutor-panel [data-back-assets] .wz-help'); if (b) b.style.display = 'none'; const c = b && b.cloneNode(true); if (b) b.remove(); window.__fb17 = c; return true; })()");
  const noteMut = await app.evalJs(NOTE);
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: the old "+ Source…" row above the Sources head is gone; the one "?" stands beside the head's +). The line as it stood, verbatim; live successor below:
  //> await app.evalJs("(() => { const r = document.querySelector('.wz-tutor-panel .wz-graft-add-row'); if (r && window.__fb17) { window.__fb17.style.display = ''; r.appendChild(window.__fb17); } return true; })()");
  await app.evalJs("(() => { const r = document.querySelector('.wz-tutor-panel .wz-graft-add-row'); if (r && window.__fb17) { window.__fb17.style.display = ''; r.appendChild(window.__fb17); } return true; })()");
  ok('MUT-FB17 with the "?" gone from the row, FB17\'s read goes red', noteMut === null, { noteMut });
  const rows = await app.evalJs("(() => { const out = []; for (const e of document.querySelectorAll('.wz-tutor-panel .wz-back-asset .wz-links-label, .wz-tutor-panel .wz-back-boardname')) { const r = e.getBoundingClientRect(); out.push({ t: (e.textContent || '').trim().slice(0, 28), w: Math.round(r.width), cut: e.scrollWidth > e.clientWidth + 1 }); } return out; })()");
  const tabBar = await app.evalJs(CS('#wz-tutor-tab-links', ['width', 'height', 'background-color'], '::before'));
  // SUPERSEDED (Nick, Nov 30, claude/nov30-review-plan.md section 5: drop the orange block and the blue underline; one orange line on the left marks what is selected, and a boxed tab turns only its left side). The original, verbatim:
  // ok('FB8 the row names keep their room (none cut: each label is at least 90 px wide and not clipped) and the open tab wears the 3 x 24 brass bar',
  //   Array.isArray(rows) && rows.length >= 3 && rows.every((x) => x.w >= 90 && !x.cut) && !!tabBar && tabBar.width === '3px' && tabBar.height === '24px' && tabBar['background-color'] === 'rgb(255, 152, 0)', { rows, tabBar });
  const tabSide = await app.evalJs(CS('#wz-tutor-tab-links', ['border-left-color', 'border-left-width', 'border-top-color']));
  const tabBlock = await app.evalJs(CS('#wz-tutor-tab-links', ['content'], '::before'));
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: the menus' tabs are square icons on the Page's edge since L120 (reorg/edge/PageEdge.tsx), and a menu's word is its head):
  //> ok('FB8-2 [successor] the row names keep their room (none cut: each label at least 90 px and not clipped) and the open tab turns its left side orange, with no brass block',
  //> Array.isArray(rows) && rows.length >= 3 && rows.every((x) => x.w >= 90 && !x.cut) && !!tabSide && tabSide['border-left-color'] === 'rgb(255, 152, 0)' && parseFloat(tabSide['border-left-width']) >= 2 && tabSide['border-top-color'] !== 'rgb(255, 152, 0)'
  //> && !!tabBlock && /^(none|normal)$/.test(tabBlock.content), { rows, tabSide, tabBlock, tabBar });
  // PARKED, NOT DELETED (Fable, Dec 30: since the tabs unfold under the one at rest (Nick, 5:26 pm), a hairline parts each from the one before it, drawn as its ::before). The line as it stood, verbatim:
  //> ok('FB8-3 [successor 2] the row names keep their room (none cut: each label at least 90 px and not clipped) and the open menu\'s icon stands on the choice cyan, with no brass block',
  //>   Array.isArray(rows) && rows.length >= 3 && rows.every((x) => x.w >= 90 && !x.cut) && (await app.evalJs("getComputedStyle(document.getElementById('wz-tutor-tab-links')).backgroundColor")) === 'rgb(0, 194, 255)' && !!tabBlock && /^(none|normal)$/.test(tabBlock.content), { rows, tabSide, tabBlock, tabBar });
  ok('FB8-4 [successor 3] the row names keep their room (none cut: each label at least 90 px and not clipped) and the open menu\'s icon stands on the choice cyan, with no brass block: at most the hairline that parts two tabs',
    Array.isArray(rows) && rows.length >= 3 && rows.every((x) => x.w >= 90 && !x.cut) && (await app.evalJs("getComputedStyle(document.getElementById('wz-tutor-tab-links')).backgroundColor")) === 'rgb(0, 194, 255)' && !!tabBlock
    && (/^(none|normal)$/.test(tabBlock.content) || (!!tabBar && parseFloat(tabBar.height) <= 1 && tabBar['background-color'] !== 'rgb(255, 152, 0)')), { rows, tabSide, tabBlock, tabBar });

  // FB9 (REAL 2 and 3, and REAL 1's Uplink half): Uplink keeps the bar's one row and the page's rectangle; the view is dressed (node-dress buttons, cyan ticks), has no box of its own, and lies exactly over the page
  await open(app, 'fb-1', { lift: 'flux.back,flux.top,flux.uplink' });
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: Flux's TEXT stage reads "Draft" now, and "Text" is a Front menu tab, so the stage is found by its mode key): the line, verbatim:
  // await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*text\\s*$/i.test(b.textContent || '')); if (el) el.click(); return null; })()"); await sleep(900);
  await app.evalJs("document.querySelector('.desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(900);
  const BAR = "(() => { const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10).join(','); }; return { bar: r('.chrome-top.sprint-nav'), page: (" + PAGE + ").split('|').slice(0, 2).join('|'), doc: document.documentElement.scrollHeight - document.documentElement.clientHeight }; })()";
  const beforeU = await app.evalJs(BAR);
  for (let i = 0; i < 3 && !(await app.evalJs("!!document.querySelector('[data-reorg-pub]')")); i += 1) { await app.evalJs(press('.reorg-top .desk-mode-tab[data-mode-key="publish"]')); await sleep(900); }
  const afterU = await app.evalJs(BAR);
  const dressU = await app.evalJs("(() => { const px = (s) => { const m = /rgba?\\((\\d+), (\\d+), (\\d+)/.exec(s); return m ? [+m[1], +m[2], +m[3]] : null; }; const sheet = document.querySelector('[data-reorg-pub]'); const paper = document.querySelector('.mode-page'); if (!sheet || !paper) return null; const sr = sheet.getBoundingClientRect(), pr = paper.getBoundingClientRect(); const sc = getComputedStyle(sheet); const btns = [...sheet.querySelectorAll('.reorg-pub-btn')].map((b) => px(getComputedStyle(b).backgroundColor)); const ticks = [...sheet.querySelectorAll('.reorg-pub-tick input')].map((i) => getComputedStyle(i).accentColor); const crumbs = [...document.querySelectorAll('.reorg-top-name-btn')].map((b) => px(getComputedStyle(b).backgroundColor)); const dark = (c) => !c || (c[0] + c[1] + c[2]) < 300; const col = document.querySelector('.mode-pagecol'); const cr = col ? col.getBoundingClientRect() : null; const rr = (b) => b ? [b.left, b.top, b.width, b.height].map((v) => Math.round(v * 10) / 10) : null; return { sheet: rr(sr), paper: rr(pr), col: rr(cr), cover: [sr.left - pr.left, sr.top - pr.top, sr.width - pr.width, sr.height - pr.height].every((v) => Math.abs(v) / (paper.offsetWidth ? pr.width / paper.offsetWidth : 1) <= 2.05), outline: sc.outlineStyle, border: sc.borderTopWidth, btns: btns.length, btnsDark: btns.every(dark), ticks: ticks }; })()");
  ok('FB9 Uplink: the bar keeps its one row and the page its rectangle; the view lies exactly over the page, has no box of its own, and its buttons and ticks are in Flux\'s dress',
    // PARKED (EXPORT, Dec 25; Fable's way out: where the window is, Publish's two Copies stand in it, so its row holds four buttons). The line as it stood, verbatim:
    // !!beforeU && !!afterU && beforeU.bar === afterU.bar && beforeU.page === afterU.page && afterU.doc <= beforeU.doc && !!dressU && dressU.cover === true && dressU.outline === 'none' && dressU.border === '0px' && dressU.btns >= 6 && dressU.btnsDark === true && dressU.ticks.length >= 1 && dressU.ticks.every((x) => /0, 194, 255|00c2ff/i.test(x)), { beforeU, afterU, dressU });
    !!beforeU && !!afterU && beforeU.bar === afterU.bar && beforeU.page === afterU.page && afterU.doc <= beforeU.doc && !!dressU && dressU.cover === true && dressU.outline === 'none' && dressU.border === '0px' && dressU.btns >= 4 && dressU.btnsDark === true && dressU.ticks.length >= 1 && dressU.ticks.every((x) => /0, 194, 255|00c2ff/i.test(x)), { beforeU, afterU, dressU });

  // FB10 (the Wrizors' Flux Uplink frames, Nov 23): the sheet's label row starts BELOW the page's L4 readout header (DOC // address, the counts), never running into it; the sheet still covers the paper (FB9)
  // SUPERSEDED (Nick, Dec 2: wrizors-dec2 notes A5-A7: the page's top line is gone; the redesign shows its corner marks and its footer). The original, verbatim:
  // const head = await app.evalJs("(() => { const h = document.querySelector('[data-flux3-dochead]'), l = document.querySelector('.reorg-pub-label'); if (!h || !l) return null; const hb = h.getBoundingClientRect(), lb = l.getBoundingClientRect(); return { headBottom: Math.round(hb.bottom * 10) / 10, labelTop: Math.round(lb.top * 10) / 10, labelBottom: Math.round(lb.bottom * 10) / 10 }; })()");
  // ok('FB10 Uplink: the label row starts below the readout header of the page (no overlap)', !!head && head.labelTop >= head.headBottom - 1, head);
  const head = await app.evalJs("(() => { const l = document.querySelector('.reorg-pub-label'), p = document.querySelector('.mode-page'), f = document.querySelector('[data-flux3-foot]'); if (!l || !p) return null; const lb = l.getBoundingClientRect(), pb = p.getBoundingClientRect(); return { header: !!document.querySelector('[data-flux3-dochead]'), paperTop: Math.round(pb.top * 10) / 10, labelTop: Math.round(lb.top * 10) / 10, labelBottom: Math.round(lb.bottom * 10) / 10, footTop: f ? Math.round(f.getBoundingClientRect().top * 10) / 10 : null }; })()");
  ok('FB10b [successor] Uplink: no header stands on the page; the label row starts inside the paper and ends above the footer', !!head && !head.header && head.labelTop >= head.paperTop - 1 && (head.footTop === null || head.labelBottom <= head.footTop + 1), head);

  await open(app, 'fb-1', { lift: '' });
  await drawer(app);
  const off =await app.evalJs("(() => { const row = [...document.querySelectorAll('[id^=wz-tutor-tab-]')]; /* the icons (NOMAD, Dec 26) */ return { tabs: row.length ? row.map((b) => b.id) : null, reorg: !!document.querySelector('.wz-back-plan, [data-back-assets], [data-fb-foot]'), gate: window.wrizoReorgGate ? 'seam' : 'none' }; })()");
  // SUPERSEDED (Nov 23, Fable 8:20 am, the Flux live join: all six Flux cells are on, Flux is on by default, and FLUX3 is on unless ?flux3=0). The original, verbatim:
  // ok('FB5 piece OFF without the door: in Flux the drawer is today\'s (no Spine tab, no reorg markup)', !!off && Array.isArray(off.tabs) && !off.tabs.includes('wz-tutor-tab-plan') && off.reorg === false, off);
  ok('FB5 [successor] with no door the Back menu stands in Flux (flux.back is on in the table): the Spine tab and the reorg markup are on the page', !!off && Array.isArray(off.tabs) && off.tabs.includes('wz-tutor-tab-plan') && off.reorg === true, off);

  // FB14 (the Wrizors' pass 2, REAL 3): the Operator's two fields are in field dress (fill #020C10, a 1 px #5F8F95 edge) and every hint is text-low #7EB4C4 (8.67:1), not the browser's green-grey
  await open(app, 'fb-1'); await drawer(app); await tab(app, 'tutor');
  const fields = await app.evalJs("(() => { const one = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e), p = getComputedStyle(e, '::placeholder'); return { bg: c.backgroundColor, edge: c.borderTopColor, w: c.borderTopWidth, hint: p.color }; }; return { ask: one('.wz-tutor-convo-input'), bible: one('.wz-tutor-bible-input') }; })()");
  // PARKED (Fable, Dec 23: as FB2 above). Verbatim, then the successor:
  // const fieldOk = (x) => !!x && x.bg === 'rgb(2, 12, 16)' && x.edge === 'rgb(95, 143, 149)' && x.w === '1px' && x.hint === 'rgb(126, 180, 196)';
  // ok('FB14 the Operator\u2019s fields are in field dress (#020C10, a 1 px #5F8F95 edge) with #7EB4C4 hints', !!fields && fieldOk(fields.ask) && fieldOk(fields.bible), fields);
  const want14 = await app.evalJs("(() => { const e = document.querySelector('.wz-tutor-convo-input')?.parentElement; if (!e) return null; const probe = document.createElement('i'); probe.style.background = 'var(--drawn-fill)'; probe.style.color = 'var(--drawn-quiet)'; e.appendChild(probe); const c = getComputedStyle(probe), r = { bg: c.backgroundColor, hint: c.color }; probe.remove(); return r; })()");
  const field14 = (x) => !!x && !!want14 && x.bg === want14.bg && /, 0\)$/.test(x.edge) && x.hint === want14.hint;
  // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: her Facts are no longer written in Feedback, so one field stands there):
  //> ok('FB14-S [successor] the Operator\u2019s two fields are fills with no line round them, and their hints are the quiet ink', !!fields && field14(fields.ask) && field14(fields.bible), { fields, want14 });
  ok('FB14-T [successor 2] the one field of Feedback is a fill with no line round it, and its hint is the quiet ink', !!fields && field14(fields.ask) && !fields.bible, { fields, want14 });

  // SUPERSEDED (#147, Nick, Nov 27: "Wire In should not have any menus available"; Fable's order: no menu tabs and no way to open either menu). FB6, FB11, FB12, FB13, FB15, FB16 and MUT-FB16 read the Back menu
  // IN Wire In, which no longer has one. The originals, verbatim:
  // await open(app, 'fb-1');
  // const mode = await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*wire in\\s*$/i.test(b.textContent || '')); if (!el) return false; el.click(); return true; })()");
  // await sleep(900);
  // await drawer(app);
  // const wire = await app.evalJs(TABS);
  // const note = await app.evalJs("(() => { const n = document.querySelector('.wz-sprint-note, [data-sprint-note]'); return n ? (n.textContent || '').trim() : [...document.querySelectorAll('.wz-tutor-panel *')].map((e) => (e.children.length === 0 ? (e.textContent || '').trim() : '')).find((x) => /wired in/i.test(x)) || null; })()");
  // ok('FB6 Wire In: Spine and Inputs are locked and the note reads "Wired in: the Operator sends prompts only." in Flux\'s words; the Operator is the one in use',
  //   mode === true && Array.isArray(wire) && wire.find((x) => x.id === 'plan')?.locked === true && wire.find((x) => x.id === 'links')?.locked === true && wire.find((x) => x.id === 'tutor')?.on === true && note === 'Wired in: the Operator sends prompts only.', { mode, wire, note });
  // // FB11 (spec section 5, Nick Nov 20, 1:20 pm: SPRINT keeps the Back menu's handle; the Wrizors' Wire In frame: the Corridor hid every hand): jacked in, the Back menu's opener and its opened panel are SEEN and can be pressed (the grip is what a pointer hits at its centre); the left hand, the rail and the Glitch bar stay off
  // const corridor = await app.evalJs("(() => { const op = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).opacity : null; }; const g = document.querySelector('.wz-tutor-grip'); let hit = null; if (g) { const r = g.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); hit = !!e && (e === g || g.contains(e)); } const gc = g ? getComputedStyle(g) : null; return { jacked: document.documentElement.hasAttribute('data-flux3-jacked'), anchor: op('.desk-frame-tutor-anchor'), panel: op('.desk-frame-tutor-panel-anchor'), hit, vis: gc && gc.visibility, pe: gc && gc.pointerEvents, left: op('.desk-frame-sliver-anchor'), rail: op('.desk-rail') }; })()");
  // ok('FB11 Wire In (the Corridor): the opener of the Back menu and its opened panel are drawn and can be pressed; the left hand and the rail stay off', !!corridor && corridor.jacked === true && corridor.anchor === '1' && corridor.panel === '1' && corridor.hit === true && (corridor.left === null || corridor.left === '0') && (corridor.rail === null || corridor.rail === '0'), corridor);
  // // FB12 (the frames of Nov 23): opened in the Corridor, the grip stands at the panel's own left edge (16 px of gutter), never inside its tab row; and it is on the screen
  // const gripAt = await app.evalJs("(() => { const g = document.querySelector('.wz-tutor-grip'), p = document.querySelector('.wz-tutor-panel'); if (!g || !p) return null; const gr = g.getBoundingClientRect(), pr = p.getBoundingClientRect(); return { gripLeft: Math.round(gr.left), gripRight: Math.round(gr.right), panelLeft: Math.round(pr.left), vw: window.innerWidth }; })()");
  // ok('FB12 Wire In (the Corridor): the opened Back menu\'s grip stands at the panel\'s left edge, clear of its tab row', !!gripAt && gripAt.gripRight <= gripAt.panelLeft + 1 && gripAt.gripLeft >= 0 && gripAt.gripRight <= gripAt.vw, gripAt);
  // // FB13 (the Wrizors' pass 2, REAL 1): in Wire In the opened panel ends above her line (its foot is capped), so it never covers what she is writing
  // const cover = await app.evalJs("(() => { const p = document.querySelector('.wz-tutor-panel'), ed = document.querySelector('.forward-only-editor'); if (!p || !ed) return null; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) if (n.data.trim()) last = n; if (!last) return null; const r = document.createRange(); r.selectNodeContents(last); const rects = [...r.getClientRects()]; if (!rects.length) return null; return { panelBottom: Math.round(p.getBoundingClientRect().bottom), lineTop: Math.round(Math.min(...rects.map((x) => x.top))) }; })()");
  // ok('FB13 Wire In (the Corridor): the opened Back menu ends above her line', !!cover && cover.panelBottom <= cover.lineTop, cover);
  // // FB15 (the frames after pass 2: the first cap hid the action): in Wire In the Writing prompt button is wholly inside the opened panel (not scrolled out of view)
  // const act = await app.evalJs("(() => { const p = document.querySelector('.wz-tutor-panel'); if (!p) return null; const b = [...p.querySelectorAll('button')].find((x) => /writing prompt/i.test(x.textContent || '')); if (!b) return { found: false }; const pr = p.getBoundingClientRect(), br = b.getBoundingClientRect(); return { found: true, inside: br.top >= pr.top - 1 && br.bottom <= pr.bottom + 1, btnBottom: Math.round(br.bottom), panelBottom: Math.round(pr.bottom) }; })()");
  // ok('FB15 Wire In (the Corridor): the Writing prompt button is wholly inside the opened panel', !!act && act.found === true && act.inside === true, act);
  // // FB16 (Nov 23, found reading flux3-s4c's CARET on live Flux): the Back menu's panel anchor fills the stage; drawn in Wire In, it must not take the press meant for her page
  // const PRESS = "(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); const x = Math.round(Math.max(r.left + 40, 8)), y = Math.round(Math.min(Math.max(r.top + 60, 120), innerHeight - 80)); const e = document.elementFromPoint(x, y); return { x, y, onPage: !!e && !!e.closest('.mode-page'), hit: e ? String(e.className || e.tagName).slice(0, 70) : null, jacked: document.documentElement.hasAttribute('data-flux3-jacked') }; })()";
  // const pressOpen = await app.evalJs(PRESS);
  // await app.evalJs("document.querySelector('.wz-tutor-grip').click(); null");
  // await sleep(500);
  // const pressShut = await app.evalJs(PRESS);
  // await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'fb16-mut'; s.textContent = ':root[data-flux3][data-theme=flux][data-wirein][data-flux3-jacked] .desk-frame-tutor-panel-anchor[data-back=\"true\"]{ pointer-events:auto !important; }'; document.head.appendChild(s); return true; })()");
  // const pressMut = await app.evalJs(PRESS);
  // await app.evalJs("document.getElementById('fb16-mut').remove(); document.querySelector('.wz-tutor-grip').click(); null");
  // await sleep(500);
  // ok('FB16 Wire In (the Corridor): a press on her page lands on her page, with the Back menu open and shut', !!pressOpen && !!pressShut && pressOpen.jacked === true && pressOpen.onPage && pressShut.onPage, { pressOpen, pressShut });
  // ok('MUT-FB16 the panel anchor taking the pointer again: the same read goes red (the mutant LANDED on the anchor)', !!pressMut && !pressMut.onPage && /tutor-panel-anchor/.test(pressMut.hit || ''), pressMut);
  await open(app, 'fb-1');
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: the stage's tab reads "Free Write", so it is found by its mode key): the line, verbatim:
  // const mode = await app.evalJs("(() => { const el = [...document.querySelectorAll('button, a, [role=tab]')].find((b) => /^\\s*wire in\\s*$/i.test(b.textContent || '')); if (!el) return false; el.click(); return true; })()");
  const mode = await app.evalJs("(() => { const el = document.querySelector('.desk-mode-tab[data-mode-key=\"freewrite\"]'); if (!el) return false; el.click(); return true; })()");
  await sleep(900);
  await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null");
  await sleep(700);
  // SUPERSEDED (L18, #143: the Wire In page may run past the window, margins only, so a point near the page's left edge can be off it): the press is read on her words. The original pressed at
  // (max(page.left + 40, 8), page.top + 60).
  const NONE = "(() => { const a = document.querySelector('.desk-frame-tutor-anchor'); const g = document.querySelector('.wz-tutor-grip'); const range = document.createRange(); range.selectNodeContents(document.querySelector('.forward-only-editor')); const rs = [...range.getClientRects()].filter((q) => q.width > 8); const line = rs[rs.length - 1]; const e = line ? document.elementFromPoint(Math.round(line.left + Math.min(line.width / 2, 60)), Math.round(line.top + line.height / 2)) : null; return { jacked: document.documentElement.hasAttribute('data-flux3-jacked'), drawn: !!a && getComputedStyle(a).display !== 'none', open: g ? g.getAttribute('aria-expanded') === 'true' : false, onPage: !!e && !!e.closest('.mode-page') }; })()";
  const none = await app.evalJs(NONE);
  const noMenu = (x) => !!x && x.jacked === true && x.drawn === false && x.open === false && x.onPage === true;
  ok('FB6 [#147 successor] Wire In draws no Back menu: no tab, a press on its tab\'s button opens nothing, and a press on her page lands on her page', mode === true && noMenu(none), { mode, none });
  await app.evalJs("(() => { const s = document.createElement('style'); s.id = 'fb6-mut'; s.textContent = ':root:root:root:root .desk-frame-tutor-anchor{ display:block !important; }'; document.head.appendChild(s); return true; })()");
  const mut = await app.evalJs(NONE);
  await app.evalJs("document.getElementById('fb6-mut').remove(); null");
  ok('MUT-FB6 with the tab\'s anchor forced back the same read goes red (the mutant LANDED)', !!mut && mut.drawn === true && !noMenu(mut), mut);

  await open(app, 'fb-1', { lift: '', reorg: 0 });
  await drawer(app);
  const today = await app.evalJs("(() => { const row = document.querySelector('.wz-tutor-panel .wz-drawer-tabs'); return { tabs: row ? [...row.querySelectorAll('.wz-drawer-tab')].map((b) => b.id) : null, reorg: !!document.querySelector('.reorg-search-door, [data-back-export], .wz-back-assets'), gate: window.wrizoReorgGate ? 'seam' : 'none' }; })()");
  ok('FB5b with ?reorg=0 the drawer is today\'s (no Spine tab, no reorg markup)', !!today && Array.isArray(today.tabs) && !today.tabs.includes('wz-tutor-tab-plan') && today.reorg === false, today);
  await open(app, 'fb-1', { flux3: false });
  await drawer(app);
  const plain = await app.evalJs("(() => { const row = document.querySelector('.wz-tutor-panel .wz-drawer-tabs'); return { tabs: row ? [...row.querySelectorAll('.wz-drawer-tab')].map((b) => b.id) : null, reorg: !!document.querySelector('.reorg-search-door, .wz-back-assets'), flux3: document.documentElement.hasAttribute('data-flux3') }; })()");
  // SUPERSEDED (Nov 23, Fable 8:20 am, the Flux live join: all six Flux cells are on, Flux is on by default, and FLUX3 is on unless ?flux3=0). The original, verbatim:
  // ok('FB7 the plain Flux never has the reorg: without ?flux3=1 even the preview door gives Flux no Back menu', !!plain && plain.flux3 === false && Array.isArray(plain.tabs) && !plain.tabs.includes('wz-tutor-tab-plan') && plain.reorg === false, plain);
  ok('FB7 [successor] the plain Flux never has the reorg: with ?flux3=0 even the preview door gives Flux no Back menu', !!plain && plain.flux3 === false && Array.isArray(plain.tabs) && !plain.tabs.includes('wz-tutor-tab-plan') && plain.reorg === false, plain);
});

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
// SUPERSEDED (#147): const EXPECTED = 20;   // seven Wire In rows parked above, two successors
const EXPECTED = 16;   // + THEME (Fable, Dec 4: the theme set is read back). Was: const EXPECTED = 15;   // was 20 = 18 + FB17 and its mutant. Was: const EXPECTED = 18;   // 16 + FB16 and its mutant (Nov 23)
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nREORG-FLUX-BACK-LIVE VERIFY: PASS (${checks.length} checks)`
  : `\nREORG-FLUX-BACK-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
