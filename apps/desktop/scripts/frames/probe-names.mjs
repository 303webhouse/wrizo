// PROBE (FIX, Dec 9; never merges): the width a Plan row's name has beside its marks, written on the frame. Same seed on main and on the tip.
// MORE THAN ONE PLAN, as frames (FIX, Dec 9; step 4 S2, behind ?plans=1, Machina). Against mockup B4 (F:\wrizo-work\wrizors-dec6-presets\), 1366 wide, Machina night:
//   b4-switcher-open     a Page with two Plans: the switcher and its list open ("Plans for this Page", New Plan)
//   b4-plan-showing      the same Page, the list shut: nine rows, ticks, "no Section", and the foot's line
//   b4-one-plan          a Page with one Plan: no switcher, the "+" (New Plan) beside the two doors
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/plan-several.mjs -f screens=b4-switcher-open,b4-plan-showing,b4-one-plan
// A frame is a LOOK (a PNG a person reads), never a verdict: it writes no assertion. Seeded through the app's own seams; the switch is the address's ?plans=1.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

// As she sees it at her desk: Night picked (Machina's room follows the clock when she has picked none), and a mouse (headless Chrome reports (hover:none), so the stylesheet's own (hover:hover) rules are laid down, as frames/plan-basics.mjs does)
const look = async (app) => {
  await app.evalJs("document.documentElement.setAttribute('data-room', 'dark'); null");
  await app.evalJs(`(() => { for (const sh of [...document.styleSheets]) { let rules; try { rules = [...sh.cssRules]; } catch { continue; } for (const r of rules) { if (r.type === CSSRule.MEDIA_RULE && /hover:\\s*hover/.test(r.conditionText) && !/pointer|min-width|max-width/.test(r.conditionText)) for (const inner of [...r.cssRules]) { try { sh.insertRule(inner.cssText, sh.cssRules.length); } catch { /* a rule the sheet will not take */ } } } } return null; })()`);
  await sleep(500);
};
const OPENING = 'The tide went out farther than anyone in Corrow had seen it go, and it did not come back for three days.\n\nOn the second morning Ilse walked out past the last of the mooring posts, past the wreck of the Gull, onto sand that had been sea floor for as long as there had been a town to remember it.';
const ROWS = ['Act One · The Ordinary Tide', 'The Stone Road Appears', 'Ilse Walks Out', 'The Bell Calls Them Home', 'Act Two · Under the Sea Floor', 'The Drowned Gate', 'Bargain With the Warden', 'Act Three · The Crown Wakes', 'Return of the Water'];

async function seed(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  try { await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing", { label: 'the seams', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  const have = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'sf-one')");
  if (have) return;
  await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const parts = ['Chapter 1 · Low Water', 'Chapter 2 · The Stone Road', 'Chapter 3 · Under the Wreck'].map((n, i) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: ${q(OPENING)} }); P.renamePart(id, n); return id; });
    const at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    const row = (id, text, seq, depth) => ({ id, kind: 'text', x: 0.05 + depth * 0.04, y: 0.04 + seq * 0.09, w: 0.3, h: 0.08, z: seq + 1, text, seq });
    const deep = [0, 1, 1, 1, 0, 1, 1, 0, 1];
    W.wrizoCreateJournalPage({ id: 'sf-one', text: 'Tidebreak · Three Acts', createdAt: at(1), source: 'page', origin: 'loose', pageType: 'board', boxes: ${q(ROWS)}.map((t, i) => row('sf-r' + i, t, i, deep[i])) });
    W.wrizoPairing.pair('sf-one', parts[0]);
    [0, 1, 2].forEach((i) => W.wrizoAddPageLink('sf-one', { aBoxId: 'sf-r' + i, bEntryId: parts[i] }));
    W.wrizoCreateJournalPage({ id: 'sf-two', text: "Ilse's Arc", createdAt: at(2), source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'sf-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, row('sf-a', 'She hears the bell', 0, 0)] });
    W.wrizoAddPageLink(parts[0], { bEntryId: 'sf-two' });
    W.wrizoCreateJournalPage({ id: 'sf-solo', text: ${q(OPENING)}, createdAt: at(3), source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'sf-solo-plan', text: 'Solo', createdAt: at(3), source: 'page', origin: 'loose', pageType: 'board', boxes: ['The Ordinary Tide', 'The Stone Road'].map((t, i) => row('sf-s' + i, t, i, 0)) });
    W.wrizoPairing.pair('sf-solo-plan', 'sf-solo');
    localStorage.setItem('sf-page', parts[0]);
    W.wrizoFlushNow();
    return parts;
  })()`);
  await sleep(400);
}

async function open(app, id) {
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
const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(ms); };
const pageId = (app) => app.evalJs("localStorage.getItem('sf-page')");

// per row: the name's room / the width its words need, then each child's width
const tell = (app) => app.evalJs(`(() => {
  const rows = [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => { const n = r.querySelector('[data-plan-name]') || r.querySelector('.wz-back-plan-name'); if (!n) return '?'; const kids = [...r.children].map((c) => Math.round(c.getBoundingClientRect().width)).join('+'); return n.clientWidth + '/' + n.scrollWidth + ' of row ' + Math.round(r.getBoundingClientRect().width) + ' (' + kids + ')'; });
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:90px;top:56px;z-index:99999;background:#000;color:#fff;font:11px/15px monospace;padding:4px 8px;white-space:pre'; d.textContent = 'name room/needed\\n' + rows.join('\\n'); document.body.appendChild(d); return null;
})()`);
export default {
  'names': async (app) => { await seed(app); await open(app, await pageId(app)); await tell(app); },
};
