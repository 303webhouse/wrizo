// THE P / H1 / H2 / H3 PICKER, IN THE APP (reorg-plan-v2, INK queue item 1; the formatter's half is reorg-heading-picker-unit.mjs). Machina, ?reorg=1, a Draft page (BUILD), the Front menu's TEXT tab, "Paragraph" fold.
// The fixture (seams only; WS_PLACE=1): a page hp-1 holding three lines, "Alpha line", "Second line", "Third line".
//   PK1  the Paragraph fold, opened, holds the picker P, H1, H2, H3 in that order above the old H, + and -; P is the pressed one on a plain line
//   PK2  with the caret in line 2: H2 stores "## Second line" and only that line changes; H1 sets "# Second line" (a set, not a toggle); H1 again leaves it; P takes it off; the pressed button follows the line
//   PK3  a selection across all three lines: H3 sets all three, P takes all three off; the words are the same bytes either way
//   PK4  PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the picks; the editor is the same node
//   PK5  no picker outside the switch: with ?reorg off in Machina, and with it on in Plateau, the fold's picker is not there
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-heading-picker-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const STORED = "((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'hp-1') || {}).text ?? null)";
const PAGE = "(() => ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(','); }).join('|'))()";
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The picker read was the Paragraph fold's row.) As it stood, verbatim:
// const PICKER = "(() => { const g = document.querySelector('.wz-sliver [data-para-picker]'); if (!g) return null; return [...g.querySelectorAll('[data-para-pick]')].map((b) => [b.getAttribute('data-para-pick'), (b.textContent || '').trim(), b.getAttribute('aria-pressed')]); })()";
// the picker is a menu: opened for the reading if it is shut, and shut again
// PARKED (EXPORT, Dec 25: the Text menu (reorg/TextMenu.tsx, Fable) shows the styles as a row of Aa's in the menu itself; there is no style menu to open). As it stood, verbatim:
// const PICKER = "(async () => { const t = document.querySelector('.wz-sliver [data-v2-style]'); if (!t) return null; if (t.getAttribute('aria-expanded') !== 'true') { t.click(); await new Promise((r) => setTimeout(r, 250)); } const out = [...document.querySelectorAll('.wz-sliver [data-para-pick]')].map((b) => [b.getAttribute('data-para-pick'), (b.textContent || '').trim(), b.getAttribute('data-on')]); t.click(); await new Promise((r) => setTimeout(r, 250)); return out; })()";
const PICKER = "(() => { const g = document.querySelector('.wz-sliver [data-text-menu] [data-aa-row]'); if (!g) return null; return [...g.querySelectorAll('[data-para-pick]')].map((b) => [b.getAttribute('data-para-pick'), (b.textContent || '').trim(), b.getAttribute('data-on')]); })()";

async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'hp-1', text: 'Alpha line\\nSecond line\\nThird line', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
}
async function openAt(app, theme, reorg, look = 'arbor2=0') {
  await app.emulateDpr(1, 1920, 1080);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone. This file reads the picker inside the old Text tab's Paragraph fold (the new tab's picker: TV3.h1 to h3, TV4). It opens with ?textv2=0 now, the way back, where that tab is still drawn; its checks are unchanged, and the new tab's own are in text-v2-dec13.mjs). The line as it stood, verbatim:
// await app.evalJs(`history.replaceState(null, '', '/?${reorg ? 'reorg=1&' : ''}arbor2=0#/page/hp-1'); null`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The address.) As it stood, verbatim:
//   await app.evalJs(`history.replaceState(null, '', '/?${reorg ? 'reorg=1&' : ''}arbor2=0&textv2=0#/page/hp-1'); null`);
  await app.evalJs(`history.replaceState(null, '', '/?${reorg ? 'reorg=1&' : ''}${look}#/page/hp-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  if (reorg) {
    await app.evalJs('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(900);
  } else {
    await app.evalJs("[...document.querySelectorAll('.desk-mode-tab')].find((b) => /draft|build/i.test(b.getAttribute('data-mode-key') || ''))?.click(); null"); await sleep(900);
  }
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
  // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
  await app.evalJs("document.querySelector('#wz-sliver-tab-text:not([aria-selected=\"true\"])')?.click(); null"); await sleep(300);
}
const openFold = async (app) => { await app.evalJs(`(() => { const b = document.querySelector('.wz-sliver [data-text-fold="paragraph"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()`); await sleep(300); };
// the caret in a line (by its first words), or the whole page selected
const caretIn = (words) => `(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf(${q(words)}); if (i >= 0) { const s = getSelection(); s.setBaseAndExtent(n, i + 3, n, i + 3); return true; } } return false; })()`;
const selectAllText = "(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); return true; })()";
async function stored(app, until) {
  for (let i = 0; i < 25; i += 1) {
    await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(250);
    const v = await app.evalJs(STORED);
    if (until === undefined || v === until) return v;
  }
  return app.evalJs(STORED);
}
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. A pick opens the menu first.) As it stood, verbatim:
// const press = (act) => click(`.wz-sliver [data-para-pick="${act}"]`);
// PARKED (EXPORT, Dec 25: the Text menu (reorg/TextMenu.tsx, Fable) shows the styles as a row of Aa's in the menu itself; there is no style menu to open). As it stood, verbatim:
// const press = (act) => `(async () => { const t = document.querySelector('.wz-sliver [data-v2-style]'); if (!t) return false; if (t.getAttribute('aria-expanded') !== 'true') { t.click(); await new Promise((r) => setTimeout(r, 250)); } const b = document.querySelector('.wz-sliver [data-para-pick="${act}"]'); if (!b || b.disabled) return false; b.click(); return true; })()`;
const press = (act) => click(`.wz-sliver [data-text-menu] [data-para-pick="${act}"]`);

await withHarness(async (app) => {
  await seed(app);
  await openAt(app, 'machina', true);
  await openFold(app);
  const p0 = await app.evalJs(PICKER);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. PK1 read the Paragraph fold.) As it stood, verbatim:
//   const order = await app.evalJs("(() => { const f = document.querySelector('.wz-sliver [data-text-fold-body=\"paragraph\"]'); if (!f) return null; const pk = f.querySelector('[data-para-picker]'), hd = f.querySelector('.wz-sliver-format:not([data-para-picker])'); return !!pk && !!hd && !!(pk.compareDocumentPosition(hd) & Node.DOCUMENT_POSITION_FOLLOWING) && !!hd.querySelector('.mode-tbtn'); })()");
//   // PARKED 2026-12-03 (POLISH, item 3, A10/C4: no row of its own for "H" or for the three dots; Fable, Dec 2, 4:17 pm). The lines as they stood, verbatim; live successor below:
//   // ok('PK1 the Paragraph fold, opened, holds the picker P, H1, H2, H3 in that order above the old H, + and -; P is the pressed one on a plain line',
//   // !!p0 && JSON.stringify(p0.map((b) => b[0] + ':' + b[1])) === JSON.stringify(['para:P', 'h1:H1', 'h2:H2', 'h3:H3']) && p0[0][2] === 'true' && p0.slice(1).every((b) => b[2] === 'false') && order === true, { p0, order });
//   const loneH = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-fold-body=\"paragraph\"] button')].filter((b) => (b.textContent || '').trim() === 'H').length");
//   ok('PK1 [successor] the Paragraph fold, opened, holds the picker P, H1, H2, H3 in that order above the lists row, and no "H" button of its own; P is the pressed one on a plain line',
//     !!p0 && JSON.stringify(p0.map((b) => b[0] + ':' + b[1])) === JSON.stringify(['para:P', 'h1:H1', 'h2:H2', 'h3:H3']) && p0[0][2] === 'true' && p0.slice(1).every((b) => b[2] === 'false') && order === true && loneH === 0, { p0, order, loneH });
// PARKED (EXPORT, Dec 25: the Text menu (reorg/TextMenu.tsx, Fable) shows the styles as a row of Aa's in the menu itself; there is no style menu to open). PK1 as it stood, verbatim:
//   const loneH = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-v2-format] button')].filter((b) => (b.textContent || '').trim() === 'H').length");
//   ok('PK1 [successor 2] the style picker, opened, lists Paragraph, H1, H2, H3 in that order, and there is no "H" button of its own; Paragraph is the lit one on a plain line',
//     !!p0 && JSON.stringify(p0.map((b) => b[0])) === JSON.stringify(['para', 'h1', 'h2', 'h3']) && p0.every((b) => b[1].length > 0) && p0[0][2] === 'true' && p0.slice(1).every((b) => b[2] === 'false') && loneH === 0, { p0, loneH });
  const loneH = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] button')].filter((b) => (b.textContent || '').trim() === 'H').length");
  const on = (list) => (list || []).filter((b) => b[2] === 'true').map((b) => b[0]).join();
  ok('PK1 [successor 3] the Aa row holds Heading 1, Heading 2, Heading 3, Paragraph in that order, and there is no "H" button of its own; Paragraph is the lit one on a plain line',
    !!p0 && JSON.stringify(p0.map((b) => b[0])) === JSON.stringify(['h1', 'h2', 'h3', 'para']) && p0.every((b) => b[1].length > 0) && on(p0) === 'para' && loneH === 0, { p0, loneH });


  const mark = await app.evalJs("document.querySelector('.forward-only-editor').__hpMark = 1; " + PAGE);
  await app.evalJs(caretIn('Second')); await sleep(300);
  await app.evalJs(press('h2'));
  const a = await stored(app, 'Alpha line\n## Second line\nThird line');
  const lit2 = await app.evalJs(PICKER);
  await app.evalJs(caretIn('Second')); await app.evalJs(press('h1'));
  const b = await stored(app, 'Alpha line\n# Second line\nThird line');
  await app.evalJs(caretIn('Second')); await app.evalJs(press('h1'));
  const c = await stored(app);
  await app.evalJs(caretIn('Second')); await app.evalJs(press('para'));
  const d = await stored(app, 'Alpha line\nSecond line\nThird line');
  const litP = await app.evalJs(PICKER);
// PARKED (EXPORT, Dec 25: the Text menu (reorg/TextMenu.tsx, Fable) shows the styles as a row of Aa's in the menu itself; there is no style menu to open; Paragraph is no longer the first of the row). PK2's condition as it stood, verbatim:
//     a === 'Alpha line\n## Second line\nThird line' && !!lit2 && lit2.find((x) => x[0] === 'h2')[2] === 'true' && b === 'Alpha line\n# Second line\nThird line' && c === 'Alpha line\n# Second line\nThird line' && d === 'Alpha line\nSecond line\nThird line' && !!litP && litP[0][2] === 'true', { a, b, c, d, lit2, litP });
  ok('PK2 with the caret in line 2: H2 stores "## Second line" and only that line changes; H1 sets "# Second line" (a set, not a toggle); H1 again leaves it; P takes it off; the pressed button follows the line',
    a === 'Alpha line\n## Second line\nThird line' && on(lit2) === 'h2' && b === 'Alpha line\n# Second line\nThird line' && c === 'Alpha line\n# Second line\nThird line' && d === 'Alpha line\nSecond line\nThird line' && on(litP) === 'para', { a, b, c, d, lit2, litP });

  await app.evalJs(selectAllText); await app.evalJs(press('h3'));
  const e = await stored(app, '### Alpha line\n### Second line\n### Third line');
  await app.evalJs(selectAllText); await app.evalJs(press('para'));
  const f = await stored(app, 'Alpha line\nSecond line\nThird line');
  ok('PK3 a selection across all three lines: H3 sets all three, P takes all three off; the words are the same bytes either way',
    e === '### Alpha line\n### Second line\n### Third line' && f === 'Alpha line\nSecond line\nThird line', { e, f });

  const after = await app.evalJs(PAGE);
  const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__hpMark");
  ok('PK4 PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the picks; the editor is the same node', mark === after && same, { mark, after, same });

  await openAt(app, 'machina', false); await openFold(app);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. PK5 looks for the picker that exists.) As it stood, verbatim:
//   const off = await app.evalJs("!!document.querySelector('.wz-sliver [data-para-picker]')");
//   await openAt(app, 'plateau', true); await openFold(app);
//   const plateau = await app.evalJs("!!document.querySelector('.wz-sliver [data-para-picker]')");
// PARKED (EXPORT, Dec 25: there is no [data-v2-style] anywhere now, so PK5 could not fail; and Arbor has the Text menu as Machina has (Fable: the same bones in every look)). PK5 as it stood, verbatim:
//   const off = await app.evalJs("!!document.querySelector('.wz-sliver [data-v2-style]')");
//   await openAt(app, 'plateau', true); await openFold(app);
//   const plateau = await app.evalJs("!!document.querySelector('.wz-sliver [data-v2-style]')");
//   ok('PK5 no picker outside the switch: with ?reorg off in Machina, and with it on in Plateau, the picker is not there', off === false && plateau === false, { off, plateau });
  const off = await app.evalJs("!!document.querySelector('.wz-sliver [data-text-menu] [data-aa-row]')");
  await openAt(app, 'plateau', true);
  const plateau = await app.evalJs("!!document.querySelector('.wz-sliver [data-text-menu] [data-aa-row]')");
  // PARKED (EXPORT, Dec 25: this opens the CLASSIC Arbor (?arbor2=0), which never has the new frame (reorg/themeGate.ts), so "it is there" could not hold). As it stood, verbatim:
  //   ok('PK5 [successor] with ?reorg off in Machina the Aa row is not there; with it on in Arbor (plateau) it is', off === false && plateau === true, { off, plateau });
  await openAt(app, 'plateau', true, '');
  const arbor = await app.evalJs("!!document.querySelector('.wz-sliver [data-text-menu] [data-aa-row]')");
  ok('PK5 [successor 2] the Aa row is not there with ?reorg off in Machina, nor in the classic Arbor (?arbor2=0, which never has the new frame); in Arbor it is', off === false && plateau === false && arbor === true, { off, plateau, arbor });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 5;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nREORG-HEADING-PICKER-LIVE VERIFY: PASS (${checks.length} checks)`
  : `\nREORG-HEADING-PICKER-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
