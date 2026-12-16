// rail-menu-frames.mjs - the rail, its menus and the top bar, as photographed for Fable's order of Dec 15, 1:45 pm (VISUAL-B; Nick, Dec 15, 1:40 pm). Until that day this file photographed the three trial designs behind ?railmenu=a|b|c.
// Run on Actions (frames.yml, screens_file), one screen per picture, 1366 wide:
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch-or-sha> -f themes=plateau,machina,flux -f widths=1366 -f tones=light,dark \
//     -f screens=rail-rest,rail-pages,rail-boards,rail-settings,rail-pressed,rail-more -f screens_file=apps/desktop/scripts/frames/rail-menu-frames.mjs
//   rail-rest      nothing open: the bottom group and the top bar
//   rail-pages, rail-boards, rail-settings   that rail menu open
//   rail-pressed   Boards held down under the pointer, before its menu opens. Arbor is the real build; in Machina and Flux the pushed-in look is NOT built: it is drawn here, for this picture only, by PROPOSED below
//   rail-more      the three dots at the rail's foot, open
// The frames job pins the reorg OFF unless the URL asks, so each screen asks for it (?reorg=1). A seed goes through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const DOORS = { pages: 'reorg-docs', boards: 'plan', settings: 'settings' };
const PROPOSED = "[data-reorg-rail] button[data-category]:is(:active, [aria-pressed='true']){ box-shadow:inset 2.5px 2.5px 0 rgba(0,0,0,.55), inset -2px -2px 0 color-mix(in srgb, var(--accent-rest) 60%, transparent) !important; }";

async function open(app, ctx) {
  const room = ctx.theme === 'plateau' ? `&arbor2room=${ctx.tone === 'dark' ? 'night' : 'day'}` : '';   // Arbor's dark is its night room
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
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1${room}#/page/rm-a'); null`);
  await app.reload();
  await waitSoft(app, "!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1500);
}
const at = async (app, sel) => {
  const pt = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!pt) throw new Error('not on the screen: ' + sel);
  return pt;
};
const press = async (app, sel) => { const pt = await at(app, sel); await app.mouseDown(pt.x, pt.y); await sleep(60); await app.mouseUp(pt.x, pt.y); };
const door = (id) => `[data-reorg-rail] [data-category="${id}"]`;
const park = async (app) => { await app.mouseMove(900, 640); await sleep(400); };

const screens = {
  'rail-rest': async (app, ctx) => { await open(app, ctx); await park(app); },
  'rail-pressed': async (app, ctx) => {
    await open(app, ctx);
    if (ctx.theme !== 'plateau') await app.evalJs(`(() => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(PROPOSED)}; document.head.appendChild(s); return true; })()`);
    const pt = await at(app, door('plan'));
    await app.mouseMove(pt.x, pt.y); await sleep(250);
    await app.mouseDown(pt.x, pt.y); await sleep(700);
  },
  'rail-more': async (app, ctx) => {
    await open(app, ctx);
    await press(app, '.gh-corner-glyph');
    await waitSoft(app, "!!document.querySelector('.gh-corner-menu')", { label: 'the dots menu', timeout: 8000 });
    await sleep(600); await park(app);
  },
};
for (const [name, id] of Object.entries(DOORS)) screens[`rail-${name}`] = async (app, ctx) => {
  await open(app, ctx);
  await press(app, door(id));
  await waitSoft(app, "!!document.querySelector('.wz-cascade-panel[data-visible=\"true\"]')", { label: 'the menu open', timeout: 8000 });
  await sleep(1200); await park(app);
};
export default screens;
