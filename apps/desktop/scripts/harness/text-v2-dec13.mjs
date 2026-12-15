// THE FRONT MENU'S TEXT TAB WITH THE PARKED ITEMS, BEHIND ?textv2=1 (POLISH, Dec 13; Fable's orders, 12:52 pm: "write the committed scenario: switch off = today's menu, exactly; switch on = each style choice and B, I, U pressed
// on a real page and the page changes as today's controls change it; the foot pinned; no control covered"). Machina, ?reorg=1, a Draft page, the Front menu's TEXT tab, 1366 x 768. Pages are seeded through the seams.
//   TV1  the switch OFF is today's menu: no lit box, no second line, no Page Setup icon at the foot; the Paragraph fold and its picker are there
//   TV2  the switch ON: one lit box holds the style picker and B, I, U; one line holds the list control, outdent, indent and Left / Centre / Right; More holds S, superscript, subscript and the quote; the old Paragraph fold is not drawn
//   TV3.<act>  for each of B, I, U, S, superscript, subscript, H1, H2, H3, Centre, Indent: the same page, all of it selected, the control pressed with the switch on, gives the SAME stored page (the whole entry) as today's control with the switch off - and the page changed
//   TV4  the style picker names the line's style: after H2 on a line the picker's word is H2's
//   TV5  THE FOOT IS PINNED: with More and the symbols fold both open the foot's bottom is the panel's (within 3 px) and the foot is on screen
//   TV6  NO CONTROL IS COVERED: every control wholly inside the menu's body and every foot control is the thing at its own centre
//   TV7  PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the folds, the style menu and Page Setup open and close; the editor is the same node
//   TV8  Page Setup: the foot's icon opens the page's setup in place and the old setup zone is not drawn
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/text-v2-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const TEXT = 'Alpha line\\nSecond line\\nThird line';
const ENTRY = (id) => `(() => { const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${q(id)})); if (!e) return null; const c = { ...e }; for (const k of Object.keys(c)) if (/updated|modified/i.test(k)) delete c[k]; return JSON.stringify(c); })()`;
const PAGE = "(() => ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => { const p = document.querySelector(s); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(','); }).join('|'))()";
const selectAllText = "(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); return true; })()";
// a control found by what it is drawn as: B, I, U, S wear their own mark; the rest by their own attributes
const BY = {
  bold: "b", italic: "i", underline: "u", strike: "s",
};
const findBtn = (act) => BY[act]
  ? `[...document.querySelectorAll('.wz-sliver .mode-tbtn')].find((b) => b.firstElementChild && b.firstElementChild.tagName === ${q(BY[act].toUpperCase())} && b.children.length === 1)`
  : act === 'sup' || act === 'sub' ? `document.querySelector('.wz-sliver [data-style-pick=${act}]')`
  : `document.querySelector('.wz-sliver [data-format-glyph=${q(act)}]')`;
const ACTS = [['bold'], ['italic'], ['underline'], ['strike'], ['sup'], ['sub'], ['h1'], ['h2'], ['h3'], ['align-center'], ['indent']];

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  const ids = ['tv-misc', ...ACTS.flatMap(([a]) => [`tv-${a}-off`, `tv-${a}-on`])];
  await app.evalJs(`(() => { for (const id of ${JSON.stringify(ids)}) window.wrizoCreateJournalPage({ id, text: '${TEXT}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
}
async function openAt(app, id, v2) {
  await app.emulateDpr(1, 1366, 768);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina'); null");
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0${v2 ? '&textv2=1' : ''}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  await app.evalJs('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(900);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
  await app.evalJs("document.getElementById('wz-sliver-tab-text')?.click(); null"); await sleep(400);
}
const openFolds = (app) => app.evalJs(`(() => { for (const b of document.querySelectorAll('.wz-sliver [data-text-fold]')) if (b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()`).then(() => sleep(350));
async function entry(app, id, until) {
  for (let i = 0; i < 12; i += 1) {
    await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(250);
    const v = await app.evalJs(ENTRY(id));
    if (until === undefined || v !== until) return v;
  }
  return app.evalJs(ENTRY(id));
}
async function press(app, act, v2) {
  await openFolds(app);
  await app.evalJs(selectAllText); await sleep(200);
  if (act === 'h1' || act === 'h2' || act === 'h3') {
    if (v2) { await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(250); }
    return app.evalJs(`(() => { const b = document.querySelector('.wz-sliver [data-para-pick=${act}]'); if (!b) return false; b.click(); return true; })()`);
  }
  return app.evalJs(`(() => { const b = ${findBtn(act)}; if (!b) return false; b.click(); return true; })()`);
}
const POS = `(() => { const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: b.height }; };
  return { panel: r(document.querySelector('.wz-sliver-panel')), foot: r(document.querySelector('.wz-sliver-panel .wz-sliver-instruments')), body: r(document.querySelector('.wz-sliver-panel .wz-drawer-body')), vh: innerHeight }; })()`;
const COVER = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-drawer-body'); const foot = document.querySelector('.wz-sliver-panel .wz-sliver-instruments'); if (!body) return null; const br = body.getBoundingClientRect(); const bad = []; let n = 0;
  const test = (b) => { const r = b.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); n += 1; if (!hit || !(hit === b || b.contains(hit) || hit.closest('button') === b)) bad.push((b.getAttribute('data-text-fold') || b.getAttribute('title') || b.className || 'button').toString().slice(0, 40)); };
  for (const b of body.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.top >= br.top && r.bottom <= br.bottom) test(b); }
  if (foot) for (const b of foot.querySelectorAll('button')) test(b);
  return { n, bad }; })()`;

await withHarness(async (app) => {
  await seed(app);

  // TV1 / TV2: the two states, read on one page
  await openAt(app, 'tv-misc', false);
  await openFolds(app);
  const off = await app.evalJs(`(() => ({ lit: !!document.querySelector('.wz-sliver [data-v2-lit]'), line: !!document.querySelector('.wz-sliver .reorg-v2-line'), setup: !!document.querySelector('.wz-sliver [data-v2-setup]'), para: !!document.querySelector('.wz-sliver [data-text-fold="paragraph"]'), picker: !!document.querySelector('.wz-sliver [data-para-picker]'), zoneToday: !!document.querySelector('.wz-sliver .wz-page-setup') }))()`);
  ok('TV1 the switch OFF is today\'s menu: no lit box, no second line, no Page Setup icon at the foot; the Paragraph fold and its picker are there', off.lit === false && off.line === false && off.setup === false && off.para === true && off.picker === true, off);

  await openAt(app, 'tv-misc', true);
  const mark = await app.evalJs("document.querySelector('.forward-only-editor').__tvMark = 1; " + PAGE);
  const on = await app.evalJs(`(() => { const lit = document.querySelector('.wz-sliver [data-v2-lit]'); const line = document.querySelector('.wz-sliver .reorg-v2-line'); const more = document.querySelector('.wz-sliver [data-text-fold-body="more"]');
    const tags = (root, sel) => root ? [...root.querySelectorAll(sel)].map((b) => b.hasAttribute('data-v2-style') ? 'style' : (b.getAttribute('data-format-glyph') || b.getAttribute('data-style-pick') || (b.firstElementChild && b.firstElementChild.tagName) || '?')) : null;
    return { lit: tags(lit, 'button:not([data-para-pick])'), line: line ? [...line.children].map((c) => c.getAttribute('data-format-glyph') || c.tagName.toLowerCase()) : null, more: tags(more, '.wz-sliver-format button.mode-tbtn'), para: !!document.querySelector('.wz-sliver [data-text-fold="paragraph"]'), pickerOld: !!document.querySelector('.wz-sliver [data-para-picker]') }; })()`);
  ok('TV2 the switch ON: one lit box holds the style picker and B, I, U; one line holds the list control, outdent, indent and Left / Centre / Right; More holds S, superscript, subscript and the quote; the old Paragraph fold is not drawn',
    !!on.lit && JSON.stringify(on.lit) === JSON.stringify(['style', 'B', 'I', 'U']) && !!on.line && on.line.filter((x) => /^(outdent|indent|align-left|align-center|align-right)$/.test(x)).length === 5 && on.line.length >= 6
      && !!on.more && ['S', 'sup', 'sub', 'quote'].every((x) => on.more.includes(x)) && on.para === false && on.pickerOld === false, on);

  // TV3: each control, with the switch on, changes the page as today's control does with it off
  for (const [act] of ACTS) {
    await openAt(app, `tv-${act}-off`, false);
    const base = await entry(app, `tv-${act}-off`);
    const pO = await press(app, act, false);
    const offOut = await entry(app, `tv-${act}-off`, base);
    await openAt(app, `tv-${act}-on`, true);
    const pN = await press(app, act, true);
    const onOut = await entry(app, `tv-${act}-on`, base.replace(`tv-${act}-off`, `tv-${act}-on`));
    const norm = (s) => (s || '').split(`tv-${act}-off`).join('@').split(`tv-${act}-on`).join('@');
    ok(`TV3.${act} the control is pressed with the switch on and today's with it off: the stored page is the same, and it changed`,
      pO === true && pN === true && !!offOut && norm(offOut) === norm(onOut) && norm(offOut) !== norm(base), { pO, pN, base: norm(base).slice(0, 300), offOut: norm(offOut).slice(0, 300), onOut: norm(onOut).slice(0, 300) });
  }

  // TV4: the style picker names the line's style
  await openAt(app, 'tv-misc', true);
  await openFolds(app);
  await app.evalJs("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf('Second'); if (i >= 0) { getSelection().setBaseAndExtent(n, i + 3, n, i + 3); return true; } } return false; })()");
  await sleep(300);
  const word0 = await app.evalJs("(document.querySelector('.wz-sliver [data-v2-style] span') || {}).textContent || null");
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(250);
  await app.evalJs("document.querySelector('.wz-sliver [data-para-pick=h2]')?.click(); null"); await sleep(500);
  const word2 = await app.evalJs("(document.querySelector('.wz-sliver [data-v2-style] span') || {}).textContent || null");
  ok('TV4 the style picker names the line\'s style: it changes its word when the line becomes H2', !!word0 && !!word2 && word0 !== word2 && /2/.test(word2), { word0, word2 });

  // TV5 / TV6: both folds open on a 1366 x 768 screen
  await openAt(app, 'tv-misc', true);
  await app.evalJs("(() => { for (const k of ['more', 'symbols']) { const b = document.querySelector('.wz-sliver [data-text-fold=' + JSON.stringify(k) + ']'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); } return null; })()"); await sleep(600);
  const pos = await app.evalJs(POS);
  ok('TV5 THE FOOT IS PINNED: with More and the symbols fold both open the foot\'s bottom is the panel\'s (within 3 px) and the foot is on screen',
    !!pos.panel && !!pos.foot && Math.abs(pos.foot.bottom - pos.panel.bottom) <= 3 && pos.foot.bottom <= pos.vh && pos.foot.h > 20, pos);
  const cov = await app.evalJs(COVER);
  ok('TV6 NO CONTROL IS COVERED: every control wholly inside the menu\'s body and every foot control is the thing at its own centre', !!cov && cov.n >= 12 && cov.bad.length === 0, cov);

  // TV7 / TV8: PAGE IS PRIMARY, and Page Setup
  await openAt(app, 'tv-misc', true);
  const m2 = await app.evalJs("document.querySelector('.forward-only-editor').__tvMark = 1; " + PAGE);
  await openFolds(app);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(300);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(300);
  await app.evalJs("document.querySelector('[data-v2-setup]')?.click(); null"); await sleep(600);
  const pop = await app.evalJs("(() => ({ pop: !!document.querySelector('[data-v2-setup-pop]'), oldZone: [...document.querySelectorAll('.wz-sliver .wz-page-setup')].some((z) => !z.closest('[data-v2-setup-pop]')) }))()");
  const during = await app.evalJs(PAGE);
  await app.evalJs("document.querySelector('[data-v2-setup]')?.click(); null"); await sleep(500);
  const closed = await app.evalJs("!document.querySelector('[data-v2-setup-pop]')");
  const after = await app.evalJs(PAGE);
  const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__tvMark");
  ok('TV7 PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the folds, the style menu and Page Setup open and close; the editor is the same node', m2 === during && m2 === after && same, { m2, during, after, same });
  ok('TV8 Page Setup: the foot\'s icon opens the page\'s setup in place (and closes it again); the old setup zone is not drawn', pop.pop === true && closed === true && pop.oldZone === false, { pop, closed });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 7 + ACTS.length;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nTEXT-V2-DEC13 VERIFY: PASS (${checks.length} checks)`
  : `\nTEXT-V2-DEC13 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
