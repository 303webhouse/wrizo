// THE TABLETOP CAMPAIGN TYPE, SECOND SET OF FRAMES (VISUAL-B, Dec 7; Fable, Dec 7, 11:34 am items 3 and 4). 1366 wide, the theme the run asks for (Arbor is plateau), behind ?plans=1.
//   tt-answer-theme    the Projects guide's landing for Game: Tabletop Campaign with "It Makes" its nine names
//   tt-arrived-theme   what Start leaves: the Projects rail open on the one Project, the Campaign Bible open
//   gl-threads         the Threads Board of a Tabletop Campaign (Machina): three starter Cards, as the face draws them
//   gl-series-arc      the Series Arc Board of a Serial (Machina): its four starter Cards
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau,flux -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/tabletop-t2.mjs -f screens=tt-answer-theme,tt-arrived-theme
//   (the gl- frames: -f themes=machina -f screens=gl-threads,gl-series-arc, run at the base tip and at the probe tip)
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*); the Plan switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(wait); };

async function open(app, ctx) {
  const theme = (ctx && ctx.theme) || 'machina';
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); window.wrizoCreateJournalPage({ id: 'ttf-1', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-ttf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/ttf-1'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=reorg-projects]')", { label: 'the rail', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await sleep(900);
}
async function guide(app, ctx) {
  await open(app, ctx);
  await click(app, '[data-reorg-rail] [data-category=reorg-projects]');
  await click(app, '[data-new=project]', 900);
}
async function tabletopLanding(app, ctx) {
  await guide(app, ctx);
  await click(app, '[data-guide] [data-guide-more]');
  await click(app, '[data-guide] [data-guide-option=game]', 900);
}
async function board(app, ctx, projectName, boardName) {
  await app.evalJs(`(() => null)()`);
  const id = await app.evalJs(`(() => { const g = (k) => JSON.parse(localStorage.getItem(k) || '[]'); const d = g('writer-studio-drawers').find((x) => x.name === ${q(projectName)} && !x.deletedAt); if (!d) return null; const sets = g('writer-studio-projects').filter((p) => p.drawerId === d.id).map((p) => p.id); const b = g('writer-studio-journal-entries').find((e) => !e.deletedAt && e.pageType === 'board' && sets.includes(e.projectId) && (e.text || '').split('\\n')[0] === ${q(boardName)}); return b ? b.id : null; })()`);
  if (!id) return;
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-' + ${q(id)}, 'boards'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + ${q(id)}); null`);
  await app.reload();
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1600);
}

export default {
  'tt-answer-theme': async (app, ctx) => { await tabletopLanding(app, ctx); },
  'tt-arrived-theme': async (app, ctx) => { await tabletopLanding(app, ctx); await click(app, '[data-guide] [data-guide-start]', 2600); await click(app, '[data-reorg-rail] [data-category=reorg-projects]', 900); },
  'gl-threads': async (app, ctx) => { await tabletopLanding(app, ctx); await click(app, '[data-guide] [data-guide-start]', 2600); await board(app, ctx, 'Tabletop Campaign', 'Threads'); },
  'gl-series-arc': async (app, ctx) => { await guide(app, ctx); await click(app, '[data-guide] [data-guide-option=serial]'); await click(app, '[data-guide] [data-guide-option=web]'); await click(app, '[data-guide] [data-guide-start]', 2600); await board(app, ctx, 'Serial', 'Series Arc'); },
};
