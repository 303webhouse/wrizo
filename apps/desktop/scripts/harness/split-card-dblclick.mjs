// A DOUBLE-CLICK ON A CARD IN THE SPLIT OPENS THAT CARD (Nick's Nov 30 review, bug 1; nov30-review-plan.md §13.1). Live, in Flux: a double-click on a card
// in the split opened an empty CARD editor and drew an empty box over another card. The split holds the pointer on its canvas from the press on, so the
// browser hands the CLICK and the DOUBLE-CLICK to the canvas, not to the card, and the canvas read that as a double-click on empty space.
// reorg-split-edit's T1 passed because it DISPATCHES a dblclick on the card (no press, so no capture). Here every double-click is a REAL one
// (app.doubleClick: CDP Input, trusted), in all three themes.
//
// The fixture (seams only; WS_PLACE=1): a loose Board wb-b with c1 "Alpha", c2 a preset's card (a title and a prompt, no body), c3 "Gamma", c4 a linked
// card (sourceEntryId) and p5 a pinned Page; she is on the Page wb-1 beside it, DRAFT, 1920x1080; the Board opens through the split's own seam.
//
// For each theme:
//   C1  a real double-click on Alpha opens the card editor on "Alpha", and no card is drawn that was not there
//   C2  closed, storage is byte-identical (nothing written, no blank card)
//   P1  a real double-click on the preset's card opens the editor on its title, no new card; closed, storage byte-identical
//   L1  a real double-click on the linked card opens no editor and draws no new card
//   N1  a real double-click on the pinned Page opens no editor and draws no new card
//   T1  a real double-click on Gamma, " ray" typed and closed: the stored card reads "Gamma ray" and the board holds the same cards as before
//   E1  a real double-click on the EMPTY canvas still opens an empty card editor on one new card; closed empty, nothing is written and it goes
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/split-card-dblclick.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const card = (id, text, seq, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.34, h: 0.14, z: seq + 1, text, seq, ...extra });
const CARDS = [
  card('c1', 'Alpha', 0, 0.05, 0.04),
  card('c2', 'Rising Complications', 1, 0.55, 0.04, { prompt: 'What gets worse?' }),
  card('c3', 'Gamma', 2, 0.05, 0.28),
  card('c4', 'Linked words', 3, 0.55, 0.28, { sourceEntryId: 'wb-src' }),
  { id: 'p5', kind: 'page-pin', x: 0.05, y: 0.52, w: 0.34, h: 0.14, z: 5, entryId: 'wb-src', seq: 4 },
];
const STORE = "JSON.stringify(Object.keys(localStorage).filter((k) => k === 'writer-studio-journal-entries').map((k) => [k, localStorage.getItem(k)]))";
const BOARD = "JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'wb-b') || {}).boxes || null)";
const B = "document.querySelector('.wz-split-asset [data-split-board]')";
// a point on a card's lower middle: clear of its words' first line and of the selected card's corner handle
const AT = (id) => `(() => { const c = ${B}?.querySelector('[data-split-box=' + ${q(q(id))} + ']'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; })()`;
const EMPTY = `(() => { const w = ${B}?.querySelector('[data-split-board-wrap]'); if (!w) return null; const r = w.getBoundingClientRect(); const p = { x: r.left + r.width * 0.55, y: r.top + r.height * 0.9 };
  const hit = document.elementFromPoint(p.x, p.y); return w.contains(hit) && !hit.closest('[data-split-box]') ? p : null; })()`;
const IDS = `[...(${B}?.querySelectorAll('[data-split-box]') || [])].map((e) => e.getAttribute('data-split-box')).join(',')`;
const POPUP = "(() => { const p = document.querySelector('.board-popup'); const e = p && p.querySelector('.board-popup-editor'); return p ? { open: true, text: e ? e.textContent : null } : { open: false }; })()";

async function settle(app) { await sleep(300); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(500); }
const board = async (app) => JSON.parse((await app.evalJs(BOARD)) || 'null') || [];
const shut = async (app) => { if ((await app.evalJs(POPUP)).open) { await app.key('Escape'); await sleep(400); } };

async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => {
    const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const novel = W.wrizoCreateProject('Novel'); W.wrizoSetProjectDrawer(novel.id, W.wrizoCreateDrawer('Fiction').id);
    page('wb-src', 'Pinned page.', { origin: 'loose' });
    page('wb-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: ${q(CARDS)} });
    page('wb-1', 'Chapter one.', { origin: 'project', projectId: novel.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return true;
  })()`);
}
async function open(app, theme) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set(${q(theme)}); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/wb-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  await app.evalJs(`document.querySelector('.reorg-top .desk-mode-tab[data-mode-key="draft"]')?.click(); null`);
  await sleep(900);
  await app.evalJs("window.wrizoSplit && window.wrizoSplit.open('wb-1', { entryId: 'wb-b' }); null");
  await app.waitFor(`!!${B}?.querySelector('[data-split-box="c1"]')`, { label: 'the Board in the split', timeout: 8000 }).catch(() => {});
  await sleep(900);
}
// one real double-click on the point `expr` finds; returns what stands afterwards
async function dbl(app, expr) {
  await settle(app);
  const before = await app.evalJs(STORE), ids = await app.evalJs(IDS);
  const at = await app.evalJs(expr);
  if (at) { await app.doubleClick(at.x, at.y); await sleep(600); }
  return { at, before, ids, popup: await app.evalJs(POPUP), after: await app.evalJs(IDS) };
}

await withHarness(async (app) => {
  for (const [theme, name] of [['flux', 'Flux'], ['machina', 'Machina'], ['plateau', 'Arbor']]) {
    await seed(app);
    await open(app, theme);
    const on = (n) => `[${name}] ${n}`;

    const a = await dbl(app, AT('c1'));
    ok(on('C1 a real double-click on Alpha opens the card editor on "Alpha", and draws no card that was not there'),
      !!a.at && a.popup.open && a.popup.text === 'Alpha' && a.ids === a.after, { at: !!a.at, popup: a.popup, before: a.ids, after: a.after });
    await shut(app); await settle(app);
    ok(on('C2 closed, storage is byte-identical (nothing written, no blank card)'), a.popup.open && (await app.evalJs(STORE)) === a.before && (await app.evalJs(IDS)) === a.ids, { open: a.popup.open, cards: await app.evalJs(IDS) });

    const p = await dbl(app, AT('c2'));
    await shut(app); await settle(app);
    ok(on('P1 a real double-click on the preset\'s card opens the editor on its title, no new card; closed, storage byte-identical'),
      !!p.at && p.popup.open && p.popup.text === 'Rising Complications' && p.ids === p.after && (await app.evalJs(STORE)) === p.before, { popup: p.popup, before: p.ids, after: p.after });

    const l = await dbl(app, AT('c4'));
    ok(on('L1 a real double-click on the linked card opens no editor and draws no new card'), !!l.at && !l.popup.open && l.ids === l.after, { popup: l.popup, before: l.ids, after: l.after });
    await shut(app);

    const n = await dbl(app, AT('p5'));
    ok(on('N1 a real double-click on the pinned Page opens no editor and draws no new card'), !!n.at && !n.popup.open && n.ids === n.after, { popup: n.popup, before: n.ids, after: n.after });
    await shut(app);

    const had = (await board(app)).map((b) => b.id).join(',');
    const g = await dbl(app, AT('c3'));
    if (g.popup.open) {
      await app.evalJs("document.querySelector('.board-popup .board-popup-editor')?.focus(); null");
      await app.key('End'); await app.typeKeys(' ray'); await sleep(250);
    }
    await shut(app); await settle(app);
    const bg = await board(app);
    ok(on('T1 a real double-click on Gamma, " ray" typed and closed: the stored card reads "Gamma ray" and the board holds the same cards as before'),
      g.popup.open && g.popup.text === 'Gamma' && (bg.find((b) => b.id === 'c3') || {}).text === 'Gamma ray' && bg.map((b) => b.id).join(',') === had, { popup: g.popup, stored: (bg.find((b) => b.id === 'c3') || {}).text, had, has: bg.map((b) => b.id).join(',') });

    const e = await dbl(app, EMPTY);
    await shut(app); await settle(app);
    ok(on('E1 a real double-click on the empty canvas still opens an empty card editor on one new card; closed empty, nothing is written and it goes'),
      !!e.at && e.popup.open && e.popup.text === '' && e.after.split(',').length === e.ids.split(',').length + 1 && (await app.evalJs(STORE)) === e.before && (await app.evalJs(IDS)) === e.ids,
      { at: !!e.at, popup: e.popup, before: e.ids, after: e.after, now: await app.evalJs(IDS) });
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 21;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nSPLIT-CARD-DBLCLICK VERIFY: PASS (${checks.length} checks)`
  : `\nSPLIT-CARD-DBLCLICK VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
