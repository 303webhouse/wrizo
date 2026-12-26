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
  const every = await ev("[...document.querySelectorAll('[data-new-window] [data-new-group]')].map((g) => ({ id: g.getAttribute('data-new-group'), head: g.querySelector('h3')?.textContent, names: [...g.querySelectorAll('[data-new-preset] span')].map((e) => e.textContent) }))");
  const sorted = every.every((g) => g.names.every((n, i) => i === 0 || g.names[i - 1].localeCompare(n) <= 0));
  await ev("(() => { const i = document.querySelector('[data-new-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'essay'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(600);
  const typed = await ev("({ groups: document.querySelectorAll('[data-new-window] [data-new-group]').length, rows: document.querySelectorAll('[data-new-window] [data-new-preset]').length })");
  await ev("(() => { const i = document.querySelector('[data-new-search]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, ''); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(400);
  ok('N4 Every Preset stands by family under the doors\' names, by name inside each; typed into, one flat list', JSON.stringify(every.map((g) => g.head)) === JSON.stringify(['Story', 'Script', 'Poem', 'Paper', 'Work', 'Board']) && sorted && typed.groups === 0 && typed.rows > 3, { heads: every.map((g) => g.head), sorted, typed });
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
  const hits = await ev("[...document.querySelectorAll('[data-new-window] [data-new-preset] span')].map((e) => e.textContent)");
  await press('[data-new-window] [data-new-preset="visual-comic"]', 2500);
  const asked = await ev("({ q: document.querySelector('.deck-wizard-question')?.textContent.trim() ?? null, options: document.querySelectorAll('.deck-wizard-option-btn').length, shut: !document.querySelector('[data-new-window]') })");
  ok('N11 "graphic novel" typed into Every Preset gives Comic Pages, and its press makes a Board that asks how many pages', hits.includes('Comic Pages') && asked.q === 'How many pages?' && asked.options >= 3 && asked.shut, { hits, asked });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 700)}]`}`);
const passed = checks.filter((c) => c.pass).length;
// SUPERSEDED (PRESETS-B, Dec 26: N11 added). As it stood:
//> const all = checks.length === 10 && passed === checks.length;
const all = checks.length === 11 && passed === checks.length;
console.log(all ? `NEW-WINDOW-DEC25 VERIFY: PASS (${checks.length} checks)` : `NEW-WINDOW-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);
