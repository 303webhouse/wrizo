// THE TEXT TAB BY TYPE OF PAGE, AND THE EYE (Fable, Dec 22, 9:19 pm; menus-round2-dec22.md section 3; pictures 07, 11 to 15). Machina, 2560 x 1250, the Front menu's Text tab in Draft.
//   U   a Page with no type (and a Blank one) keeps today's tab: no typed layout, no eye. Its every control and place is printed (SIG lines) to be compared with the base tree's: "to the pixel"
//   S   a Story: Font, then Format; the eye counts what it keeps out of sight; pressed, those come back on a row of their own, each with its eye, and it is remembered on the Page
//   K   what she has used stays out front with no eye, and is not counted
//   P   a Poem: Lines (alignment, indents, line spacing) then Font, with B I U under it
//   W   a Work: Format first, H1 H2 H3 out front, no eye
//   A   a Paper and an Article: Format above Font; a Paper hides one tool, an Article four
//   G   a row never breaks inside a family of buttons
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
    more: names(body.querySelector('.reorg-typed-more') || document.createElement('div')), eye: body.querySelector('[data-eye]')?.textContent || null, on: body.querySelector('[data-eye]')?.getAttribute('aria-pressed') || null,
    lit: !!body.querySelector('.reorg-v2-lit'), whole: [...body.querySelectorAll('.reorg-typed-group')].every((g) => new Set([...g.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => Math.round(b.getBoundingClientRect().top))).size <= 1) }; })()`;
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
      await click('#wz-sliver-tab-text', 900);
    };
    for (const k of ['none', 'blank']) {
      await open(k);
      const v = await ev(READ);
      ok(`U [${k}] a Page ${k === 'none' ? 'with no type' : 'of the Blank type'} keeps today's tab: no typed layout, no eye`, !!v && v.segs.length === 0 && v.eye === null && v.lit, v);
      console.log(`SIG ${k} ${JSON.stringify(await ev(SIG))}`);
    }

    await open('story');
    let v = await ev(READ);
    const STORY = ['heading', 'bold', 'italic', 'underline', 'quote', 'align', 'outdent', 'indent'], HIDDEN = ['bullets', 'endnote', 'footnote', 'subscript', 'superscript'];
    ok('S1 a Story: Font, then Format as the table orders it; strikethrough, spacing and symbols under More; "5 Hidden"', !!v && same(v.segs.map((s) => s[0]), ['Font', 'Format']) && same(v.segs[1][1], STORY) && same(v.more, ['strike', 'spacing', 'symbols']) && v.eye === '5 Hidden' && v.extra.length === 0, v);
    ok('G a row never breaks inside a family of buttons', !!v && v.whole, v && v.whole);
    await click('[data-eye]', 900);
    v = await ev(READ);
    ok('S2 the eye pressed: "5 Shown", the five on a row of their own, each with its small eye; what she knows has not moved', !!v && v.eye === '5 Shown' && v.on === 'true' && same(sorted(v.extra), HIDDEN) && v.eyes === 5 && same(v.segs[1][1], STORY), v);
    await open('story');
    v = await ev(READ);
    const kept = await ev("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'tt-story'); return { shown: e.pageSettings.menuShown ?? null, text: e.text }; })()");
    ok('S3 it is remembered on that Page, and her words are untouched', !!v && v.eye === '5 Shown' && kept.shown === true && kept.text === PAGES.story[1], { v: v && v.eye, kept });

    await open('used');
    v = await ev(READ);
    ok('K a tool she has used (bullets) stays out, with no eye, and is not counted', !!v && same(v.extra, ['bullets']) && v.eyes === 0 && v.eye === '4 Hidden', v);

    await open('poem');
    v = await ev(READ);
    ok('P a Poem: Lines (alignment, indents, spacing), then Font with B I U under it; "6 Hidden"', !!v && same(v.segs.map((s) => s[0]), ['Lines', 'Font']) && same(v.segs[0][1], ['align', 'outdent', 'indent', 'lineSpacing']) && same(v.segs[1][1], ['bold', 'italic', 'underline']) && v.eye === '6 Hidden', v);

    await open('work');
    v = await ev(READ);
    ok('W a Work: Format first with H1 H2 H3 out front, Font last, no eye', !!v && same(v.segs.map((s) => s[0]), ['Format', 'Font']) && v.segs[0][1][0] === 'bullets' && v.segs[0][1].includes('heading') && v.eye === null && same(v.more, ['endnote', 'spacing', 'symbols']), v);
    const heads = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-tool=heading] button')].map((b) => b.textContent)");
    ok('W2 the headings are the three buttons', same(heads, ['H1', 'H2', 'H3']), heads);

    for (const [k, eye, first] of [['paper', '1 Hidden', 'footnote'], ['article', '4 Hidden', 'heading']]) {
      await open(k);
      v = await ev(READ);
      ok(`A [${k}] Format above Font, its first tool the table's; "${eye}"`, !!v && same(v.segs.map((s) => s[0]), ['Format', 'Font']) && v.segs[0][1][0] === first && v.eye === eye && v.whole, v);
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `TYPED-TEXT-LIVE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `TYPED-TEXT-LIVE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
