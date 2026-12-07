// THE TABLETOP CAMPAIGN TYPE (build step 3, slice T1; Fable, Dec 7, 8:46 am), as frames to look at. Machina night, 1366 wide, behind ?plans=1. One screen per file:
//   tt-list        the Projects guide, "Something Else" open: the Game answer among the others
//   tt-answer      the landing for Game: Tabletop Campaign with "It Makes" its nine names (four Pages, five Boards)
//   tt-why         the same landing with its "?" open: the brief's line
//   tt-arrived     what Start leaves: the Projects rail open on the one Project, its Pages and Boards as the tree shows them
//   tt-board-world / tt-board-people / tt-board-places / tt-board-threads / tt-board-prep   each Board as she opens it: dealt Cards, none, or the starter Cards with their questions
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/tabletop-t1.mjs -f screens=tt-list,tt-answer,tt-why,tt-arrived,tt-board-world,tt-board-people,tt-board-places,tt-board-threads,tt-board-prep
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*); the Plan switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };

async function open(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs("window.wrizoTheme.set('machina'); window.wrizoCreateJournalPage({ id: 'ttf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-ttf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/ttf-1'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await sleep(900);
}
async function guide(app) {
  await open(app);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
}
async function landing(app) {
  await guide(app);
  await click(app, '[data-guide] [data-guide-more]');
  await click(app, '[data-guide] [data-guide-option=game]', 900);
}
async function arrive(app) {
  await landing(app);
  await click(app, '[data-guide] [data-guide-start]', 2600);
}
// the Board she opens by its name: found in the Project's own entries, opened at its address
async function board(app, name) {
  await arrive(app);
  const id = await app.evalJs(`(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const d = g('writer-studio-drawers').find((x) => x.name === 'Tabletop Campaign' && !x.deletedAt); if (!d) return null; const sets = g('writer-studio-projects').filter((p) => p.drawerId === d.id).map((p) => p.id); const b = g('writer-studio-journal-entries').find((e) => !e.deletedAt && e.pageType === 'board' && sets.includes(e.projectId) && (e.text || '').split('\\n')[0] === ${q(name)}); return b ? b.id : null; })()`);
  if (!id) return;
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-' + ${q(id)}, 'boards'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + ${q(id)}); null`);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1600);
}

export default {
  'tt-list': async (app) => { await guide(app); await click(app, '[data-guide] [data-guide-more]', 900); },
  'tt-answer': async (app) => { await landing(app); },
  'tt-why': async (app) => { await landing(app); await click(app, '[data-guide] [data-guide-why]', 700); },
  'tt-arrived': async (app) => { await arrive(app); await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 900); },
  'tt-board-world': async (app) => { await board(app, 'World'); },
  'tt-board-people': async (app) => { await board(app, 'People'); },
  'tt-board-places': async (app) => { await board(app, 'Places'); },
  'tt-board-threads': async (app) => { await board(app, 'Threads'); },
  'tt-board-prep': async (app) => { await board(app, 'Session Prep'); },
};
