// THE ONE WINDOW BEHIND EVERY + NEW (PRESETS-B; the menu review, piece F, "3 New"; Nick's yes, Dec 25, 12:41 am; src/reorg/newWindow). Fable's asks of Dec 25 are the lines below.
//   N1  + New opens one window: eight tiles, where it goes, Every Preset
//   N2  a Story pressed saves nothing until her first word; her words are kept, and the Page wears the Story's menus
//   N3  Board > Map: unborn until she puts something on it, the pen away; then it is a Map
//   N4  Every Preset stands by family under the doors' names, by name inside each; typed into, one flat list
//   N5  the Board column holds the Visual presets
//   N6  My Presets and Bring One In stand in Every Preset though she has none
//   N7  Poem has its own door and is not in Story's list
//   N8  Not Sure?: the Guide stands alone, and the point in the middle of each answer belongs to that answer, step after step (Fable, 6:02 am)
//   N9  the Guide's Close comes back to New, and Escape shuts New
//   N10 after Every Preset, and after Not Sure?, the first Esc goes back to the tiles and the second shuts the window (Fable, 6:50 am)
//   N11 "graphic novel" typed into Every Preset gives Comic Pages, and its press makes a Board that asks how many pages (Fable, Dec 26, 6:28 am)
//   N12 Board's list ends in "More…", onto the Board presets alone (Fable, Dec 26, 7:13 am)
//   N13 on an ordinary laptop (1366 x 625, 1280 x 590) every button of New, the Board list's "More…" too, can be reached and pressed (Fable, 7:13 am, line 5)
//   N14 Find or Do gives Comic Pages for "graphic novel", after her own line with those words, and the press makes the Board (Fable, 7:13 am)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail === undefined ? '' : JSON.stringify(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(150); } return false; };
  const press = async (sel, wait = 700) => {
    const p = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, hit: !!h && (h === e || e.contains(h)) }; })()`);
    if (!p || !p.hit) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const rows = () => ev("(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt).length)");
  const last = () => ev("(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt); const e = all[all.length - 1]; return { type: e.pageType || null, menu: e.pageSettings?.menuType || null, kind: (e.boxes || []).find((b) => b.kind === 'board-meta')?.boardKind || null, text: e.text || '' }; })()");

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const p = W.wrizoCreateBinder('The Ninth Boat', 'book', d.id ?? d);
    W.wrizoCreateJournalPage({ id: 'nw-1', text: 'The water had been in the kitchen.', projectId: p.id ?? p, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoFlushNow(); window.wrizoTheme.set('machina'); return null; })()`);
  await ev("location.hash = '#/page/nw-1'; null"); await app.reload();
  await ev("window.machina2Clock?.('23:00'); null");
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
  await sleep(900);
  const openNew = async () => {
    await ev("location.hash = '#/page/nw-1'; null"); await sleep(900);
    await ev("if (!document.querySelector('[data-new=\"window\"]')) document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900);
    await press('[data-new="window"]');
    return until("!!document.querySelector('[data-new-window]')");
  };

  const opened = await openNew();
  const first = await ev("(() => { const w = document.querySelector('[data-new-window]'); return w ? { tiles: [...w.querySelectorAll('[data-new-tile] b')].map((e) => e.textContent), place: w.querySelector('[data-new-place]')?.textContent.trim(), every: !!w.querySelector('[data-new-every]') } : null; })()");
  ok('N1 + New opens one window: eight tiles, where it goes, Every Preset', opened && !!first && JSON.stringify(first.tiles) === JSON.stringify(['Blank', 'Story', 'Script', 'Poem', 'Paper', 'Work', 'Board', 'Not Sure?']) && /The Salt Road/.test(first.place) && first.every, first);

  const n0 = await rows();
  await press('[data-new-tile="story"]', 1500);
  const unborn = { rows: (await rows()) - n0, hash: await ev('location.hash') };
  await press('.forward-only-editor', 500); await app.typeKeys('Once upon a tide. '); await sleep(1500);
  await ev("location.hash = '#/page/nw-1'; null"); await sleep(1500);
  const born = await last();
  ok('N2 a Story pressed saves nothing until her first word; her words are kept and the Page wears the Story\'s menus', unborn.rows === 0 && /menu=story/.test(unborn.hash) && (await rows()) - n0 === 1 && born.menu === 'story' && born.text === 'Once upon a tide. ', { unborn, born });

  const n1 = await rows();
  await openNew(); await press('[data-new-more="board"]'); await press('[data-new-kind="map"]', 2000);
  const map = { rows: (await rows()) - n1, hash: await ev('location.hash'), canvas: await ev("!!document.querySelector('.board-canvas')"), pen: await ev("!!document.querySelector('.board-ink-bar, [data-ink-toolbar]')") };
  const c = await ev("(() => { const r = document.querySelector('.board-canvas')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()");
  if (c) { await app.doubleClick(c.x, c.y); await sleep(900); await app.typeKeys('Harbor'); await sleep(1500); await app.key('Escape'); await sleep(1500); }
  const mapped = await last();
  ok('N3 Board > Map is unborn until she puts something on it, the pen away; then it is a Map', map.rows === 0 && /named=map/.test(map.hash) && map.canvas && !map.pen && (await rows()) - n1 === 1 && mapped.type === 'board' && mapped.kind === 'map', { map, mapped });

  await openNew(); await press('[data-new-every]');
  // SUCCESSOR (FIX, Jan 1: L137's tiles hold the name in its own line over what it is for). The old line:
  //> const every = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => ({ id: g.getAttribute('data-new-group'), head: g.querySelector('h3')?.textContent, names: [...g.querySelectorAll('[data-new-preset] span')].map((e) => e.textContent) }))");
  const every = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => ({ id: g.getAttribute('data-new-group'), head: g.querySelector('h3')?.textContent, names: [...g.querySelectorAll('[data-new-preset] b')].map((e) => e.firstChild?.textContent || '') }))");
  // SUCCESSOR (FIX, Jan 1: L137's gallery stands a tile's own picks first in their family, then the rest by name (NewWindow.tsx standsAt)). The old line:
  //> const sorted = every.every((g) => g.names.every((n, i) => i === 0 || g.names[i - 1].localeCompare(n) <= 0));
  const OWN = { story: ['short-story', 'novel', 'personal-essay', 'memoir', 'fan-fiction'], script: ['screenplay-feature', 'tv-half-hour', 'tv-hour', 'short-film', 'treatment'], poem: ['poem', 'poetry-collection', 'song'], paper: ['class-essay', 'argumentative-essay', 'academic-research', 'literature-review', 'thesis-or-dissertation', 'personal-statement'], work: ['memo', 'report', 'proposal', 'blog-post', 'grant-application', 'resume', 'cover-letter'] };
  const ids = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => [...g.querySelectorAll('[data-new-preset]')].map((b) => b.getAttribute('data-new-preset')))");
  const sorted = every.every((g, k) => { const own = (OWN[g.id] || []).filter((id) => ids[k].includes(id)), rest = g.names.slice(own.length); return JSON.stringify(ids[k].slice(0, own.length)) === JSON.stringify(own) && rest.every((n, i) => i === 0 || rest[i - 1].localeCompare(n) <= 0); });
  await ev("(() => { const i = document.querySelector('[data-new-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'essay'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(600);
  const typed = await ev("({ groups: document.querySelectorAll('[data-new-window] [data-new-group]').length, rows: document.querySelectorAll('[data-new-window] [data-new-preset]').length })");
  await ev("(() => { const i = document.querySelector('[data-new-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(400);
  // SUPERSEDED (PRESETS-B, Dec 26: Everyday stands after Work, for the five of the everyday ten that have a heading of their own; Fable, 12:39 pm). As it stood:
  //> ok('N4 Every Preset stands by family under the doors\' names, by name inside each; typed into, one flat list', JSON.stringify(every.map((g) => g.head)) === JSON.stringify(['Story', 'Script', 'Poem', 'Paper', 'Work', 'Board']) && sorted && typed.groups === 0 && typed.rows > 3, { heads: every.map((g) => g.head), sorted, typed });
  ok('N4 Every Preset stands by family under the doors\' names, by name inside each; typed into, one flat list', JSON.stringify(every.map((g) => g.head)) === JSON.stringify(['Story', 'Script', 'Poem', 'Paper', 'Work', 'Everyday', 'Board']) && sorted && typed.groups === 0 && typed.rows > 3, { heads: every.map((g) => g.head), sorted, typed });
  const board = every.find((g) => g.id === 'board');
  ok('N5 the Board column holds the Visual presets', !!board && ['Thumbnail Sheet', 'Comic Pages', 'Storyboard', 'Map'].every((w) => board.names.includes(w)), board && board.names.slice(0, 12));
  const mine = await ev("({ door: !!document.querySelector('[data-new-mine-row] [data-new-mine]'), bring: document.querySelector('[data-new-mine-row] [data-new-bring]')?.textContent.trim() ?? null })");
  ok('N6 My Presets and Bring One In stand in Every Preset though she has none', mine.door && mine.bring === 'Bring One In', mine);

  await press('[data-new-back]'); await press('[data-new-more="story"]');
  const story = await ev("[...document.querySelectorAll('[data-new-list=\"story\"] [data-new-preset]')].map((e) => e.textContent)");
  ok('N7 Poem has its own door and is not in Story\'s list', story.length >= 3 && !story.includes('Poem'), story);
  await press('[data-new-more="story"]');

  await press('[data-new-tile="unsure"]', 1200);
  const steps = [];
  for (let i = 0; i < 6; i += 1) {
    const at = await ev("(() => { const all = [...document.querySelectorAll('[data-guide-option]')].filter((e) => e.getClientRects().length); if (!all.length) return null; return { n: all.length, mine: all.filter((e) => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); }).length }; })()");
    if (!at) break;
    steps.push(at);
    if (!(await press('[data-guide-option]', 900))) break;
  }
  const alone = await ev("!document.querySelector('[data-new-window]')");
  ok('N8 Not Sure?: the Guide stands alone, and the middle of each answer belongs to that answer, step after step', alone && steps.length >= 2 && steps.every((s) => s.mine === s.n), { alone, steps });

  const closer = await ev("(() => { const b = document.querySelector('[data-guide-close], .guide-close'); if (!b) return false; b.click(); return true; })()"); await sleep(900);
  const back = await ev("!!document.querySelector('[data-new-window]')");
  await ev("document.querySelector('[data-new-tile=\"blank\"]')?.focus(); null");
  await app.key('Escape'); await sleep(600);
  ok('N9 the Guide\'s Close comes back to New, and Escape shuts New', closer && back && !(await ev("!!document.querySelector('[data-new-window]')")), { closer, back });
  const esc = [];
  for (const way of ['[data-new-every]', '[data-new-tile="unsure"]']) {
    await openNew(); await press(way, 1200);
    await app.key('Escape'); await sleep(700);
    const first = await ev("!!document.querySelector('[data-new-window] [data-new-tile=blank]') && !document.querySelector('[data-guide-option]') && !document.querySelector('[data-new-search]')");
    await app.key('Escape'); await sleep(700);
    esc.push({ way, first, shut: !(await ev("!!document.querySelector('[data-new-window]')")) });
  }
  ok('N10 after Every Preset, and after Not Sure?, the first Esc goes back to the tiles and the second shuts the window', esc.every((e) => e.first && e.shut), esc);
  await openNew(); await press('[data-new-every]');
  await ev("(() => { const i = document.querySelector('[data-new-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'graphic novel'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(600);
  // SUCCESSOR (FIX, Jan 1: L137's tiles hold the name in its own line over what it is for). The old line:
  //> const hits = await ev("[...document.querySelectorAll('[data-new-window] [data-new-preset] span')].map((e) => e.textContent)");
  const hits = await ev("[...document.querySelectorAll('[data-new-window] [data-new-preset] b')].map((e) => e.firstChild?.textContent || '')");
  await press('[data-new-window] [data-new-preset="visual-comic"]', 2500);
  const asked = await ev("({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: document.querySelectorAll('.deck-wizard-option-btn').length, shut: !document.querySelector('[data-new-window]') })");
  ok('N11 "graphic novel" typed into Every Preset gives Comic Pages, and its press makes a Board that asks how many pages', hits.includes('Comic Pages') && asked.q === 'How many pages?' && asked.options >= 3 && asked.shut, { hits, asked });

  await openNew(); await press('[data-new-more="board"]');
  const tail = await ev("[...document.querySelectorAll('[data-new-list=\"board\"] button')].map((b) => b.textContent.trim())");
  await press('[data-new-further="board"]');
  // SUCCESSOR (FIX, Jan 1: L137's tiles hold the name in its own line over what it is for). The old line:
  //> const only = await ev("({ groups: [...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => g.getAttribute('data-new-group')), names: [...document.querySelectorAll('[data-new-window] [data-new-preset] span')].map((e) => e.textContent), search: !!document.querySelector('[data-new-search]') })");
  // SUCCESSOR (FIX, Jan 1: L137's "More…" opens the whole gallery at the Board's own family). The old line:
  //> const only = await ev("({ groups: [...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => g.getAttribute('data-new-group')), names: [...document.querySelectorAll('[data-new-window] [data-new-preset] b')].map((e) => e.firstChild?.textContent || ''), search: !!document.querySelector('[data-new-search]') })");
  const only = await ev("({ at: document.querySelector('[data-new-window] [data-need-door][aria-current=\"true\"]')?.getAttribute('data-need-door') ?? null, groups: [...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => g.getAttribute('data-new-group')), names: [...document.querySelectorAll('[data-new-window] [data-new-preset] b')].map((e) => e.firstChild?.textContent || ''), search: !!document.querySelector('[data-new-search]') })");
  // SUCCESSOR (FIX, Jan 1: the same). The old line:
  //> ok('N12 Board\'s list ends in "More…", onto the Board presets alone', tail.length === 7 && tail[6] === 'More…' && JSON.stringify(only.groups) === JSON.stringify(['board']) && only.names.includes('Comic Pages') && only.search, { tail, groups: only.groups, names: only.names.slice(0, 8) });
  // SUCCESSOR (FIX, Jan 1: Interior Map joins the Board list, so it is eight long (L138)). The old line:
  //> ok('N12 Board\'s list ends in "More…", onto the gallery at the Board presets', tail.length === 7 && tail[6] === 'More…' && only.at === 'board' && only.groups.includes('board') && only.names.includes('Comic Pages') && only.search, { tail, groups: only.groups, names: only.names.slice(0, 8) });
  ok('N12 Board\'s list ends in "More…", onto the gallery at the Board presets', tail.length === 8 && tail.includes('Interior Map') && tail[7] === 'More…' && only.at === 'board' && only.groups.includes('board') && only.names.includes('Comic Pages') && only.search, { tail, groups: only.groups, names: only.names.slice(0, 8) });
  await press('[data-new-close]');

  // every button of what stands in New: scrolled to inside its own box, then the point in its middle must be its own
  // SUCCESSOR (FIX, Jan 1: L137's gallery keeps My Presets standing at the foot of its first column, so a button scrolled only to the edge sits behind it; she scrolls on). Old: b.scrollIntoView({ block: 'nearest' })
  const unreached = (sel = '[data-new-window] button') => ev("[...document.querySelectorAll('" + sel + "')].filter((b) => b.getClientRects().length).filter((b) => { b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return !(y >= 0 && y <= innerHeight && x >= 0 && x <= innerWidth && h && (h === b || b.contains(h))); }).map((b) => b.textContent.trim() || b.getAttribute('aria-label'))");
  const small = [];
  for (const [w, h] of [[1366, 625], [1280, 590]]) {
    await app.emulateDpr(1, 2560, 1250); await openNew(); await app.emulateDpr(1, w, h); await sleep(700);
    const tiles = await unreached();
    await ev("document.querySelector('[data-new-window]').scrollTop = 0; null");
    const opened2 = await press('[data-new-more="board"]');
    const list = await unreached('[data-new-list="board"] button');
    const more = await press('[data-new-further="board"]');
    const listed = await unreached();
    small.push({ size: `${w}x${h}`, tiles, opened: opened2, list, more, listed: listed.slice(0, 6) });
    await press('[data-new-close]');
  }
  ok('N13 at 1366 x 625 and 1280 x 590 every button of New can be reached, the Board list\'s "More…" too', small.every((s) => s.opened && s.more && !s.tiles.length && !s.list.length && !s.listed.length), small);
  await app.emulateDpr(1, 2560, 1250); await sleep(500);

  await ev(`(() => { const p = window.wrizoCreateJournalPage; p({ id: 'nw-2', text: 'My graphic novel begins at the quay.', origin: 'journal', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' }); window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/nw-1'; null"); await sleep(1200);
  for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, nativeVirtualKeyCode: 75, modifiers: 2 });
  await until("!!document.querySelector('[data-find-q]')", 4000);
  await app.cdp('Input.insertText', { text: 'graphic novel' }); await sleep(700);
  const found = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => [r.getAttribute('data-find-row'), r.querySelector('.wz-find-label')?.textContent ?? ''])");
  const hersAt = found.findIndex((r) => /graphic novel begins/.test(r[1])), presetAt = found.findIndex((r) => r[0] === 'preset-deck-visual-comic');
  await press('[data-find-row="preset-deck-visual-comic"]', 2500);
  const asked2 = await ev("document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null");
  ok('N14 Find or Do gives Comic Pages for "graphic novel", after her own line with those words, and the press makes the Board', hersAt === 0 && presetAt > hersAt && asked2 === 'How many pages?', { found: found.slice(0, 6), hersAt, presetAt, asked2 });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
// SUPERSEDED (PRESETS-B, Dec 26: N11 added). As it stood:
//> const all = checks.length === 10 && passed === checks.length;
const all = checks.length === 14 && passed === checks.length;
console.log(all ? `NEW-WINDOW-DEC25 VERIFY: PASS (${checks.length} checks)` : `NEW-WINDOW-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);
