// THE SCROLL BARS, AS SMALL AS THEY CAN BE, as frames to look at (VISUAL-B, Dec 16; Fable, 12:37 am: "Frames of the busiest scrolling places in three themes, both rooms"). The busiest places: a long page in Draft at rest, the same
// page with the pointer on its thumb (wider), the rail's Pages list, the rail's Projects list, and a Board that scrolls both ways.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,machina,flux -f widths=1366 -f tones=light,dark \
//      -f screens_file=apps/desktop/scripts/frames/scrollbars-dec16.mjs -f screens=page,page-pointer,pages-list,projects-list,board
// A frame is a LOOK (a PNG a person reads), never a verdict; the check is scripts/harness/scrollbars-thin-dec16.mjs. Seeded through the app's own seams (window.wrizo*).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const PARA = 'The rope was already there, and the well took the bucket back colder still. Whatever is worth carrying is already with you, and the rest the wind can have.';
const TEXT = ['Chapter One', ...Array.from({ length: 70 }, (_, i) => `${i + 1}. ${PARA}`)].join('\n');

async function open(app, ctx, id, ready) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!window.wrizoThemePrefs", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    for (let i = 1; i <= 28; i++) { const d = W.wrizoCreateDrawer('Story ' + i); const p = W.wrizoCreateProject('Story ' + i); W.wrizoSetProjectDrawer(p.id, d.id); }
    page('sf-1', ${q(TEXT)}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    for (let i = 1; i <= 40; i++) page('sf-p' + i, 'Morning ' + i + '\\nThe second morning.', { origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'sf-board', text: 'Board', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', origin: null,
      boxes: [{ id: 'sf-a', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.2, z: 1, text: 'The opening image' }, { id: 'sf-tall', kind: 'text', x: 0.45, y: 1.6, w: 0.3, h: 0.3, z: 2, text: 'The close' }, { id: 'sf-wide', kind: 'text', x: 1.1, y: 0.3, w: 0.3, h: 0.2, z: 3, text: 'The turn' }] });
    W.wrizoFlushNow(); return true; })()`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-sf-1', 'drafting'); window.wrizoTheme.set(${q(ctx.theme)}); window.wrizoThemePrefs.set({ page: ${q(ctx.tone === 'dark' ? 'dark' : 'light')} }); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  try { await app.waitFor(`!!document.querySelector(${q(ready)})`, { label: id, timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(1300);
}
// the scroller put at its middle; where its bar stands, and where its thumb does
const MID = (find) => `(() => { const e = ${find}; if (!e) return null; e.style.scrollBehavior = 'auto'; e.scrollTop = Math.round((e.scrollHeight - e.clientHeight) / 3);
  const r = e.getBoundingClientRect(); const k = r.width / (e.offsetWidth || 1); const rtl = getComputedStyle(e).direction === 'rtl';
  const h = e.clientHeight * k, len = Math.max(20, h * e.clientHeight / e.scrollHeight), top = r.top + h * e.scrollTop / e.scrollHeight;
  return { x: Math.round(rtl ? r.left + 5 : r.right - 5), thumb: Math.round(top + len / 2), below: Math.round(Math.min(r.bottom - 8, top + len + 40)) }; })()`;
const PAGE = "document.querySelector('.desk-frame-stage--prose .mode-scroll')";
const LIST = "[...document.querySelectorAll('.wz-cascade-panel, .wz-cascade-panel *')].filter((x) => /(auto|scroll)/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 20 && x.clientHeight > 120).sort((a, b) => b.clientHeight - a.clientHeight)[0]";

async function page(app, ctx, onThumb) {
  await open(app, ctx, 'sf-1', '.forward-only-editor');
  await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
  await sleep(1200);
  const at = await app.evalJs(MID(PAGE));
  if (!at) return;
  // Arbor paints the page's thumb only while she scrolls or the pointer is on its strip, so at rest the pointer waits on the strip below the thumb
  await app.mouseMove(at.x, onThumb ? at.thumb : at.below);
  await sleep(500);
  await app.evalJs(MID(PAGE));
  await app.mouseMove(at.x, onThumb ? at.thumb : at.below);
  await sleep(350);
}
async function list(app, ctx, door) {
  await open(app, ctx, 'sf-1', '[data-reorg-rail]');
  await app.evalJs(`document.querySelector('[data-reorg-rail] [data-category=${door}]')?.click(); null`);
  await sleep(1200);
  await app.evalJs(MID(LIST));
  await app.mouseMove(1340, 750);
  await sleep(350);
}
export default {
  page: (app, ctx) => page(app, ctx, false),
  'page-pointer': (app, ctx) => page(app, ctx, true),
  'pages-list': (app, ctx) => list(app, ctx, 'reorg-docs'),
  'projects-list': (app, ctx) => list(app, ctx, 'reorg-projects'),
  board: async (app, ctx) => { await open(app, ctx, 'sf-board', '.board-canvas-wrap'); await app.mouseMove(1340, 400); await sleep(500); },
};
