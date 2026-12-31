// THE TEXT TAB BY TYPE OF PAGE, AND THE EYE (Fable, Dec 22, 9:19 pm; menus-round2-dec22.md section 3; pictures 07, 11 to 15). Machina, 2560 x 1250, the Front menu's Text tab in Draft.
//   U   a Page with no type (and a Blank one) keeps today's tab: no typed layout, no eye. Its every control and place is printed (SIG lines) to be compared with the base tree's: "to the pixel"
//   S   a Story: Font, then Format; the eye counts what it keeps out of sight; pressed, those come back on a row of their own, each with its eye, and it is remembered on the Page
//   K   what she has used stays out front with no eye, and is not counted
//   P   a Poem: Lines (alignment, indents, line spacing) then Font, with B I U under it
//   W   a Work: Format first, H1 H2 H3 out front, no eye
//   A   a Paper and an Article: Format above Font; a Paper hides one tool, an Article four
//   G   a row never breaks inside a family of buttons
//   C   (Fable, 10:13 pm) at both sizes: one column; the face box and the size on one line; the folds one row each, evenly (36 at 2560, 28 at 1366); the eye in the foot bar across from Find;
//       no Page Kind row; the row of four last
//   N   (Fable, 11:02 pm) Nomad, from a point of light and laid out: no splitter over a typed tab; the face box (not NOMAD's open list) and the size on one line
// NOT DRAWN YET: Numbers (the formatter has no numbered list until INK's N-1), so the eyes count one fewer than the drawings on a Story and a Poem.
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/typed-text-live-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (a) => [...(a || [])].sort();
const PAGES = { none: [null, 'The night ferry is late.'], blank: ['blank', 'The night ferry is late.'], story: ['story', 'The night ferry is late.'], used: ['story', '- salt\n- rope'], poem: ['poem', 'Nine boats lean in the mud'],
  work: ['work', 'Quay repairs'], paper: ['paper', 'The harbour keeps two calendars.'], article: ['article', 'The harbour that counts twice'] };
const READ = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body'); if (!body) return null;
  const names = (root, skip) => [...root.querySelectorAll('[data-tool], [data-eyed]')].filter((e) => !skip || !e.closest(skip)).map((e) => e.getAttribute('data-tool') || e.getAttribute('data-eyed'));
  const extra = body.querySelector('[data-typed-extra]');
  return { segs: [...body.querySelectorAll('[data-typed-seg]')].map((s) => [s.querySelector('.wz-sliver-h').textContent, names(s, '[data-typed-extra]')]), extra: extra ? names(extra) : [], eyes: extra ? extra.querySelectorAll('[data-eyed] .reorg-eyed-mark').length : 0,
    more: names(body.querySelector('.reorg-typed-more') || document.createElement('div')), eye: body.closest('.wz-sliver-panel').querySelector('[data-eye]')?.textContent || null, on: body.closest('.wz-sliver-panel').querySelector('[data-eye]')?.getAttribute('aria-pressed') || null,
    lit: !!body.querySelector('.reorg-v2-lit'), whole: [...body.querySelectorAll('.reorg-typed-group')].every((g) => new Set([...g.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().top))).size <= 1) }; })()`;
// the four mends, read off the menu: the column, the font's line, the folds' pitch, the foot, the Page Kind row
const LAYOUT = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body'); if (!body) return null; const panel = body.closest('.wz-sliver-panel');
  const r = (e) => e && e.getBoundingClientRect(); const segs = [...body.querySelectorAll('[data-typed-seg]')].map((s) => [Math.round(r(s).left), Math.round(r(s).width)]);
  const box = r(body.querySelector('.reorg-typed .reorg-v2-fontbox')), size = r(body.querySelector('.reorg-typed .wz-type-size'));
  const folds = ['more', 'pagesetup', 'sectionsetup', 'tags'].map((k) => r(body.querySelector('[data-text-fold="' + k + '"]'))).filter(Boolean).map((x) => x.top);
  const eye = panel.querySelector('.wz-sliver-instruments [data-eye]'), find = panel.querySelector('[data-front-find]');
  const last = [...body.children].filter((e) => e.getClientRects().length).pop();
  return { segs, column: body.getAttribute('data-v2'), line: box && size ? Math.round(Math.abs((box.top + box.height / 2) - (size.top + size.height / 2))) : null, pitch: folds.slice(1).map((t, i) => Math.round(t - folds[i])),
    eyeInBody: !!body.querySelector('[data-eye]'), foot: eye && find ? { dy: Math.round(Math.abs((r(eye).top + r(eye).height / 2) - (r(find).top + r(find).height / 2))), right: r(eye).left > r(find).right } : null,
    kind: !!body.querySelector('.wz-sliver-page-kind'), lastIsFour: !!last && !!last.querySelector('.reorg-v2-icons') }; })()`;
// NOMAD's two ways in: its doors (the points of light), and the menu laid out
const DOORS = `[...document.querySelectorAll('.nomad-door')].map((d) => { const b = d.getBoundingClientRect(); return { side: d.getAttribute('data-side'), x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; }).filter((d) => d.x > 0)`;
const NOMAD = `(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body'); if (!body) return null; const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }; const box = body.querySelector('.reorg-typed .reorg-v2-fontbox'), size = body.querySelector('.reorg-typed .wz-type-size');
  return { from: document.documentElement.hasAttribute('data-nomad-front-at') ? 'point' : document.documentElement.hasAttribute('data-nomad-laid-out') ? 'laid' : 'menu', typed: body.hasAttribute('data-typed'), parts: vis(document.querySelector('.wz-sliver-panel .nomad-parts')),
    face: vis(body.querySelector('.reorg-typed .wz-type-face')), list: vis(body.querySelector('.reorg-typed .wz-type-list-inline')), line: box && size && vis(box) && vis(size) ? Math.round(Math.abs(mid(box) - mid(size))) : null,
    // (Fable, Dec 22, 11:25 pm: the box stood 0 wide with the two scope words over "Size", and its middle was still level with the size's: this check passed on it) the box has its width, the size stands right of it, no two controls lie over one another,
    // the Style Guide comes before Format, the Font heading says its word, and the row of four are signs
    wide: box ? Math.round(box.getBoundingClientRect().width) : 0, right: !!box && !!size && size.getBoundingClientRect().left >= box.getBoundingClientRect().right - 1,
    over: (() => { const R = [...body.querySelectorAll("[data-typed-seg='font'] :is(.wz-type-face, .reorg-v2-scope, .wz-type-step, .wz-type-num)")].filter(vis).map((e) => e.getBoundingClientRect()); let o = 0; R.forEach((x, i) => R.slice(i + 1).forEach((y) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) o += 1; })); return o; })(),
    guideFirst: (() => { const g = body.querySelector('.reorg-guide'), f = body.querySelector('[data-v2-format]'); return !!g && !!f && g.getBoundingClientRect().top < f.getBoundingClientRect().top; })(),
    heading: (() => { const h = body.querySelector("[data-typed-seg='font'] > .wz-sliver-h"); return h ? parseFloat(getComputedStyle(h).fontSize) : 0; })(), signs: [...body.querySelectorAll('.reorg-v2-icon > svg')].filter(vis).length }; })()`;
const SIG = `(() => [...document.querySelectorAll('.wz-sliver-panel .wz-sliver-body :is(.wz-sliver-h, button, input, select)')].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect();
  return [e.tagName, (e.getAttribute('data-format-glyph') || e.getAttribute('data-text-fold') || e.getAttribute('title') || e.textContent || e.type || '').trim().slice(0, 24), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' '); }))()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      for (const [k, [type, text]] of Object.entries(${q(PAGES)})) { const id = 'tt-' + k; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' }); if (type) W.wrizoPatchEntry(id, { pageSettings: { menuType: type } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }
      W.wrizoFlushNow(); return true; })()`);
    const open = async (k) => {
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/tt-${k}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: `page ${k}`, timeout: 25000 }).catch(() => {});
      await sleep(2000);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 900);
    };
    // [EXPORT, Dec 25] the Text menu's own reading: what it shows, what More Tools holds, what the eye brought back, and its layout
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const READTM = "(() => { const m = document.querySelector('.wz-sliver-panel .wz-sliver-body[data-text-menu]'); if (!m) return null; const names = (root) => root ? [...root.querySelectorAll('[data-tool], [data-eyed]')].map((e) => e.getAttribute('data-tool') || e.getAttribute('data-eyed')) : []; const extra = m.querySelector('[data-typed-extra]'); const eye = m.closest('.wz-sliver-panel').querySelector('[data-eye]'); return { aas: [...m.querySelectorAll('[data-aa-row] > button')].map((b) => b.getAttribute('data-para-pick') || (b.hasAttribute('data-scene-break') ? 'break' : b.getAttribute('data-format-glyph'))), eight: m.querySelectorAll('[data-eight] button').length, font: !!m.querySelector('[data-font-line] .wz-type-face'), first: [...m.querySelectorAll('[data-text-first] button')].map((b) => b.getAttribute('data-note-pick') || (b.hasAttribute('data-text-cite') ? 'cite' : '?')), more: names(m.querySelector('.reorg-tm-tools')), symbols: !!m.querySelector('[data-text-fold=\"symbols\"]'), extra: names(extra), eyes: extra ? extra.querySelectorAll('[data-eyed] .reorg-eyed-mark').length : 0, eye: eye ? eye.textContent : null, on: eye ? eye.getAttribute('aria-pressed') : null, whole: [...m.querySelectorAll('.reorg-tm-run')].every((g) => new Set([...g.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().top))).size <= 1) }; })()";
    const READTM = "(() => { const m = document.querySelector('.wz-sliver-panel .wz-sliver-body[data-text-menu]'); if (!m) return null; const names = (root) => root ? [...root.querySelectorAll('[data-tool], [data-eyed]')].map((e) => e.getAttribute('data-tool') || e.getAttribute('data-eyed')) : []; const extra = m.querySelector('[data-typed-extra]'); const eye = m.closest('.wz-sliver-panel').querySelector('[data-eye]'); return { aas: [...m.querySelectorAll('[data-aa-row] > button')].map((b) => b.getAttribute('data-para-pick') || (b.hasAttribute('data-scene-break') ? 'break' : b.getAttribute('data-format-glyph'))), eight: m.querySelectorAll('[data-row=\"style\"] button').length, strike: !!m.querySelector('[data-row=\"style\"] [aria-label=\"Strikethrough\"]'), lists: !!m.querySelector('[data-row=\"lines\"] .wz-lists'), lines: [...m.querySelectorAll('[data-row=\"lines\"] [data-format-glyph]')].map((b) => b.getAttribute('data-format-glyph')), font: !!m.querySelector('[data-font-line] .wz-type-face'), first: [...m.querySelectorAll('[data-text-first] button')].map((b) => b.getAttribute('data-note-pick') || (b.hasAttribute('data-text-cite') ? 'cite' : '?')), more: names(m.querySelector('.reorg-tm-tools')), symbols: !!m.querySelector('[data-text-fold=\"symbols\"]'), extra: names(extra), eyes: extra ? extra.querySelectorAll('[data-eyed] .reorg-eyed-mark').length : 0, eye: eye ? eye.textContent : null, on: eye ? eye.getAttribute('aria-pressed') : null, whole: [...m.querySelectorAll('.reorg-tm-run')].every((g) => new Set([...g.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().top))).size <= 1) }; })()";
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const LAYOUT_TM = "(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body[data-text-menu]'); if (!body) return null; const r = (e) => e && e.getBoundingClientRect(); const rows = ['[data-aa-row]', '[data-eight]', '[data-font-line]'].map((s) => r(body.querySelector(s))).filter(Boolean).map((x) => [Math.round(x.left), Math.round(x.width)]); const box = r(body.querySelector('[data-font-line] .wz-type-face')), size = r(body.querySelector('[data-font-line] .wz-type-size')); const folds = [...body.querySelectorAll('[data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].map((x) => r(x).top); const eye = body.querySelector('[data-text-foot] [data-eye]'); const panel = body.closest('.wz-sliver-panel'); return { rows, line: box && size ? Math.round(Math.abs((box.top + box.height / 2) - (size.top + size.height / 2))) : null, pitch: folds.slice(1).map((t, i) => Math.round(t - folds[i])), eye: eye ? { right: Math.round(r(body).right - r(eye).right), off: Math.round(Math.abs((r(body.querySelector('[data-aa-row]'))?.right ?? 1e9) - r(eye).right)) } : null, find: !!panel.querySelector('[data-front-find]'), kind: !!body.querySelector('.wz-sliver-page-kind'), icons: !!panel.querySelector('[data-v2-icons]') }; })()";
    const LAYOUT_TM = "(() => { const body = document.querySelector('.wz-sliver-panel .wz-sliver-body[data-text-menu]'); if (!body) return null; const r = (e) => e && e.getBoundingClientRect(); const rows = ['[data-font-line]', '[data-row=\"style\"]', '[data-row=\"lines\"]', '[data-row=\"page\"]'].map((s) => r(body.querySelector(s))).filter(Boolean).map((x) => [Math.round(x.left), Math.round(x.width)]); const box = r(body.querySelector('[data-font-line] .wz-type-face')), size = r(body.querySelector('[data-font-line] .wz-type-size')); const folds = [...body.querySelectorAll('[data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].map((x) => r(x).top); const eye = body.querySelector('[data-text-foot] [data-eye]'); const panel = body.closest('.wz-sliver-panel'); return { rows, line: box && size ? Math.round(Math.abs((box.top + box.height / 2) - (size.top + size.height / 2))) : null, pitch: folds.slice(1).map((t, i) => Math.round(t - folds[i])), eye: eye ? { right: Math.round(r(body).right - r(eye).right), off: Math.round(Math.abs((r(body.querySelector('[data-row=\"style\"]'))?.right ?? 1e9) - r(eye).right)) } : null, find: !!panel.querySelector('[data-front-find]'), kind: !!body.querySelector('.wz-sliver-page-kind'), icons: !!panel.querySelector('[data-v2-icons]') }; })()";
    for (const k of ['none', 'blank']) {
      await open(k);
      const v = await ev(READ);
      // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
      //   ok(`U [${k}] a Page ${k === 'none' ? 'with no type' : 'of the Blank type'} keeps today's tab: no typed layout, no eye`, !!v && v.segs.length === 0 && v.eye === null && v.lit, v);
      const u = await ev(READTM);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok('U [' + k + '] [successor] a Page ' + (k === 'none' ? 'with no type' : 'of the Blank type') + " keeps the Text menu as it is: the five Aa's and the break, the row of eight, no eye, no Footnote and Cite first", !!u && u.aas.length === 6 && u.eight === 8 && u.eye === null && u.first.length === 0 && u.extra.length === 0, u);
      ok('U [' + k + '] [successor 2] a Page ' + (k === 'none' ? 'with no type' : 'of the Blank type') + " keeps the Text menu as it is: the four Aa's under Headings, the first row with strikethrough and the highlighter, no eye, no Footnote and Cite first", !!u && u.aas.length === 4 && u.eight === 7 && u.strike && u.lists && u.eye === null && u.first.length === 0 && u.extra.length === 0, u);
      console.log(`SIG ${k} ${JSON.stringify(await ev(SIG))}`);
    }

    await open('story');
    let v = await ev(READ);
    const STORY = ['heading', 'bold', 'italic', 'underline', 'quote', 'align', 'outdent', 'indent'], HIDDEN = ['bullets', 'endnote', 'footnote', 'subscript', 'superscript'];
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('S1 a Story: Font, then Format as the table orders it; strikethrough, spacing and symbols under More; "5 Hidden"', !!v && same(v.segs.map((s) => s[0]), ['Font', 'Format']) && same(v.segs[1][1], STORY) && same(v.more, ['strike', 'spacing', 'symbols']) && v.eye === '5 Hidden' && v.extra.length === 0, v);
    let t = await ev(READTM);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('S1 [successor] a Story: the Aa\'s, the row of eight and her face; More Tools holds strikethrough, spacing and symbols; "5 Hidden", nothing extra out', !!t && t.aas.length === 6 && t.eight === 8 && t.font && same(t.more, ['strike', 'spacing']) && t.symbols && t.eye === '5 Hidden' && t.extra.length === 0, t);
    ok('S1 [successor 2] a Story: the four under Headings, the first row with strikethrough, her face; More Tools holds spacing and symbols; "5 Hidden", nothing extra out', !!t && t.aas.length === 4 && t.eight === 7 && t.strike && !t.lists && t.font && same(t.more, ['spacing']) && t.symbols && t.eye === '5 Hidden' && t.extra.length === 0, t);
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('G a row never breaks inside a family of buttons', !!v && v.whole, v && v.whole);
    ok('G [successor] a row never breaks inside a family of buttons (B I U; the three alignments; outdent and indent)', !!t && t.whole === true, t && t.whole);
    await click('[data-eye]', 900);
    v = await ev(READ);
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('S2 the eye pressed: "5 Shown", the five on a row of their own, each with its small eye; what she knows has not moved', !!v && v.eye === '5 Shown' && v.on === 'true' && same(sorted(v.extra), HIDDEN) && v.eyes === 5 && same(v.segs[1][1], STORY), v);
    t = await ev(READTM);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('S2 [successor] the eye pressed: "5 Shown", the five on a row of their own, each with its small eye; the menu above has not moved', !!t && t.eye === '5 Shown' && t.on === 'true' && same(sorted(t.extra), HIDDEN) && t.eyes === 5 && t.aas.length === 6 && t.eight === 8, t);
    ok('S2 [successor 2] the eye pressed: "5 Shown", the five on a row of their own, each with its small eye; the menu above has not moved', !!t && t.eye === '5 Shown' && t.on === 'true' && same(sorted(t.extra), HIDDEN) && t.eyes === 5 && t.aas.length === 4 && t.eight === 7, t);
    await open('story');
    v = await ev(READ);
    const kept = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'tt-story'); return { shown: e.pageSettings.menuShown ?? null, text: e.text }; })()");
    ok('S3 it is remembered on that Page, and her words are untouched', !!v && v.eye === '5 Shown' && kept.shown === true && kept.text === PAGES.story[1], { v: v && v.eye, kept });

    await open('used');
    v = await ev(READ);
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('K a tool she has used (bullets) stays out, with no eye, and is not counted', !!v && same(v.extra, ['bullets']) && v.eyes === 0 && v.eye === '4 Hidden', v);
    const kk = await ev(READTM);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('K [successor] a tool she has used (bullets) is back in More Tools, with no eye, and is not counted', !!kk && kk.more.includes('bullets') && kk.eyes === 0 && kk.eye === '4 Hidden' && kk.extra.length === 0, kk);
    ok('K [successor 2] a tool she has used (bullets) is back in the second row, with no eye, and is not counted', !!kk && kk.lists && kk.eyes === 0 && kk.eye === '4 Hidden' && kk.extra.length === 0, kk);

    await open('poem');
    v = await ev(READ);
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('P a Poem: Lines (alignment, indents, spacing), then Font with B I U under it; "6 Hidden"', !!v && same(v.segs.map((s) => s[0]), ['Lines', 'Font']) && same(v.segs[0][1], ['align', 'outdent', 'indent', 'lineSpacing']) && same(v.segs[1][1], ['bold', 'italic', 'underline']) && v.eye === '6 Hidden', v);
    const pm = await ev(READTM);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('P [successor] a Poem: the row of eight holds its alignment and indents; More Tools holds strikethrough and spacing; "5 Hidden" (her headings stand in the Aa\'s now, not behind the eye)', !!pm && pm.eight === 8 && pm.font && same(pm.more, ['strike', 'spacing']) && pm.eye === '5 Hidden', pm);
    ok('P [successor 2] a Poem: the second row holds its alignment and indents; the first holds strikethrough; More Tools holds spacing; "5 Hidden" (her headings stand under Headings, not behind the eye)', !!pm && ['align-left', 'align-center', 'align-right', 'outdent', 'indent'].every((x) => pm.lines.includes(x)) && pm.strike && pm.font && same(pm.more, ['spacing']) && pm.eye === '5 Hidden', pm);

    await open('work');
    v = await ev(READ);
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('W a Work: Format first with H1 H2 H3 out front, Font last, no eye', !!v && same(v.segs.map((s) => s[0]), ['Format', 'Font']) && v.segs[0][1][0] === 'bullets' && v.segs[0][1].includes('heading') && v.eye === null && same(v.more, ['endnote', 'spacing', 'symbols']), v);
    const wk = await ev(READTM);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('W [successor] a Work: H1, H2, H3 out front in the Aa\'s, bullets in More Tools, her face on its line, no eye', !!wk && same(wk.aas.slice(0, 3), ['h1', 'h2', 'h3']) && wk.more.includes('bullets') && wk.font && wk.eye === null, wk);
    ok('W [successor 2] a Work: H1, H2, H3 first under Headings, the lists in the second row, her face on its line, no eye', !!wk && same(wk.aas.slice(0, 3), ['h1', 'h2', 'h3']) && wk.lists && wk.font && wk.eye === null, wk);
    const heads = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-tool=heading] button')].map((b) => b.textContent)");
    // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
    //   ok('W2 the headings are the three buttons', same(heads, ['H1', 'H2', 'H3']), heads);
    ok('W2 [successor] the headings are three of the Aa\'s, each its own button', !!wk && same(wk.aas.slice(0, 3), ['h1', 'h2', 'h3']), wk && wk.aas);

    for (const [k, eye, first] of [['paper', '1 Hidden', 'footnote'], ['article', '4 Hidden', 'heading']]) {
      await open(k);
      v = await ev(READ);
      // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
      //   ok(`A [${k}] Format above Font, its first tool the table's; "${eye}"`, !!v && same(v.segs.map((s) => s[0]), ['Format', 'Font']) && v.segs[0][1][0] === first && v.eye === eye && v.whole, v);
      const a1 = await ev(READTM);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok('A [' + k + '] [successor] Footnote and Cite first, then the Aa\'s; "' + (k === 'paper' ? '1 Hidden' : '2 Hidden') + '" (indent and outdent stand in the row of eight)', !!a1 && same(a1.first, ['footnote', 'cite']) && a1.aas.length === 6 && a1.eye === (k === 'paper' ? '1 Hidden' : '2 Hidden') && a1.whole, a1);
      ok('A [' + k + '] [successor 2] Footnote and Cite first, then the menu; "' + (k === 'paper' ? '1 Hidden' : '2 Hidden') + '" (indent and outdent stand in the second row)', !!a1 && same(a1.first, ['footnote', 'cite']) && a1.aas.length === 4 && ['outdent', 'indent'].every((x) => a1.lines.includes(x)) && a1.eye === (k === 'paper' ? '1 Hidden' : '2 Hidden') && a1.whole, a1);
    }
    // a typed Doc of two Sections, so Section Settings stands among the folds
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('Stories'); const p = W.wrizoCreateProject('Tidebreak'); W.wrizoSetProjectDrawer(p.id, d.id); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'article' } });
      for (const [i, id] of ['tt-doc', 'tt-doc-2'].entries()) { W.wrizoCreateJournalPage({ id, text: 'Section ' + (i + 1), createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }
      W.wrizoFlushNow(); return true; })()`);
    for (const [W, H, row] of [[2560, 1250, 36], [1366, 768, 28]]) {
      await app.emulateDpr(1, W, H);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/tt-doc'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the Doc', timeout: 25000 }).catch(() => {});
      await sleep(2000);
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 900);
      const l = await ev(LAYOUT);
      // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
      //   ok(`C1 [${W}] one column: every block the same left and width; the face box and the size on one line`, !!l && l.column === 'narrow' && l.segs.length === 2 && l.segs[0][0] === l.segs[1][0] && l.segs[0][1] === l.segs[1][1] && l.line !== null && l.line <= 4, l);
      const tm = await ev(LAYOUT_TM);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok('C1 [' + W + '] [successor] one column: the Aa\'s, the row of eight and her face the same left and width; the face box and the size on one line', !!tm && tm.rows.length === 3 && tm.rows.every((r) => r[0] === tm.rows[0][0] && r[1] === tm.rows[0][1]) && tm.line !== null && tm.line <= 4, tm);
      ok('C1 [' + W + '] [successor 2] one column: her face and the three rows the same left and width; the face box and the size on one line', !!tm && tm.rows.length === 4 && tm.rows.every((r) => r[0] === tm.rows[0][0] && r[1] === tm.rows[0][1]) && tm.line !== null && tm.line <= 4, tm);
      // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
      //   ok(`C2 [${W}] the folds stand one row each, evenly (${row})`, !!l && l.pitch.length === 3 && l.pitch.every((p) => Math.abs(p - row) <= 1), l && l.pitch);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok('C2 [' + W + '] [successor] the foot\'s rows (Style Guide, More Tools, Page Settings, Section Settings) stand one each, evenly, none under ' + row, !!tm && tm.pitch.length === 3 && tm.pitch.every((p) => Math.abs(p - tm.pitch[0]) <= 1 && p >= row - 0.5), tm && tm.pitch);
      ok('C2 [' + W + '] [successor 2] the foot\'s rows (Style Guide, More Tools, Settings) stand one each, evenly, none under ' + row, !!tm && tm.pitch.length === 2 && tm.pitch.every((p) => Math.abs(p - tm.pitch[0]) <= 1 && p >= row - 0.5), tm && tm.pitch);
      // PARKED (EXPORT, Dec 25: a typed Page's Text tab is the Text menu too (menu-review brief, piece B)). As the lines stood, verbatim:
      //   ok(`C3 [${W}] the eye is in the foot bar, right of Find on its row, and not in the part that scrolls; no Page Kind row; the row of four last`, !!l && !l.eyeInBody && !!l.foot && l.foot.dy <= 6 && l.foot.right && !l.kind && l.lastIsFour, l);
      // PARKED (EXPORT, Dec 25: the body's padding is 20 at 2560, so "12 from its edge" measured the padding, not the eye). As it stood, verbatim:
      //   ok('C3 [' + W + '] [successor] the eye stands at the right of the menu\'s foot; no Find, no Page Kind row, no row of icons', !!tm && !!tm.eye && tm.eye.right <= 12 && !tm.find && !tm.kind && !tm.icons, tm);
      ok('C3 [' + W + '] [successor 2] the eye stands at the right edge of the column the menu\'s rows fill; no Find, no Page Kind row, no row of icons', !!tm && !!tm.eye && tm.eye.off <= 8 && !tm.find && !tm.kind && !tm.icons, tm);
    }
    await app.emulateDpr(1, 2560, 1250);
    for (const how of ['point', 'laid']) {
      await app.goto('/');
      await ev("localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&plans=1&notes=1&nomad=1#/page/tt-paper'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'Nomad page', timeout: 25000 }).catch(() => {});
      await sleep(3000);
      if (how === 'point') {
        const door = (await ev(DOORS)).filter((d) => d.side === 'left').sort((a, z) => a.y - z.y)[0];
        if (door) { await app.mouseMove(door.x, door.y); await app.mouseDown(door.x, door.y); await sleep(60); await app.mouseUp(door.x, door.y); await sleep(1600); }
      } else {
        await ev("document.documentElement.toggleAttribute('data-nomad-laid-out', true); null");   // her choice "menus laid out", as store/themeCustom.ts marks it; without it this read the plain menu
        await sleep(400);
        if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      }
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 900);
      const n = await ev(NOMAD);
      ok(`N [nomad, ${how}] no splitter over a typed tab; the face box stands, not the open list, on one line with the size`, !!n && n.typed && !n.parts && n.face && !n.list && n.line !== null && n.line <= 4, n);
      ok(`N2 [nomad, ${how}] it is that menu; the face box has its width with the size at its right and nothing lying over anything; the Style Guide, then Format, then Font under its word; the row of four are signs`,
        !!n && n.from === how && n.wide >= 100 && n.right && n.over === 0 && n.guideFirst && n.heading >= 11 && n.signs === 4, n);
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `TYPED-TEXT-LIVE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `TYPED-TEXT-LIVE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
