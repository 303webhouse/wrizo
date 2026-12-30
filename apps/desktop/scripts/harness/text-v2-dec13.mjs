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
// THE SECOND PASS (POLISH, Dec 15; Nick's review of Dec 15 and Fable's order of 1:45 pm), still behind the switch:
//   TV9   Selection and Whole document are two small icons inside the Font box, no words drawn; each names itself on hover and to a screen reader; the two large buttons are not drawn
//   TV10  the two icons are the same choice as the two buttons were: with words highlighted a press on either makes it the scope
//   TV11  Font and Format stand one under the other in the narrow menu and side by side once the menu is as wide as it is at 1920 (361 px), with strike, super, sub and the quote out of More; narrow again, they stack again
//   TV12  Tags is its own section, closed when the menu opens; a tag added there is stored on the page; reopened, the section is closed again (nothing new is saved); the Actions buttons are not drawn
//   TV13  Header and Footer, Forward Lock, Copy All and Trash are small icons in the Front menu UNDER the folds (under More and Tags), Trash last, none in the foot; Header and Footer stores what today's button stores; Forward Lock turns the app's one setting off and on; Trash asks first
//         SUCCESSOR (Nick, Dec 16, 12:33 am: "the icons should be in the Front menu but under the toggle-able menus"). The original, verbatim: "TV13  Header and Footer, Forward Lock, Copy and Trash are small icons in the foot after Find, Trash last; Header and Footer stores what today's button stores; Forward Lock turns the app's one setting off and on; Trash asks first"
//   TV14  there is one place for them: &texticons=page changes nothing, nothing is drawn beside the page count, and the page's rects do not move
//         SUCCESSOR (the same answer). The original, verbatim: "TV14  with &texticons=page the same four stand beside the page count and not in the foot, and the page's rects are the same as with them in the foot"
//   TV16  Copy All is in the right-click menu over the page's words, on the line of B, I, U and last on it (on a second line the name of B, which shows as the menu opens, stood on top of it), in Arbor, Machina and Flux; it copies the whole page, not the highlighted words
//   TV17  the switch OFF: the right-click menu is today's, B, I, U and nothing else
//   TV15  the switch OFF: none of it is drawn; the two scope buttons and the four Actions buttons stand as today
// THE TURN-ON (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is ON for everyone, ?textv2=0 is the way back). "The switch ON" above is now the app as it opens; "the switch OFF" is ?textv2=0.
// TV1, TV15 and TV17, and the switch-off halves of TV3 and TV13, open with &textv2=0 now; their lines are unchanged. SUPERSEDED, verbatim, the address they opened with: `/?reorg=1&arbor2=0#/page/${id}` with no textv2 at all.
//   TV18  nothing in the address and nothing kept on the device: the new Text tab is drawn, and Copy All is in the right-click menu
//   TV19  ?textv2=0 turns it off and the device keeps that for the next open without it; ?textv2=1 turns it on again and forgets it
//   TV20  a Journal page keeps its Page Setup: it has no Sections tab, so in Machina the new Text tab's foot icon is the one way to it, and it opens it (Free Write draws no Front menu at all)
//   TV21  headings 4 to 6 keep their two steps: on a heading line + and - stand in the lit box, a press on - from H3 stores H4 and the picker names it H4, and + takes it back to H3; on a plain line they are not drawn
// THE DELETION (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it.) There is one Text tab. TV1, TV15, TV17 and TV19 read the old one and are parked where they stood; TV3 and TV13
// compared a press with the old tab's press and now read what the press stores. Added:
//   TV22  there is no way back: ?textv2=0 in the address, and a device that kept it from before, draw the new Text tab with Copy All in the right-click menu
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
  const ids = ['tv-misc', 'tv-tags', 'tv-hf-off', 'tv-hf-on', ...ACTS.flatMap(([a]) => [`tv-${a}-off`, `tv-${a}-on`])];
  await app.evalJs(`(() => { for (const id of ${JSON.stringify(ids)}) window.wrizoCreateJournalPage({ id, text: '${TEXT}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
}
async function openAt(app, id, v2, theme = 'machina') {
  await app.emulateDpr(1, 1366, 768);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. Only TV22 asks for textv2 now.) As it stood, verbatim:
//   await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0${v2 === 'bare' ? '' : v2 ? '&textv2=1' : '&textv2=0'}${v2 === 'page' ? '&texticons=page' : ''}#/page/${id}'); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0${v2 === false ? '&textv2=0' : ''}${v2 === 'page' ? '&texticons=page' : ''}#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(900);
  await app.evalJs('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(900);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
  // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
  await app.evalJs("document.querySelector('#wz-sliver-tab-text:not([aria-selected=\"true\"])')?.click(); null"); await sleep(400);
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

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV1: there is no switch-off menu to read.) As it stood, verbatim:
//   // TV1 / TV2: the two states, read on one page
//   await openAt(app, 'tv-misc', false);
//   await openFolds(app);
//   const off = await app.evalJs(`(() => ({ lit: !!document.querySelector('.wz-sliver [data-v2-lit]'), line: !!document.querySelector('.wz-sliver .reorg-v2-line'), setup: !!document.querySelector('.wz-sliver [data-v2-setup]'), para: !!document.querySelector('.wz-sliver [data-text-fold="paragraph"]'), picker: !!document.querySelector('.wz-sliver [data-para-picker]'), zoneToday: !!document.querySelector('.wz-sliver .wz-page-setup') }))()`);
//   ok('TV1 the switch OFF is today\'s menu: no lit box, no second line, no Page Setup icon at the foot; the Paragraph fold and its picker are there', off.lit === false && off.line === false && off.setup === false && off.para === true && off.picker === true, off);

  await openAt(app, 'tv-misc', true);
  const mark = await app.evalJs("document.querySelector('.forward-only-editor').__tvMark = 1; " + PAGE);
  const on = await app.evalJs(`(() => { const lit = document.querySelector('.wz-sliver [data-v2-lit]'); const line = document.querySelector('.wz-sliver .reorg-v2-line'); const more = document.querySelector('.wz-sliver [data-text-fold-body="more"]');
    const tags = (root, sel) => root ? [...root.querySelectorAll(sel)].map((b) => b.hasAttribute('data-v2-style') ? 'style' : (b.getAttribute('data-format-glyph') || b.getAttribute('data-style-pick') || (b.firstElementChild && b.firstElementChild.tagName) || '?')) : null;
    return { lit: tags(lit, 'button:not([data-para-pick])'), line: line ? [...line.children].map((c) => c.getAttribute('data-format-glyph') || c.tagName.toLowerCase()) : null, more: tags(more, '.wz-sliver-format button.mode-tbtn'), para: !!document.querySelector('.wz-sliver [data-text-fold="paragraph"]'), pickerOld: !!document.querySelector('.wz-sliver [data-para-picker]') }; })()`);
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV2 the switch ON: one lit box holds the style picker and B, I, U; one line holds the list control, outdent, indent and Left / Centre / Right; More holds S, superscript, subscript and the quote; the old Paragraph fold is not drawn',
  //     !!on.lit && JSON.stringify(on.lit) === JSON.stringify(['style', 'B', 'I', 'U']) && !!on.line && on.line.filter((x) => /^(outdent|indent|align-left|align-center|align-right)$/.test(x)).length === 5 && on.line.length >= 6
  //       && !!on.more && ['S', 'sup', 'sub', 'quote'].every((x) => on.more.includes(x)) && on.para === false && on.pickerOld === false, on);
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const tm = await app.evalJs("(() => { const m = document.querySelector('.wz-sliver [data-text-menu]'); if (!m) return null; return { aas: [...m.querySelectorAll('[data-aa-row] > button')].map((b) => b.getAttribute('data-para-pick') || (b.hasAttribute('data-scene-break') ? 'break' : b.getAttribute('data-format-glyph'))), eight: [...m.querySelectorAll('[data-eight] button')].map((b) => b.getAttribute('data-format-glyph') || (b.firstElementChild && b.firstElementChild.tagName) || '?'), more: [...m.querySelectorAll('.reorg-tm-tools [data-tool]')].map((x) => x.getAttribute('data-tool')), para: !!m.querySelector('[data-text-fold=\"paragraph\"]'), pickerOld: !!document.querySelector('[data-v2-style], [data-para-picker]') }; })()");
  //> ok("TV2 [successor, the Text menu] the five Aa's and the break pick the line's style; B I U, left, centre, right, outdent and indent are one row of eight; More Tools holds strike, superscript and subscript; no style picker or Paragraph fold",
  //>   !!tm && JSON.stringify(tm.aas) === JSON.stringify(['h1', 'h2', 'h3', 'para', 'quote', 'break']) && JSON.stringify(tm.eight) === JSON.stringify(['B', 'I', 'U', 'align-left', 'align-center', 'align-right', 'outdent', 'indent']) && ['strike', 'superscript', 'subscript'].every((x) => tm.more.includes(x)) && !tm.para && !tm.pickerOld, tm);
  const tm = await app.evalJs("(() => { const m = document.querySelector('.wz-sliver [data-text-menu]'); if (!m) return null; const row = (k) => [...m.querySelectorAll('[data-row=\"' + k + '\"] button')].map((b) => b.getAttribute('data-format-glyph') || (b.hasAttribute('data-hl') ? 'hl' + b.getAttribute('data-hl') : b.hasAttribute('data-spacing-is') ? 'sp' + b.getAttribute('data-spacing-is') : b.hasAttribute('data-scene-break') ? 'break' : b.hasAttribute('data-clear-format') || b.getAttribute('aria-label') === 'Clear Formatting' ? 'clear' : b.getAttribute('aria-label') === 'Quote' ? 'quote' : (b.firstElementChild && b.firstElementChild.tagName) || '?')); return { aas: [...m.querySelectorAll('[data-aa-row] > button')].map((b) => b.getAttribute('data-para-pick')), style: row('style'), lines: row('lines'), page: row('page'), more: [...m.querySelectorAll('.reorg-tm-tools [data-tool]')].map((x) => x.getAttribute('data-tool')), para: !!m.querySelector('[data-text-fold=\"paragraph\"]'), pickerOld: !!document.querySelector('[data-v2-style], [data-para-picker]') }; })()");
  ok("TV2 [successor 2, the Text menu] Headings holds the three headings and Paragraph; B I U S and the three highlighters in one row, align, lists and indents in the next, spacing, quote, break and clear in the third; More Tools holds superscript and subscript and no strikethrough; no style picker or Paragraph fold",
    !!tm && JSON.stringify(tm.aas) === JSON.stringify(['h1', 'h2', 'h3', 'para']) && JSON.stringify(tm.style) === JSON.stringify(['B', 'I', 'U', 'S', 'hl1', 'hl2', 'hl3'])
    && ['align-left', 'align-center', 'align-right', 'bullet', 'number', 'outdent', 'indent'].every((x) => tm.lines.includes(x)) && ['sp1', 'sp1.15', 'sp1.5', 'sp2', 'quote', 'break', 'clear'].every((x) => tm.page.includes(x))
    && ['superscript', 'subscript'].every((x) => tm.more.includes(x)) && !tm.more.includes('strike') && !tm.para && !tm.pickerOld, tm);

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV3 compared each press with the old tab's press.) As it stood, verbatim:
//   // TV3: each control, with the switch on, changes the page as today's control does with it off
//   for (const [act] of ACTS) {
//     await openAt(app, `tv-${act}-off`, false);
//     const base = await entry(app, `tv-${act}-off`);
//     const pO = await press(app, act, false);
//     const offOut = await entry(app, `tv-${act}-off`, base);
//     await openAt(app, `tv-${act}-on`, true);
//     const pN = await press(app, act, true);
//     const onOut = await entry(app, `tv-${act}-on`, base.replace(`tv-${act}-off`, `tv-${act}-on`));
//     const norm = (s) => (s || '').split(`tv-${act}-off`).join('@').split(`tv-${act}-on`).join('@');
//     ok(`TV3.${act} the control is pressed with the switch on and today's with it off: the stored page is the same, and it changed`,
//       pO === true && pN === true && !!offOut && norm(offOut) === norm(onOut) && norm(offOut) !== norm(base), { pO, pN, base: norm(base).slice(0, 300), offOut: norm(offOut).slice(0, 300), onOut: norm(onOut).slice(0, 300) });
//   }
  // TV3 [successor]: each control, pressed with all of the page selected, stores what the old tab's control stored
  const WANT = {
    bold: '**Alpha line**\n**Second line**\n**Third line**',
    italic: '*Alpha line*\n*Second line*\n*Third line*',
    underline: '__Alpha line__\n__Second line__\n__Third line__',
    strike: '~~Alpha line~~\n~~Second line~~\n~~Third line~~',
    sup: '^Alpha line^\n^Second line^\n^Third line^',
    sub: '~Alpha line~\n~Second line~\n~Third line~',
    h1: '# Alpha line\n# Second line\n# Third line',
    h2: '## Alpha line\n## Second line\n## Third line',
    h3: '### Alpha line\n### Second line\n### Third line',
    'align-center': '>< Alpha line\n>< Second line\n>< Third line',
    indent: '\tAlpha line\n\tSecond line\n\tThird line',
  };
  for (const [act] of ACTS) {
    const id = `tv-${act}-on`;
    await openAt(app, id, true);
    const base = await entry(app, id);
    const pN = await press(app, act, true);
    const out = await entry(app, id, base);
    const stored = out ? JSON.parse(out).text : null;
    ok(`TV3.${act} [successor] the control, pressed with the page selected, stores what the old tab's control stored`, pN === true && stored === WANT[act], { pN, stored, want: WANT[act] });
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
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV4 the style picker names the line\'s style: it changes its word when the line becomes H2', !!word0 && !!word2 && word0 !== word2 && /2/.test(word2), { word0, word2 });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'tv-lit', text: '" + TEXT + "', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await openAt(app, 'tv-lit', true);
  await app.evalJs("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf('Second'); if (i >= 0) { getSelection().setBaseAndExtent(n, i + 3, n, i + 3); return true; } } return false; })()");
  await sleep(400);
  const LIT = "[...document.querySelectorAll('.wz-sliver [data-aa-row] [data-on=\"true\"]')].map((b) => b.getAttribute('data-para-pick') || b.getAttribute('data-format-glyph')).join(',')";
  const lit0 = await app.evalJs(LIT);
  await app.evalJs("document.querySelector('.wz-sliver [data-para-pick=h2]')?.click(); null"); await sleep(600);
  const lit2 = await app.evalJs(LIT);
  ok('TV4 [successor] the lit Aa names the line\'s style: Paragraph on a plain line, Heading 2 once the line becomes H2', lit0 === 'para' && lit2 === 'h2', { lit0, lit2 });

  // TV5 / TV6: both folds open on a 1366 x 768 screen
  await openAt(app, 'tv-misc', true);
  await app.evalJs("(() => { for (const k of ['more', 'symbols']) { const b = document.querySelector('.wz-sliver [data-text-fold=' + JSON.stringify(k) + ']'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); } return null; })()"); await sleep(600);
  const pos = await app.evalJs(POS);
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV5 THE FOOT IS PINNED: with More and the symbols fold both open the foot\'s bottom is the panel\'s (within 3 px) and the foot is on screen',
  //     !!pos.panel && !!pos.foot && Math.abs(pos.foot.bottom - pos.panel.bottom) <= 3 && pos.foot.bottom <= pos.vh && pos.foot.h > 20, pos);
  await openAt(app, 'tv-misc', true);
  const low0 = await app.evalJs("(() => { const p = document.querySelector('.wz-sliver-panel'), f = p && p.querySelector('[data-text-foot]'); return f ? Math.round(p.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom) : null; })()");
  await app.evalJs("(() => { for (const k of ['more', 'symbols']) { const b = document.querySelector('.wz-sliver [data-text-fold=' + JSON.stringify(k) + ']'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); } return null; })()"); await sleep(600);
  const low = await app.evalJs("(() => { const d = document.querySelector('.wz-sliver-panel .wz-drawer-body'); if (!d) return null; d.scrollTop = d.scrollHeight; const p = document.querySelector('.wz-sliver-panel').getBoundingClientRect(), f = document.querySelector('.wz-sliver-panel [data-text-foot]').getBoundingClientRect(); return { gap: Math.round(p.bottom - f.bottom), rows: [...document.querySelectorAll('.wz-sliver-panel [data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].map((b) => { const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + 20, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); }) }; })()");
  ok('TV5 [successor] the foot stands at the menu\'s foot (within 40 px of the panel\'s bottom), and with More Tools and Insert Symbol open its rows are still reached at the end of the menu', low0 !== null && low0 <= 40 && !!low && low.gap <= 40 && low.rows.length >= 2 && low.rows.every(Boolean), { low0, low });
  const cov = await app.evalJs(COVER);
  ok('TV6 NO CONTROL IS COVERED: every control wholly inside the menu\'s body and every foot control is the thing at its own centre', !!cov && cov.n >= 12 && cov.bad.length === 0, cov);

  // TV7 / TV8: PAGE IS PRIMARY, and Page Setup
  await openAt(app, 'tv-misc', true);
  const m2 = await app.evalJs("document.querySelector('.forward-only-editor').__tvMark = 1; " + PAGE);
  await openFolds(app);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(300);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(300);
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is a fold on the Text tab, no foot icon). TV7 and TV8 pressed the icon. As they stood, verbatim:
//     await app.evalJs("document.querySelector('[data-v2-setup]')?.click(); null"); await sleep(600);
//     const pop = await app.evalJs("(() => ({ pop: !!document.querySelector('[data-v2-setup-pop]'), oldZone: [...document.querySelectorAll('.wz-sliver .wz-page-setup')].some((z) => !z.closest('[data-v2-setup-pop]')) }))()");
//     const during = await app.evalJs(PAGE);
//     await app.evalJs("document.querySelector('[data-v2-setup]')?.click(); null"); await sleep(500);
//     const closed = await app.evalJs("!document.querySelector('[data-v2-setup-pop]')");
//     const after = await app.evalJs(PAGE);
//     const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__tvMark");
//     ok('TV7 PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the folds, the style menu and Page Setup open and close; the editor is the same node', m2 === during && m2 === after && same, { m2, during, after, same });
//     ok('TV8 Page Setup: the foot\'s icon opens the page\'s setup in place (and closes it again); the old setup zone is not drawn', pop.pop === true && closed === true && pop.oldZone === false, { pop, closed });
  // openFolds above has opened every fold, the Page Setup fold among them: it is read open, then pressed shut
  await sleep(300);
  const pop = await app.evalJs("(() => ({ pop: [...document.querySelectorAll('.wz-sliver [data-text-fold-body=\"pagesetup\"] .wz-page-setup')].some((z) => z.getClientRects().length), icon: !!document.querySelector('[data-v2-setup]') }))()");
  const during = await app.evalJs(PAGE);
  await app.evalJs("document.querySelector('[data-text-fold=\"pagesetup\"]')?.click(); null"); await sleep(500);
  const closed = await app.evalJs("![...document.querySelectorAll('.wz-sliver [data-text-fold-body=\"pagesetup\"] .wz-page-setup')].some((z) => z.getClientRects().length)");
  const after = await app.evalJs(PAGE);
  const same = await app.evalJs("!!document.querySelector('.forward-only-editor').__tvMark");
  ok('TV7 [successor] PAGE IS PRIMARY: the column, paper and editor rects are the same before and after the folds, the style menu and the Page Setup fold open and close; the editor is the same node', m2 === during && m2 === after && same, { m2, during, after, same });
  ok('TV8 [successor] Page Setup: its fold opens the page\'s setup in place (and closes it again); there is no foot icon', pop.pop === true && closed === true && pop.icon === false, { pop, closed });

  // TV9: the scope icons
  await openAt(app, 'tv-misc', true);
  const ico = await app.evalJs(`(() => { const box = document.querySelector('.wz-sliver [data-v2-fontbox]'); const bs = box ? [...box.querySelectorAll('[data-scope]')] : [];
    const b = box ? box.getBoundingClientRect() : null;
    return { face: !!(box && box.querySelector('.wz-type-face')), big: document.querySelectorAll('.wz-sliver .wz-type-scope').length,
      icons: bs.map((e) => { const r = e.getBoundingClientRect(); return { k: e.getAttribute('data-scope'), w: Math.round(r.width), inside: r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1, words: e.textContent.trim(), aria: e.getAttribute('aria-label') || '', tip: e.getAttribute('data-tip') || '', svg: !!e.querySelector('svg') }; }) }; })()`);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-fontbox] [data-scope=whole]')?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); null"); await sleep(300);
  const popWord = await app.evalJs("(document.querySelector('[data-ink-pop]') || {}).textContent || null");
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): the brief has no Selection and Whole document; the pick follows her selection). As the lines stood, verbatim:
  //   ok('TV9 Selection and Whole document are two small icons inside the Font box, no words drawn; each names itself on hover and to a screen reader; the two large buttons are not drawn',
  //     ico.face === true && ico.big === 0 && ico.icons.length === 2 && ico.icons.every((i) => i.svg && i.words === '' && i.w <= 28 && i.inside && i.aria.length > 2 && i.tip === i.aria) && popWord === ico.icons.find((i) => i.k === 'whole').tip, { ico, popWord });
  const sc9 = await app.evalJs("(() => { const m = document.querySelector('.wz-sliver [data-text-menu]'); return { face: !!(m && m.querySelector('.wz-type-face')), seen: [...(m ? m.querySelectorAll('[data-scope], .wz-type-scope') : [])].filter((e) => e.getClientRects().length).length }; })()");
  ok('TV9 [successor] the two scope icons are not drawn (the pick follows her selection); her face and its size stand on their line', sc9.face === true && sc9.seen === 0, sc9);

  // TV10: the icons are the choice
  await app.evalJs("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf('Second'); if (i >= 0) { getSelection().setBaseAndExtent(n, i, n, i + 6); return true; } } return false; })()");
  await sleep(600);
  const SC = "(() => [...document.querySelectorAll('.wz-sliver [data-v2-fontbox] [data-scope]')].filter((e) => e.getAttribute('data-on') === 'true').map((e) => e.getAttribute('data-scope')).join(','))()";
  const s0 = await app.evalJs(SC);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-fontbox] [data-scope=whole]')?.click(); null"); await sleep(300);
  const s1 = await app.evalJs(SC);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-fontbox] [data-scope=selection]')?.click(); null"); await sleep(300);
  const s2 = await app.evalJs(SC);
  ok('TV10 the two icons are the choice the two buttons were: with words highlighted Selection stands, a press on Whole document takes it, a press on Selection takes it back', s0 === 'selection' && s1 === 'whole' && s2 === 'selection', { s0, s1, s2 });

  // TV11: one column, two columns, one again
  const COLS = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body'); const a = body && body.querySelector('.wz-sliver-type'); const f = body && body.querySelector('[data-v2-format]'); if (!a || !f) return null; const ra = a.getBoundingClientRect(), rf = f.getBoundingClientRect(); const row = f.querySelector('[data-v2-more-row]');
    return { mode: body.getAttribute('data-v2'), inner: body.clientWidth, stacked: rf.top >= ra.bottom - 1, beside: rf.left >= ra.right - 1 && Math.abs(rf.top - ra.top) <= 4, rowInFold: !!(row && row.closest('[data-text-fold-body]')), alignRows: new Set([...f.querySelectorAll('[data-format-glyph^="align-"]')].map((e) => Math.round(e.getBoundingClientRect().top))).size, over: [...body.querySelectorAll('.wz-sliver-type button, [data-v2-format] button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.right > body.getBoundingClientRect().right + 1; }).length }; })()`;
  await openAt(app, 'tv-misc', true);
  const c0 = await app.evalJs(COLS);
  await app.evalJs("(() => { const st = document.createElement('style'); st.id = 'tv-wide'; st.textContent = '.wz-sliver .wz-sliver-panel{ width:361px !important; left:0 !important; right:auto !important; max-width:none !important; }'; document.head.appendChild(st); return null; })()"); await sleep(700);
  const c1 = await app.evalJs(COLS);
  await app.evalJs("document.getElementById('tv-wide')?.remove(); null"); await sleep(700);
  const c2 = await app.evalJs(COLS);
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV11 Font and Format stand one under the other in the narrow menu and side by side once the menu is wide, with strike, super, sub and the quote out of More and nothing past the menu\'s edge; narrow again, they stack again',
  //     !!c0 && !!c1 && !!c2 && c0.mode === 'narrow' && c0.stacked && c0.rowInFold && c1.mode === 'wide' && c1.beside && !c1.rowInFold && c1.over === 0 && c1.alignRows === 1 && c2.mode === 'narrow' && c2.stacked, { c0, c1, c2 });
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const ROWS3 = "(() => { const b = document.querySelector('.wz-sliver-panel .wz-sliver-body'); const r = ['[data-aa-row]', '[data-eight]', '[data-font-line]'].map((s) => b.querySelector(s)?.getBoundingClientRect()); const br = b.getBoundingClientRect(); return { inner: b.clientWidth, down: r.every(Boolean) && r[1].top >= r[0].bottom - 1 && r[2].top >= r[1].bottom - 1, over: [...b.querySelectorAll('button')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.right > br.right + 0.5 || x.left < br.left - 0.5); }).length }; })()";
  const ROWS3 = "(() => { const b = document.querySelector('.wz-sliver-panel .wz-sliver-body'); const r = ['[data-font-line]', '[data-row=\"style\"]', '[data-row=\"lines\"]', '[data-row=\"page\"]', '[data-tm-headings]'].map((s) => b.querySelector(s)?.getBoundingClientRect()); const br = b.getBoundingClientRect(); return { inner: b.clientWidth, down: r.every(Boolean) && r.every((x, i) => !i || x.top >= r[i - 1].bottom - 1), over: [...b.querySelectorAll('button')].filter((e) => { const x = e.getBoundingClientRect(); return x.width && (x.right > br.right + 0.5 || x.left < br.left - 0.5); }).length }; })()";
  await openAt(app, 'tv-misc', true);
  const r0 = await app.evalJs(ROWS3);
  await app.evalJs("(() => { const st = document.createElement('style'); st.id = 'tv-wide'; st.textContent = '.wz-sliver .wz-sliver-panel{ width:361px !important; left:0 !important; right:auto !important; max-width:none !important; }'; document.head.appendChild(st); return null; })()"); await sleep(700);
  const r1 = await app.evalJs(ROWS3);
  await app.evalJs("document.getElementById('tv-wide')?.remove(); null"); await sleep(700);
  const r2 = await app.evalJs(ROWS3);
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> ok('TV11 [successor] narrow or wide, the Aa\'s, the row of eight and her face stand one under the other with nothing past the menu\'s edge', [r0, r1, r2].every((r) => r.down && r.over === 0) && r1.inner > r0.inner, { r0, r1, r2 });
  ok('TV11 [successor 2] narrow or wide, her face, the three rows and Headings stand one under the other with nothing past the menu\'s edge', [r0, r1, r2].every((r) => r.down && r.over === 0) && r1.inner > r0.inner, { r0, r1, r2 });

  // TV12: Tags
  await openAt(app, 'tv-tags', true);
  const TG = "(() => { const b = document.querySelector('.wz-sliver [data-text-fold=tags]'); return { there: !!b, open: b ? b.getAttribute('aria-expanded') : null, actions: document.querySelectorAll('.wz-sliver .wz-actions').length }; })()";
  const t0 = await app.evalJs(TG);
  await app.evalJs("document.querySelector('.wz-sliver [data-text-fold=tags]')?.click(); null"); await sleep(300);
  await app.evalJs("(() => { const i = document.querySelector('.wz-sliver [data-text-fold-body=tags] .wz-actions-tag-input'); if (!i) return false; i.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'harbour'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()"); await sleep(300);
  await app.evalJs("document.querySelector('.wz-sliver [data-text-fold-body=tags] .wz-actions-tag-input')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); null"); await sleep(500);
  const tagged = await entry(app, 'tv-tags');
  await openAt(app, 'tv-tags', true);
  const t1 = await app.evalJs(TG);
  ok('TV12 Tags is its own section, closed when the menu opens; a tag added there is stored on the page; reopened, the section is closed again; the Actions buttons are not drawn',
    t0.there && t0.open === 'false' && t0.actions === 0 && !!tagged && (JSON.parse(tagged).tags || []).includes('harbour') && t1.there && t1.open === 'false', { t0, t1, tagged: (tagged || '').slice(0, 300) });

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV13's Header and Footer half compared the icon with the old tab's button.) As it stood, verbatim:
//   // TV13: the icons in the foot
//   await openAt(app, 'tv-hf-off', false);
//   const hfBase = await entry(app, 'tv-hf-off');
//   await app.evalJs("document.querySelector('.wz-sliver [data-action=header-footer]')?.click(); null");
//   const hfOff = await entry(app, 'tv-hf-off', hfBase);
  // TV13: the icons under the folds
  await openAt(app, 'tv-hf-on', true);
  const hfBase = await entry(app, 'tv-hf-on');
  await openAt(app, 'tv-hf-on', true);
  const FI = `(() => { const all = document.querySelectorAll('.wz-sliver [data-v2-icons]'); const g = document.querySelector('.wz-sliver .wz-sliver-body [data-v2-icons=menu]'); const under = (k) => { const f = document.querySelector('.wz-sliver [data-text-fold=' + k + ']'); return !!(g && f && (f.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING) && g.getBoundingClientRect().top >= f.getBoundingClientRect().bottom - 1); };
    return { groups: all.length, inFoot: document.querySelectorAll('.wz-sliver-instruments [data-v2-icons]').length, drawn: g ? g.getBoundingClientRect().height > 10 : false, acts: g ? [...g.querySelectorAll('[data-action]')].map((b) => b.getAttribute('data-action')) : null, tips: g ? [...g.querySelectorAll('[data-action]')].every((b) => (b.getAttribute('data-tip') || '').length > 2 && b.getAttribute('data-tip') === b.getAttribute('aria-label')) : false, underMore: under('more'), underTags: under('tags') }; })()`;
  const fi = await app.evalJs(FI);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-icons] [data-action=header-footer]')?.click(); null");
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. With it.) As it stood, verbatim:
//   const hfOn = await entry(app, 'tv-hf-on', hfBase.replace('tv-hf-off', 'tv-hf-on'));
//   const norm2 = (x) => (x || '').split('tv-hf-off').join('@').split('tv-hf-on').join('@');
  const hfOn = await entry(app, 'tv-hf-on', hfBase);
  const hfSet = hfOn ? (JSON.parse(hfOn).pageSettings || {}) : {};
  const LK = "(() => { const b = document.querySelector('.wz-sliver [data-v2-icons] [data-action=forward-lock]'); return { saved: localStorage.getItem('wrizo-forward-lock'), pressed: b ? b.getAttribute('aria-pressed') : null }; })()";
  const l0 = await app.evalJs(LK);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-icons] [data-action=forward-lock]')?.click(); null"); await sleep(300);
  const l1 = await app.evalJs(LK);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-icons] [data-action=forward-lock]')?.click(); null"); await sleep(300);
  const l2 = await app.evalJs(LK);
  const dialogs0 = await app.evalJs("document.querySelectorAll('[role=dialog], [role=alertdialog]').length");
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-icons] [data-action=delete]')?.click(); null"); await sleep(500);
  const asked = await app.evalJs("({ dialogs: document.querySelectorAll('[role=dialog], [role=alertdialog]').length, hash: location.hash })");
  const still = await entry(app, 'tv-hf-on');
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. With it.) As it stood, verbatim:
//   ok('TV13 Header and Footer, Forward Lock, Copy All and Trash are small icons in the Front menu under More and Tags, none in the foot, Trash last, each naming itself; Header and Footer stores what today\'s button stores; Forward Lock turns the setting off and on; Trash asks first',
//     l0.pressed === 'true' && l1.pressed === 'false' && l1.saved === '0' && l2.pressed === 'true' && l2.saved === '1' &&
//     JSON.stringify(fi.acts) === JSON.stringify(['header-footer', 'forward-lock', 'copy', 'delete']) && fi.tips && fi.groups === 1 && fi.inFoot === 0 && fi.drawn && fi.underMore && fi.underTags && !!hfOff && norm2(hfOff) !== norm2(hfBase) && norm2(hfOff) === norm2(hfOn) && asked.dialogs > dialogs0 && /tv-hf-on/.test(asked.hash) && !!still && !JSON.parse(still).deletedAt, { fi, dialogs0, asked, hfOff: norm2(hfOff).slice(0, 300), hfOn: norm2(hfOn).slice(0, 300) });
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B): the four icons left it (Header and Footer are Page Settings' switches, the padlock is Settings' "No Erasing", Copy All is the right-click menu's, Trash the right-click piece's)). As the lines stood, verbatim:
  //   ok('TV13 [successor] Header and Footer, Forward Lock, Copy All and Trash are small icons in the Front menu under More and Tags, none in the foot, Trash last, each naming itself; Header and Footer turns both on for the page; Forward Lock turns the setting off and on; Trash asks first',
  //     l0.pressed === 'true' && l1.pressed === 'false' && l1.saved === '0' && l2.pressed === 'true' && l2.saved === '1' &&
  //     JSON.stringify(fi.acts) === JSON.stringify(['header-footer', 'forward-lock', 'copy', 'delete']) && fi.tips && fi.groups === 1 && fi.inFoot === 0 && fi.drawn && fi.underMore && fi.underTags && hfSet.headers?.on === true && hfSet.footers?.on === true && asked.dialogs > dialogs0 && /tv-hf-on/.test(asked.hash) && !!still && !JSON.parse(still).deletedAt, { fi, dialogs0, asked, hfBase: (hfBase || '').slice(0, 300), hfOn: (hfOn || '').slice(0, 300) });
  await openAt(app, 'tv-hf-on', true);
  await app.evalJs("document.querySelector('.wz-sliver [data-text-fold=\"pagesetup\"][aria-expanded=\"false\"]')?.click(); null"); await sleep(600);
  const none = await app.evalJs("document.querySelectorAll('.wz-sliver [data-action=\"header-footer\"], .wz-sliver [data-action=\"forward-lock\"], .wz-sliver [data-action=\"copy\"], .wz-sliver [data-action=\"delete\"]').length");
  const before13 = await entry(app, 'tv-hf-on');
  for (const k of ['headers', 'footers']) { await app.evalJs("document.querySelector('.wz-sliver [data-switch=\"" + k + "\"][aria-checked=\"false\"]')?.click(); null"); await sleep(600); }
  const after13 = await entry(app, 'tv-hf-on', before13);
  const set13 = after13 ? (JSON.parse(after13).pageSettings || {}) : {};
  ok('TV13 [successor 2] none of the four icons is in the Text menu; Header and Footer are two switches in Page Settings that turn both on for the page', none === 0 && set13.headers?.on === true && set13.footers?.on === true, { none, set13 });

  // TV14: one place only
  await openAt(app, 'tv-misc', true);
  const rectPlain = await app.evalJs(PAGE);
  await openAt(app, 'tv-misc', 'page');
  const pg = await app.evalJs(`(() => ({ menu: document.querySelectorAll('.wz-sliver .wz-sliver-body [data-v2-icons=menu]').length, all: document.querySelectorAll('[data-v2-icons]').length, byCount: [...document.querySelectorAll('.wz-pagecount')].filter((c) => c.nextElementSibling && c.nextElementSibling.matches('[data-v2-icons]')).length }))()`);
  const rectParam = await app.evalJs(PAGE);
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV14 there is one place for the icons: &texticons=page changes nothing, nothing is drawn beside the page count, and the page\'s rects do not move',
  //     pg.menu === 1 && pg.all === 1 && pg.byCount === 0 && rectParam === rectPlain, { pg, rectParam, rectPlain });
  ok('TV14 [successor] &texticons=page changes nothing: no icons in the menu or beside the page count, and the page\'s rects do not move', pg.menu === 0 && pg.all === 0 && pg.byCount === 0 && rectParam === rectPlain, { pg, rectParam, rectPlain });

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV15: there is no switch-off tab.) As it stood, verbatim:
//   // TV15: off
//   await openAt(app, 'tv-misc', false);
//   const o2 = await app.evalJs(`(() => ({ fontbox: !!document.querySelector('[data-v2-fontbox]'), icons: document.querySelectorAll('[data-v2-icons]').length, attr: document.querySelector('.wz-sliver-panel .wz-sliver-body')?.hasAttribute('data-v2'), tags: !!document.querySelector('.wz-sliver [data-text-fold=tags]'), big: [...document.querySelectorAll('.wz-sliver .wz-type-scope')].map((e) => e.textContent.trim().length > 2), acts: [...document.querySelectorAll('.wz-sliver .wz-actions-row [data-action]')].map((e) => e.getAttribute('data-action')) }))()`);
//   ok('TV15 the switch OFF: none of the second pass is drawn; the two scope buttons and the four Actions buttons stand as today',
//     o2.fontbox === false && o2.icons === 0 && o2.attr === false && o2.tags === false && JSON.stringify(o2.big) === '[true,true]' && JSON.stringify(o2.acts) === JSON.stringify(['tags', 'copy', 'delete', 'header-footer']), o2);

  // TV16, TV17: the right-click menu over the page's words. Only the first line is highlighted, so what is copied says whether it was the page or the selection.
  const RIGHT = `(() => { window.__copied = null; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.__copied = String(t); return Promise.resolve(); } } }); } catch { return 'no-stub'; }
    const ed = document.querySelector('.forward-only-editor'); if (!ed) return 'no-editor'; ed.focus();
    const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const i = n.data.indexOf('Alpha line'); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 10); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      const b = r.getClientRects()[0]; ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 6, clientY: b.top + b.height / 2, button: 2 })); return 'asked'; }
    return 'no-words'; })()`;
  const MENU = `(() => { const m = document.querySelector('.wz-ctx'); if (!m) return null; const kids = [...m.children].map((e) => e.classList.contains('wz-ctx-sep') ? '-' : [...e.querySelectorAll('[data-ctx-pick]')].map((b) => b.getAttribute('data-ctx-pick')).join('+')); const c = m.querySelector('[data-ctx-pick=copy-all]'); const svg = c && c.querySelector('svg'); return { rows: kids, tip: c ? c.getAttribute('data-tip') : null, label: c ? c.getAttribute('aria-label') : null, uncovered: !!c && [...document.querySelectorAll('[data-ink-pop]')].every((t) => { const a = t.getBoundingClientRect(), b = c.getBoundingClientRect(); return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom; }), icon: !!(svg && svg.getBoundingClientRect().width > 8), word: c ? c.textContent.trim() : null }; })()`;
  const seen = [];
  for (const theme of ['plateau', 'machina', 'flux']) {
    await openAt(app, 'tv-misc', true, theme);
    const asked2 = await app.evalJs(RIGHT); await sleep(500);
    const m = await app.evalJs(MENU);
    await app.evalJs("document.querySelector('.wz-ctx [data-ctx-pick=copy-all]')?.click(); null"); await sleep(500);
    seen.push({ theme, asked: asked2, menu: m, copied: await app.evalJs('window.__copied') });
  }
  // PARKED (EXPORT, Dec 25: Copy All left the right-click menu (TRUST; Fable, Dec 25, 2:51 am: two copy icons in one row); the whole Page is copied from Export now). As the lines stood, verbatim:
  //   ok('TV16 Copy All is in the right-click menu over the page\'s words, last on the line of B, I, U, with no name tip on top of it as the menu opens, in Arbor, Machina and Flux; it is an icon that names itself, and it copies the whole page, not the highlighted words',
  //     seen.every((x) => !!x.menu && JSON.stringify(x.menu.rows) === JSON.stringify(['bold+italic+underline+copy-all']) && x.menu.uncovered && x.menu.icon && x.menu.word === '' && (x.menu.tip || '').length > 2 && x.menu.tip === x.menu.label && /Alpha line/.test(x.copied || '') && /Third line/.test(x.copied || '')), seen);
  ok('TV16 [successor] the right-click menu over the page\'s words leads with cut, copy, paste, B, I, U and holds no Copy All, in Arbor, Machina and Flux (the whole Page is copied from Export)',
    seen.every((x) => !!x.menu && x.menu.rows[0] === 'cut+copy+paste+bold+italic+underline' && !x.menu.rows.join().includes('copy-all') && x.copied === null), seen);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV17: there is no switch-off menu.) As it stood, verbatim:
//   await openAt(app, 'tv-misc', false);
//   const askedOff = await app.evalJs(RIGHT); await sleep(500);
//   const mOff = await app.evalJs(MENU);
//   ok('TV17 the switch OFF: the right-click menu is today\'s, B, I, U and nothing else', !!mOff && JSON.stringify(mOff.rows) === JSON.stringify(['bold+italic+underline']), { askedOff, mOff });

  // TV18: as the app opens for a writer
  const WHICH = "(() => ({ lit: !!document.querySelector('.wz-sliver [data-v2-lit]'), old: !!document.querySelector('.wz-sliver [data-text-fold=\"paragraph\"]'), kept: localStorage.getItem('wrizo-textv2') }))()";
  await app.evalJs("localStorage.removeItem('wrizo-textv2'); null");
  await openAt(app, 'tv-misc', 'bare');
  const bare = await app.evalJs(WHICH);
  const askedBare = await app.evalJs(RIGHT); await sleep(500);
  const mBare = await app.evalJs(MENU);
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV18 nothing in the address and nothing kept on the device: the new Text tab is drawn, and Copy All is in the right-click menu',
  //     bare.lit === true && bare.old === false && bare.kept === null && !!mBare && JSON.stringify(mBare.rows) === JSON.stringify(['bold+italic+underline+copy-all']), { bare, askedBare, mBare });
  const NEWTAB = "(() => ({ menu: !!document.querySelector('.wz-sliver [data-text-menu]'), old: !!document.querySelector('.wz-sliver [data-text-fold=\"paragraph\"], .wz-sliver [data-v2-style]'), kept: localStorage.getItem('wrizo-textv2') }))()";
  const new18 = await app.evalJs(NEWTAB);
  // PARKED (EXPORT, Dec 25: Copy All left the right-click menu (TRUST; Fable, Dec 25, 2:51 am)). As it stood, verbatim:
  //   ok('TV18 [successor] nothing in the address and nothing kept on the device: the Text menu is drawn, and Copy All is in the right-click menu', new18.menu === true && new18.old === false && bare.kept === null && !!mBare && JSON.stringify(mBare.rows) === JSON.stringify(['bold+italic+underline+copy-all']), { new18, bare, mBare });
  ok('TV18 [successor 2] nothing in the address and nothing kept on the device: the Text menu is drawn, and the right-click menu is the one list, B, I, U on its first line and no Copy All', new18.menu === true && new18.old === false && bare.kept === null && !!mBare && mBare.rows[0] === 'cut+copy+paste+bold+italic+underline' && !mBare.rows.join().includes('copy-all'), { new18, bare, mBare });

// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. TV19: the way back is what this tip removes.) As it stood, verbatim:
//   // TV19: the way back, kept on the device
//   await openAt(app, 'tv-misc', false);
//   const back0 = await app.evalJs(WHICH);
//   await openAt(app, 'tv-misc', 'bare');
//   const back1 = await app.evalJs(WHICH);
//   await openAt(app, 'tv-misc', true);
//   const back2 = await app.evalJs(WHICH);
//   await openAt(app, 'tv-misc', 'bare');
//   const back3 = await app.evalJs(WHICH);
//   ok('TV19 ?textv2=0 turns it off and the device keeps that for the next open without it; ?textv2=1 turns it on again and forgets it',
//     back0.lit === false && back0.kept === '0' && back1.lit === false && back1.old === true && back2.lit === true && back2.kept === null && back3.lit === true && back3.kept === null, { back0, back1, back2, back3 });
  // TV22: no way back
  await app.evalJs("localStorage.setItem('wrizo-textv2', '0'); null");
  await openAt(app, 'tv-misc', 'bare');
  const kept = await app.evalJs(WHICH);
  await openAt(app, 'tv-misc', false);
  const asked0 = await app.evalJs(WHICH);
  const askedRight = await app.evalJs(RIGHT); await sleep(500);
  const m0 = await app.evalJs(MENU);
  await app.evalJs("localStorage.removeItem('wrizo-textv2'); null");   // so a red here stays TV22's own
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV22 there is no way back: a device that kept ?textv2=0 from before, and ?textv2=0 in the address, draw the new Text tab, with Copy All in the right-click menu',
  //     kept.lit === true && kept.old === false && asked0.lit === true && asked0.old === false && !!m0 && JSON.stringify(m0.rows) === JSON.stringify(['bold+italic+underline+copy-all']), { kept, asked0, askedRight, m0 });
  await app.evalJs("localStorage.setItem('wrizo-textv2', '0'); null");
  await openAt(app, 'tv-misc', 'bare');
  const k22 = await app.evalJs(NEWTAB);
  await openAt(app, 'tv-misc', false);
  const a22 = await app.evalJs(NEWTAB);
  await app.evalJs("localStorage.removeItem('wrizo-textv2'); null");
  // PARKED (EXPORT, Dec 25: Copy All left the right-click menu (TRUST; Fable, Dec 25, 2:51 am)). As it stood, verbatim:
  //   ok('TV22 [successor] there is no way back: a device that kept ?textv2=0 from before, and ?textv2=0 in the address, draw the Text menu, with Copy All in the right-click menu', k22.menu === true && k22.old === false && a22.menu === true && a22.old === false && !!m0 && JSON.stringify(m0.rows) === JSON.stringify(['bold+italic+underline+copy-all']), { k22, a22, m0 });
  ok('TV22 [successor 2] there is no way back: a device that kept ?textv2=0 from before, and ?textv2=0 in the address, draw the Text menu, and the right-click menu holds no Copy All', k22.menu === true && k22.old === false && a22.menu === true && a22.old === false && !!m0 && m0.rows[0] === 'cut+copy+paste+bold+italic+underline' && !m0.rows.join().includes('copy-all'), { k22, a22, m0 });


  // TV20: a Journal page's Page Setup (no origin given: the seam's own default is a Journal page)
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'tv-journal', text: 'Alpha line', createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }); window.wrizoFlushNow(); null");
  await openAt(app, 'tv-journal', 'bare');
  const j0 = await app.evalJs(`(() => ({ tab: document.getElementById('wz-sliver-tab-text')?.getAttribute('aria-selected') || null, sections: !!document.getElementById('wz-sliver-tab-parts'), icon: !!document.querySelector('.wz-sliver-instruments [data-v2-setup]') }))()`);
  await app.evalJs("document.querySelector('[data-v2-setup]')?.click(); null"); await sleep(600);
  const j1 = await app.evalJs(`(() => ({ zones: document.querySelectorAll('.wz-sliver .wz-page-setup').length, inPop: !!document.querySelector('[data-v2-setup-pop] .wz-page-setup') }))()`);
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> ok('TV20 a Journal page keeps its Page Setup: it has no Sections tab, and the new Text tab\'s foot icon is there and opens it',
  //>   j0.sections === false && j0.icon === true && j1.inPop === true && j1.zones === 1, { j0, j1 });
  ok('TV20 [Notes successor] a Page born in the Journal is a loose Page: it has the Sections tab like any other', j0.sections === true, { j0, j1 });

  // TV21: headings 4 to 6
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'tv-h4', text: 'Alpha line', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await openAt(app, 'tv-h4', true);
  const HS = `(() => ({ word: (document.querySelector('.wz-sliver [data-v2-style] span') || {}).textContent || null, steps: [...document.querySelectorAll('.wz-sliver [data-v2-lit] [data-heading-step]')].map((b) => b.getAttribute('data-heading-step')).join(',') }))()`;
  const textOf = async (want) => {
    let t = null;
    for (let i = 0; i < 12; i += 1) {
      const v = await entry(app, 'tv-h4');
      t = v ? JSON.parse(v).text : null;
      if (t === want) break;
    }
    return t;
  };
  await app.evalJs(selectAllText); await sleep(500);
  const h0 = await app.evalJs(HS);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-style]')?.click(); null"); await sleep(250);
  await app.evalJs("document.querySelector('.wz-sliver [data-para-pick=h3]')?.click(); null"); await sleep(600);
  const t3 = await textOf('### Alpha line');
  await app.evalJs(selectAllText); await sleep(500);
  const h3 = await app.evalJs(HS);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-lit] [data-heading-step=down]')?.click(); null"); await sleep(600);
  const t4 = await textOf('#### Alpha line');
  await app.evalJs(selectAllText); await sleep(500);
  const h4 = await app.evalJs(HS);
  await app.evalJs("document.querySelector('.wz-sliver [data-v2-lit] [data-heading-step=up]')?.click(); null"); await sleep(600);
  const t3b = await textOf('### Alpha line');
  // PARKED (EXPORT, Dec 25: the Front menu's Text tab is the Text menu (menu-review brief, piece B)). As the lines stood, verbatim:
  //   ok('TV21 headings 4 to 6 keep their two steps: none on a plain line; on H3 - stores H4 and the picker names it H4; + takes it back to H3',
  //     h0.steps === '' && t3 === '### Alpha line' && h3.steps === 'up,down' && t4 === '#### Alpha line' && h4.word === 'H4' && h4.steps === 'up,down' && t3b === '### Alpha line', { h0, t3, h3, t4, h4, t3b });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'tv-h4b', text: 'Alpha line', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await openAt(app, 'tv-h4b', true);
  const STEPS = "[...document.querySelectorAll('.wz-sliver [data-text-fold-body=\"more\"] [data-heading-step]')].map((b) => b.getAttribute('data-heading-step')).join(',')";
  const textB = async (want) => { let t = null; for (let i = 0; i < 12; i += 1) { const v = await entry(app, 'tv-h4b'); t = v ? JSON.parse(v).text : null; if (t === want) break; } return t; };
  const stepB = async (way) => { await app.evalJs("document.querySelector('.wz-sliver [data-text-fold-body=\"more\"] [data-heading-step=" + way + "]')?.click(); null"); await sleep(600); };
  await app.evalJs(selectAllText); await sleep(500);
  const q0 = await app.evalJs(STEPS);
  await app.evalJs("document.querySelector('.wz-sliver [data-para-pick=h3]')?.click(); null"); await sleep(600);
  const u3 = await textB('### Alpha line');
  await app.evalJs(selectAllText); await sleep(500);
  const q3 = await app.evalJs(STEPS);
  await stepB('down');
  const u4 = await textB('#### Alpha line');
  await app.evalJs(selectAllText); await sleep(500);
  const q4 = await app.evalJs(STEPS);
  const lit4 = await app.evalJs("document.querySelectorAll('.wz-sliver [data-aa-row] [data-on=\"true\"]').length");
  await stepB('up');
  const u3b = await textB('### Alpha line');
  ok('TV21 [successor] headings 4 to 6 keep their two steps, in More Tools: none on a plain line; on H3, H- stores H4 and no Aa is lit; H+ takes it back to H3', q0 === '' && u3 === '### Alpha line' && q3 === 'up,down' && u4 === '#### Alpha line' && q4 === 'up,down' && lit4 === 0 && u3b === '### Alpha line', { q0, u3, q3, u4, q4, lit4, u3b });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1500)}`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. Four checks parked, one added.) As it stood, verbatim:
// const EXPECTED = 20 + ACTS.length;
const EXPECTED = 17 + ACTS.length;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nTEXT-V2-DEC13 VERIFY: PASS (${checks.length} checks)`
  : `\nTEXT-V2-DEC13 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
