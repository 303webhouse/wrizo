// rail-menu-frames.mjs - the opened rail menu, today and in three quieter designs (VISUAL-B; Nick, Dec 13, 2:58 am: "I'm also not in love with the thick-bordered square box that outlines the opened rail menu options that
// looks like it's sort of floating in space"; Fable, 2:59 am, 3b: one frame of today in Arbor, then three designs behind a switch, framed in Arbor, Machina and Flux).
// Run on Actions (frames.yml, screens_file), one screen per picture, 1366 wide:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch-or-sha> -f themes=plateau,machina,flux -f widths=1366 -f tones=light,dark \
//     -f screens=rail-menu-today-pages,rail-menu-a-pages,rail-menu-b-pages,rail-menu-c-pages,... -f screens_file=apps/desktop/scripts/frames/rail-menu-frames.mjs
// The switch is the URL's ?railmenu=a|b|c (read once at load by reorg/ReorgRail.tsx, which sets data-rail-menu on the page); with nothing there the rail menu is today's.
// The frames job pins the reorg OFF unless the URL asks, so each screen asks for it (?reorg=1). A seed goes through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const DOORS = { pages: 'reorg-docs', boards: 'plan', projects: 'reorg-projects', settings: 'settings' };

async function seed(app) {
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    const q = W.wrizoCreateProject('Field notes'); W.wrizoSetProjectDrawer(q.id, d.id);
    const words = 'The morning light came in low across the table, and she began to write. The kiln door stood open at the end of the yard.';
    W.wrizoCreateJournalPage({ id: 'rm-a', text: words, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'rm-b', text: words, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 });
    W.wrizoCreateJournalPage({ id: 'rm-c', text: words, createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'project', projectId: q.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);
}

async function menu(app, ctx, variant, doorName) {
  await seed(app);
  const q = variant === 'today' ? '?reorg=1' : `?reorg=1&railmenu=${variant}`;
  await app.evalJs(`history.replaceState(null, '', '/${q}#/page/rm-a'); null`);
  await app.reload();
  await waitSoft(app, "!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(900);
  const want = variant === 'today' ? null : variant;
  const got = await app.evalJs("document.documentElement.getAttribute('data-rail-menu')");
  if ((got || null) !== want) throw new Error(`data-rail-menu is ${got}, wanted ${want}`);
  const id = DOORS[doorName];
  const pt = await app.evalJs(`(() => { const b = document.querySelector('[data-reorg-rail] [data-category="${id}"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!pt) throw new Error('no rail door ' + id);
  await app.mouseDown(pt.x, pt.y); await sleep(60); await app.mouseUp(pt.x, pt.y);
  await waitSoft(app, "!!document.querySelector('.wz-cascade-panel[data-visible=\"true\"]')", { label: 'the menu open', timeout: 8000 });
  await sleep(1200);
  // park the pointer in the room, away from the menu and the rail, so no hover is drawn
  await app.mouseMove(900, 640); await sleep(400);
  console.log('rail-menu', variant, doorName, ctx.theme, ctx.tone, JSON.stringify(await app.evalJs(`(() => { const p = document.querySelector('.wz-cascade-panel'); const r = p && p.getBoundingClientRect(); const rail = document.querySelector('[data-reorg-rail]').getBoundingClientRect(); return p ? { panel: [r.left, r.top, r.width, r.height].map(Math.round), rail: [rail.left, rail.top, rail.width, rail.height].map(Math.round), cat: p.getAttribute('data-category') } : null; })()`)));
}

const screens = {};
for (const variant of ['today', 'a', 'b', 'c']) for (const door of Object.keys(DOORS)) screens[`rail-menu-${variant}-${door}`] = (app, ctx) => menu(app, ctx, variant, door);
export default screens;
