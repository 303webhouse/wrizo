// THE PROJECT'S SERIES PLAN, as frames (FIX, Dec 9; step 4 S5, behind ?plans=1, Machina). Against mockup B8 (F:\wrizo-work\wrizors-dec6-presets\), 1366 wide, Machina night:
//   b8-series-plan       inside book one: the series Plan showing, this book's rows lit, the other books' dimmed and tagged, the threads lit, the foot
//   b8-switcher          the same Page with the switcher's list open: this Page's Plan, then "From the Project"
//   b8-row-menu          a series row's menu: which book it is for
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/plan-series.mjs -f screens=b8-series-plan,b8-switcher,b8-row-menu
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams; the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OPENING = 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.\n\nOn the second morning Ilse walked out past the last of the mooring posts, past the wreck of the Gull, onto sand that had been sea floor for as long as there had been a town to remember it.';

// As she sees it at her desk: Night picked (Machina's room follows the clock when she has picked none), and a mouse (headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down, as frames/plan-basics.mjs does)
const look = async (app) => {
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`);
  await sleep(500);
};

async function seed(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  const have = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bf-series')");
  if (have) return;
  await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const tide = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const dry = W.wrizoCreateBinder('The Dry Year', 'book', drawer).id;
    const salt = W.wrizoCreateBinder('Salt and Crown', 'book', drawer).id;
    const parts = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road'].map((n) => { const id = P.newPart(tide); W.wrizoPatchEntry(id, { text: ${q(OPENING)} }); P.renamePart(id, n); return id; });
    const at = '2026-04-01T00:00:00.000Z';
    const row = (id, text, seq, extra) => ({ id, kind: 'text', x: 0.05, y: 0.04 + seq * 0.09, w: 0.3, h: 0.08, z: seq + 1, text, seq, ...(extra || {}) });
    W.wrizoCreateJournalPage({ id: 'bf-series', text: 'Salt Crown · Series Plan', createdAt: at, source: 'page', origin: null, projectId: tide, pageType: 'board', boxes: [
      { id: 'bf-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'series-plan' },
      row('bf-h1', 'Book One · Tidebreak', 0, { planBook: tide }), row('bf-a', 'The crown is found, and lost', 1, { parentId: 'bf-h1' }), row('bf-b', 'Ilse learns the Warden', 2, { parentId: 'bf-h1' }),
      row('bf-h2', 'Book Two · The Dry Year', 3, { planBook: dry }), row('bf-h3', 'Book Three · Salt and Crown', 4, { planBook: salt }),
      row('bf-h4', 'Threads Across the Series', 5), row('bf-t1', 'Who rings the harbour bell?', 6, { parentId: 'bf-h4' }), row('bf-t2', "The Warden's true name", 7, { parentId: 'bf-h4' })] });
    W.wrizoAddPageLink('bf-series', { aBoxId: 'bf-a', bEntryId: parts[0] });
    W.wrizoCreateJournalPage({ id: 'bf-own', text: 'Tidebreak · Three Acts', createdAt: at, source: 'page', origin: 'loose', pageType: 'board', boxes: [row('bf-o', 'Act One', 0)] });
    W.wrizoPairing.pair('bf-own', parts[0]);
    localStorage.setItem('bf-page', parts[0]);
    localStorage.setItem('wrizo-plan-showing-' + parts[0], 'bf-series');
    W.wrizoFlushNow();
    return parts;
  })()`);
  await sleep(400);
}

const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(ms); };
async function open(app) {
  await seed(app);
  const id = await app.evalJs("localStorage.getItem('bf-page')");
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1000);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
  await click(app, '#wz-tutor-tab-plan', 900);
  await look(app);
}

export default {
  'b8-series-plan': async (app) => { await open(app); },
  'b8-switcher': async (app) => { await open(app); await click(app, '[data-plan-switcher]', 700); },
  'b8-row-menu': async (app) => { await open(app); await click(app, '[data-row-more="bf-t1"]', 700); },
};
