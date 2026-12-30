// THE TEAM B RESTYLE, slice 5: THE TEXT TAB'S FOLDS (Fable, Nov 20, 1:27 pm: "the TEXT tab's Paragraph ▸ and Insert Symbol ▸ folding"; the stage
// menus, draft 3, TEXT's layout: "Style: Bold · Italic · Underline · Strike (always shown). Paragraph ▸ (folded): P · H1 · H2 · H3 · Block Quote ·
// Bullets · Numbers · Indent · Spacing · Alignment. More ▸ (folded): ... Insert Symbol ▸: ™ · © · ® · — · – · § · ¶ · † · ‡ · • · … · ° · ± · × ·
// ÷ · ← · →"). Machina, ?reorg=1, BUILD. Paragraph folds today's own controls (no new act); a symbol goes in at her caret the way a typed one does
// (the button never takes the focus from the page). Switch off, the TEXT drawer is today's, unfolded.
//
// The fixture (seams only; WS_PLACE=1): a set "Novel" with one Part, wt-1 "Chapter one".
//
// FOLDS  X1  BUILD, the TEXT tab: Bold, Italic, Underline and Strike shown; "Paragraph" and "More" folded (aria-expanded false), nothing of
//            theirs drawn
//        X2  Paragraph opened holds today's controls: the heading, bullets, quote, outdent, indent, spacing and the three alignments; its Quote
//            still quotes the caret's line ("> Chapter one" stored)
//        X3  More ▸ Insert Symbol ▸ lists the 17 symbols in order; "—" with the caret after "Chapter" puts "—" there in the stored text, and the
//            focus stays in the page
// PAGE   X4  the page's rects and editor node are the same with the folds opened and closed
// OFF    X5  switch off, Machina: the TEXT drawer's format rows are today's, unfolded (no Paragraph or More fold)
// WORDS  W1  every new word is a lexicon key, Machina's headings in Title Case
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/reorg-b-text.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SYMBOLS = ['™', '©', '®', '—', '–', '§', '¶', '†', '‡', '•', '…', '°', '±', '×', '÷', '←', '→'];
const PAGE = "(() => { const els = ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => document.querySelector(s)); if (!els[1] && !els[0]) return null; return els.map((p) => { if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 100) / 100).join(','); }).join('|'); })()";
const STORED = "((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'wt-1') || {}).text || '')";
const caretAt = (n) => `(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return false; ed.focus(); let left = ${n};
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t;
  while ((t = w.nextNode())) { const len = t.data.length; if (left <= len) { const r = document.createRange(); r.setStart(t, left); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); return true; } left -= len; }
  return false; })()`;
// a press the way a hand makes it: mousedown (which the rail cancels, so the page keeps its caret), then the click
const press = (sel) => `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false;
  const d = new MouseEvent('mousedown', { bubbles: true, cancelable: true }); b.dispatchEvent(d); if (!d.defaultPrevented) document.activeElement?.blur?.(); b.click(); return true; })()`;
async function settle(app) { await sleep(400); await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(500); }
// wait for the STORED text to read `want` (the editor saves on its own debounce; a flush does not save it), then settle
async function storedIs(app, want) { await app.waitFor(`${STORED} === ${JSON.stringify(want)}`, { label: 'the stored text', timeout: 6000 }).catch(() => {}); await settle(app); }

async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  return app.evalJs(`(() => {
    const W = window;
    const drawer = W.wrizoCreateDrawer('Fiction');
    const novel = W.wrizoCreateProject('Novel'); W.wrizoSetProjectDrawer(novel.id, drawer.id);
    W.wrizoCreateJournalPage({ id: 'wt-1', text: 'Chapter one', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: novel.id, orderIndex: 0 });
    W.wrizoFlushNow();
    return { ok: true };
  })()`);
}
async function openText(app, reorg) {
  await app.emulateDpr(1, 1920, 1080);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('machina'); null");
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone. This file reads the old Text tab's Paragraph fold. It opens with ?textv2=0 now, the way back, where that tab is still drawn; its checks are unchanged, and the new tab's own are in text-v2-dec13.mjs). The line as it stood, verbatim:
// await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0' : '/?arbor2=0'}#/page/wt-1'); null`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The address.) As it stood, verbatim:
//   await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0&textv2=0' : '/?arbor2=0&textv2=0'}#/page/wt-1'); null`);
  await app.evalJs(`history.replaceState(null, '', '${reorg ? '/?reorg=1&arbor2=0' : '/?arbor2=0'}#/page/wt-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  const tab = reorg ? ".reorg-top .desk-mode-tab[data-mode-key=\"draft\"]" : ".desk-mode-tab[data-mode-key=\"draft\"]";
  await app.evalJs(`document.querySelector(${JSON.stringify(tab)})?.click(); null`); await sleep(1000);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
  if (reorg) { await app.evalJs("document.getElementById('wz-sliver-tab-text')?.click(); null"); await sleep(400); }
}
const FOLDS = `(() => { const s = document.querySelector('.wz-sliver'); if (!s) return null; const f = (k) => { const b = s.querySelector('[data-text-fold="' + k + '"]'); const body = s.querySelector('[data-text-fold-body="' + k + '"]');
    return b ? { expanded: b.getAttribute('aria-expanded'), word: (b.textContent || '').replace(/[▸▾]/g, '').trim(), drawn: !!body && !body.hidden && body.getBoundingClientRect().height > 0 } : null; };
  const style = [...s.querySelectorAll('.wz-sliver-format--letters .mode-tbtn')].slice(0, 4).map((b) => b.getAttribute('title'));
  return { paragraph: f('paragraph'), more: f('more'), symbols: f('symbols'), style,
    paraControls: [...s.querySelectorAll('[data-text-fold-body="paragraph"] [data-format-glyph], [data-text-fold-body="paragraph"] .mode-tbtn')].map((b) => b.getAttribute('data-format-glyph') || b.getAttribute('title')) }; })()`;

await withHarness(async (app) => {
  await seed(app);
  await openText(app, true);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. X1 and X2 read the Paragraph fold.) As it stood, verbatim:
//   const f0 = await app.evalJs(FOLDS);
//   ok('X1 BUILD, the TEXT tab: Bold, Italic, Underline, Strike shown; "Paragraph" and "More" folded, nothing of theirs drawn',
//     !!f0 && f0.style.length === 4 && !!f0.paragraph && f0.paragraph.word === 'Paragraph' && f0.paragraph.expanded === 'false' && !f0.paragraph.drawn
//       && !!f0.more && f0.more.word === 'More' && f0.more.expanded === 'false' && !f0.more.drawn, f0);
//
//   const r0 = await app.evalJs(PAGE);
//   await app.evalJs("(() => { const n = document.querySelector('.forward-only-editor'); if (n) n.__btMark = 1; return null; })()");
//   await app.evalJs("document.querySelector('[data-text-fold=\"paragraph\"]')?.click(); null"); await sleep(300);
//   const f1 = await app.evalJs(FOLDS);
//   const r1 = await app.evalJs(PAGE);
//   await app.evalJs(caretAt(3)); await sleep(150);
//   await app.evalJs(press('[data-text-fold-body="paragraph"] .mode-tbtn[title="Block quote"]'));
//   await storedIs(app, '> Chapter one');
//   const quoted = await app.evalJs(STORED);
//   const want = ['outdent', 'indent', 'align-left', 'align-center', 'align-right'];
//   ok('X2 Paragraph opened holds today\'s controls (heading, bullets, quote, outdent, indent, spacing, the alignments); its Quote still quotes the caret\'s line',
//     !!f1 && f1.paragraph.expanded === 'true' && f1.paragraph.drawn && want.every((w) => f1.paraControls.includes(w)) && f1.paraControls.length >= 9 && quoted === '> Chapter one', { f1, quoted });
  const f0 = await app.evalJs(FOLDS);
  // PARKED (EXPORT, Dec 25: the TEXT tab is the Text menu (menu-review brief, piece B): the Aa's, one row of eight, More Tools). As the lines stood, verbatim:
  //   const lit = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-v2-lit] > .mode-tbtn')].map((b) => (b.firstElementChild || {}).tagName || null)");
  //   ok('X1 [successor] BUILD, the TEXT tab: the style picker with Bold, Italic, Underline shown; "More" folded, nothing of it drawn; no Paragraph fold',
  //     !!f0 && JSON.stringify(lit) === JSON.stringify(['B', 'I', 'U']) && f0.paragraph === null
  //       && !!f0.more && f0.more.word === 'More' && f0.more.expanded === 'false' && !f0.more.drawn, { f0, lit });
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const lit = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] [data-eight] > .reorg-tm-run:first-child > .mode-tbtn')].map((b) => (b.firstElementChild || {}).tagName || null)");
  //> const aas = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] [data-aa-row] > .mode-tbtn')].filter((b) => b.getClientRects().length).length");
  //> ok('X1 [successor 2] BUILD, the TEXT tab: the Aa\'s and Bold, Italic, Underline shown; "More Tools" folded, nothing of it drawn; no Paragraph fold',
  //>   !!f0 && JSON.stringify(lit) === JSON.stringify(['B', 'I', 'U']) && aas === 6 && f0.paragraph === null
  //>     && !!f0.more && f0.more.word.startsWith('More Tools') && f0.more.expanded === 'false' && !f0.more.drawn, { f0, lit, aas });
  const lit = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] [data-eight] > .reorg-tm-run:first-child > .mode-tbtn')].map((b) => (b.firstElementChild || {}).tagName || null)");
  const shut = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] [data-aa-row] > .mode-tbtn')].filter((b) => b.getClientRects().length).length");
  await app.evalJs("document.querySelector('.wz-sliver [data-text-fold=\"headings\"]')?.click(); null"); await sleep(300);
  const aas = await app.evalJs("[...document.querySelectorAll('.wz-sliver [data-text-menu] [data-aa-row] > .mode-tbtn')].filter((b) => b.getClientRects().length).length");
  ok('X1 [successor 3] BUILD, the TEXT tab: Bold, Italic, Underline, Strikethrough shown; Headings shut as the menu comes and four Aa\'s under it once opened; "More Tools" folded, nothing of it drawn; no Paragraph fold',
    !!f0 && JSON.stringify(lit) === JSON.stringify(['B', 'I', 'U', 'S']) && shut === 0 && aas === 4 && f0.paragraph === null
      && !!f0.more && f0.more.word.startsWith('More Tools') && f0.more.expanded === 'false' && !f0.more.drawn, { f0, lit, shut, aas });

  const r0 = await app.evalJs(PAGE);
  await app.evalJs("(() => { const n = document.querySelector('.forward-only-editor'); if (n) n.__btMark = 1; return null; })()");
  await app.evalJs("document.querySelector('[data-text-fold=\"more\"]')?.click(); null"); await sleep(300);
  const f1 = await app.evalJs(FOLDS);
  // PARKED (EXPORT, Dec 25: the TEXT tab is the Text menu (menu-review brief, piece B): the Aa's, one row of eight, More Tools). As the lines stood, verbatim:
  //   const ctl = await app.evalJs("(() => ({ line: [...document.querySelectorAll('.wz-sliver .reorg-v2-line [data-format-glyph]')].map((b) => b.getAttribute('data-format-glyph')), more: [...document.querySelectorAll('.wz-sliver [data-v2-more-row] .mode-tbtn')].length }))()");
  //   const r1 = await app.evalJs(PAGE);
  //   await app.evalJs(caretAt(3)); await sleep(150);
  //   await app.evalJs(press('.wz-sliver [data-v2-more-row] [data-format-glyph="quote"]'));
  //   await storedIs(app, '> Chapter one');
  //   const quoted = await app.evalJs(STORED);
  //   const want = ['outdent', 'indent', 'align-left', 'align-center', 'align-right'];
  //   ok('X2 [successor] bullets, outdent, indent and the alignments stand on one line; More opened, the Quote still quotes the caret\'s line',
  //     !!f1 && f1.more.expanded === 'true' && f1.more.drawn && want.every((w) => ctl.line.includes(w)) && ctl.line.includes('bullet') && ctl.more === 5 && quoted === '> Chapter one', { f1, ctl, quoted });


  //   // undo the quote through the same control, so the next check starts from the plain line
  //   await app.evalJs(caretAt(3)); await sleep(150);
  //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. More is already open here.) As it stood, verbatim:
  //   //   await app.evalJs(press('[data-text-fold-body="paragraph"] .mode-tbtn[title="Block quote"]')); await storedIs(app, 'Chapter one');
  //   //   const plain = await app.evalJs(STORED);
  //   //   await app.evalJs("document.querySelector('[data-text-fold=\"more\"]')?.click(); null"); await sleep(250);
  //   await app.evalJs(press('.wz-sliver [data-v2-more-row] [data-format-glyph="quote"]')); await storedIs(app, 'Chapter one');
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const ctl = await app.evalJs("(() => ({ line: [...document.querySelectorAll('.wz-sliver [data-text-menu] [data-eight] [data-format-glyph]')].map((b) => b.getAttribute('data-format-glyph')), tools: [...document.querySelectorAll('.wz-sliver [data-text-menu] .reorg-tm-tools .mode-tbtn')].filter((b) => b.getClientRects().length).map((b) => b.getAttribute('data-format-glyph') || b.getAttribute('data-style-pick') || b.title) }))()");
  const ctl = await app.evalJs("(() => ({ line: [...document.querySelectorAll('.wz-sliver [data-text-menu] [data-row=\"lines\"] [data-format-glyph]')].map((b) => b.getAttribute('data-format-glyph')), tools: [...document.querySelectorAll('.wz-sliver [data-text-menu] .reorg-tm-tools .mode-tbtn')].filter((b) => b.getClientRects().length).map((b) => b.getAttribute('data-format-glyph') || b.getAttribute('data-style-pick') || b.title) }))()");
  const r1 = await app.evalJs(PAGE);
  await app.evalJs(caretAt(3)); await sleep(150);
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the quote has its own sign in the third row). As it stood, verbatim:
  //> await app.evalJs(press('.wz-sliver [data-text-menu] [data-aa-row] [data-format-glyph="quote"]'));
  await app.evalJs(press('.wz-sliver [data-text-menu] [data-row="page"] button[aria-label="Quote"]'));
  await storedIs(app, '> Chapter one');
  const quoted = await app.evalJs(STORED);
  const want = ['outdent', 'indent', 'align-left', 'align-center', 'align-right'];
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> ok('X2 [successor 2] outdent, indent and the alignments stand on one line; More Tools opened holds the lists and the small styles, and the Quote among the Aa\'s still quotes the caret\'s line',
  //>   !!f1 && f1.more.expanded === 'true' && f1.more.drawn && want.every((w) => ctl.line.includes(w)) && ctl.tools.includes('bullet') && ctl.tools.includes('sup') && ctl.tools.includes('sub') && quoted === '> Chapter one', { f1, ctl, quoted });
  ok('X2 [successor 3] outdent, indent, the alignments and the lists stand in one row; More Tools opened holds the small styles, and the third row\'s Quote still quotes the caret\'s line',
    !!f1 && f1.more.expanded === 'true' && f1.more.drawn && want.every((w) => ctl.line.includes(w)) && ctl.line.includes('bullet') && ctl.line.includes('number') && ctl.tools.includes('sup') && ctl.tools.includes('sub') && quoted === '> Chapter one', { f1, ctl, quoted });


  await app.evalJs(caretAt(3)); await sleep(150);
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> await app.evalJs(press('.wz-sliver [data-text-menu] [data-aa-row] [data-format-glyph="quote"]')); await storedIs(app, 'Chapter one');
  await app.evalJs(press('.wz-sliver [data-text-menu] [data-row="page"] button[aria-label="Quote"]')); await storedIs(app, 'Chapter one');
  const plain = await app.evalJs(STORED);
  await app.evalJs("document.querySelector('[data-text-fold=\"symbols\"]')?.click(); null"); await sleep(250);
  const syms = await app.evalJs("[...document.querySelectorAll('[data-text-fold-body=\"symbols\"] [data-symbol]')].map((b) => b.getAttribute('data-symbol'))");
  await app.evalJs(caretAt('Chapter'.length)); await sleep(150);
  await app.evalJs(press('[data-text-fold-body="symbols"] [data-symbol="—"]'));
  await storedIs(app, 'Chapter— one');
  const after = await app.evalJs(STORED);
  const focusIn = await app.evalJs("!!document.activeElement && !!document.activeElement.closest('.forward-only-editor')");
  const r2 = await app.evalJs(PAGE);
  const same = await app.evalJs("!!(document.querySelector('.forward-only-editor') || {}).__btMark");
  ok('X3 More ▸ Insert Symbol ▸ lists the 17 symbols in order; "—" after "Chapter" goes into the stored text there, and the focus stays in the page',
    plain === 'Chapter one' && JSON.stringify(syms) === JSON.stringify(SYMBOLS) && after === 'Chapter— one' && focusIn, { plain, syms, after, focusIn });
  ok('X4 the page\'s rects and editor node are the same with the folds opened and closed', r0 === r1 && r1 === r2 && same, { r0, r1, r2, same });

  await openText(app, false);
  const off = await app.evalJs("(() => ({ folds: document.querySelectorAll('[data-text-fold]').length, rows: document.querySelectorAll('.wz-sliver .wz-sliver-format').length }))()");
  ok('X5 switch off, Machina: the TEXT drawer\'s format rows are today\'s, unfolded (no Paragraph or More fold)', off.folds === 0 && off.rows >= 3, off);
});

// ---- WORDS (source) --------------------------------------------------------------------------------------------------------------------
{
  const terms = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'terms.ts'), 'utf8');
  const canon = fs.readFileSync(path.join(SRC, 'store', 'lexicon', 'canonical', 'chrome.ts'), 'utf8');
  const used = ['components/Sliver.tsx', 'reorg/TextFolds.tsx'].map((f) => fs.existsSync(path.join(SRC, f)) ? fs.readFileSync(path.join(SRC, f), 'utf8') : '').join('\n');
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The word Paragraph fold's key goes with the fold.) As it stood, verbatim:
//   const need = ['reorgTextParagraph', 'reorgTextMore', 'reorgTextSymbols', 'reorgTextSymbolAria'];
  const need = ['reorgTextMore', 'reorgTextSymbols', 'reorgTextSymbolAria'];
  const missing = need.filter((k) => !terms.includes(`'${k}'`) || !new RegExp(`\\b${k}:`).test(canon) || !used.includes(`'${k}'`));
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. With it.) As it stood, verbatim:
//   const title = ["reorgTextParagraph: 'Paragraph'", "reorgTextMore: 'More'", "reorgTextSymbols: 'Insert Symbol'"].filter((s) => !canon.includes(s));
//   ok('W1 every new word is a lexicon key; the folds read Paragraph, More, Insert Symbol', missing.length === 0 && title.length === 0, { missing, title });
  const title = ["reorgTextMore: 'More'", "reorgTextSymbols: 'Insert Symbol'"].filter((s) => !canon.includes(s));
  ok('W1 [successor] every word of the folds is a lexicon key; the folds read More, Insert Symbol', missing.length === 0 && title.length === 0, { missing, title });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
const EXPECTED = 6;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nREORG-B-TEXT VERIFY: PASS (${checks.length} checks)`
  : `\nREORG-B-TEXT VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
