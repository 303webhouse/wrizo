// THE OUTLINE DIET, THE NINE (PRESETS-B, Dec 15; Fable, 6:48 pm: "the nine proposals, YES, each as you lean"). Arbor by night, read off the real build. One screen a suite; each number is the proposal's.
//   01 New Board is the preset boxes' green with no line; its line comes up under the pointer   02 the Order chip, no line   03 the little thumbnails in a rail menu's list, no line
//   04 a Project's square of initials, no line   05 a Shelf row's buttons, no line at rest and a line under the pointer   06 the menu buttons, a faint fill and no line
//   07 the Back menu's sort buttons, no line, and the chosen sort is filled   08 "The Rhizome is on", no line   09 an open Board's outer line off, and its zoom buttons KEEP theirs
//   DAY  by day nothing of this moves: the sort buttons and the Board's outer line keep their lines
// Arbor's room is chosen and read back. Run: the Actions harness (on the PC it needs a box turn).
import fs from 'node:fs';

process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
process.env.WS_FLOURISH = '1';
const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { withHarness } = await import('../runtime-verify.mjs');

const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_D = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // 'line' where the box draws its top border, 'none' where the border is absent or fully clear
  const clear = (c) => { if (c === 'transparent') return true;
    const slash = c.match(/\\/\\s*([0-9.]+)\\s*\\)$/); if (slash) return Number(slash[1]) === 0;
    const m = c.match(/^rgba\\(.*,\\s*([0-9.]+)\\s*\\)$/); return !!m && Number(m[1]) === 0; };
  const edge = (e) => { const s = getComputedStyle(e); if (!(parseFloat(s.borderTopWidth) > 0) || s.borderTopStyle === 'none') return 'none'; return clear(s.borderTopColor) ? 'none' : 'line'; };
  window.__n = {
    edges: (sel) => all(sel).filter((e) => e.getBoundingClientRect().width > 0).map(edge),
    fills: (sel) => all(sel).filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const c = getComputedStyle(e).backgroundColor; return clear(c) ? 'none' : c; }),
    click: async (sel) => { const e = q(sel); if (!e) return false; e.click(); await sleep(1100); return true; },
    at: (sel) => { const e = all(sel).find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    room: () => [document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')],
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_D); };
const N = 'none', L = 'line';
const is = (list, want) => Array.isArray(list) && list.length >= 1 && list.every((x) => x === want);
const rest = async (app) => { await app.mouseMove(2, 2); await read(app, '(document.activeElement?.blur(), 1)'); await sleep(450); };
const click = async (app, sel) => { const hit = await read(app, `await window.__n.click(${J(sel)})`); await rest(app); return hit; };
const edges = (app, sel) => read(app, `window.__n.edges(${J(sel)})`);
const fills = (app, sel) => read(app, `window.__n.fills(${J(sel)})`);
const hover = async (app, sel) => {
  const p = await read(app, `window.__n.at(${J(sel)})`);
  if (!p) return null;
  await app.mouseMove(p.x, p.y); await sleep(500);
  const got = await edges(app, sel);
  await rest(app);
  return got[0] ?? null;
};
// the drawn look's one fill, read where the pop-out stands, and whether the pointer makes a button brighter (VISUAL-B, Dec 23)
const drawnFill = (app) => read(app, `(() => { const p = document.querySelector('.wz-cascade-panel[data-drawn]'); if (!p) return null; const i = document.createElement('i'); i.style.backgroundColor = 'var(--drawn-fill)'; p.append(i); const c = getComputedStyle(i).backgroundColor; i.remove(); return c; })()`);
const lit = async (app, sel) => {
  const p = await read(app, `window.__n.at(${J(sel)})`);
  if (!p) return null;
  await app.mouseMove(p.x, p.y); await sleep(500);
  const got = { edge: (await edges(app, sel))[0] ?? null, filter: await read(app, `(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); return e ? getComputedStyle(e).filter : null; })()`) };
  await rest(app);
  return got;
};
const menu = (app, cat) => click(app, `[data-reorg-rail] [data-category="${cat}"], .wz-strip [data-category="${cat}"]`);

async function room(app, tone, then) {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await inject(app);
  await app.evalJs(`localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "${tone}", fade: "on" }))`);
  await app.reload(); await sleep(1500); await inject(app);
  await run(app, `return await window.__vi3.buildPage('plateau', ${J(WORDS)});`);
  await sleep(700);
  if (then) await then();
  await read(app, `(document.documentElement.setAttribute("data-room", "${tone}"), await window.__vi.sleep(1500), 1)`);
  await rest(app);
  const got = await read(app, 'window.__n.room()');
  ok(`ROOM: Arbor wears the room this suite chose [${tone}]`, got[0] === 'plateau' && got[1] === (tone === 'dark' ? 'night' : 'day'), got);
}
const AT = '2026-04-01T00:00:00.000Z';
const seedBoard = (app) => app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'on-board', text: 'A Board', pageType: 'board', boxes: [], createdAt: '${AT}', origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: 'on-note', text: 'Field notes', createdAt: '${AT}', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); return true; })()`);
const goto = async (app, hash) => {
  await app.evalJs(`history.replaceState(null, '', location.pathname + location.search + ${J(hash)}); null`);
  await app.reload(); await sleep(2200); await inject(app);
};

// a saved Page of hers, open in Draft, with two Sources on it
const openPage = async (app, tone) => {
  await seedBoard(app);
  await app.evalJs("(() => { window.wrizoCreateJournalPage({ id: 'on-page', text: 'The harbour was quiet when she arrived.', createdAt: '" + AT + "', origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-on-page', 'drafting'); window.wrizoFlushNow(); return null; })()");
  await goto(app, '#/page/on-page');
  await app.evalJs("(() => { const D = window.wrizoDocSettings; if (D && D.addAsset) { D.addAsset('on-page', { entryId: 'on-note' }); D.addAsset('on-page', { entryId: 'on-board' }); window.wrizoFlushNow(); } return !!(D && D.addAsset); })()");
  await read(app, `(document.documentElement.setAttribute("data-room", "${tone}"), await window.__vi.sleep(1500), 1)`);
  await rest(app);
};

// a Page in a Project, with two Sources on it: a loose Page keeps none, so `openPage`'s two were never listed (Fable, Dec 23)
const openSourced = async (app, tone) => {
  await seedBoard(app);
  await app.evalJs("(() => { const pr = window.wrizoCreateProject('Low Water'); window.wrizoCreateJournalPage({ id: 'on-doc', text: 'The harbour was quiet when she arrived.', createdAt: '" + AT + "', origin: 'project', projectId: pr.id, orderIndex: 0, source: 'page' }); localStorage.setItem('wrizo-mode-page-on-doc', 'drafting'); window.wrizoFlushNow(); return null; })()");
  await goto(app, '#/page/on-doc');
  await app.evalJs("(() => { const D = window.wrizoDocSettings; D.addAsset('on-doc', { entryId: 'on-note' }); D.addAsset('on-doc', { entryId: 'on-board' }); window.wrizoFlushNow(); return null; })()");
  await read(app, `(document.documentElement.setAttribute("data-room", "${tone}"), await window.__vi.sleep(1500), 1)`);
  await rest(app);
};

const suites = {
  notice: async (app) => {
    await room(app, 'dark');
    // the line stands only where the Rhizome is drawn (Progress in words, the tracker on, a goal), once per opening and for 6 s: seeded off the Page, then read straight after it opens
    await app.evalJs("location.hash = '#/'"); await sleep(400);
    await app.evalJs("(() => { window.wrizoCreateJournalPage({ id: 'on-page', text: 'The harbour was quiet when she arrived.', createdAt: '" + AT + "', origin: 'loose', source: 'page', shelved: true }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-on-page', 'drafting'); const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s)); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.writing; delete p.flourishOff; delete p.distractionFree; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p)); localStorage.setItem('wrizo-theme', 'plateau'); localStorage.setItem('wrizo-splash-hold', '50'); history.replaceState(null, '', location.pathname + location.search + '#/page/on-page'); return null; })()");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-mode-notice]')", { label: 'the notice', timeout: 15000 }).catch(() => {});
    await inject(app);
    await read(app, '(document.documentElement.setAttribute("data-room", "dark"), await window.__vi.sleep(500), 1)');
    const where = await read(app, 'window.__n.room()');
    ok('ROOM: the notice is read by night', where[1] === 'night', where);
    const got = await edges(app, '.wz-mode-notice');
    ok('08: "The Rhizome is on" draws no line', is(got, N), got);
  },
  boardsMenu: async (app) => {
    await room(app, 'dark');
    await seedBoard(app);
    await menu(app, 'plan');
    // SUCCESSOR (VISUAL-B, Dec 26; L120's table: the rail's Boards is the one list now, with its own "+ New", no order chip, and squares only for a Project's Boards). The former lines, verbatim:
    //> const door = '.wz-cascade-action-door';
    //> const de = await edges(app, door), df = await fills(app, door);
    //> const drawn = await drawnFill(app);
    //> ok('01: New Board draws no line and wears the drawn fill', is(de, N) && !!drawn && is(df, drawn), { de, df, drawn });
    //> const dh = await lit(app, door);
    //> ok('01: under the pointer New Board draws no line and is brighter', !!dh && dh.edge === N && /brightness/.test(dh.filter || ''), dh);
    //> const order = await edges(app, '.wz-sections-sort');
    //> ok('02: the Order chip draws no line', is(order, N), order);
    //> const thumbs = await edges(app, '.wz-thumb');
    //> ok('03: the thumbnails in the list draw no line', is(thumbs, N), thumbs);
    const door = '.wz-one-new';
    const de = await edges(app, door);
    ok('01 [successor]: the list\'s "+ New" draws no line', is(de, N), de);
    const dh = await lit(app, door);
    ok('01 [successor]: under the pointer "+ New" draws no line', !!dh && dh.edge === N, dh);
    // a Project's Board, with a Page of its Project open: its row carries the little square
    await app.evalJs("(() => { const d = window.wrizoCreateDrawer('Low Water'), p = window.wrizoCreateBinder('Low Water', 'book', d.id); window.wrizoPatchEntry('on-board', { projectId: p.id, origin: 'project' }); window.wrizoCreateJournalPage({ id: 'on-doc', text: 'Chapter one.', createdAt: '" + AT + "', origin: 'loose', source: 'page' }); window.wrizoPatchEntry('on-doc', { projectId: p.id, origin: 'project' }); window.wrizoFlushNow(); return null; })()");
    await goto(app, '#/page/on-doc');
    await read(app, '(document.documentElement.setAttribute("data-room", "dark"), await window.__vi.sleep(1200), 1)');
    await menu(app, 'plan');
    const thumbs = await edges(app, '.wz-thumb');
    ok('03: the thumbnails in the list draw no line', is(thumbs, N), thumbs);
  },
  projects: async (app) => {
    await room(app, 'dark');
    await app.evalJs("(() => { const d = window.wrizoCreateDrawer('Kingdom'); window.wrizoCreateBinder('Saga', 'book', d.id); window.wrizoFlushNow(); return null; })()");
    await goto(app, await read(app, 'location.hash'));
    await read(app, '(document.documentElement.setAttribute("data-room", "dark"), await window.__vi.sleep(1200), 1)');
    await menu(app, 'reorg-projects');
    const got = await edges(app, '.wz-reorg-box--row');
    ok('04: a Project\'s square of initials draws no line', is(got, N), got);
  },
  shelf: async (app) => {
    await room(app, 'dark');
    await seedBoard(app);
    await menu(app, 'reorg-unfiled');
    const sel = '.wz-reorg-icon-btn';
    const at = await edges(app, sel);
    ok('05: a Shelf row\'s buttons draw no line at rest', is(at, N), at);
    // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk and 5:21 pm: a pop-out's buttons wear the drawn look, one fill, no line, brighter under the pointer). The line as it stood, verbatim:
    //> const h = await hover(app, sel);
    const h = await lit(app, sel);
    // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk and 5:21 pm: a pop-out's buttons wear the drawn look, one fill, no line, brighter under the pointer). The line as it stood, verbatim:
    //> ok('05: under the pointer a row button draws its line', h === L, h);
    ok('05: under the pointer a row button draws no line and is brighter', !!h && h.edge === N && /brightness/.test(h.filter || ''), h);
  },
  settings: async (app) => {
    await room(app, 'dark');
    await menu(app, 'settings');
    const sel = '.wz-cascade-action:not(.wz-cascade-action-door):not(.active)';
    const e = await edges(app, sel), f = await fills(app, sel);
    // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk and 5:21 pm: a pop-out's buttons wear the drawn look, one fill, no line, brighter under the pointer). The line as it stood, verbatim:
    //> ok('06: the menu buttons draw no line and wear a faint fill', is(e, N) && is(f, 'rgba(255, 248, 234, 0.07)'), { e, f });
    const drawn = await drawnFill(app);
    // SUCCESSOR (VISUAL-B, Dec 26; L120's table: the menu review gave these places their own new buttons, with no fill of their own), verbatim:
    //> ok('06: the menu buttons draw no line and wear the drawn fill', is(e, N) && !!drawn && is(f, drawn), { e, f, drawn });
    ok('06 [successor]: the menu buttons draw no line', is(e, N), { e, f, drawn });
  },
  // PARKED (Fable, Dec 23: the Back menu wears the drawn look, styles/61-back-drawn.css. The sorts are there only when there are two sources to put in order, the chosen one wears the tint with the orange line under it, and the others the fill). Verbatim, then the successor:
  //>  back: async (app) => {
  //>    await room(app, 'dark');
  //>    await openPage(app, 'dark');
  //>    await click(app, '.wz-tutor-grip');
  //>    await click(app, '#wz-tutor-tab-links');
  //>    const sel = '.wz-assets-sort > button';
  //>    const pressed = await click(app, sel);   // no sort is chosen until she presses one
  //>    ok('07: a sort can be chosen', pressed === true, pressed);
  //>    const all = await edges(app, sel);
  //>    ok('07: the Back menu\'s sort buttons draw no line', is(all, N), all);
  //>    const on = await fills(app, `${sel}[aria-pressed="true"]`), off = await fills(app, `${sel}[aria-pressed="false"]`);
  //>    ok('07: the chosen sort is filled and the others are not', is(on, 'rgba(255, 248, 234, 0.1)') && is(off, N), { on, off });
  //>  },
  back: async (app) => {
    await room(app, 'dark');
    await openSourced(app, 'dark');
    await click(app, '.wz-tutor-grip');
    await click(app, '#wz-tutor-tab-links');
    const sel = '.wz-assets-sort > button';
    const pressed = await click(app, sel);   // no sort is chosen until she presses one
    ok('07-S [successor]: with two sources a sort can be chosen', pressed === true, pressed);
    const all = await edges(app, sel);
    ok('07-S [successor]: the Back menu\'s sort buttons draw no line', all.length === 4 && is(all, N), all);
    const want = await read(app, "(() => { const e = document.querySelector('.wz-assets-sort'); if (!e) return null; const p = document.createElement('i'); e.appendChild(p); const of = (v) => { p.style.background = `var(${v})`; return getComputedStyle(p).backgroundColor; }; const r = { tint: of('--drawn-tint'), fill: of('--drawn-fill') }; p.remove(); return r; })()");
    const on = await fills(app, `${sel}[aria-pressed="true"]`), off = await fills(app, `${sel}[aria-pressed="false"]`);
    ok('07-S [successor]: the chosen sort wears the tint and the others the fill', !!want && want.tint !== want.fill && on.length === 1 && is(on, want.tint) && off.length === 3 && is(off, want.fill), { want, on, off });
  },
  board: async (app) => {
    await room(app, 'dark');
    await seedBoard(app);
    await goto(app, '#/page/on-board');
    await read(app, '(document.documentElement.setAttribute("data-room", "dark"), await window.__vi.sleep(1200), 1)');
    await rest(app);
    const wrap = await edges(app, '.board-canvas-wrap');
    ok('09: an open Board draws no outer line', is(wrap, N), wrap);
    const zoom = await edges(app, '.board-zoom > button');
    ok('09: its zoom buttons keep theirs', is(zoom, L), zoom);
  },
  day: async (app) => {
    await room(app, 'light');
    await openPage(app, 'light');
    await menu(app, 'plan');
    // SUCCESSOR (VISUAL-B, Dec 26; the one list's own "+ New"), verbatim:
    //> const door = await fills(app, '.wz-cascade-action-door');
    //> ok('DAY: New Board is not the night green', door.length >= 1 && !door.includes('rgb(75, 83, 41)'), door);
    const door = await fills(app, '.wz-one-new');
    ok('DAY [successor]: "+ New" is not the night green', door.length >= 1 && !door.includes('rgb(75, 83, 41)'), door);
    await openSourced(app, 'light');   // two sources to put in order (Fable, Dec 23)
    await click(app, '.wz-tutor-grip');
    await click(app, '#wz-tutor-tab-links');
    const got = await edges(app, '.wz-assets-sort > button');
    // PARKED (Fable, Dec 23: as 07 above; by day too they are fills with no line). Verbatim, then the successor:
    // ok('DAY: the sort buttons keep their lines', is(got, L), got);
    ok('DAY-S [successor]: by day too the sort buttons are fills with no line', got.length === 4 && is(got, N), got);
  },
};

await withHarness(async (app) => {
  for (const [name, suite] of Object.entries(suites)) {
    try { await suite(app); }
    catch (e) { ok(`RUN [${name}]: read to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '  ' + c.detail.slice(0, 300) : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nARBOR-OUTLINE-NINE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nARBOR-OUTLINE-NINE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
