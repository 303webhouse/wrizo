// L120, VISUAL-B's reds looked at by their new doors (Fable, Dec 25, 9:30 am): what older checks guarded that piece H or a ruling moved, read as it stands now. Pictures go beside the log.
//   A1  a plain line and a headed line are both drawn, and neither is said again under its Cards
//   V1  in three looks, every view word in the row is seen, reached and carries no second, native pop-up; the same under More
//   V2  ...and the pointer on a word moves nothing: the top row keeps its height and no pop-up opens
//   V3  ...the view she is in is marked, and in Arbor and Machina its word is not the colour of the others
//   F1  in Flux, the filter's row stands under every button of the top row
//   L1  the one list's + New (Boards) stands with no line and one fill, day and night in Arbor
//   C0  every page and control was reached
// Run: node scripts/harness/l120-look-visual-b.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['A1', 'V1', 'V2', 'V3', 'F1', 'L1', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${J(got).slice(0, 1400)}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const card = (id, text, x, y) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT, sizedByHand: true });
const tie = (id, a, b, extra = {}) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: a, connB: b, updatedAt: AT, ...extra });
const BOXES = [card('a', 'Low water', 0.08, 0.06), card('b', 'The road', 0.42, 0.06), card('c', 'The inn', 0.25, 0.28), tie('t1', 'a', 'c'), tie('t2', 'b', 'c', { arrow: 'b', word: 'leads' })];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`);
  const press = async (sel, what, wait = 700) => { const p = await spot(sel); if (!p) { unreached.push(what); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const ROW = '.wz-view-words:not(.wz-view-menu) > .show-as-btn';
  const words = (sel) => ev(`[...document.querySelectorAll(${J(sel)})].map((b) => { const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), c = getComputedStyle(b); return { word: b.textContent.trim(), view: b.getAttribute('data-view'), reach: !!h && b.contains(h), title: b.getAttribute('title'), on: b.getAttribute('aria-pressed'), ink: c.color, line: c.borderBottomColor, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })`);
  const bar = () => ev("(() => { const b = document.querySelector('.reorg-top')?.getBoundingClientRect(); return { h: b ? Math.round(b.height) : null, tips: [...document.querySelectorAll('.wz-rail-tip')].filter((t) => t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden').length }; })()");

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'look', text: 'The Crossing', pageType: 'board', source: 'page', origin: 'loose', createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); null`);
  const open = async () => { await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/look'; null"); await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]') && !!document.querySelector('[data-board-more]')", { label: 'the Board', timeout: 12000 }).catch(() => unreached.push('the Board')); await sleep(1300); };

  const seen = {};
  for (const theme of ['machina', 'plateau', 'flux']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`); await sleep(900);
    await open();
    if (theme === 'machina') {
      const lines = await ev("({ drawn: document.querySelectorAll('.wz-arrow .wz-arrow-line').length, said: [...document.querySelectorAll('.board-canvas [data-box-id]')].filter((e) => /The inn/.test(e.textContent) === false && /→|The inn/.test(e.textContent)).length })");
      ok('A1 a plain line and a headed line are both drawn, and neither is said again under its Cards', lines.drawn === 2 && lines.said === 0, lines);
    }
    const row = await words(ROW), before = await bar();
    const moved = [], hovered = [];
    for (const w of row) { await app.mouseMove(w.x, w.y); await sleep(450); const now = await bar(); if (now.h !== before.h || now.tips) moved.push({ word: w.word, now }); if (w.on !== 'true') hovered.push({ word: w.word, ink: await ev(`getComputedStyle(document.querySelectorAll(${J(ROW)})[${row.indexOf(w)}]).color`) }); }
    await app.mouseMove(4, 700); await sleep(300);
    await frame(`look-${theme}-row`);
    await press('[data-board-more]', `More in ${theme}`);
    const inside = await words('[data-board-more-menu] .show-as-btn');
    await frame(`look-${theme}-more`);
    await app.key('Escape'); await sleep(300);
    seen[theme] = { row, inside, before, moved, hovered };
  }
  const all = Object.entries(seen);
  ok('V1 every view word is seen, reached and carries no native pop-up, in the row and under More', all.every(([, s]) => s.row.length >= 3 && s.inside.length >= 3 && [...s.row, ...s.inside].every((w) => w.word && w.reach && !w.title)), all.map(([t, s]) => [t, s.row.map((w) => w.word), s.inside.map((w) => w.word), [...s.row, ...s.inside].filter((w) => !w.reach || w.title).map((w) => w.word)]));
  ok('V2 the pointer on a word moves nothing and opens no pop-up', all.every(([, s]) => !s.moved.length), all.map(([t, s]) => [t, s.before.h, s.moved]));
  // SUPERSEDED (Dec 25, Fable 5:31 pm: the words were brought up to 4.5 to 1 and are one ink now; the view she is in is the one with the line under it), verbatim:
  //> ok('V3 the view she is in is marked, and in Machina and Arbor no other word, at rest or under the pointer, takes its colour', all.every(([t, s]) => { const on = s.row.find((w) => w.on === 'true'), off = s.row.find((w) => w.on !== 'true' && w.view); return !!on && on.view === 'open' && !!off && (t === 'flux' || (on.ink !== off.ink && s.hovered.every((h) => h.ink !== on.ink))); }), all.map(([t, s]) => [t, s.row.map((w) => [w.word, w.on, w.ink]), s.hovered]));
  const lined = (w) => !!w.line && w.line !== 'transparent' && !/^rgba\(.*, 0\)$/.test(w.line);
  const orange = (c) => /^rgb\(255, 15\d, 0\)$/.test(c);   // her own acts' colour: pointing is none (Fable, Dec 26)
  ok('V3 [successor] the view she is in has the line under it, and no other word has one; a word under the pointer never turns orange', all.every(([, s]) => { const under = s.row.filter(lined); return under.length === 1 && under[0].view === 'open' && under[0].on === 'true' && s.hovered.length >= 2 && s.hovered.every((h) => !orange(h.ink)); }), all.map(([t, s]) => [t, s.row.map((w) => [w.word, w.on, w.line]), s.hovered]));

  await ev("window.wrizoTheme.set('flux'); localStorage.setItem('wrizo-notes', '1'); null"); await sleep(900);
  await open();
  await press('[data-board-more]', 'More for the filter', 400); await press('[data-board-filter-door]', 'Filter Cards', 700);
  const under = await ev("(() => { const t = document.querySelector('.reorg-top'), row = document.querySelector('.board-filter'); if (!t || !row) return null; const low = [...t.querySelectorAll('button')].map((b) => { const r = b.getBoundingClientRect(); return [r.width && r.height ? r.bottom : 0, (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 24), Math.round(r.height)]; }).sort((a, b) => b[0] - a[0]).slice(0, 3); return { row: row.getBoundingClientRect().top, low }; })()");
  await frame('look-flux-filter');
  ok('F1 in Flux the filter\'s row stands under every button of the top row', !!under && under.low[0][0] <= under.row + 0.5, under);
  // the one list's + New at its Boards tab (where "New Board" stood)
  const door = [];
  await ev("window.wrizoTheme.set('plateau'); null"); await sleep(900);
  for (const tone of ['light', 'dark']) {
    await open();
    await ev(`window.wrizoThemePrefs?.set({ page: ${J(tone)} }); document.documentElement.setAttribute('data-room', ${J(tone)}); null`); await sleep(600);
    await press('[data-reorg-rail] [data-category="plan"]', 'Boards on the rail', 1200);
    door.push(await ev("(() => { const b = document.querySelector('.wz-one-new'); if (!b) return null; const c = getComputedStyle(b); return { word: b.textContent.trim(), line: [c.borderTopStyle, c.borderTopWidth, c.borderTopColor], fill: c.backgroundColor, outline: c.outlineStyle }; })()"));
    await frame(`look-list-${tone}`);
  }
  ok('L1 the list\'s + New wears no line and one fill, day and night in Arbor', door.length === 2 && door.every((d) => d && d.fill !== 'rgba(0, 0, 0, 0)' && (d.line[0] === 'none' || d.line[1] === '0px' || /, 0\)$/.test(d.line[2]))), door);
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nL120-LOOK-VISUAL-B VERIFY: PASS (${count} checks)` : `\nL120-LOOK-VISUAL-B VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
