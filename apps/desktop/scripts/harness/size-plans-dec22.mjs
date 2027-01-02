// MY PLANS SCREENS ON HIS SCREEN (PRESETS-B; Fable, Dec 22, 1:55 pm, size-presets-brief-dec22.md; Nick's size table of Dec 18). The seven screens the brief names, and a Board's Presets (2:29 pm: 1050 wide), at 2560 x 1250 and 1366 x 768,
// night (and by day where a fault is a day fault), in Machina. The screens are built by the frames file (frames/plans-arbor.mjs), so what is measured is what was pictured.
//   S [screen size]  the window is as wide as the brief says; no word under 13 px at 2560 (11 at 1366); what was 12 to 13.5 is 15 or more; names of Cards and kinds and window titles 18; buttons and
//                    fields 36 high and nothing pressed under 28
//   F1  the Table's words, New Board's name field and the Board's filter are in the theme's own face, not Courier
//   F2  the Table stretches nothing: Name 420, every other column 220, from the left
//   F3  the Project room's Cards are one width in both rows
//   F4  one shade behind the preset editor, not two
//   F5  the padlock is the app's own drawing, not an emoji, and a locked level can be read (4.5 or better, night and day)
//   F6  by day no greyed button is fainter than 3 to 1
//   F7  Session to Story's button paints 36 px at 2560 and 32 at 1366
// Fable's three on 881d64732 (Dec 22, 2:24 pm):
//   F8  the Table's rows are 40 at 2560 and 30 at 1366, the name and its kind on one line in the middle of the row
//   F9  Analyze's window is 870 at 2560 and 694 at 1366, and the hint in its question field is not cut
//   F11 the "It Makes" list beside a rested card grows with its window: 15 px words at 2560 in a 300 px list, as today at 1366 in 240
//   F10 labels, notes and counts take the Card tag's size, so in Arbor (menus in small capitals) a Card's count is never bigger than its name
//
// Run:  node apps/desktop/scripts/harness/size-plans-dec22.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';
import screens from '../frames/plans-arbor.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SIZES = [2560, 1366];
const WINDOWS = {
  // SUCCESSOR (board-every and the one list: a new Board is made from New's window; its sheet is min(1440px, 100vw - 96px), names 22 and 18, lines 15 and 13).
  //> 'new-board': { sel: '.wz-newboard', width: { 2560: [1000, 1000], 1366: [800, 800] } },
  'new-board': { sel: '.wz-new', width: { 2560: [1440, 1440], 1366: [1270, 1270] } },
  'card-fields': { sel: '.board-popup--fields', width: { 2560: [1120, 1120], 1366: [900, 900] } },
  'preset-editor': { sel: '.wz-pe', width: { 2560: [1500, 1500], 1366: [1204, 1204] } },
  analyze: { sel: '.wz-an', inner: '.wz-an-side', width: { 2560: [250, 250], 1366: [200, 200] } },
  story: { sel: '.wz-story-box', width: { 2560: [330, 330], 1366: [268, 268] } },
  room: { sel: '.wz-room-sheet', width: { 2560: [1980, 1980], 1366: [1180, 1480] } },
  table: { sel: '.board-table', width: { 2560: [600, 2500], 1366: [900, 1300] } },
  // SUCCESSOR (board-every: every door to a preset opens New's own view, on the same sheet as New).
  //> 'board-presets': { sel: '.deck-wizard-dialog--presets', width: { 2560: [1050, 1050], 1366: [840, 840] } },
  'board-presets': { sel: '.wz-new', width: { 2560: [1440, 1440], 1366: [1270, 1270] } },
};
// today 12 to 13.5 px: 15 or more at 2560
// a Card with a face (a Person, a House, a Place) wears its Kind as the label over her name, drawn at a label's 13 (the Wrizors' People Board; Fable, Dec 23): the floor above holds it, the row words' 15 does not
//> const WORDS = '.wz-newboard-name, .wz-newboard-btn, .wz-story-line, .wz-story-note, .wz-story-make, .wz-story-cancel, .wz-room-line, .wz-room-card-line, .wz-room-tip, .wz-an-level span[data-an-name], .wz-an-questions li, .wz-an-field, .wz-an-solid, .wz-ct td, .wz-ct-count, .wz-ct-chip, .wz-pe-text, .wz-pe-ask, .wz-cf-value:not(.board-popup--face [data-card-kind]), .wz-cf-link, .wz-cf-note, .wz-cf-add, .wz-bp-line, .wz-bp-search, .wz-bp-mine';
// SUCCESSOR (Fable, Jan 1: the Project room is pictures (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
//> const WORDS = '.wz-new-tile span, .wz-newboard-name, .wz-newboard-btn, .wz-story-line, .wz-story-note, .wz-story-make, .wz-story-cancel, .wz-room-line, .wz-room-card-line, .wz-room-tip, .wz-an-level span[data-an-name], .wz-an-questions li, .wz-an-field, .wz-an-solid, .wz-ct td, .wz-ct-count, .wz-ct-chip, .wz-pe-text, .wz-pe-ask, .wz-cf-value:not(.board-popup--face [data-card-kind]), .wz-cf-link, .wz-cf-note, .wz-cf-add, .wz-bp-line, .wz-bp-search, .wz-bp-mine';
const WORDS = '.wz-new-tile span, .wz-newboard-name, .wz-newboard-btn, .wz-story-line, .wz-story-note, .wz-story-make, .wz-story-cancel, .wz-room-line, .wz-room-tile-line, .wz-room-tip, .wz-an-level span[data-an-name], .wz-an-questions li, .wz-an-field, .wz-an-solid, .wz-ct td, .wz-ct-count, .wz-ct-chip, .wz-pe-text, .wz-pe-ask, .wz-cf-value:not(.board-popup--face [data-card-kind]), .wz-cf-link, .wz-cf-note, .wz-cf-add, .wz-bp-line, .wz-bp-search, .wz-bp-mine';
// names of Cards and kinds, and window titles: 18
//> const NAMES = '.wz-newboard-title, .wz-newboard-tile-name, .wz-story-title, .wz-room-card-name, .wz-an-title, .wz-pe-name, .wz-bp-name, .wz-door-word, .deck-wizard-eyebrow';
// SUCCESSOR (Fable, Jan 1: the Project room is pictures (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
//> const NAMES = '.wz-new-head h2, .wz-new-tile b, .wz-newboard-title, .wz-newboard-tile-name, .wz-story-title, .wz-room-card-name, .wz-an-title, .wz-pe-name, .wz-bp-name, .wz-door-word, .deck-wizard-eyebrow';
const NAMES = '.wz-new-head h2, .wz-new-tile b, .wz-newboard-title, .wz-newboard-tile-name, .wz-story-title, .wz-room-own, .wz-an-title, .wz-pe-name, .wz-bp-name, .wz-door-word, .deck-wizard-eyebrow';

const MEASURE = (sel, inner) => `(() => {
  const w = document.querySelector(${J(sel)}); if (!w) return null;
  const seen = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const texts = []; const walk = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) { const t = n.textContent.trim(); const p = n.parentElement; if (!t || !p || p.closest('svg, option, [aria-hidden="true"]') || !seen(p)) continue; texts.push({ t: t.slice(0, 24), px: parseFloat(getComputedStyle(p).fontSize), cls: String(p.className).slice(0, 32) }); }
  for (const f of w.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea, select')) if (seen(f)) texts.push({ t: 'field ' + (f.value || f.placeholder || '').slice(0, 16), px: parseFloat(getComputedStyle(f).fontSize), cls: String(f.className).slice(0, 32) });
  const of = (list) => [...w.querySelectorAll(list)].filter(seen).map((e) => ({ cls: String(e.className).slice(0, 32) || e.tagName, px: parseFloat(getComputedStyle(e).fontSize), t: (e.textContent || e.value || e.placeholder || '').trim().slice(0, 20) }));
  const presses = [...w.querySelectorAll('button, input:not([type=checkbox]):not([type=radio]), select')].filter(seen).map((e) => { const b = e.getBoundingClientRect(); const t = (e.textContent || '').trim(); return { h: Math.round(b.height), w: Math.round(b.width), small: e.tagName === 'BUTTON' && t.length <= 1, what: (t || e.getAttribute('aria-label') || e.placeholder || e.tagName).slice(0, 20), cls: String(e.className).slice(0, 32) }; });
  const box = (${J(inner || null)} ? w.querySelector(${J(inner || null)}) : w).getBoundingClientRect();
  return { width: Math.round(box.width), texts, words: of(${J(WORDS)}), names: of(${J(NAMES)}), presses };
})()`;
// how a text stands against what is behind it, its own and every parent's opacity counted
const RATIO = (sel) => `(() => {
  const rgb = (v) => { const n = (v.match(/-?[\\d.]+(e-?\\d+)?/g) || []).map(Number); return v.startsWith('color(') ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]] : [n[0], n[1], n[2], n[3] === undefined ? 1 : n[3]]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  return [...document.querySelectorAll(${J(sel)})].map((e) => {
    let back = null; for (let p = e; p && !back; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 0.6) back = c; }
    back = back || [255, 255, 255, 1];
    let o = 1; for (let p = e; p && p !== document.body; p = p.parentElement) o *= Number(getComputedStyle(p).opacity);
    const ink = rgb(getComputedStyle(e).color); const a = ink[3] * o; const seen = [0, 1, 2].map((i) => ink[i] * a + back[i] * (1 - a));
    const x = lum(seen), y = lum(back);
    return { what: e.textContent.trim().slice(0, 24), ratio: Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100 };
  });
})()`;
const SHADES = `(() => [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); if (r.width < innerWidth * 0.98 || r.height < innerHeight * 0.98) return false; const n = (s.backgroundColor.match(/[\\d.]+/g) || []).map(Number); const a = n.length === 4 ? n[3] : s.backgroundColor === 'transparent' ? 0 : n.length === 3 ? 1 : 0; return a > 0.1 && a < 0.99; }).map((e) => String(e.className).slice(0, 40)))()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const fresh = async (width, theme = 'machina') => {
    await app.emulateDpr(1, width, width >= 2560 ? 1250 : 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme', '" + theme + "'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  };
  // SUCCESSOR: New's window is opened as she opens it, from the rail's Plan list and its + New.
  //> const shot = async (name, width, tone) => { await fresh(width); await screens[name](app, { tone, width, theme: 'machina' }); await sleep(500); };
  const newBoard = async () => {
    await ev("window.wrizoCreateJournalPage({ id: 'pl-page', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/pl-page'); null");
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=\"plan\"]')", { label: 'the rail', timeout: 20000 }); await sleep(900);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"plan\"]').click(); null"); await sleep(1100);
    await ev("document.querySelector('[data-onelist] [data-new=\"window\"]').click(); null"); await sleep(1300);
  };
  const shot = async (name, width, tone) => { await fresh(width); await (name === 'new-board' ? newBoard() : screens[name](app, { tone, width, theme: 'machina' })); await sleep(500); };
  const got = {};
  for (const width of SIZES) {
    for (const [name, want] of Object.entries(WINDOWS)) {
      await shot(name, width, 'dark');
      const m = await ev(MEASURE(want.sel, want.inner));
      got[`${name} ${width}`] = m;
      const floor = width === 2560 ? 13 : 11;
      const [lo, hi] = want.width[width];
      const small = m ? m.texts.filter((x) => x.px < floor - 0.01) : [];
      const thin = m && width === 2560 ? m.words.filter((x) => x.px < 15 - 0.01) : [];
      const named = m && width === 2560 ? m.names.filter((x) => x.px < 18 - 0.01) : [];
      const low = m && width === 2560 ? m.presses.filter((p) => (p.small ? p.h < 28 || p.w < 28 : p.h < 36)) : [];
      ok(`S [${name} ${width}] the window's width, its words, its names and what she presses`, !!m && m.width >= lo - 2 && m.width <= hi + 2 && m.texts.length > 0 && !small.length && !thin.length && !named.length && !low.length,
        { width: m && m.width, want: [lo, hi], small: small.slice(0, 4), thin: thin.slice(0, 4), named: named.slice(0, 3), low: low.slice(0, 4) });

      if (name === 'table' && width === 2560) {
        const face = await ev("(() => [...document.querySelectorAll('.board-table, .wz-ct td, .wz-ct th button')].slice(0, 6).map((e) => getComputedStyle(e).fontFamily))()");
        const cols = await ev("[...document.querySelectorAll('.wz-ct thead th')].map((e) => Math.round(e.getBoundingClientRect().width))");
        got.face = face; got.cols = cols;
      }
      // SUCCESSOR (Fable, Jan 1: the Project room is pictures (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
      //> if (name === 'room' && width === 2560) got.rows = await ev("[...document.querySelectorAll('.wz-room-group')].map((g) => [...g.querySelectorAll('.wz-room-cards > li')].map((li) => Math.round(li.getBoundingClientRect().width)))");
      if (name === 'room' && width === 2560) got.rows = await ev("[...document.querySelectorAll('.wz-room-group')].map((g) => [...g.querySelectorAll('.wz-room-tiles > li')].map((li) => Math.round(li.getBoundingClientRect().width)))");
      if (name === 'preset-editor' && width === 2560) got.shades = await ev(SHADES);
      if (name === 'analyze' && width === 2560) {
        got.lock = await ev("({ emoji: /\\u{1F512}/u.test(document.querySelector('.wz-an')?.textContent || ''), drawn: document.querySelectorAll('.wz-an-level:disabled .wz-an-mark svg').length, locked: document.querySelectorAll('.wz-an-level:disabled').length })");
        got.lockNight = await ev(RATIO('.wz-an-level:disabled [data-an-name]'));
      }
      //> if (name === 'new-board' && width === 2560) got.nameFace = await ev("getComputedStyle(document.querySelector('.wz-newboard-name')).fontFamily");
      if (name === 'new-board' && width === 2560) got.nameFace = await ev("getComputedStyle(document.querySelector('.wz-new-head h2')).fontFamily");
      if (name === 'table') got[`rows ${width}`] = await ev(`(() => { const mid = (e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return r.top + r.height / 2; };
        return [...document.querySelectorAll('.wz-ct tbody tr')].map((tr) => { const b = tr.getBoundingClientRect(); const [n, k] = tr.querySelectorAll('td'); return { h: Math.round(b.height), name: Math.round(mid(n) - (b.top + b.height / 2)), kind: Math.round(mid(k) - (b.top + b.height / 2)) }; }); })()`);
      if (name === 'analyze') got[`an ${width}`] = await ev(`(() => { const w = document.querySelector('.wz-an'); const f = w && w.querySelector('input'); if (!f) return null; const s = getComputedStyle(f); const c = document.createElement('canvas').getContext('2d'); c.font = s.font || (s.fontSize + ' ' + s.fontFamily);
        return { w: Math.round(w.getBoundingClientRect().width), room: Math.round(f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)), hint: Math.ceil(c.measureText(f.placeholder).width) }; })()`);
      if (name === 'story') got[`story ${width}`] = await ev("(() => { const b = document.querySelector('[data-story-open]'); if (!b) return null; const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })()");
    }
  }
  const mono = (f) => /ui-monospace|Courier/i.test(f || '');
  const filter = fs.readFileSync(path.join(HERE, '..', '..', 'src', 'styles', '45-board-filter.css'), 'utf8');
  //> ok('F1 the Table, New Board\'s name field and the Board\'s filter are in the theme\'s own face', (got.face || []).length > 0 && !(got.face || []).some(mono) && !!got.nameFace && !mono(got.nameFace) && !filter.includes('var(--font-mono'),
  ok('F1 the Table, New\'s window and the Board\'s filter are in the theme\'s own face', (got.face || []).length > 0 && !(got.face || []).some(mono) && !!got.nameFace && !mono(got.nameFace) && !filter.includes('var(--font-mono'),
    { table: got.face, name: got.nameFace, filterMono: (filter.match(/var\(--font-mono/g) || []).length });
  ok('F2 the Table stretches nothing: Name 420, every other column 220', (got.cols || []).length >= 2 && Math.abs(got.cols[0] - 420) <= 2 && got.cols.slice(1).every((w) => Math.abs(w - 220) <= 2), got.cols);
  const all = (got.rows || []).flat();
  ok('F3 the Project room\'s Cards are one width in both rows', (got.rows || []).length === 2 && all.length >= 6 && Math.max(...all) - Math.min(...all) <= 2, got.rows);
  ok('F4 one shade behind the preset editor', (got.shades || []).length === 1, got.shades);

  await shot('analyze', 2560, 'light');
  const lockDay = await ev(RATIO('.wz-an-level:disabled [data-an-name]'));
  const askDay = await ev(RATIO('.wz-an-solid:disabled'));
  ok('F5 the padlock is drawn, not an emoji, and a locked level reads 4.5 or better night and day', !!got.lock && !got.lock.emoji && got.lock.locked >= 1 && got.lock.drawn === got.lock.locked && [...(got.lockNight || []), ...lockDay].every((x) => x.ratio >= 4.5) && lockDay.length >= 1, { lock: got.lock, night: got.lockNight, day: lockDay });
  await shot('preset-editor', 2560, 'light');
  const greyDay = await ev(RATIO('.wz-pe button:disabled'));
  ok('F6 by day no greyed button is fainter than 3 to 1', greyDay.length >= 2 && askDay.length >= 1 && [...greyDay, ...askDay].every((x) => x.ratio >= 3), { editor: greyDay, ask: askDay });
  ok('F7 Session to Story\'s button paints 36 px at 2560 and 32 at 1366', J(got['story 2560']) === J([36, 36]) && J(got['story 1366']) === J([32, 32]), { big: got['story 2560'], small: got['story 1366'] });
  const rowsAt = (w, h) => (got[`rows ${w}`] || []).length >= 4 && got[`rows ${w}`].every((r) => Math.abs(r.h - h) <= 1 && Math.abs(r.name) <= 2 && Math.abs(r.kind) <= 2);
  ok('F8 the Table\'s rows are 40 at 2560 and 30 at 1366, name and kind on one line in the middle', rowsAt(2560, 40) && rowsAt(1366, 30), { big: got['rows 2560'], small: got['rows 1366'] });
  const an = (w, want) => !!got[`an ${w}`] && Math.abs(got[`an ${w}`].w - want) <= 2 && got[`an ${w}`].hint <= got[`an ${w}`].room;
  ok('F9 Analyze\'s window is 870 at 2560 and 694 at 1366, its hint not cut', an(2560, 870) && an(1366, 694), { big: got['an 2560'], small: got['an 1366'] });
  // SUCCESSOR (PRESETS-B's board-every, Fable, Dec 25, 7:49 am: a Board's presets are New's own view; no card is rested on and no list stands beside it, what a preset makes is said by its name itself). The old lines verbatim:
  //> const plate = async (width) => {
  //> await shot('board-presets', width, 'dark');
  //> const at = await ev("(() => { const c = document.querySelector('.deck-wizard-dialog [data-deck-id=\"three-act\"]'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  //> await app.mouseMove(4, 4);
  //> await sleep(500);
  //> if (at) await app.mouseMove(at.x, at.y);
  //> await sleep(1100);
  //> return ev("(() => { const p = document.querySelector('.wz-bp-plate'); if (!p) return null; return { w: Math.round(p.getBoundingClientRect().width), words: [...p.querySelectorAll('.wz-plate-part-name')].map((e) => parseFloat(getComputedStyle(e).fontSize)), label: parseFloat(getComputedStyle(p.querySelector('.wz-plate-label') || p).fontSize) }; })()");
  //> };
  //> const big = await plate(2560), small = await plate(1366);
  //> ok('F11 the "It Makes" list beside a rested card grows with its window: 15 px words in a 300 px list at 2560, 240 at 1366', !!big && !!small && Math.abs(big.w - 300) <= 2 && big.words.length >= 3 && big.words.every((x) => x >= 15) && big.label >= 13 && Math.abs(small.w - 240) <= 2 && small.words.every((x) => x >= 11), { big, small });
  await shot('board-presets', 2560, 'dark');
  const tip = await ev("document.querySelector('[data-new-window] [data-deck-id=\"three-act\"]')?.getAttribute('title') ?? null");
  ok('F11 what a preset makes is said by its name in New\'s view: "It Makes", then its three parts', !!tip && /^It Makes: /.test(tip) && tip.split(' · ').length >= 3, { tip });
  await fresh(2560, 'plateau');
  await screens.room(app, { tone: 'dark', width: 2560, theme: 'plateau' });
  await sleep(500);
  // SUCCESSOR (Fable, Jan 1: the Project room is pictures (reorg/room/ProjectRoomView.tsx)). The old line, verbatim:
  //> const sizes = await ev("({ theme: document.documentElement.getAttribute('data-theme'), names: [...document.querySelectorAll('.wz-room-card-name')].map((e) => parseFloat(getComputedStyle(e).fontSize)), labels: [...document.querySelectorAll('.wz-room-card-meta, .wz-room-group-head')].map((e) => parseFloat(getComputedStyle(e).fontSize)) })");
  // SUCCESSOR (FIX, Jan 2; Fable, Jan 2, 12:34 am: "The group heads stay as they are and count as section heads"): the pictured room’s heads (Pages, Boards) are section heads, 20 at 2560, not labels. The old lines:
  //> const sizes = await ev("({ theme: document.documentElement.getAttribute('data-theme'), names: [...document.querySelectorAll('.wz-room-own')].map((e) => parseFloat(getComputedStyle(e).fontSize)), labels: [...document.querySelectorAll('.wz-room-tile-name > small, .wz-room-group-head')].map((e) => parseFloat(getComputedStyle(e).fontSize)) })");
  //> ok('F10 in Arbor no label or count is bigger than a Card\'s name; labels are the Card tag\'s 14 at 2560', sizes.theme === 'plateau' && sizes.names.length >= 4 && sizes.labels.length >= 4 && Math.max(...sizes.labels) <= 14 && Math.max(...sizes.labels) < Math.min(...sizes.names), sizes);
  const sizes = await ev("({ theme: document.documentElement.getAttribute('data-theme'), names: [...document.querySelectorAll('.wz-room-own')].map((e) => parseFloat(getComputedStyle(e).fontSize)), labels: [...document.querySelectorAll('.wz-room-tile-name > small')].map((e) => parseFloat(getComputedStyle(e).fontSize)), heads: [...document.querySelectorAll('.wz-room-group-head')].map((e) => parseFloat(getComputedStyle(e).fontSize)) })");
  ok('F10 in Arbor no label or count is bigger than a Card\'s name; labels are the Card tag\'s 14 at 2560; the section heads are 20', sizes.theme === 'plateau' && sizes.names.length >= 4 && sizes.labels.length >= 4 && Math.max(...sizes.labels) <= 14 && Math.max(...sizes.labels) < Math.min(...sizes.names) && sizes.heads.length >= 2 && sizes.heads.every((h) => h === 20), sizes);
});

const WANT = SIZES.length * Object.keys(WINDOWS).length + 11;
const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nSIZE-PLANS-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nSIZE-PLANS-DEC22 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
