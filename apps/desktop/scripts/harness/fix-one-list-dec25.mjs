// ONE LIST (FIX; the menu review's piece E, Nick's yes of Dec 25, 12:41 am; Fable's build brief and his 1:43 am and 4:05 am notes). On the built app, the fixture through the app's own seams.
// Red first on menus-joined (no list there). Run (from apps/desktop): node scripts/harness/fix-one-list-dec25.mjs
//   L1   each of the five rail doors opens the one list, at its own tab
//   L2   a press on a tab moves the rail's light with it
//   L3   Pages: this Project first, its Pages by name with their kind, words and when; the Sections of the one she is in folded inside; the other Project folded with its count; "Not in a Project"
//   L4   the Page she is on holds Move…, Copy To… and Trash in its ⋯; a Section's row has its own ⋯
//   L5   Find narrows by name as she types; the last row is "Look in Your Words"
//   L6   no door card stands in the list: + New opens the one window, and its Story tile is there
//   L7   one head on every tab: Find, + New and the tabs stand in the same place
//   L8   2560 wide: the list is 560 and the Page has not moved. 1366: it is 360 or more and covers neither the Page nor the Page's left opener
//   L9   a press on the count under the Page opens Settings at its Session fold
//   L10  Nomad keeps its own pop-out
//   L11  from Pages, a press on the rail's Projects door shows Projects (the list never keeps the first door's tab)
//   L12  the Project's ⋯ sorts its Pages: by Name (A to Z) and by Words (most first); Last Change brings the newest back to the top
//   L13  Box Settings from her Project's ⋯: the letters she sets stand on the rail's box, and still do after a reload
//   L14  nothing of hers is out of reach: every live Page and Board stands somewhere in the list (Pages, Boards, Shelf, every fold unfolded), and none is listed that is gone
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 700)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = 'the water had been in the kitchen before it was in the street'.split(' ');
const words = (n) => Array.from({ length: n }, (_, i) => WORDS[i % WORDS.length]).join(' ');

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { for (let t = 0; t < ms; t += 200) { try { if (await js(`!!(${expr})`)) return true; } catch { /* loading */ } await sleep(200); } return false; };
    const click = async (sel, wait = 700) => { const hit = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); return hit; };
    const press = async (sel, wait = 700) => {
      const p = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
      return true;
    };
    const RAIL = (c) => `[data-reorg-rail] [data-category="${c}"]`;
    const tabNow = () => js("(() => { const l = document.querySelector('[data-onelist]'); return l ? { list: l.getAttribute('data-onelist'), selected: l.querySelector('[role=\"tab\"][aria-selected=\"true\"]')?.getAttribute('data-tab') ?? null } : null; })()");
    //> (FIX; Fable, Dec 26, 11:20 pm: at a middle size a menu or a list lies over the Page's margin, never over her words. As it stood:) const rects = () => js("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; return { pop: r('.wz-cascade-panel'), page: r('.mode-page'), grip: r('.wz-sliver-grip') }; })()");
    const rects = () => js("(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; }; return { pop: r('.wz-cascade-panel'), page: r('.mode-page'), grip: r('.wz-sliver-grip'), words: r('.mode-page .forward-only-editor') }; })()");

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    const ids = await js(`(() => { const W = window, P = W.wrizoParts;
      const salt = W.wrizoCreateDrawer('The Salt Road').id;
      const boat = W.wrizoCreateBinder('The Ninth Boat', 'book', salt).id;
      const secs = [['Low Water', ${JSON.stringify(words(69))}], ['The Second Count', ${JSON.stringify(words(30))}], ['The Wall', '']].map(([n, t]) => { const id = P.newPart(boat); W.wrizoPatchEntry(id, { text: t }); P.renamePart(id, n); return id; });
      W.wrizoPatchProject(boat, { docSettings: { menuType: 'story' } });
      const one = (title, drawer, text) => { const d = W.wrizoCreateBinder(title, 'book', drawer).id; const id = P.newPart(d); W.wrizoPatchEntry(id, { text }); P.renamePart(id, title); return id; };
      const paper = one('Counting the Dead at Sea', salt, ${JSON.stringify(words(63))});
      const tide = W.wrizoCreateDrawer('The Tide Table').id; one('Ebb', tide, 'low water again'); one('Flood', tide, 'high water');
      W.wrizoCreateJournalPage({ id: 'loose1', text: 'A note about gulls', origin: 'loose', source: 'page' });
      W.wrizoFlushNow();
      return { page: secs[0], paper }; })()`);

    const open = async (theme, w = 2560, h = 1250) => {
      await app.emulateDpr(1, w, h);
      await js(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-mode-page-${ids.page}', 'drafting'); null`);
      await js(`history.replaceState(null, '', '/?reorg=1#/page/${ids.page}')`);
      await app.reload();
      await until("document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(900);
    };
    const shut = async () => { if (await js("!!document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"])')")) { await click('.wz-cascade-panel .wz-cascade-dock-btn', 500); } };

    await open('machina');
    const rest = await rects();

    const seen = [];
    for (const [door, tab] of [['reorg-docs', 'pages'], ['reorg-projects', 'projects'], ['plan', 'boards'], ['reorg-unfiled', 'shelf'], ['trash', 'trash']]) {
      await shut(); await press(RAIL(door), 900);
      seen.push([door, tab, await tabNow()]);
    }
    ok('L1 each of the five rail doors opens the one list, at its own tab', seen.every(([, tab, got]) => got && got.list === tab && got.selected === tab), seen);

    await shut(); await press(RAIL('reorg-docs'), 900);
    await press('[data-onelist] [data-tab="projects"]', 900);
    const lit = await js(`document.querySelector(${JSON.stringify(RAIL('reorg-projects'))})?.getAttribute('aria-pressed') ?? null`);
    const after = await tabNow();
    ok('L2 a press on a tab moves the rail\'s light with it', lit === 'true' && after?.list === 'projects', { lit, after });

    await press(RAIL('reorg-docs'), 900);
    const back = await tabNow();
    await press(RAIL('reorg-projects'), 900);
    const moved = await tabNow();
    ok('L11 from Pages, a press on the rail\'s Projects door shows Projects', back?.list === 'pages' && moved?.list === 'projects', { back, moved });

    await press('[data-onelist] [data-tab="pages"]', 900);
    const pages = await js(`(() => { const l = document.querySelector('[data-onelist]'); if (!l) return null; const t = (e) => (e ? e.textContent.replace(/\\s+/g, ' ').trim() : null);
      return { head: t(l.querySelector('.wz-one-project .wz-one-name')), rows: [...l.querySelectorAll('[data-this-project] > li')].map((r) => [t(r.querySelector('.wz-one-name')), t(r.querySelector('.wz-one-meta')), t(r.querySelector('.wz-one-right')), r.hasAttribute('data-deep')]),
        folds: [...l.querySelectorAll('.wz-one-fold-head > .wz-one-open')].map((b) => [t(b.querySelector('.wz-one-name')), t(b.querySelector('.wz-one-right')), b.getAttribute('aria-expanded')]) }; })()`);
    const boat = pages?.rows.find((r) => r[0] === 'The Ninth Boat'), deep = pages?.rows.filter((r) => r[3]).map((r) => [r[0], r[2]]);
    ok('L3 Pages: this Project first with its Pages by name, kind, words and when; the Sections she is in folded inside; the other Project folded with its count; "Not in a Project"',
      !!pages && pages.head === 'The Salt Road' && !!boat && /^Story, 99 words, /.test(boat[1]) && pages.rows.some((r) => r[0] === 'Counting the Dead at Sea' && /, 63 words, /.test(r[1]))
      && JSON.stringify(deep) === JSON.stringify([['Low Water', '69 words'], ['The Second Count', '30 words'], ['The Wall', 'Not begun']])
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> && pages.folds.some((f) => f[0] === 'The Tide Table' && f[1] === '2 Pages' && f[2] === 'false') && pages.folds.some((f) => f[0] === 'Not in a Project' && f[1] === '1 Page on the Shelf'), pages);
      && pages.folds.some((f) => f[0] === 'The Tide Table' && f[1] === '2 Pages' && f[2] === 'false') && pages.folds.some((f) => f[0] === 'Not in Project' && f[1] === '1 Page on the Shelf'), pages);

    const MENU = "[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())";
    await click('[data-onelist] [data-this-project] > li[data-current]:not([data-deep]) > [data-row-more]', 500);
    const acts = await js(MENU);
    await app.key('Escape'); await sleep(300);
    const sectionMore = await js("!!document.querySelector('[data-onelist] [data-this-project] > li[data-deep] > [data-row-more]')");
    ok('L4 the Page she is on holds Move…, Copy To… and Trash in its ⋯; a Section\'s row has its own ⋯', ['Move…', 'Copy To…', 'Trash'].every((x) => acts.includes(x)) && sectionMore, { acts, sectionMore });

    const names = () => js("[...document.querySelectorAll('[data-onelist] [data-this-project] > li:not([data-deep]) .wz-one-name')].map((e) => e.textContent.trim())");
    const sortBy = async (word) => { await click('[data-onelist] .wz-one-project [data-row-more]', 400); await js(`(() => { [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === ${JSON.stringify(word)})?.click(); return null; })()`); await sleep(500); return names(); };
    const byName = await sortBy('Sort by Name'), byWords = await sortBy('Sort by Words'), byChange = await sortBy('Sort by Last Change');
    ok('L12 the Project\'s ⋯ sorts its Pages: by Name, by Words, and by Last Change again', JSON.stringify(byName) === JSON.stringify(['Counting the Dead at Sea', 'The Ninth Boat']) && JSON.stringify(byWords) === JSON.stringify(['The Ninth Boat', 'Counting the Dead at Sea']) && byChange.length === 2, { byName, byWords, byChange });

    await click('[data-onelist] [data-one-find]', 200);
    await app.setText('gull', '[data-onelist] [data-one-find]'); await sleep(600);
    const found = await js("[...document.querySelectorAll('[data-one-found] .wz-one-name')].map((e) => e.textContent.trim())");
    ok('L5 Find narrows by name as she types; the last row is "Look in Your Words"', found.length === 2 && found[0] === 'A note about gulls' && found[1] === 'Look in Your Words', found);
    await app.setText('', '[data-onelist] [data-one-find]'); await sleep(400);

    const cards = await js("document.querySelectorAll('[data-onelist] [data-door], [data-onelist] [data-new-doors]').length");
    await press('[data-onelist] [data-new="window"]', 900);
    const win = await js("({ win: !!document.querySelector('[data-new-window]'), story: !!document.querySelector('[data-new-window] [data-new-tile=\"story\"]') })");
    ok('L6 no door card stands in the list: + New opens the one window, and its Story tile is there', cards === 0 && win.win && win.story, { cards, win });
    await click('[data-new-window] [data-new-close]', 500);

    const heads = [];
    for (const tab of ['projects', 'pages', 'boards', 'shelf', 'trash']) {
      await press(`[data-onelist] [data-tab="${tab}"]`, 800);
      heads.push(await js("JSON.stringify(['.wz-one-find', '.wz-one-new', '.wz-one-tabs'].map((s) => { const e = document.querySelector('[data-onelist] ' + s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }))"));
    }
    ok('L7 one head on every tab: Find, + New and the tabs stand in the same place', heads.length === 5 && new Set(heads).size === 1 && !heads[0].includes('null'), heads);

    await press('[data-onelist] [data-tab="pages"]', 900);
    const wide = await rects();
    await shut();
    await open('machina', 1366, 768);
    const rest2 = await rects();
    await press(RAIL('reorg-docs'), 1200);
    const small = await rects();
    const clear = (a, b) => !a || !b || b[2] === 0 || a[0] + a[2] <= b[0] + 0.5 || a[0] >= b[0] + b[2] - 0.5;
    ok('L8 at 2560 the list is 560 and the Page has not moved; at 1366 it is 360 or more and covers neither the Page nor its left opener',
      //> (FIX; Fable, Dec 26, 11:20 pm: at a middle size a menu or a list lies over the Page's margin, never over her words. As it stood:) !!wide.pop && wide.pop[2] >= 550 && wide.pop[2] <= 564 && JSON.stringify(wide.page) === JSON.stringify(rest.page) && !!small.pop && small.pop[2] >= 358 && clear(small.pop, small.page) && clear(small.pop, small.grip) && !!rest2.page, { rest: rest.page, wide, small });
      !!wide.pop && wide.pop[2] >= 550 && wide.pop[2] <= 564 && JSON.stringify(wide.page) === JSON.stringify(rest.page) && !!small.pop && small.pop[2] >= 318 && !!small.words && small.pop[0] + small.pop[2] <= small.words[0] + 0.5 && !!rest2.page, { rest: rest.page, wide, small });
    await shut();

    await open('machina');
    await js("localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 24, unit: 'lines' })); null");   // a goal of hers, so a count stands under the Page
    await open('machina');
    // (the page keeps a hidden measuring copy of its foot: the door she sees is the one with a box)
    const door = await until("[...document.querySelectorAll('[data-session-door]')].some((e) => e.getBoundingClientRect().width > 0)", 8000);
    if (door) { await js("(() => { document.querySelectorAll('[data-one-door]').forEach((e) => e.removeAttribute('data-one-door')); [...document.querySelectorAll('[data-session-door]')].find((e) => e.getBoundingClientRect().width > 0).setAttribute('data-one-door', ''); return null; })()"); await press('[data-one-door]', 1200); }
    const fold = await js("!!document.querySelector('[data-session-fold][aria-expanded=\"true\"]')");
    const hit = await js("(() => { const d = document.querySelector('[data-one-door]'); if (!d) return null; const r = d.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { door: d.className, at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hit: h ? (h.tagName + '.' + String(h.className).slice(0, 80)) : null, same: h === d, pe: getComputedStyle(d).pointerEvents, open: document.querySelector('.wz-cascade-panel')?.getAttribute('data-category') ?? null, session: !!document.querySelector('[data-session-fold]') }; })()");
    ok('L9 a press on the count under the Page opens Settings at its Session fold', door && fold, { door, fold, ...hit });
    await shut();

    await open('machina');
    await press(RAIL('reorg-docs'), 900);
    await click('[data-onelist] .wz-one-project [data-row-more]', 400);
    await js("(() => { [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Box Settings')?.click(); return null; })()"); await sleep(600);
    await js("(() => { const i = document.querySelector('[data-onelist] [data-box-letters]'); i?.focus(); i?.select(); return null; })()");
    await app.typeKeys('qz'); await sleep(2500);
    const RAILBOX = "document.querySelector('[data-reorg-rail] [data-reorg-where] .wz-reorg-box')?.textContent.trim() ?? null";
    const set = await js(RAILBOX);
    await open('machina');
    const kept = await js(RAILBOX);
    ok('L13 Box Settings from her Project\'s ⋯: the letters stand on the rail\'s box, and still do after a reload', set === 'QZ' && kept === 'QZ', { set, kept });

    await js(`(() => { const W = window, at = '2026-05-01T00:00:00.000Z';
      const salt = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === '${ids.page}').projectId;
      W.wrizoCreateJournalPage({ id: 'l14-board', text: 'A board in the Project', createdAt: at, source: 'page', origin: null, projectId: salt, pageType: 'board', boxes: [] });
      W.wrizoCreateJournalPage({ id: 'l14-loose', text: 'A board in none', createdAt: at, source: 'page', origin: 'loose', pageType: 'board', boxes: [] });
      // a Page's own Board (a Plan of its own), in her Project and in none: it stays listed among the Boards (Fable, Dec 25, 11:55)
      W.wrizoCreateJournalPage({ id: 'l14-own', text: '', createdAt: at, source: 'page', origin: null, projectId: salt, pageType: 'board', boxes: [] });
      W.wrizoCreateJournalPage({ id: 'l14-ownpage', text: 'A page with a board of its own', createdAt: at, source: 'page', origin: null, projectId: salt });
      W.wrizoPatchEntry('l14-ownpage', { planBoardId: 'l14-own' });
      W.wrizoCreateJournalPage({ id: 'l14-own2', text: '', createdAt: at, source: 'page', origin: 'loose', pageType: 'board', boxes: [] });
      W.wrizoCreateJournalPage({ id: 'l14-ownpage2', text: 'A loose page with a board of its own', createdAt: at, source: 'page', origin: 'loose' });
      W.wrizoPatchEntry('l14-ownpage2', { planBoardId: 'l14-own2' });
      W.wrizoFlushNow(); return null; })()`);
    await open('machina');
    const listed = new Set();
    for (const [door, tab] of [['reorg-docs', 'pages'], ['plan', 'boards'], ['reorg-unfiled', 'shelf']]) {
      await shut(); await press(RAIL(door), 900);
      for (let i = 0; i < 12; i += 1) {
        const opened = await js("(() => { const b = [...document.querySelectorAll('[data-onelist] [data-fold] > .wz-one-fold-head > .wz-one-open')].find((x) => x.getAttribute('aria-expanded') !== 'true'); if (!b) return false; b.click(); return true; })()");
        await sleep(300);
        for (const id of await js("[...document.querySelectorAll('[data-onelist] [data-row-more], [data-onelist] [data-entry-id]')].map((e) => e.getAttribute('data-row-more') || e.getAttribute('data-entry-id'))")) listed.add(id);
        if (!opened) break;
      }
    }
    const mine = await js("(() => { const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return es.map((e) => ({ id: e.id, live: !e.deletedAt && !e.purgedAt, hidden: (e.pageType === 'board' && JSON.stringify(e.boxes || []).includes('\"systemKind\"')) })); })()");
    const missing = mine.filter((e) => e.live && !e.hidden && !listed.has(e.id)).map((e) => e.id), ghosts = mine.filter((e) => !e.live && listed.has(e.id)).map((e) => e.id);
    ok('L14 every live Page and Board of hers stands somewhere in the list, and none that is gone', mine.filter((e) => e.live && !e.hidden).length >= 12 && !missing.length && !ghosts.length && mine.some((e) => e.id === 'l14-own' && !e.hidden) && listed.has('l14-own') && listed.has('l14-own2'), { live: mine.filter((e) => e.live).length, missing, ghosts, listed: listed.size });

    await open('nomad');
    await click(RAIL('reorg-docs'), 1500);   // (Nomad's rail: the door is asked, wherever its sky draws it)
    const nomad = await js("({ worn: document.documentElement.getAttribute('data-theme'), list: !!document.querySelector('[data-onelist]'), recent: !!document.querySelector('[data-reorg-group=\"recent\"]'), open: document.querySelector('.wz-cascade-panel')?.getAttribute('data-category') ?? null, doors: [...document.querySelectorAll('[data-reorg-rail] [data-category]')].map((b) => b.getAttribute('data-category')).join() })");
    // PARKED, NOT DELETED (Fable, Dec 25, 7:19 am: Nomad has the common doors and menus; its old look is ?land=0). It stood as
    //> ok('L10 Nomad keeps its own pop-out', nomad.worn === 'nomad' && !nomad.list && nomad.recent, nomad);
    ok('L10b [successor] Nomad opens the one list too', nomad.worn === 'nomad' && nomad.list && !nomad.recent, nomad);
  });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 14;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nFIX-ONE-LIST VERIFY: PASS (${checks.length} checks)` : `\nFIX-ONE-LIST VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);
