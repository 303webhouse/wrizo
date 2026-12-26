// NEW STANDS WHOLE AND STANDS STILL (MAPS, the walk, Dec 25). In New, the lower row's lists (Paper, Work, Board) opened downward and ran out of the window: at 1366 x 768 "World" was cut in half.
// And under Every Preset the box she typed in jumped down the screen as the found names grew fewer.
//   K1  at 1366 x 768 every name in the lower row's three lists stands whole inside New's window, and is pressable
//   K2  at 2560 x 1250 the same
//   K3  the upper row's lists still open below their mark
//   K4  under Every Preset the search box stays where it is as she types
// RED on l121-joined c933c092a as it was. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/new-window-lists-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 700) => {
    const p = await q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (e === h || e.contains(h)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  // the names of one open list against the window's own box: cut, or under something, is not standing
  const list = (tile) => q(`(() => { const w = document.querySelector('[data-new-window]'), b = w && w.getBoundingClientRect(), mark = document.querySelector('[data-new-more="${tile}"]');
    const names = [...document.querySelectorAll('[data-new-list="${tile}"] button')].map((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
      return { name: e.textContent.trim().slice(0, 24), whole: !!b && r.top >= b.top - 1 && r.bottom <= Math.min(b.bottom, innerHeight) + 1, pressable: !!h && (e === h || e.contains(h)), top: Math.round(r.top) }; });
    return { names, mark: mark ? Math.round(mark.getBoundingClientRect().top) : null }; })()`);
  const lower = async (size) => {
    const seen = {};
    for (const tile of ['paper', 'work', 'board']) {
      const opened = await press(`[data-new-more="${tile}"]`);
      seen[tile] = { opened, ...(await list(tile)) };
      await press(`[data-new-more="${tile}"]`);
    }
    return { size, seen, all: Object.values(seen).every((s) => s.opened && s.names.length >= 5 && s.names.every((n) => n.whole && n.pressable)) };
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await q('window.__was = 1; null');
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateJournalPage && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
  await q("window.wrizoTheme.set('nomad'); null");
  await q("window.wrizoCreateJournalPage({ id: 'nl-1', text: 'The road runs to Ossa.', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); window.wrizoFlushNow(); location.hash = '#/page/nl-1'; null");
  await until("!!document.querySelector('[contenteditable=true]')", 'the page', 20000);
  await sleep(900);
  const openNew = async () => {
    await q("location.hash = '#/page/nl-1'; null"); await sleep(900);
    if (!(await q("!!document.querySelector('[data-new=\"window\"]')"))) await press('[data-category="reorg-docs"]', 900) || await press('[data-category="pages"]', 900);
    await press('[data-new="window"]', 900);
    return until("!!document.querySelector('[data-new-window] [data-new-tile]')", 'New', 8000);
  };

  const up1 = await openNew();
  const small = await lower('1366x768');
  ok('K1: at 1366 x 768 every name in the lower row\'s three lists stands whole inside New\'s window, and is pressable', up1 && small.all, small);
  const storyOpened = await press('[data-new-more="story"]');
  const story = await list('story');
  ok('K3: the upper row\'s lists still open below their mark', storyOpened && story.names.length >= 4 && story.names[0].top > story.mark && story.names.every((n) => n.whole && n.pressable), story);
  await press('[data-new-close]', 900);
  const box = () => q("(() => { const e = document.querySelector('[data-new-search]'); return e ? Math.round(e.getBoundingClientRect().top) : null; })()");
  await openNew(); await press('[data-new-every]', 900);
  const before = await box();
  await app.type('map'); await sleep(900);
  const after = await box();
  ok('K4: under Every Preset the search box stays where it is as she types', before !== null && after !== null && Math.abs(after - before) <= 1, { before, after });
  await press('[data-new-close]', 900);
  await app.emulateDpr(1, 2560, 1250);
  await sleep(900);
  const up2 = await openNew();
  const wide = await lower('2560x1250');
  ok('K2: at 2560 x 1250 the same', up2 && wide.all, wide);
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 4 ? `\nNEW-WINDOW-LISTS-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nNEW-WINDOW-LISTS-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nNEW-WINDOW-LISTS-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);
