// PAGE NUMBERS S1 - THE RULE, LIVE (Fable, Dec 20 and Dec 22, 7:05 am): the screen's page count is the Word file's. The hidden measuring page takes her margin on all four sides, her line spacing, the
// Word face's own single line (Times New Roman when she chose no face, as the file says), a 12 pt gap between paragraphs, the head and the foot when they are taller than the margin leaves; Sections
// that print alike flow on, one that differs starts a new page; numbers count straight on. Every expected count below is worked by hand from those rules; her page on screen keeps its look.
//   (A page's last line needs only its letters to fit: what the spacing adds below it may hang into the bottom margin, as Word and LibreOffice lay it.)
//   L1  120 lines, Times New Roman 11 pt, spacing 2.0, normal margins: 26 lines a page -> 5 pages
//   L2  the same words at 1.2: 42 lines a page -> 3 pages
//   L3  at 1.6 on wide margins: 28 lines a page -> 5 pages
//   L4  60 one-line paragraphs, a blank line between: 20 a page (12 pt after each) -> 3 pages
//   L5  a made Doc of three like Sections of 40 lines at 2.0: the title takes page 1's head (24 lines there), the Sections flow on -> 5 pages; Section 2 starts on page 2, Section 3 on page 4
//   L6  the same with the middle Section at 1.2: a new page where the setup changes -> 5 pages
//   L7  header, footer and a number at the top right on narrow margins push the body in -> 3 pages of 107 lines at 1.0; with nothing on, 2
//   L8  a page with no face, size or setup: the file says Times New Roman 12 at 1.6, 29 lines a page -> 4 pages of 90 lines
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const TNR = { name: 'Times New Roman', generic: 'serif', source: 'named', fallback: 'Tinos' };
const off = { pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const setup = (lineSpacing, extra = {}) => ({ margins: 'normal', lineSpacing, ...off, size: 11, face: TNR, ...extra });
const lines = (n, tag = '') => Array.from({ length: n }, (_, i) => `Line ${String(i + 1).padStart(3, '0')} of the harbour${tag}.`);
const loose = [
  { id: 'pr-l1', text: lines(120).join('\n'), ps: setup(2.0), pages: 5 },
  { id: 'pr-l2', text: lines(120).join('\n'), ps: setup(1.2), pages: 3 },
  { id: 'pr-l3', text: lines(120).join('\n'), ps: setup(1.6, { margins: 'wide' }), pages: 5 },
  { id: 'pr-l4', text: lines(60).join('\n\n'), ps: setup(1.6), pages: 3 },
  { id: 'pr-l7', text: lines(107).join('\n'), ps: setup(1.0, { margins: 'narrow', headers: { on: true, text: 'The Mill' }, footers: { on: true, text: 'Draft 2' }, pageNumbers: { on: true, placement: 'top-right' } }), pages: 3 },
  { id: 'pr-l7b', text: lines(107).join('\n'), ps: setup(1.0, { margins: 'narrow' }), pages: 2 },
  { id: 'pr-l8', text: lines(90).join('\n'), ps: null, pages: 4 },
];
const made = [
  { key: 'pr-l5', sections: [setup(2.0), setup(2.0), setup(2.0)] },
  { key: 'pr-l6', sections: [setup(2.0), setup(1.2), setup(2.0)] },
];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }).catch(() => {});
    const seeded = await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const at = (i) => '2026-04-01T00:00:0' + i + '.000Z';
      const page = (seed, pageSettings) => { W.wrizoCreateJournalPage(seed); if (pageSettings) W.wrizoPatchEntry(seed.id, { pageSettings }); localStorage.setItem('wrizo-mode-page-' + seed.id, 'drafting'); };
      ${q(loose)}.forEach((d) => page({ id: d.id, text: d.text, createdAt: at(0), source: 'page' }, d.ps));
      const drawer = W.wrizoCreateDrawer('Fiction');
      ${q(made)}.forEach((d) => { const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, drawer.id);
        d.sections.forEach((ps, i) => page({ id: d.key + '-' + (i + 1), text: ${q(lines(40).join('\n'))}, createdAt: at(i), source: 'page', origin: 'project', projectId: p.id, orderIndex: i }, ps)); });
      page({ id: 'pr-warm', text: 'Warm.', createdAt: at(0), source: 'page' }, ${q(setup(1.6))});
      W.wrizoFlushNow(); return true; })()`);
    ok('the Docs are seeded through the seams', seeded === true, seeded);
    await ev("history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload();
    await sleep(500);
    const go = async (id) => {
      await ev(`location.hash = ${q(`#/page/${id}`)}; null`);
      await app.waitFor(`(() => { const s = window.wrizoPageBreaks && window.wrizoPageBreaks(); return !!s && s.id === ${q(id)} && !!document.querySelector('.forward-only-editor .wz-row'); })()`, { label: `count of ${id}`, timeout: 60000 });
      let last = null, now = null;
      for (let i = 0; i < 12; i += 1) {
        await sleep(900);
        now = await ev('(() => { const s = window.wrizoPageBreaks(); return { total: s.total, before: s.before, breaks: s.breaks.length }; })()');
        if (last && JSON.stringify(last) === JSON.stringify(now)) break;
        last = now;
      }
      return now;
    };
    await go('pr-warm');   // the face's file is in before a count is read
    const NAMES = { 'pr-l1': 'L1 spacing 2.0: 26 lines a page', 'pr-l2': 'L2 spacing 1.2: 42 lines a page', 'pr-l3': 'L3 wide margins on all four sides: 28 lines a page', 'pr-l4': 'L4 a 12 pt gap between paragraphs: 20 a page', 'pr-l7': 'L7 a head and a foot taller than the margin push the body in', 'pr-l7b': 'L7b with no head, foot or number the margin holds 54 lines at 1.0', 'pr-l8': 'L8 no face or size chosen: the file\'s Times New Roman 12' };
    for (const d of loose) {
      const got = await go(d.id);
      ok(`${NAMES[d.id]} -> ${d.pages} pages`, got.total === d.pages, got);
    }
    const l5 = await go('pr-l5-1');
    ok('L5 three like Sections flow on after the title: 5 pages', l5.total === 5 && l5.before === 0, l5);
    const l52 = await go('pr-l5-2');
    ok('L5 Section 2 starts on page 2, where Section 1 ends', l52.total === 5 && l52.before === 1, l52);
    const l53 = await go('pr-l5-3');
    ok('L5 Section 3 starts on page 4', l53.total === 5 && l53.before === 3, l53);
    const l6 = await go('pr-l6-1');
    ok('L6 a Section whose setup differs starts a new page: 5 pages', l6.total === 5, l6);
    const l62 = await go('pr-l6-2');
    ok('L6 the different Section starts page 3', l62.total === 5 && l62.before === 2, l62);
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
}
console.log(fails ? `PAGE-RULE-DEC22 VERIFY: FAIL - ${fails}/${count}` : `PAGE-RULE-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
