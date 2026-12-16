// THE PROJECT ROOM FOR THE OTHER 24 TYPES, as frames to look at (VISUAL-B, Dec 15; Fable, 2:16 pm, item 6). Behind ?plans=1, Machina. One screen per type: the Project is made through the guide; for the five that bring
// four things the screen is up by itself, and for the other nineteen the frame is the first look from the Project's row.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=light,dark \
//      -f screens_file=apps/desktop/scripts/frames/project-room-all.mjs -f screens=<type ids, comma-separated>
// A frame is a LOOK (a PNG a person reads), never a verdict; the check is scripts/harness/project-room-all.mjs. Seeded through the app's own seams (window.wrizo*); the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };
const M = 'more';
const PATHS = {
  worldbuilding: ['worldbuilding'], 'book-series': ['serial', 'books'], 'art-collection': ['collection', 'art'], investigation: ['research', 'reporting'], 'work-project': [M, 'work', 'run'],
  research: ['research', 'gathering'], thesis: ['research', 'thesis'], 'class-assignments': ['class', 'taking'], memoir: [M, 'book', 'memoir'], grant: [M, 'grant', 'grant'],
  'course-i-teach': ['class', 'teaching'], 'tv-series': ['serial', 'tv', 'half'], 'poetry-collection': ['collection', 'poems'], 'nonfiction-book': [M, 'book', 'nonfiction'],
  'business-proposal': [M, 'grant', 'proposal'], 'book-proposal': [M, 'grant', 'bookproposal'], 'product-launch': [M, 'work', 'launch'], blog: ['column-blog', 'blog'],
  newsletter: ['column-blog', 'newsletter'], column: ['column-blog', 'column'], show: ['serial', 'show'], 'story-collection': ['collection', 'stories'],
  'essay-collection': ['collection', 'essays'], 'job-search': [M, 'grant', 'job'],
};
const DRAWERS = "(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]').filter((d) => !d.deletedAt).map((d) => d.id); })()";

async function frame(app, ctx, path) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs("window.wrizoTheme.set('machina'); window.wrizoCreateJournalPage({ id: 'pra-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-pra-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/pra-1'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(900);
  const had = new Set(await app.evalJs(DRAWERS));
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
  for (const id of path) await click(app, id === M ? '[data-guide] [data-guide-more]' : `[data-guide] [data-guide-option=${id}]`, 900);
  await click(app, '[data-guide] [data-guide-start]', 2800);
  if (!(await app.evalJs("!!document.querySelector('[data-project-room]')"))) {
    const made = (await app.evalJs(DRAWERS)).find((id) => !had.has(id));
    if (!made) return;
    if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
    await click(app, `[data-room-door=${q(made)}]`, 1100);
  }
  await app.mouseMove(1340, 750);
  await sleep(700);
}

export default Object.fromEntries(Object.entries(PATHS).map(([id, path]) => [id, (app, ctx) => frame(app, ctx, path)]));
