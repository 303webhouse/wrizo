// THE REORG'S FRONT MENU: its frame and the Parts list, read-only (POLISH; Fable's GO Nov 19 4:20 pm: plan steps 3.1 and 3.2, built to Cursor's
// prototype's frontMenu, docs/mockups/reorg/app.js, tabs TEXT · INK · PARTS). Machina only, behind ?reorg=1.
//
// Today's Tools drawer (the Sliver) is the Front menu. Its sections are regrouped, never added to or lost (reorg/frontTabs.ts reads
// store/drawerSet.ts): TEXT is today's text sections with Page setup moved in at its foot (from the rail's Pages pop-out, which the reorg's
// rail no longer has), INK is today's ink (Free Write with an instrument), PARTS is the Parts list (reorg/PartsList.tsx, on INK's seam
// reorg/partsSeam.ts). A Board keeps today's drawer. Switch off, or any other theme: the drawer is unchanged.
//
// The fixture is reorg-top-rail.mjs's (seeded through the app's own seams; WS_PLACE=1):
//   Grants / Budget, a set she made: three pages (Budget one, two, three) and a board; Top Drawer's app-made set: a page (a one-Part Doc) and
//   a screenplay; a loose page (Free Write, Unfiled)
//
// OFF   O0  the golden of main's switch-off drawer, open, is committed beside this file (reorg-front-menu-off-golden.json, captured by
//           reorg-front-menu-capture.mjs on main + this file), with the tree it came from
//       O1  [theme x surface] switch OFF, Arbor, Flux and Machina, open on a Draft Part, a Free Write page, a screenplay and a Board: the drawer
//           is main's DOM exactly
//       O2  [theme x surface] switch ON in Arbor and Flux: the same (Machina is held by F5: the switch changes Machina's words, Plan -> Board,
//           so its drawer cannot be main's bytes)
// FRAME F1  a Draft Part: the tabs read TEXT · PARTS (no INK: Draft has no instrument), TEXT selected
//       F2  a Free Write page: TEXT · INK · PARTS; INK IS the instrument (picking it puts the page in ink, leaving it puts it back in text)
//           [successor, Nov 20: SPRINT has no menus - with the switch on a Free Write page draws no Front menu, no tab, no pen; sprint-no-menus.mjs]
//       F3  [Draft Part, Free Write page, screenplay] TEXT holds exactly the sections the switch-off drawer holds on that surface, in order, then
//           Page setup at the foot (nothing added but Page setup, nothing lost)
//           [successor, Nov 20: Draft Part and screenplay only; the Free Write page has no Front menu with the switch on]
//       F5  a Board in Machina, switch ON, keeps today's drawer: no tab row, no Parts list, no Page setup, and the same section headings as
//           the switch-off drawer but for the reorg's own word for a board
//       F4  Page setup in the Front menu is today's zone and today's act: choosing Narrow margins writes that page's pageSettings.margins and
//           nothing else stored (its name, if any, kept)
// PARTS P1  on Budget two: PARTS lists Budget one, two, three in her order, each with its number and its words, Budget two marked as where she is
//       P2  a row opens that Part (the route is its page) and the list there marks it; nothing is stored by browsing
//       P3  a one-Part Doc lists one row, "Part 1", with its words
//       P4  the list follows a rename made in the top rail (the Part's stored name)
// PAGE  G1  [1366, 1920, 2000] the page's rect is the same with the Front menu closed and open on each tab; the editor is the same node
// WORDS W1  every word the Front menu adds comes from the lexicon
//
// CAPTURE (REORG_FRONT_MODE=capture, through reorg-front-menu-capture.mjs): prints main's switch-off drawer, one GOLDEN line per surface.
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-front-menu.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..', 'src');
const GOLDEN_FILE = path.join(HERE, 'reorg-front-menu-off-golden.json');
const GOLDEN_TW_FILE = path.join(HERE, 'reorg-front-menu-off-golden-tw.json');   // the successor golden (Nov 20): the switch-off drawer with Free Write = the Typewriter
const CAPTURE = process.env.REORG_FRONT_MODE === 'capture';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const O3 = [];   // the Format row's lists control on each surface that has one, read once and judged as ONE check at the foot
const THEMES = ['plateau', 'flux', 'machina'];
const SURFACES = { draft: 'tr-g-2', freewrite: 'tr-l-1', script: 'tr-top-s', board: 'tr-g-b' };

const PAGE = "(() => { const els = ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => document.querySelector(s)); if (!els[1] && !els[0]) return null; return els.map((p) => { if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((x) => Math.round(x * 10) / 10).join(','); }).join(' | '); })()";
const COLLECTIONS = "(() => { const out = {}; for (const k of ['writer-studio-projects', 'writer-studio-story-plans', 'writer-studio-sessions', 'writer-studio-drafts', 'writer-studio-journal-entries', 'writer-studio-drawers']) { if (localStorage.getItem(k) == null) continue; try { out[k] = JSON.parse(localStorage.getItem(k)); } catch { out[k] = localStorage.getItem(k); } } return out; })()";
function diffStores(a, b) {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (JSON.stringify(x) === JSON.stringify(y)) continue;
    if (!Array.isArray(x) || !Array.isArray(y)) { out.push([k, '*', ['(whole value)']]); continue; }
    const mx = new Map(x.map((r) => [r && r.id, r])), my = new Map(y.map((r) => [r && r.id, r]));
    for (const id of new Set([...mx.keys(), ...my.keys()])) {
      const r1 = mx.get(id), r2 = my.get(id);
      if (JSON.stringify(r1) === JSON.stringify(r2)) continue;
      if (!r1 || !r2) { out.push([k, id, [r1 ? '(removed)' : '(added)']]); continue; }
      out.push([k, id, [...new Set([...Object.keys(r1), ...Object.keys(r2)])].filter((kk) => JSON.stringify(r1[kk]) !== JSON.stringify(r2[kk]))]);
    }
  }
  return out;
}

// a write to a page in a set also stamps that set's resume pointer (F1, persistence/journal.ts stampPageActivity, on every page write): the
// page's record, plus at most that one set's lastActivityAt / lastActivePageId pointing at this page, nothing else
const onlyPageChanged = (d, after, pageId, keys) => {
  const page = d.filter((x) => x[0] === 'writer-studio-journal-entries');
  const rest = d.filter((x) => x[0] !== 'writer-studio-journal-entries');
  const entry = (after['writer-studio-journal-entries'] || []).find((e) => e.id === pageId);
  const set = entry && entry.projectId ? (after['writer-studio-projects'] || []).find((p) => p.id === entry.projectId) : null;
  return page.length === 1 && page[0][1] === pageId && page[0][2].every((k) => keys.includes(k) || k === 'updatedAt')
    && rest.every((x) => x[0] === 'writer-studio-projects' && !!set && x[1] === set.id && x[2].every((k) => ['updatedAt', 'lastActivityAt', 'lastActivePageId'].includes(k)) && set.lastActivePageId === pageId);
};

let ids = null;
async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  const top = await app.evalJs("(() => { const d = JSON.parse(localStorage.getItem('writer-studio-drawers')).find((x) => /^top-drawer-/.test(x.id)); const p = JSON.parse(localStorage.getItem('writer-studio-projects')).find((x) => x.drawerId === d.id); return { drawer: d.id, set: p && p.id }; })()");
  const made = await app.evalJs(`(() => {
    const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + id.length % 10 + '.000Z', source: 'page', ...extra });
    const grants = W.wrizoCreateDrawer('Grants');
    const budget = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(budget.id, grants.id);
    page('tr-top-1', 'Notes on the ledgers', { origin: 'project', projectId: ${q(top.set)}, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'tr-top-s', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: 'tr-top-s-h', heading: { id: 'tr-top-s-h', t: 'scene', text: '' }, body: [] }] }, createdAt: '2026-04-01T00:00:02.000Z', origin: 'project', projectId: ${q(top.set)}, orderIndex: 1, source: null });
    page('tr-g-1', 'Budget one has four words', { origin: 'project', projectId: budget.id, orderIndex: 0 });
    page('tr-g-2', 'Budget two', { origin: 'project', projectId: budget.id, orderIndex: 1 });
    page('tr-g-3', 'Budget three is here', { origin: 'project', projectId: budget.id, orderIndex: 2 });
    page('tr-g-b', 'Budget board', { origin: 'project', projectId: budget.id, pageType: 'board', boxes: [] });
    page('tr-l-1', 'A loose page', { origin: 'loose' });
    localStorage.setItem('wrizo-mode-page-tr-l-1', 'journal');   // B2: a page with a row and no saved stage now opens in Draft; this file reads Free Write, so it is saved, as her own choice would be
    W.wrizoFlushNow();
    return { grants: grants.id, budget: budget.id };
  })()`);
  ids = { topDrawer: top.drawer, topSet: top.set, ...made };
}

async function open(app, theme, reorg, id, w = 1366) {
  await app.emulateDpr(1, w, 768);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own address carries the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0' : '/?arbor2=0'}#/page/${id}'); null`);
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone. F3 and F4 read the old Text tab's sections and the Page setup drawn open at its foot (the new tab's Page Setup: TV8, TV20, front-setup-whole-dec4). It opens with ?textv2=0 now, the way back, where that tab is still drawn; its checks are unchanged, and the new tab's own are in text-v2-dec13.mjs). The line as it stood, verbatim:
// await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0&flux3=0' : '/?arbor2=0&flux3=0'}#/page/${id}'); null`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The address.) As it stood, verbatim:
//   await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0&flux3=0&textv2=0' : '/?arbor2=0&flux3=0&textv2=0'}#/page/${id}'); null`);
  await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0&flux3=0' : '/?arbor2=0&flux3=0'}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.desk-frame-strip')", { label: `the surface ${id}`, timeout: 15000 }).catch(() => {});
  await sleep(900);
}
async function openDrawer(app) {
  const already = await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'");
  if (!already) await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null");
  await app.waitFor("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'", { label: 'the drawer open', timeout: 4000 }).catch(() => {});
  await sleep(600);
}
const NORM = () => `(() => { const ids = ${q(ids)}; return (h) => { let s = h || ''; for (const [k, v] of Object.entries(ids)) if (v) s = s.split(v).join('{' + k + '}'); const seen = new Map(); return s.replace(/:r[0-9a-z]+:/g, (m) => { if (!seen.has(m)) seen.set(m, ':useid' + (seen.size + 1) + ':'); return seen.get(m); }); }; })()`;
// SUPERSEDED (Fable, Dec 24; MOBILE-B's mend of Dec 23, machina2/drawerEdge.ts): the width of the drawer's own scroll strip (--machina2-drawer-gl) is written on the drawer's panel now, not on <html>, so the panel carries a style of its own that the goldens cannot have. It is no
// part of what is drawn in it: that one property is taken off before the drawer is read, and nothing else. The line as it stood, verbatim:
// const DRAWER = () => `${NORM()}(document.querySelector('.wz-sliver')?.outerHTML ?? null)`;
const DRAWER = () => `${NORM()}((() => { const d = document.querySelector('.wz-sliver'); if (!d) return null; const c = d.cloneNode(true); for (const e of [c, ...c.querySelectorAll('[style*="-gl:"]')]) { for (const p of [...e.style]) if (/^--.*-gl$/.test(p)) e.style.removeProperty(p); if (!e.getAttribute('style')) e.removeAttribute('style'); } return c.outerHTML; })())`;
const TABS = "[...document.querySelectorAll('.wz-sliver [role=\"tab\"]')].map((b) => ({ id: (b.id || '').replace('wz-sliver-tab-', ''), word: (b.textContent || '').trim(), on: b.getAttribute('aria-selected') === 'true' }))";
// the drawer's sections by their headings (the same reading in both switch states), and whether Page setup is there
const SECTIONS = "(() => { const body = document.querySelector('.wz-sliver .wz-sliver-body'); if (!body) return null; return [...body.querySelectorAll(':scope > .wz-sliver-section, :scope > div > .wz-sliver-section')].map((s) => (s.querySelector('.wz-sliver-h')?.textContent || s.className).trim()); })()";
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. Page setup is not drawn until its icon is pressed.) As it stood, verbatim:
// const SETUP = "!!document.querySelector('.wz-sliver .wz-page-setup')";
const SETUP = "!!document.querySelector('.wz-sliver .wz-page-setup')";
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is a fold on the Text tab, no foot icon). As it stood, verbatim:
// const SETUP_ICON = "!!document.querySelector('.wz-sliver-instruments [data-v2-setup]') && !document.querySelector('.wz-sliver .wz-page-setup')";   // Page Setup is the foot's icon, shut until pressed
const SETUP_ICON = "!document.querySelector('.wz-sliver [data-v2-setup]') && !!document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"][aria-expanded=\"false\"]') && ![...document.querySelectorAll('.wz-sliver .wz-page-setup')].some((z) => z.getClientRects().length)";   // Page Setup is the Text tab's fold, shut until pressed, and no icon at the foot
// [EXPORT, Dec 25] a drawer's new menu in short: is it the new one, its tabs, and on a Page the Text tab's rows
const MENU = "(() => { const d = document.querySelector('.wz-sliver'); if (!d) return null; return { edge: d.hasAttribute('data-edge'), tabs: [...d.querySelectorAll('[role=\"tab\"]')].map((b) => (b.id || '').replace('wz-sliver-tab-', '')), aas: d.querySelectorAll('[data-text-menu] [data-aa-row] > .mode-tbtn').length, eight: d.querySelectorAll('[data-text-menu] [data-eight] .mode-tbtn').length, face: !!d.querySelector('[data-text-menu] [data-font-line] .wz-type-face') }; })()";
// the Board's own squares (the new door for a Board's tools), and whether the old handle still stands
const BOARD = "(() => { const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; return { squares: [...document.querySelectorAll('[data-board-edge]')].filter(seen).map((b) => b.getAttribute('data-board-edge')), handle: seen(document.querySelector('.wz-sliver-grip')), parts: seen(document.querySelector('[data-reorg-parts]')), setup: seen(document.querySelector('.wz-sliver .wz-page-setup')), theme: document.documentElement.dataset.theme, here: location.search + location.hash, drawn: document.querySelectorAll('[data-board-edge]').length, area: !!document.querySelector('.board-area') }; })()";
const SQUARES = ['card', 'line', 'draw', 'picture', 'page', 'preset', 'bring'];
// [EXPORT, Dec 25] the switch-ON cases open the looks a writer has (no ?arbor2=0, no ?flux3=0): those two are rollbacks no door leads to, and the new menus stand on the looks of today
async function openNow(app, theme, id, w = 1366, ready = null) {
  await app.emulateDpr(1, w, 768);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor(ready ? `!!document.querySelector(${JSON.stringify(ready)})` : "!!document.querySelector('.wz-sliver-grip') || !!document.querySelector('[data-board-edge]')", { label: `the surface ${id}`, timeout: 15000 }).catch(() => {});
  await sleep(900);
}
const PARTS = "(() => { const l = document.querySelector('.wz-sliver [data-reorg-parts]'); if (!l) return null; return [...l.querySelectorAll('[data-part-row]')].map((b) => ({ id: b.getAttribute('data-part-row'), n: b.querySelector('.reorg-parts-num')?.textContent, name: b.querySelector('.reorg-parts-name')?.textContent, words: b.querySelector('.reorg-parts-words')?.textContent, here: b.getAttribute('aria-current') === 'true' })); })()";
// [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
const pick = (tab) => `(() => { const b = document.querySelector('#wz-sliver-tab-${tab}'); if (b && !(b.getAttribute('aria-selected') === 'true' && document.querySelector('.wz-sliver[data-open="true"]'))) b.click(); })(); null`;

await withHarness(async (app) => {
  await seed(app);
  if (CAPTURE) {
    for (const theme of THEMES) for (const [s, id] of Object.entries(SURFACES)) {
      await open(app, theme, false, id); await openDrawer(app);
      const h = await app.evalJs(DRAWER());
      const sec = await app.evalJs(SECTIONS);
      await open(app, theme, false, id); await openDrawer(app);
      const again = await app.evalJs(DRAWER());
      console.log(`GOLDEN ${theme}.${s} ${Buffer.from(h == null ? 'null' : h, 'utf8').toString('base64')}`);
      console.log(`SECTIONS ${theme}.${s} ${JSON.stringify(sec)}`);
      ok(`CAPTURE [${theme}.${s}]: two reads of main's switch-off drawer agree`, h === again && h != null);
    }
    return;
  }
  const golden = fs.existsSync(GOLDEN_FILE) ? JSON.parse(fs.readFileSync(GOLDEN_FILE, 'utf8')) : null;
  const goldenTw = fs.existsSync(GOLDEN_TW_FILE) ? JSON.parse(fs.readFileSync(GOLDEN_TW_FILE, 'utf8')) : null;
  ok('O0: the golden of main\'s switch-off drawer is committed beside this file, with the tree it was captured from', !!golden && /^[0-9a-f]{40}$/.test(golden.capturedFrom || '') && !!golden.surfaces, GOLDEN_FILE);
  ok('O0 [successor]: the golden of the drawer as it is now (Free Write is the Typewriter) is committed beside this file, with the tree it was captured from (Actions run 44832637395)', !!goldenTw && /^[0-9a-f]{40}$/.test(goldenTw.capturedFrom || '') && !!goldenTw.surfaces && goldenTw.capturedFrom !== golden.capturedFrom, GOLDEN_TW_FILE);
  // SUCCESSOR (INK, Dec 23; Fable's 4:02 am: "your four buttons stand there now in place of two"): the lists' box took the bullets' control's place in the Format row (one control of two buttons became two buttons and their toggles, Dec 23 `1a37e46a7`). The goldens are kept as they are: a drawer is the golden's DOM exactly, but for that one control, which each side is
  // read with in the same place (a slot), and the drawer's own control must be the lists' (four buttons: bullets, its toggle, numbers, its toggle) and the old one gone.
  const slotOf = (html) => app.evalJs(`(() => { const t = document.createElement('template'); t.innerHTML = ${q(html)}; const c = t.content.querySelector('.wz-bullet-control, .wz-lists'); if (c) c.replaceWith(document.createElement('i')); return t.content.firstElementChild ? t.content.firstElementChild.outerHTML : null; })()`);
  const same = async (a, b) => { if (a == null || b == null) return false; if (a === b) return true; const x = await slotOf(a), y = await slotOf(b); return x !== null && x === y; };
  const listsOf = (html) => app.evalJs(`(() => { const t = document.createElement('template'); t.innerHTML = ${q(html)}; const c = t.content.querySelector('.wz-lists'); return { old: !!t.content.querySelector('.wz-bullet-control'), lists: !!c, buttons: c ? [...c.children].filter((n) => n.tagName === 'BUTTON').length : 0 }; })()`);
  for (const theme of THEMES) for (const [s, id] of Object.entries(SURFACES)) {
    const want = golden && golden.surfaces[theme] && golden.surfaces[theme][s];
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling): the golden says "Align centre" and is compared as "Align center". The golden file is untouched. As it stood, verbatim:
    //> const wantTw = goldenTw && goldenTw.surfaces[theme] && goldenTw.surfaces[theme][s];
    const heldTw = goldenTw && goldenTw.surfaces[theme] && goldenTw.surfaces[theme][s];
    const wantTw = heldTw && String(heldTw).split('Align centre').join('Align center');
    // SCRIPT, Dec 22: Page Kind lost its Screenplay chip (it saved a label and changed nothing). The golden is kept; a Draft Part's drawer is compared with it less that one chip, which the golden must have held.
    const chip = /<button type="button" role="radio" class="wz-page-setup-chip" data-page-kind="screenplay" aria-checked="false">[^<]*<\/button>/g;
    // SUPERSEDED (POLISH, Dec 22; Fable, 8:10 pm: "Line Spacing" and "Page Numbers" with capitals everywhere the app says them): the golden's two names are capitalised before it is compared; the golden is untouched. As it stood: const wantNow = s !== 'draft' ? wantTw : wantTw && (wantTw.match(chip) || []).length === 1 ? wantTw.replace(chip, '') : null;
    const wantThen = s !== 'draft' ? wantTw : wantTw && (wantTw.match(chip) || []).length === 1 ? wantTw.replace(chip, '') : null;
    const capped = (h) => h && String(h).split('>Line spacing<').join('>Line Spacing<').split('>Page numbers<').join('>Page Numbers<').split('"Line spacing"').join('"Line Spacing"').split('"Page numbers"').join('"Page Numbers"');
    // PARKED (EXPORT, Dec 25: Free Write's switch says "No Erasing in Free Write" now, the words Settings uses (menu-review brief, piece B); the golden is kept and compared with that one label changed). As the lines stood, verbatim:
    //   const wantNow = capped(wantThen);
    const unlock = (h) => h && String(h).split('<span class="wz-sliver-toggle-label">Forward lock</span>').join('<span class="wz-sliver-toggle-label">No Erasing in Free Write</span>');
    // SUCCESSOR (FIX, Jan 1: L138 took "a" and "an" out of names: "Add tag", "Port to Board…", so the golden’s side loses them too). The old line:
    //> const wantNow = unlock(capped(wantThen));
    const plain = (h) => h && String(h).replace(/\b(Add|Port to|Pin to|File to|From) an? /g, '$1 ');
    const wantNow = plain(unlock(capped(wantThen)));
    // SUPERSEDED for [flux.freewrite] only (#147: Wire In has no Front menu): O1 and O2 compared its drawer with the golden; the golden is kept and every other surface is still compared. The originals are the two ok() lines below, which ran for it too.
    if (theme === 'flux' && s === 'freewrite') {
      for (const reorg of [false, true]) {
        await open(app, theme, reorg, id);
        const gone = await app.evalJs("(() => { const a = document.querySelector('.desk-frame-sliver-anchor'); return { jacked: document.documentElement.hasAttribute('data-flux3-jacked'), drawn: !!a && getComputedStyle(a).display !== 'none' }; })()");
        ok(`${reorg ? 'O2' : 'O1'} [#147 successor] [flux.freewrite]: Wire In draws no Front menu (switch ${reorg ? 'ON' : 'OFF'})`, gone.jacked === true && gone.drawn === false, JSON.stringify(gone));
      }
      continue;
    }
    await open(app, theme, false, id); await openDrawer(app);
    const h = await app.evalJs(DRAWER());
    // SUPERSEDED for the Board only (Nick, Dec 4: a Board's Front menu carries no Progress Tracking): the successor golden's Board drawer still has the goal foot and the instruments row. The golden is kept; the
    // Board is compared with it less those two, and the golden must have held both. The two lines that ran for the Board too, verbatim, are the ok() lines below, which now run for every other surface.
    // SUCCESSOR (FIX, Jan 1: the Board’s drawer too). The old line began:
    //> const less = s === 'board' && wantTw ? await app.evalJs(`… t.innerHTML = ${q(wantTw)}; …
    const less = s === 'board' && wantTw ? await app.evalJs(`(() => { const t = document.createElement('template'); t.innerHTML = ${q(plain(wantTw))}; const had = ['.wz-sliver-goal', '.wz-sliver-instruments'].every((c) => !!t.content.querySelector(c)); t.content.querySelectorAll('.wz-sliver-goal, .wz-sliver-instruments').forEach((n) => n.remove()); return had ? t.content.firstElementChild.outerHTML : null; })()`) : null;
    // ORIGINAL, SUPERSEDED Nov 20 (Nick, Nov 19: Free Write is ALWAYS the Typewriter and Draft never, so the Typewriter toggle is gone from every drawer: the golden of MAIN's drawer, with the toggle, no longer matches it; reorg-front-menu-off-golden-tw.json is the drawer as it is, and reorg-front-menu-golden-diff.mjs proves the two differ by that toggle alone). The original, verbatim:
    // ok(`O1 [${theme}.${s}]: switch OFF - the drawer is main's DOM exactly`, !!want && h === want, h === want ? '' : `got ${String(h).slice(0, 300)}`);
    if (s === 'board') ok(`O1 [Dec 4 successor] [${theme}.${s}]: switch OFF - the Board's drawer is the successor golden's DOM exactly, less the goal foot and the instruments row`, !!less && (await same(h.split(' data-add-preset=""').join(''), less)), (await same(h.split(' data-add-preset=""').join(''), less)) ? '' : `got ${String(h).slice(-300)}`);
    // PARKED - SUPERSEDED (SCRIPT, Dec 22; Fable, 12:05 pm: "the chip goes"). As it stood, verbatim:
    // else ok(`O1 [successor] [${theme}.${s}]: switch OFF - the drawer is the successor golden's DOM exactly (main's, but for the Typewriter toggle)`, !!wantTw && h === wantTw, h === wantTw ? '' : `got ${String(h).slice(0, 300)}`);
    else ok(`O1 [the false Screenplay successor] [${theme}.${s}]: switch OFF - the drawer is the successor golden's DOM exactly (main's, but for the Typewriter toggle and, on a Draft Part, the Screenplay chip)`, !!wantNow && (await same(h, wantNow)), (await same(h, wantNow)) ? '' : `got ${String(h).slice(0, 300)}`);
    { const L = await listsOf(h); if (L.old || L.lists) O3.push({ at: `${theme}.${s}`, ...L }); }
    // SUPERSEDED (EXPORT, Dec 25: the new menus are on in Arbor and Flux too (L120), so "the Front menu is Machina's alone" is over. With the switch on their drawer is the same new menu as
    // Machina's, and a Board's tools stand on the Board). The three lines that ran here, verbatim, are kept below, unrun; their successors follow them.
    if (theme !== 'machina') {
      if (s === 'board') {
        await openNow(app, theme, id);
        const b = await app.evalJs(BOARD);
        ok(`O2 [successor, Dec 25] [${theme}.board]: switch ON - the Board's tools stand on the Board as squares, with no old handle`, !b.handle && SQUARES.every((x) => b.squares.includes(x)), JSON.stringify(b));
      } else if (s === 'freewrite') {
        // SUPERSEDED (EXPORT, Dec 25: my own first successor was wrong. In Free Write the new look draws NO Front menu at all, by Nick's ruling of Nov 20 ("Sprint has no menus"), for every theme it has
        // reached, Arbor with it). As it stood:
        //> await openNow(app, theme, id); await openDrawer(app);
        //> const o = await app.evalJs(MENU);
        //> ok(`O2 [successor, Dec 25] [${theme}.freewrite]: switch ON - the drawer is the new menu, with its Text tab`, !!o && o.edge && o.tabs.includes('text'), JSON.stringify(o));
        await openNow(app, theme, id, 1366, '.forward-only-editor');
        const gone = await app.evalJs("(() => ({ editor: !!document.querySelector('.forward-only-editor'), drawer: !!document.querySelector('.wz-sliver'), grip: !!document.querySelector('.wz-sliver-grip') }))()");
        ok(`O2 [successor 2, Dec 25] [${theme}.freewrite]: switch ON - Free Write draws no Front menu at all: no drawer, no handle`, gone.editor && !gone.drawer && !gone.grip, JSON.stringify(gone));
      } else {
        await openNow(app, 'machina', id); await openDrawer(app);
        const m = await app.evalJs(MENU);
        await openNow(app, theme, id); await openDrawer(app);
        const o = await app.evalJs(MENU);
        ok(`O2 [successor, Dec 25] [${theme}.${s}]: switch ON - the new menu, with the same tabs and Text rows as Machina's`, !!o && !!m && o.edge && o.tabs.length > 1 && JSON.stringify(o) === JSON.stringify(m), JSON.stringify({ machina: m, [theme]: o }));
      }
    }
    /* AS THEY STOOD (superseded Dec 25, above):
    if (theme !== 'machina') {
      await open(app, theme, true, id); await openDrawer(app);
      const hOn = await app.evalJs(DRAWER());
      // ORIGINAL, SUPERSEDED Nov 20 (Nick, Nov 19: Free Write is ALWAYS the Typewriter and Draft never, so the Typewriter toggle is gone from every drawer: the golden of MAIN's drawer, with the toggle, no longer matches it; reorg-front-menu-off-golden-tw.json is the drawer as it is, and reorg-front-menu-golden-diff.mjs proves the two differ by that toggle alone). The original, verbatim:
      // ok(`O2 [${theme}.${s}]: switch ON - still main's DOM exactly (the Front menu is Machina's alone)`, !!want && hOn === want, hOn === want ? '' : `got ${String(hOn).slice(0, 300)}`);
      if (s === 'board') ok(`O2 [Dec 4 successor] [${theme}.${s}]: switch ON - still that Board drawer exactly (the Front menu is Machina's alone)`, !!less && (await same(hOn.split(' data-add-preset=""').join(''), less)), (await same(hOn.split(' data-add-preset=""').join(''), less)) ? '' : `got ${String(hOn).slice(-300)}`);
      // PARKED - SUPERSEDED (SCRIPT, Dec 22; Fable, 12:05 pm: "the chip goes"). As it stood, verbatim:
      // else ok(`O2 [successor] [${theme}.${s}]: switch ON - still the successor golden's DOM exactly (the Front menu is Machina's alone)`, !!wantTw && hOn === wantTw, hOn === wantTw ? '' : `got ${String(hOn).slice(0, 300)}`);
      else ok(`O2 [the false Screenplay successor] [${theme}.${s}]: switch ON - still the successor golden's DOM exactly, a Draft Part's less the Screenplay chip (the Front menu is Machina's alone)`, !!wantNow && (await same(hOn, wantNow)), (await same(hOn, wantNow)) ? '' : `got ${String(hOn).slice(0, 300)}`);
    }
    */
  }

  // ---- FRAME ---------------------------------------------------------------------------------------------------------------------------
  const offSections = {};
  for (const s of ['draft', 'freewrite', 'script']) { await open(app, 'machina', false, SURFACES[s]); await openDrawer(app); offSections[s] = await app.evalJs(SECTIONS); }
  await open(app, 'machina', true, 'tr-g-2'); await openDrawer(app);
  let tabs = await app.evalJs(TABS);
  // SUPERSEDED (Nov 25, VISUAL 1a.3: BUILD and EDIT have an INK tab, the stage table's short set; VISUAL's kit §3, Nick's ruling B), the original, verbatim:
  // ok('F1 a Draft Part: the tabs read TEXT · PARTS (no INK), TEXT selected', JSON.stringify(tabs.map((x) => x.id)) === '["text","parts"]' && tabs[0].on && !tabs[1].on, tabs);
  ok('F1 [VISUAL 1a.3 successor] a Draft Part: the tabs read TEXT · INK · PARTS, TEXT selected', JSON.stringify(tabs.map((x) => x.id)) === '["text","ink","parts"]' && tabs[0].on && !tabs[1].on && !tabs[2].on, tabs);
  const onSections = {};
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. ) As it stood, verbatim:
//   onSections.draft = { sec: await app.evalJs(SECTIONS), setup: await app.evalJs(SETUP) };
  onSections.draft = { sec: await app.evalJs(SECTIONS), setup: await app.evalJs(SETUP_ICON) };
  onSections.draft.menu = await app.evalJs("(() => { const m = document.querySelector('.wz-sliver [data-text-menu]'); if (!m) return null; return { aas: m.querySelectorAll('[data-aa-row] > .mode-tbtn').length, eight: m.querySelectorAll('[data-eight] .mode-tbtn').length, font: !!m.querySelector('[data-font-line] .wz-type-face'), track: !!m.querySelector('.wz-track-switch') }; })()");   // [EXPORT, Dec 25] what the Text menu shows
  await open(app, 'machina', true, 'tr-l-1'); await openDrawer(app);
  tabs = await app.evalJs(TABS);
  onSections.freewrite = { sec: await app.evalJs(SECTIONS), setup: await app.evalJs(SETUP) };
  const fwGrip = await app.evalJs("!!document.querySelector('.wz-sliver-grip') || !!document.querySelector('.wz-sliver')");
  const inst0 = await app.evalJs("document.querySelector('.mode-page')?.getAttribute('data-instrument') ?? null");
  await app.evalJs(pick('ink')); await sleep(500);
  const inst1 = await app.evalJs("document.querySelector('.mode-page')?.getAttribute('data-instrument') ?? null");
  const tabsInk = await app.evalJs(TABS);
  await app.evalJs(pick('text')); await sleep(500);
  const inst2 = await app.evalJs("document.querySelector('.mode-page')?.getAttribute('data-instrument') ?? null");
  // SUPERSEDED (SPRINT HAS NO MENUS (Nick, Nov 20, 1:13 and 1:20 pm; Fable 5:05 pm: behind the reorg's switch, Machina): with the switch on, a Free Write page draws no Front menu at all, so no TEXT, INK or PARTS tab and no pen). The original, verbatim:
  // ok('F2 a Free Write page: TEXT · INK · PARTS; INK IS the instrument (picking it puts the page in ink, TEXT puts it back)',
  //   JSON.stringify(tabs.map((x) => x.id)) === '["text","ink","parts"]' && inst0 !== 'ink' && inst1 === 'ink' && tabsInk.find((x) => x.id === 'ink')?.on && inst2 !== 'ink', { tabs, inst0, inst1, inst2 });
  ok('F2 [successor]: a Free Write page (SPRINT) with the switch on draws no Front menu: no drawer, no tab, and no pen (the page never goes into ink)',
    !fwGrip && Array.isArray(tabs) && tabs.length === 0 && inst0 !== 'ink' && inst1 !== 'ink' && inst2 !== 'ink', { fwGrip, tabs, inst0, inst1, inst2 });
  await open(app, 'machina', true, 'tr-top-s'); await openDrawer(app);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. ) As it stood, verbatim:
//   onSections.script = { sec: await app.evalJs(SECTIONS), setup: await app.evalJs(SETUP) };
  onSections.script = { sec: await app.evalJs(SECTIONS), setup: await app.evalJs(SETUP_ICON) };
  // SCRIPT, Dec 22 (Fable, 12:05 pm: "no Page Settings and no Section Settings on a script"): read on the screenplay itself, for F3's successor below
  onSections.script.eight = await app.evalJs("document.querySelectorAll('.wz-sliver [data-script-element]').length");
  onSections.script.tagsRow = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-script-foot] [data-text-fold=\"tags\"] .reorg-foot-word')].map((e) => (e.textContent || '').trim())");   // [EXPORT, Dec 25] M: her Tags stands at the foot
  onSections.script.noSetup = await app.evalJs("!document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"], .wz-sliver [data-text-fold=\"sectionsetup\"], .wz-sliver .wz-page-setup')");
  // SUPERSEDED (SPRINT HAS NO MENUS (Nick, Nov 20, 1:13 and 1:20 pm; Fable 5:05 pm: behind the reorg's switch, Machina): with the switch on, a Free Write page draws no Front menu at all, so no TEXT, INK or PARTS tab and no pen: the Free Write page has no TEXT tab to compare). The original, verbatim:
  // ok('F3 [Draft Part, Free Write page, screenplay] TEXT holds exactly the switch-off drawer\'s sections, in order, then Page setup at its foot',
  //   ['draft', 'freewrite', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(offSections[s]) && onSections[s].setup), { offSections, onSections });
  // SUPERSEDED (Find in the Front menu's TEXT tab, stage menus T3, Nick's word; Fable, Nov 21, 12:35 am: TEXT gains Find in BUILD and EDIT, above Page
  // setup; Actions 44881500925 read the Find row after the drawer's sections on the Draft Part and the screenplay, both in BUILD). The sprint-no-menus
  // successor above, verbatim:
  // ok('F3 [successor]: [Draft Part, screenplay] TEXT holds exactly the switch-off drawer\'s sections, in order, then Page setup at its foot',
  //   ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(offSections[s]) && onSections[s].setup), { offSections, onSections });
  // [successor] the same, but TEXT in BUILD (the Draft Part, the screenplay) ends with the one Find row, then Page setup
  const findRow = 'wz-sliver-section wz-front-find-row';
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: with the switch on the "Docs Kind" section is headed "Pages Kind"; with it off the
  // old heading stays): the original, verbatim:
  // ok('F3 [successor 2]: [Draft Part, screenplay] TEXT holds exactly the switch-off drawer\'s sections, in order, then Find (BUILD), then Page setup at its foot',
  //   ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify([...offSections[s], findRow]) && onSections[s].setup), { offSections, onSections });
  // SUPERSEDED (Fable, Dec 5, 1:27 pm: the one set's heading reads "Page Kind"): the line as it stood, verbatim:
  // const oneWords = (list) => list.map((h) => (h === 'Docs Kind' ? 'Pages Kind' : h));
  const oneWords = (list) => list.map((h) => (h === 'Docs Kind' ? 'Page Kind' : h));
  // PARKED 2026-12-03 (POLISH, item 3, A10/C4: no row of its own for "H" or for the three dots; Fable, Dec 2, 4:17 pm). The lines as they stood, verbatim; live successor below:
  // ok('F3 [successor 3]: [Draft Section, screenplay] TEXT holds exactly the switch-off drawer\'s sections, in order ("Docs Kind" headed "Pages Kind"), then Find (Draft), then Page setup at its foot',
  // ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify([...oneWords(offSections[s]), findRow]) && onSections[s].setup), { offSections, onSections });
  const footFind = await app.evalJs("!!document.querySelector('.wz-sliver-instruments-head > [data-front-find]')");
  // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): as it stood, verbatim:
  // ok('F3 [successor 4]: [Draft Section, screenplay] TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Pages Kind"), then Page setup; Find stands at the foot of the menu, beside the three dots',
  // ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(oneWords(offSections[s])) && onSections[s].setup) && footFind === true, { offSections, onSections, footFind });
  const presetsWord = (list) => oneWords(list).map((h) => h.replace(/^Forms\b/, 'Presets'));   // the reorg's heading; the switch-off drawer keeps Machina's own
  // SUPERSEDED (Fable, Dec 5, 1:27 pm: "Page Kind"): as it stood, verbatim:
  // ok('F3 [successor 5]: [Draft Section, screenplay] TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Pages Kind", "Forms" headed "Presets"), then Page setup; Find stands at the foot of the menu, beside the three dots',
  // ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(presetsWord(offSections[s])) && onSections[s].setup) && footFind === true, { offSections, onSections, footFind });
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. F3 read Page setup drawn open and an Actions heading.) As it stood, verbatim:
//   ok('F3 [successor 6]: [Draft Section, screenplay] TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Page Kind", "Forms" headed "Presets"), then Page setup; Find stands at the foot of the menu, beside the three dots',
//     ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(presetsWord(offSections[s])) && onSections[s].setup) && footFind === true, { offSections, onSections, footFind });
  // the new tab has no "Actions" heading: that section is the Tags fold with the four icons under it, so its first heading is Tags
  const tagsWord = (list) => presetsWord(list).map((h) => (h === offActions ? 'Tags' : h));
  const offActions = await (async () => { await open(app, 'machina', false, SURFACES.draft); await openDrawer(app); return app.evalJs("(document.querySelector('.wz-sliver .wz-sliver-actions .wz-sliver-h')?.textContent || '').trim()"); })();
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is a fold on the Text tab, after the formatting folds, in every theme). F3 [successor 7] read it behind the foot's icon. As it stood, verbatim:
// ok('F3 [successor 7]: [Draft Section, screenplay] TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Page Kind", "Forms" headed "Presets", Actions headed "Tags"), with Page setup behind the foot\'s icon; Find stands at the foot of the menu',
// !!offActions && ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(tagsWord(offSections[s])) && onSections[s].setup) && footFind === true, { offSections, onSections, offActions, footFind });
  // the Page Setup fold is the one heading after Font and Format (and before Tags), whatever the Doc: its Section Setup fold stands inside the same section
  // SUPERSEDED (POLISH, Dec 19; Nick's 8, Fable's order of 12:56 pm item 3 (i): the first fold is "Page Settings", the second "Section Settings"; each theme keeps its own noun). As it stood, verbatim:
  // const withSetup = (list) => { const k = list.findIndex((h) => h !== 'Font' && h !== 'Format'); return k < 0 ? [...list, 'Page Setup'] : [...list.slice(0, k), 'Page Setup', ...list.slice(k)]; };
  const withSetup = (list) => { const k = list.findIndex((h) => h !== 'Font' && h !== 'Format'); return k < 0 ? [...list, 'Page Settings'] : [...list.slice(0, k), 'Page Settings', ...list.slice(k)]; };
  // PARKED - SUPERSEDED (SCRIPT, Dec 22; Fable, 12:05 pm: no Page Settings on a script, in every theme). F3 [successor 8] asked the screenplay for the fold too. As it stood, verbatim:
  // ok('F3 [successor 8]: [Draft Section, screenplay] TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Page Kind", "Forms" headed "Presets", Actions headed "Tags"), with Page Setup as a fold after Font and Format; Find stands at the foot of the menu',
  //   !!offActions && ['draft', 'script'].every((s) => Array.isArray(offSections[s]) && JSON.stringify(onSections[s].sec) === JSON.stringify(withSetup(tagsWord(offSections[s]))) && onSections[s].setup) && footFind === true, { offSections, onSections, offActions, footFind });
  // SUPERSEDED (Fable, Dec 22, 8:26 pm: the old Presets list left the foot of Text for every Page, and a script's tab says its one line in every theme). As it stood:
  // ok('F3 [successor 9]: TEXT holds exactly the switch-off sections, in order ("Docs Kind" headed "Page Kind", "Forms" headed "Presets", Actions headed "Tags"): a Draft Section with Page Settings as a fold after Font and Format, a screenplay with none; Find stands at the foot of the menu',
  // !!offActions && ['draft', 'script'].every((s) => Array.isArray(offSections[s])) && JSON.stringify(onSections.draft.sec) === JSON.stringify(withSetup(tagsWord(offSections.draft))) && onSections.draft.setup
  // && JSON.stringify(onSections.script.sec) === JSON.stringify(tagsWord(offSections.script)) && onSections.script.noSetup && footFind === true, { offSections, onSections, offActions, footFind });
  const lessPresets = (list) => (Array.isArray(list) ? list.filter((w) => !/^(Presets|Forms)/.test(w)) : list);
// PARKED - SUPERSEDED (TRUST, Dec 24, Track Changes: its switch stands on a Page of words, between Font and Format; Fable, Dec 25). As it stood, verbatim:
  // ok('F3 [successor 11]: a Draft Section\'s TEXT holds the switch-off sections in order but the old Presets list, with Page Settings as a fold after Font and Format; a screenplay\'s holds its eight kinds of line and Tags, and no Page Settings; Find stands at the foot of the menu',
  // !!offActions && Array.isArray(offSections.draft) && JSON.stringify(onSections.draft.sec) === JSON.stringify(lessPresets(withSetup(tagsWord(offSections.draft)))) && onSections.draft.setup
  // && onSections.script.eight === 8 && JSON.stringify(onSections.script.sec) === JSON.stringify(['Tags']) && onSections.script.noSetup && footFind === true, { offSections, onSections, offActions, footFind });
  const isTrack = (h) => /wz-track-switch/.test(h);
  const lessTrack = (list) => (Array.isArray(list) ? list.filter((h) => !isTrack(h)) : list);
  // PARKED (EXPORT, Dec 25: a Draft Section's TEXT is the Text menu (menu-review brief, piece B): no section heads, Page Settings a row at its foot, and Track Changes stands in Revise only (Fable, Dec 25, 2:44 am)). As the lines stood, verbatim:
  //   ok('F3 [successor 12]: a Draft Section\'s TEXT holds the switch-off sections in order but the old Presets list, with Page Settings as a fold after Font and Format, and the Track Changes switch once, right after Font; a screenplay\'s holds its eight kinds of line and Tags, no Page Settings and no Track Changes; Find stands at the foot of the menu',
  //     !!offActions && Array.isArray(offSections.draft) && JSON.stringify(lessTrack(onSections.draft.sec)) === JSON.stringify(lessPresets(withSetup(tagsWord(offSections.draft)))) && onSections.draft.setup
  //       && onSections.draft.sec.filter(isTrack).length === 1 && onSections.draft.sec.findIndex(isTrack) === onSections.draft.sec.indexOf('Font') + 1
  //       && onSections.script.eight === 8 && JSON.stringify(onSections.script.sec) === JSON.stringify(['Tags']) && onSections.script.noSetup && footFind === true, { offSections, onSections, offActions, footFind });
  // PARKED (EXPORT, Dec 25: a script's Tags is the menu's foot row now, not a section (piece M; Fable, Dec 25, 4:19 am), and where the Edge stands the Front menu has no magnifier (Fable, Dec 25, 1:58 am)). As the lines stood, verbatim:
  //   ok('F3 [successor 13]: a Draft Section\'s TEXT is the Text menu (no section heads, no Track Changes switch), Page Settings a row at its foot; a screenplay\'s holds its eight kinds of line and Tags, no Page Settings and no Track Changes; Find stands at the foot of the screenplay\'s menu',
  //     !!offActions && Array.isArray(offSections.draft) && !!onSections.draft.menu && onSections.draft.menu.aas === 6 && onSections.draft.menu.eight >= 6 && onSections.draft.menu.font && !onSections.draft.menu.track && onSections.draft.sec.length === 0 && onSections.draft.setup
  //       && onSections.script.eight === 8 && JSON.stringify(onSections.script.sec) === JSON.stringify(['Tags']) && onSections.script.noSetup && footFind === true, { offSections, onSections, offActions, footFind });
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> ok('F3 [successor 14]: a Draft Section\'s TEXT is the Text menu (no section heads, no Track Changes switch), Page Settings a row at its foot; a screenplay\'s holds its eight kinds of line, with Tags as a row at its foot, no Page Settings and no Track Changes; no magnifier stands at the menu\'s foot (Search is on the top row and Ctrl + F)',
  //>   !!offActions && Array.isArray(offSections.draft) && !!onSections.draft.menu && onSections.draft.menu.aas === 6 && onSections.draft.menu.eight >= 6 && onSections.draft.menu.font && !onSections.draft.menu.track && onSections.draft.sec.length === 0 && onSections.draft.setup
  //>     && onSections.script.eight === 8 && onSections.script.sec.length === 0 && JSON.stringify(onSections.script.tagsRow) === JSON.stringify(['Tags']) && onSections.script.noSetup && footFind === false, { offSections, onSections, offActions, footFind });
  ok('F3 [successor 15]: a Draft Section\'s TEXT is the Text menu (no section heads, no Track Changes switch), Page Settings under Settings at its foot; a screenplay\'s holds its eight kinds of line, with Tags as a row at its foot, no Page Settings and no Track Changes; no magnifier stands at the menu\'s foot (Search is in the rail and Ctrl + K)',
    !!offActions && Array.isArray(offSections.draft) && !!onSections.draft.menu && onSections.draft.menu.aas === 4 && onSections.draft.menu.eight >= 6 && onSections.draft.menu.font && !onSections.draft.menu.track && onSections.draft.sec.length === 0 && onSections.draft.setup
      && onSections.script.eight === 8 && onSections.script.sec.length === 0 && JSON.stringify(onSections.script.tagsRow) === JSON.stringify(['Tags']) && onSections.script.noSetup && footFind === false, { offSections, onSections, offActions, footFind });

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. F4 opens Page setup from the icon; its reading is unchanged.) As it stood, verbatim:
//   await open(app, 'machina', true, 'tr-g-2'); await openDrawer(app);
//   const s0 = await app.evalJs(COLLECTIONS);
//   const pressed =
  await open(app, 'machina', true, 'tr-g-2'); await openDrawer(app);
// SUPERSEDED (POLISH, Dec 18): F4 pressed the foot's icon and the first zone's Narrow. It now presses SECTION SETUP's Narrow: that fold writes this page only, the act F4 reads (Page Setup would dress every Section of the Doc). As it stood, verbatim:
//   await app.evalJs("document.querySelector('.wz-sliver [data-v2-setup]')?.click(); null"); await sleep(600);
//   const s0 = await app.evalJs(COLLECTIONS);
//   const pressed = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver .wz-page-setup [role=\"radio\"]')].find((x) => /^narrow$/i.test((x.textContent || '').trim())); if (!b) return false; b.click(); return true; })()");
  await app.evalJs("document.querySelector('[data-text-fold=\"sectionsetup\"]')?.click(); null"); await sleep(600);
  const s0 = await app.evalJs(COLLECTIONS);
  const pressed = await app.evalJs("(() => { const b = [...document.querySelectorAll('[data-text-fold-body=\"sectionsetup\"] .wz-page-setup [role=\"radio\"]')].find((x) => /^narrow$/i.test((x.textContent || '').trim())); if (!b) return false; b.click(); return true; })()");
  await sleep(500);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null');
  await sleep(400);
  const s1 = await app.evalJs(COLLECTIONS);
  const d = diffStores(s0, s1);
  const e1 = (s1['writer-studio-journal-entries'] || []).find((e) => e.id === 'tr-g-2');
  ok('F4 Page setup in the Front menu is today\'s zone and act: Narrow writes that page\'s pageSettings.margins and nothing else stored (beside the set\'s F1 resume stamp)',
    pressed && onlyPageChanged(d, s1, 'tr-g-2', ['pageSettings']) && e1?.pageSettings?.margins === 'narrow', { pressed, d });

  await open(app, 'machina', true, 'tr-g-b'); await openDrawer(app);
  const boardOn = await app.evalJs(`(() => ({ tabs: document.querySelectorAll('.wz-sliver [role="tab"]').length, parts: !!document.querySelector('.wz-sliver [data-reorg-parts]'), setup: !!document.querySelector('.wz-sliver .wz-page-setup'), sections: ${SECTIONS} }))()`);
  const boardOff = golden && golden.sections ? golden.sections['machina.board'] : null;
  // SUPERSEDED (Nov 25, VISUAL 1a.3: INK joins BUILD, EDIT and a Board, VISUAL's kit §3), the original, verbatim:
  // ok('F5 a Board in Machina, switch ON, keeps today\'s drawer: no tab row, no Parts list, no Page setup, one section as off (the reorg names it Board)',
  //   boardOn.tabs === 0 && !boardOn.parts && !boardOn.setup && Array.isArray(boardOn.sections) && boardOn.sections.length === 1 && Array.isArray(boardOff) && boardOff.length === 1, { boardOn, boardOff });
  // SUPERSEDED (EXPORT, Dec 25: a Board has no drawer of its own now; its tools and the pen stand on it as squares (the Board's frame, L120)). As it stood, verbatim:
  //> ok("F5 [VISUAL 1a.3 successor] a Board in Machina, switch ON: its own tools and INK are its two tabs (Board first, open); no Parts list, no Page setup, one section as off (the reorg names it Board)",
  //>   boardOn.tabs === 2 && !boardOn.parts && !boardOn.setup && Array.isArray(boardOn.sections) && boardOn.sections.length === 1 && Array.isArray(boardOff) && boardOff.length === 1, { boardOn, boardOff });
  await open(app, 'machina', true, 'tr-g-b');
  const onIt = await app.evalJs(BOARD);
  await app.evalJs("document.querySelector('[data-board-edge=\"draw\"]')?.click(); null"); await sleep(600);
  const pen = await app.evalJs("document.querySelector('[data-board-edge=\"draw\"]')?.getAttribute('aria-pressed')");
  ok('F5 [successor, Dec 25] a Board in Machina, switch ON: its tools stand on it as squares, Draw takes up the pen, and it has no Parts list and no Page setup',
    !onIt.handle && SQUARES.every((x) => onIt.squares.includes(x)) && pen === 'true' && !onIt.parts && !onIt.setup, { onIt, pen });

  // ---- PARTS ---------------------------------------------------------------------------------------------------------------------------
  await open(app, 'machina', true, 'tr-g-2'); await openDrawer(app);
  await app.evalJs(pick('parts')); await sleep(400);
  let parts = await app.evalJs(PARTS);
  ok('P1 PARTS on Budget two: Budget one, two, three in her order, numbered, with their words, Budget two marked',
    !!parts && JSON.stringify(parts.map((p) => [p.n, p.name, p.here])) === JSON.stringify([['1', 'Budget one has four words', false], ['2', 'Budget two', true], ['3', 'Budget three is here', false]])
      && parts[0].words === '5 words' && parts[1].words === '2 words', parts);
  const b0 = await app.evalJs(COLLECTIONS);
  await app.evalJs("document.querySelector('[data-part-row=\"tr-g-3\"]')?.click(); null");
  await app.waitFor("location.hash === '#/page/tr-g-3' && !!document.querySelector('.forward-only-editor')", { label: 'Part 3', timeout: 8000 }).catch(() => {});
  await sleep(800);
  await openDrawer(app);
  await app.evalJs(pick('parts')); await sleep(400);
  const there = await app.evalJs(PARTS);
  const hash = await app.evalJs('location.hash');
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(300);
  const b1 = await app.evalJs(COLLECTIONS);
  ok('P2 a row opens that Part, and the list there marks it; nothing is stored by browsing', hash === '#/page/tr-g-3' && !!there && there[2]?.here && !there[1]?.here && diffStores(b0, b1).length === 0, { hash, there, d: diffStores(b0, b1) });

  await open(app, 'machina', true, 'tr-top-1'); await openDrawer(app);
  await app.evalJs(pick('parts')); await sleep(400);
  parts = await app.evalJs(PARTS);
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: a Part is a "Section"): the original, verbatim:
  // ok('P3 a one-Part Doc lists one row, "Part 1", with its words', !!parts && parts.length === 1 && parts[0].name === 'Part 1' && parts[0].here && parts[0].words === '4 words', parts);
  ok('P3 [successor] a one-Section Page lists one row, "Section 1", with its words', !!parts && parts.length === 1 && parts[0].name === 'Section 1' && parts[0].here && parts[0].words === '4 words', parts);

  await open(app, 'machina', true, 'tr-g-2'); await openDrawer(app);
  await app.evalJs(pick('parts')); await sleep(300);
  await app.evalJs("document.querySelector('.reorg-top [data-top-name=\"part\"] button')?.click(); null"); await sleep(250);
  await app.evalJs(`(() => { const i = document.querySelector('.reorg-top input[data-top-rename="part"]'); if (!i) return null; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'The middle'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return null; })()`);
  await sleep(600);
  parts = await app.evalJs(PARTS);
  ok('P4 the list follows a rename made in the top rail', !!parts && parts[1]?.name === 'The middle' && parts[1]?.here, parts);

  // ---- PAGE ----------------------------------------------------------------------------------------------------------------------------
  const geo = {};
  for (const w of [1366, 1920, 2000]) {
    await open(app, 'machina', true, 'tr-g-3', w);
    await app.evalJs("window.__fmEditor = document.querySelector('.forward-only-editor'); null");
    const closed = await app.evalJs(PAGE);
    await openDrawer(app);
    const text = await app.evalJs(PAGE);
    await app.evalJs(pick('parts')); await sleep(400);
    const partsTab = await app.evalJs(PAGE);
    const same = await app.evalJs("document.querySelector('.forward-only-editor') === window.__fmEditor");
    geo[w] = { closed, text, partsTab, same };
  }
  // SUPERSEDED at 1600 and narrower (#138, Nick Nov 26: an open menu never covers the page - the page gives from that menu's side only, its top and far edge stay), the original verbatim:
  // ok('G1 [1366, 1920, 2000] the page\'s rect is the same with the Front menu closed and open on each tab; the editor is the same node',
  // Object.values(geo).every((g) => g.closed && g.closed === g.text && g.text === g.partsTab && g.same), geo);
  const P138 = (x) => String(x).split('|').map((r) => r.split(',').map(Number));
  ok('G1 [#138 successor] [1366, 1920, 2000] open, the column stands and the paper keeps its right edge (1366: narrower from the left; wider windows: identical), alike on each tab; the editor is the same node',
    Object.entries(geo).every(([w, g]) => g.closed && g.text === g.partsTab && g.same && (Number(w) > 1600 ? g.closed === g.text : (() => { const a = P138(g.closed), b = P138(g.text); return String(a[0]) === String(b[0]) && Math.abs(a[1][0] + a[1][2] - b[1][0] - b[1][2]) <= 0.6 && b[1][2] <= a[1][2] + 0.6; })())), geo);
});

if (!CAPTURE) {
  const terms = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'terms.ts'), 'utf8');
  const canon = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'canonical', 'chrome.ts'), 'utf8');
  const read = (f) => (fs.existsSync(path.join(SRC, 'reorg', f)) ? fs.readFileSync(path.join(SRC, 'reorg', f), 'utf8') : '');
  const src = read('PartsList.tsx') + read('frontTabs.ts');
  const sliver = fs.readFileSync(path.join(SRC, 'components', 'Sliver.tsx'), 'utf8');
  const used = [...new Set([...src.matchAll(/\bt\('([a-zA-Z0-9]+)'\)/g), ...sliver.matchAll(/'(reorg[A-Za-z]+)'/g)].map((m) => m[1]))].filter((k) => /^reorg/.test(k));
  const missing = used.filter((k) => !terms.includes(`'${k}'`) || !new RegExp(`\\b${k}:`).test(canon));
  const quoted = [...src.matchAll(/>\s*([A-Z][a-z]+(?: [a-z]+)+)\s*</g)].map((m) => m[1]);
  ok('W1 every word the Front menu adds is a lexicon key, and no sentence is written into its components', used.length >= 4 && missing.length === 0 && quoted.length === 0, { used, missing, quoted });
}

if (CAPTURE) {
  console.log(checks.map((c) => `${c.pass ? 'PASS' : 'FAIL'} ${c.name}`).join('\n'));
  console.log(`\nREORG-FRONT-MENU CAPTURE: ${checks.every((c) => c.pass) ? 'DONE' : 'UNSTABLE'}`);
  process.exit(0);
}
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
ok(`O3 [Dec 23 successor]: switch OFF - on every surface whose drawer has a Format row, its lists control is the lists' box's two buttons and their toggles (four buttons) and the bullets' old control is gone (${O3.length} surfaces)`, O3.length > 0 && O3.every((x) => x.lists && !x.old && x.buttons === 4), JSON.stringify(O3.filter((x) => !(x.lists && !x.old && x.buttons === 4))));
const EXPECTED = 1 + 1 + THEMES.length * 4 + 2 * 4 + 5 + 4 + 1 + 1 + 1;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nREORG-FRONT-MENU VERIFY: PASS (${checks.length} checks)`
  : `\nREORG-FRONT-MENU VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
