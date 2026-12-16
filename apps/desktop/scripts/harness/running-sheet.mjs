// THE RUNNING SHEET (Nick, Dec 16, 12:33 am: "Running sheet for sure"; Fable's order, 12:37 am): the page keeps its width and its type and has a true Letter
// height, running past the window's foot and scrolling with the words; the word bar and "p. N of M" stand in a slim bar over the window's foot.
// THE REAL APP at 1366x768, signed out, Draft, in each theme. Heights below are the page's own (before its painted scale) unless a line says painted.
//   R1  at rest, a short Page's sheet runs under the bar: no bottom edge is drawn
//   R2  the page is the width it was: 620 at scale 1
//   R3  scrolled, the sheet goes with the words: they rise by the scroll and the top edge is no longer drawn
//   R4  scrolled to the end, a short Page's sheet shows its bottom edge above the bar, a Letter height from its top
//   R5  scrolled to the end, a long Page's sheet ends under its last words with a margin, and its bottom edge is drawn
//   R6  "p. N of M" stands in the bar at the window's foot, under the sheet
//   R7  back at the top, the top edge is drawn again
//   R8  typing at the end of a long Page does not resize the page
//   R9  Free Write's zoomed page takes none of it
//   R10 the bar is at the window's foot (the foot of the desk, which may end a few px short of it), and it is under "p. N of M", never over it
//   R11 at the top, the first line stands the page's own margin under the top edge
//   R12 at his window (2044x998 at 125%) the bar is at the window's foot too
// Run: node scripts/harness/running-sheet.mjs   (from apps/desktop, dist-web built)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = [{ id: 'plateau', name: 'Arbor', query: '?arbor2room=day' }, { id: 'flux', name: 'Flux', query: '' }, { id: 'machina', name: 'Machina', query: '' }];
const LONG = Array.from({ length: 60 }, (_, i) => `Line ${i + 1}: the ferry came in late and nobody on the quay looked up from what they were doing.`).join('\n\n');
const LETTER = 620 / 8.5 * 11;
const PAGE = '.desk-frame-stage .mode-page';

const PROBE = `(() => {
  const page = document.querySelector(${J(PAGE)});
  if (!page) return null;
  const sc = page.querySelector('.mode-scroll'), ed = sc && sc.querySelector('.forward-only-editor'), stage = page.closest('.desk-frame-stage');
  const r = page.getBoundingClientRect(), s = stage.getBoundingClientRect(), cs = getComputedStyle(page), e = ed ? ed.getBoundingClientRect() : null;
  const drawn = (c) => { const m = /rgba?\\(([^)]+)\\)/.exec(c || ''); if (!m) return true; const p = m[1].split(/[,\\s\\/]+/); return p.length < 4 || parseFloat(p[3]) > 0.01; };
  const n = [...document.querySelectorAll('.wz-pagecount')].find((x) => { const b = x.getBoundingClientRect(), c = getComputedStyle(x); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden'; });
  const nb = n ? n.getBoundingClientRect() : null;
  return { k: r.width / page.offsetWidth, w: page.offsetWidth, h: page.offsetHeight, top: r.top, bottom: r.bottom, stageTop: s.top, stageBottom: s.bottom,
    scrolled: sc ? sc.scrollTop : 0, room: sc ? sc.scrollHeight - sc.clientHeight : 0,
    edTop: e ? e.top : null, edBottom: e ? e.bottom : null,
    headDrawn: drawn(cs.borderTopColor), footDrawn: drawn(cs.borderBottomColor),
    count: nb ? { top: nb.top, bottom: nb.bottom, text: n.textContent } : null,
    winH: window.innerHeight, deskFoot: Math.min(window.innerHeight - 12, stage.closest(".desk-frame-host")?.getBoundingClientRect().bottom ?? Infinity),
    bar: (() => { const a = stage.querySelector(':scope > .desk-frame-rhizome-anchor'); if (!a) return null; const b = getComputedStyle(a, '::before'); return { under: b.content !== 'none' && b.content !== 'normal', h: parseFloat(b.height), over: getComputedStyle(stage, '::after').content }; })(),
    zoom: !!document.querySelector('.mode-pagecol[data-zoom="true"]'), sheet: !!document.querySelector('.mode-pagecol[data-sheet]') };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const scrollTo = async (y) => { await ev(`(() => { const sc = document.querySelector(${J(PAGE + ' .mode-scroll')}); if (sc) sc.scrollTop = ${y}; })()`); await sleep(700); };
  const toEnd = async () => { for (let i = 0; i < 4; i++) await scrollTo(999999); };
  const open = async (t, id) => {
    await ev("location.hash = '#/'"); await sleep(200);
    await ev(`localStorage.setItem('wrizo-theme', '${t.id}')`);
    await ev(`history.replaceState(null, '', '/${t.query}#/page/${id}')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
    await app.mouseMove(700, 20);
    await sleep(3000);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  for (const t of THEMES) {
    for (const [kind, text] of [['short', 'The lamp burned low over the harbour.'], ['long', LONG]]) {
      await ev(`window.wrizoCreateJournalPage(${J({ id: `rs-${kind}-${t.id}`, text, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-rs-${kind}-${t.id}', 'drafting'); window.wrizoFlushNow()`);
    }
  }
  await ev("(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s)); })()");

  for (const t of THEMES) {
    await open(t, `rs-short-${t.id}`);
    await scrollTo(0);
    const rest = await S();
    ok(`R1 ${t.name}: at rest the sheet runs to the bar, with no bottom edge drawn`, rest && !rest.footDrawn && rest.stageBottom - rest.bottom >= 0 && rest.stageBottom - rest.bottom <= 34 && rest.h < LETTER - 20, rest);
    ok(`R2 ${t.name}: the page keeps its width`, rest && Math.abs(rest.w - 620) <= 1, rest);
    ok(`R6 ${t.name}: "p. N of M" stands in the bar at the window's foot, under the sheet`, rest && !!rest.count && rest.count.top >= rest.bottom - 3 && rest.count.bottom <= rest.stageBottom + 1, rest);
    ok(`R10 ${t.name}: the bar is at the window's foot, and under "p. N of M"`, rest && Math.abs(rest.deskFoot - rest.stageBottom) <= 2 && rest.winH - rest.stageBottom <= 16 && rest.bar && rest.bar.under && rest.bar.h >= 28 && rest.bar.h <= 36 && rest.bar.over === 'none', rest);
    ok(`R11 ${t.name}: the first line stands the page's margin under the top edge`, rest && rest.edTop - rest.top >= 0.85 * 620 / 8.5 * rest.k - 4, rest);
    await scrollTo(100);
    const some = await S();
    ok(`R3 ${t.name}: scrolled 100, the words rise with the sheet and its top edge is no longer drawn`, some && some.scrolled >= 99 && Math.abs((rest.edTop - some.edTop) - some.scrolled * some.k) <= 3 && rest.headDrawn && !some.headDrawn, { rest, some });
    await toEnd();
    const end = await S();
    ok(`R4 ${t.name}: at the end the bottom edge is drawn above the bar, a Letter height from the top`, end && end.footDrawn && end.stageBottom - end.bottom >= 30 && Math.abs(end.h + end.scrolled - LETTER) <= 8, end);
    await scrollTo(0);
    const back = await S();
    ok(`R7 ${t.name}: back at the top the top edge is drawn again, and the sheet is as it was`, back && back.headDrawn && !back.footDrawn && Math.abs(back.h - rest.h) <= 1, back);

    await open(t, `rs-long-${t.id}`);
    await toEnd();
    const last = await S();
    ok(`R5 ${t.name}: a long Page's sheet ends under its last words with a margin, and its bottom edge is drawn`, last && last.scrolled > LETTER && last.footDrawn && last.edBottom != null && last.bottom - last.edBottom >= 40 * last.k && last.stageBottom - last.bottom >= 30, last);
    await ev(`(() => { const ed = document.querySelector(${J(PAGE + ' .forward-only-editor')}); ed.focus({ preventScroll: true }); const g = document.createRange(); g.selectNodeContents(ed); g.collapse(false); const x = getSelection(); x.removeAllRanges(); x.addRange(g); })()`);
    const typedFrom = await S();
    const heights = [];
    for (const word of ['and ', 'then ', 'it ', 'rained']) { for (const ch of word) await app.type(ch); await sleep(350); heights.push((await S()).h); }
    ok(`R8 ${t.name}: typing at the end of a long Page does not resize the page`, typedFrom && heights.every((h) => Math.abs(h - typedFrom.h) <= 1), { from: typedFrom && typedFrom.h, heights });
  }

  await app.emulateDpr(1.25, 2044, 998);
  for (const t of THEMES) {
    await open(t, `rs-short-${t.id}`);
    await sleep(2500);
    const his = await S();
    ok(`R12 ${t.name}: at his window the bar is at the window's foot`, his && Math.abs(his.deskFoot - his.stageBottom) <= 2 && his.winH - his.stageBottom <= 16 && Math.abs(his.stageBottom - his.bottom - 32) <= 3, his);
  }
  await app.emulateDpr(1, 1366, 768);

  const arbor = THEMES[0];
  await ev("location.hash = '#/'"); await sleep(200);
  await ev(`localStorage.setItem('wrizo-mode-page-rs-short-${arbor.id}', 'journal')`);
  await open(arbor, `rs-short-${arbor.id}`);
  const free = await S();
  ok('R9 Arbor: the zoomed page of Free Write is not a running sheet', free && free.zoom && !free.sheet, free);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nRUNNING-SHEET VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
