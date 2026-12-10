// THE PLAN TAB IN A NARROWER WINDOW, as frames (FIX, Dec 10; Fable, 1:51 am: "with ?plans=1, the Plan tab's foot line and switcher at 1100 to 1366 wide; a short list of what breaks, frames, no mends"). Machina night.
//   rows-<w>     a Page with two Plans: the switcher, ten rows with real-length names, the count line
//   switcher-<w> the same with the switcher's list open
//   series-<w>   inside a series book: the series Plan showing (book tags, "From the Project")
//   undo-<w>     after Replace: the Undo line over the foot
//   publish-<w>  Publish mode: the "include the Plan" line
// Each screen also prints one PN line: what is cut (an element whose words are wider than its box) and the panel's width. The runner takes 1366 only for itself, so a screen sets its own width.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/plan-narrow.mjs -f screens=rows-1100,...
// A frame is a LOOK, never a verdict. Seeded through the app's own seams.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const ROWS = ['The Ordinary Tide', 'The Road Appears', 'Ilse Walks Out Past the Posts', 'The Warden Calls Them Home', 'The Crown Under the Sea Floor', 'The Drowned Gate', 'A Bargain With the Warden', 'The Night the Crown Wakes', 'What the Water Kept', 'The Return of the Water'];

const MEASURE = `(() => { const panel = document.querySelector('.wz-tutor-panel'); const plan = document.querySelector('[data-back-plan]'); if (!panel || !plan) return null;
  const wide = (e) => e.scrollWidth > e.clientWidth + 1;
  const seen = (s) => [...plan.querySelectorAll(s)].filter((e) => e.offsetParent !== null);
  const cut = (s) => seen(s).filter(wide).map((e) => ({ words: (e.value ?? e.textContent ?? '').trim().slice(0, 34), box: e.clientWidth, needs: e.scrollWidth }));
  const lines = (s) => seen(s).map((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || '18')));
  const name = seen('[data-plan-row] [data-plan-name]')[0];
  const r = panel.getBoundingClientRect();
  return { win: innerWidth, panel: [Math.round(r.left), Math.round(r.width)], offRight: Math.round(r.right - innerWidth), nameBox: name ? name.clientWidth : null,
    rowNamesCut: cut('[data-plan-row] [data-plan-name]').length, rowsShown: seen('[data-plan-row]').length, firstCut: cut('[data-plan-row] [data-plan-name]')[0] ?? null,
    switcher: cut('[data-plan-switch-name], [data-plan-switch-where]'), menu: cut('.wz-plan-switch-name, .wz-plan-switch-head'), boardName: cut('[data-plan-board-name], [data-plan-board-note]'),
    count: (plan.querySelector('[data-plan-count]')?.textContent || '').trim(), countLines: lines('[data-plan-count]'), include: (plan.querySelector('[data-plan-include] span')?.textContent || '').trim(), includeLines: lines('[data-plan-include] span'),
    sideScroll: plan.scrollWidth - plan.clientWidth }; })()`;

const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(ms); };

async function seed(app, key) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
  return app.evalJs(`(() => {
    const W = window, P = W.wrizoParts, k = ${q(key)}; const at = '2026-04-01T00:00:00.000Z';
    const had = localStorage.getItem('pn-' + k); if (had) return had;
    const drawer = W.wrizoCreateDrawer('Salt Crown ' + k).id;
    const tide = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const dry = W.wrizoCreateBinder('The Dry Year', 'book', drawer).id;
    const parts = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road'].map((n) => { const id = P.newPart(tide); W.wrizoPatchEntry(id, { text: 'The tide went out farther than anyone in Corrow had seen it go.' }); P.renamePart(id, n); return id; });
    const row = (id, text, seq, extra) => ({ id, kind: 'text', x: 0.05, y: 0.04 + seq * 0.07, w: 0.3, h: 0.06, z: seq + 1, text, seq, ...(extra || {}) });
    const own = 'pn-own-' + k;
    W.wrizoCreateJournalPage({ id: own, text: 'Tidebreak · Three Acts and a Coda', createdAt: at, source: 'page', origin: 'loose', pageType: 'board', boxes: ${q(ROWS)}.map((t, i) => row(own + '-' + i, t, i)) });
    W.wrizoPairing.pair(own, parts[0]);
    const series = 'pn-series-' + k;
    W.wrizoCreateJournalPage({ id: series, text: 'Salt Crown · Series Plan', createdAt: at, source: 'page', origin: null, projectId: tide, pageType: 'board', boxes: [
      { id: series + '-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'series-plan' },
      row(series + '-h1', 'Book One · Tidebreak', 0, { planBook: tide }), row(series + '-a', 'The crown is found, and lost', 1, { parentId: series + '-h1' }), row(series + '-b', 'Ilse learns the Warden', 2, { parentId: series + '-h1' }),
      row(series + '-h2', 'Book Two · The Dry Year', 3, { planBook: dry }), row(series + '-h4', 'Threads Across the Series', 4), row(series + '-t1', 'Who rings the harbour bell?', 5, { parentId: series + '-h4' })] });
    W.wrizoAddPageLink(own, { aBoxId: own + '-0', bEntryId: parts[0] });
    localStorage.setItem('pn-' + k, parts[0]);
    W.wrizoFlushNow();
    return parts[0];
  })()`);
}

async function open(app, width, key, showing) {
  await app.emulateDpr(1, width, 768);
  const id = await seed(app, key);
  await app.evalJs(`localStorage.setItem('wrizo-plan-showing-' + ${q(id)}, ${q(showing)}); window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1000);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
  await click(app, '#wz-tutor-tab-plan', 900);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await sleep(400);
}

const say = async (app, name) => { console.log(`PN ${name} ${JSON.stringify(await app.evalJs(MEASURE))}`); };

const screens = {};
for (const w of [1100, 1240, 1366]) {
  const own = (k) => `pn-own-${k}-${w}`;
  screens[`rows-${w}`] = async (app) => { await open(app, w, `rows-${w}`, own('rows')); await say(app, `rows-${w}`); };
  screens[`switcher-${w}`] = async (app) => { await open(app, w, `switcher-${w}`, own('switcher')); await click(app, '[data-plan-switcher]', 700); await say(app, `switcher-${w}`); };
  screens[`series-${w}`] = async (app) => { await open(app, w, `series-${w}`, `pn-series-series-${w}`); await say(app, `series-${w}`); };
  screens[`undo-${w}`] = async (app) => { await open(app, w, `undo-${w}`, own('undo')); await click(app, '[data-plan-presets]', 500); await click(app, '[data-plan-preset="hero"]', 800); await click(app, '[data-meet="replace"]', 300); await click(app, '[data-meet-go]', 1100); await say(app, `undo-${w}`); };
  screens[`publish-${w}`] = async (app) => { await open(app, w, `publish-${w}`, own('publish')); await click(app, '.reorg-top .desk-mode-tab[data-mode-key="publish"]', 1200); await click(app, '#wz-tutor-tab-plan', 900); await say(app, `publish-${w}`); };
}
export default screens;
