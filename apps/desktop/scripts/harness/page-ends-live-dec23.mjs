// PAGE NUMBERS S2: THE PAGE'S TWO ENDS IN REVISE, LIVE (Fable, Dec 23, 1:22 pm: "first the first page's header and the last page's footer, in Revise"). Machina and Flux, 1366 x 768.
// A seam stands only BETWEEN two pages, so page 1's header and the last page's footer had no place of their own.
//   E1  page 1's header stands above her first line, set as a seam's head is, and no character of it is text
//   E2  the last page's footer and number stand right under her last line
//   E3  her saved words and what the page reads as are byte for byte hers
//   E4  the page does not move or change width for them
//   E5  typing at the very end writes there, the footer stays under her words after every key, and Ctrl+Z takes it back
//   E6  a number set top-right stands with page 1's header, and the foot then has none
//   E7  Sections that flow on: the first has the header and no footer, the second the footer and no header
//   E8  a Section that starts a new page: the one above has its footer; the one below has its seam at the top and its own footer at the foot
//   E9  Draft has neither
//   E10 a page with her ink on it has no seam and no end (they would move her words out from under the ink)
//   E11 a Page with no number, header or footer has neither
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const TEXT = Array.from({ length: 16 }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const setup = (placement, head, foot) => ({ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement }, headers: { on: true, text: head }, footers: { on: true, text: foot } });
const A = setup('bottom-center', 'Chapter One', 'Draft 2');
// every page the checks open: [id, project, text, setup, order]
const PAGES = [
  ['pn-a', 'The Mill', TEXT, A], ['pn-b', 'The Weir', TEXT, null], ['pn-t', 'The Lock', TEXT, setup('top-right', 'Chapter One', 'Draft 2')], ['pn-i', 'The Sluice', TEXT, A],
  ['pn-f1', 'The Race', 'The first words of the first part.', A], ['pn-f2', 'The Race', 'The words that flow on after them.', A],
  ['pn-n1', 'The Wheel', 'The first words of the first part.', A], ['pn-n2', 'The Wheel', 'The words of a part on its own page.', setup('bottom-center', 'Chapter Two', 'Draft 3')],
];

const LIB = `window.__s = (() => {
  const ed = () => document.querySelector('.forward-only-editor');
  const nodes = () => { const w = document.createTreeWalker(ed(), NodeFilter.SHOW_TEXT); const out = []; let n; while ((n = w.nextNode())) if (!n.parentElement.closest('.md-eof-guard')) out.push(n); return out; };
  const text = () => nodes().map((n) => n.data).join('');
  const letter = (last) => { const all = nodes(); if (last) all.reverse(); for (const n of all) { for (let t = 0; t < n.data.length; t++) { const i = last ? n.data.length - 1 - t : t; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = [...r.getClientRects()].find((x) => x.height >= 4 && x.width > 0); if (b) return b; } } return null; };
  const k = () => ed().getBoundingClientRect().width / ed().offsetWidth;
  const look = (e) => { const c = getComputedStyle(e); return [c.color, c.fontFamily, c.fontSize].join(' | '); };
  const end = (which) => { const e = document.querySelector('.forward-only-editor-wrap > .wz-page-end[data-end="' + which + '"]'); if (!e) return null; const r = e.getBoundingClientRect();
    return { a: e.getAttribute('data-a'), b: e.getAttribute('data-b'), right: e.hasAttribute('data-right'), top: r.top, bottom: r.bottom, height: r.height / k(), words: e.textContent, look: look(e), opacity: Number(getComputedStyle(e).opacity) }; };
  const seamHead = () => { const h = ed().querySelector('.wz-seam .wz-seam-head'); return h ? { look: look(h), opacity: Number(getComputedStyle(h.parentElement).opacity) } : null; };
  const seams = () => ed().querySelectorAll('.wz-seam').length;
  const gaps = () => { const h = end('head'), f = end('foot'), a = letter(false), z = letter(true); return { above: h && a ? Math.round((a.top - h.bottom) / k()) : null, below: f && z ? Math.round((f.top - z.bottom) / k()) : null }; };
  const put = (o) => { ed().focus(); let acc = 0; for (const n of nodes()) { if (o <= acc + n.data.length) { getSelection().setBaseAndExtent(n, o - acc, n, o - acc); return o; } acc += n.data.length; } return null; };
  const caret = () => { const sel = getSelection(); if (!sel.anchorNode || !ed().contains(sel.anchorNode)) return null; const r = document.createRange(); r.setStart(ed(), 0); r.setEnd(sel.anchorNode, sel.anchorOffset); return r.toString().length; };
  const saved = (id) => { window.wrizoFlushNow(); for (const key of Object.keys(localStorage)) { try { const v = JSON.parse(localStorage.getItem(key)); if (Array.isArray(v)) { const row = v.find((x) => x && x.id === id); if (row && typeof row.text === 'string') return row.text; } } catch {} } return null; };
  const page = () => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; };
  return { ed, text, end, seamHead, seams, gaps, put, caret, saved, page };
})(); null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const read = () => ev('({ head: window.__s.end("head"), foot: window.__s.end("foot"), seams: window.__s.seams(), seamHead: window.__s.seamHead(), gaps: window.__s.gaps(), page: window.__s.page(), breaks: document.querySelectorAll(".wz-pb-pair").length })');
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, pageId, mode) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const sets = {};
        ${q(PAGES)}.forEach(([id, name, text, s], i) => {
          if (!sets[name]) { sets[name] = W.wrizoCreateProject(name); W.wrizoSetProjectDrawer(sets[name].id, drawer.id); }
          W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: sets[name].id });
          if (s) W.wrizoPatchEntry(id, { pageSettings: s });
          localStorage.setItem('wrizo-mode-page-' + id, id === ${q(pageId)} ? ${q(mode)} : 'revise');
        });
        W.wrizoPatchEntry('pn-i', { strokes: [{ points: [{ x: 120, y: 60 }, { x: 200, y: 66 }] }] });
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/${pageId}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2600);
      await ev(LIB);
    };

    for (const theme of ['machina', 'flux']) {
      const T = `[${theme}]`;
      await up(theme, 'pn-b', 'revise');
      const bare = await read();
      ok(`E11 ${T} a Page with no number, header or footer has neither end`, bare.breaks > 0 && !bare.head && !bare.foot && bare.seams === 0, { head: bare.head, foot: bare.foot, seams: bare.seams, breaks: bare.breaks });

      await up(theme, 'pn-a', 'revise');
      const got = await read();
      const h = got.head, f = got.foot, sh = got.seamHead;
      ok(`E1 ${T} page 1's header stands above her first line, set as a seam's head is, and no character of it is text`, !!h && h.a === 'Chapter One' && h.b === '' && h.words === '' && got.gaps.above >= -3 && got.gaps.above < 40 && Math.abs(h.height - 36.47) <= 2 && !!sh && h.look === sh.look && Math.abs(h.opacity - sh.opacity) < 0.01, { head: h, gaps: got.gaps, seamHead: sh });
      ok(`E2 ${T} the last page's footer and number stand right under her last line`, !!f && f.a === 'Draft 2' && f.b === String(got.seams + 1) && !f.right && f.words === '' && got.gaps.below >= -3 && got.gaps.below < 40 && Math.abs(f.height - 36.47) <= 2, { foot: f, gaps: got.gaps, seams: got.seams });
      const words = await ev('({ saved: window.__s.saved("pn-a"), drawn: window.__s.text(), inner: window.__s.ed().innerText.replace(/\\n+$/, "") })');
      ok(`E3 ${T} her saved words, the page's text and what it reads as are byte for byte hers`, words.saved === TEXT && words.drawn === TEXT && words.inner === TEXT, { saved: words.saved === TEXT, drawn: words.drawn === TEXT, inner: words.inner === TEXT });
      ok(`E4 ${T} the page stands where it stood, as wide`, JSON.stringify(got.page) === JSON.stringify(bare.page), { with: got.page, without: bare.page });
      // E5
      await ev(`window.__s.put(${TEXT.length}); null`);
      const typed = ' and more';
      const under = [];
      for (const ch of typed) { await app.typeKeys(ch); under.push(await ev('window.__s.gaps().below')); }
      await app.waitFor(`window.__s.saved("pn-a") === ${q(TEXT + typed)}`, { label: 'her words saved', timeout: 8000 }).catch(() => {});
      await sleep(1000);
      const after = await ev('({ text: window.__s.text(), saved: window.__s.saved("pn-a"), caret: window.__s.caret(), below: window.__s.gaps().below })');
      for (let i = 0; i < 12 && (await ev('window.__s.text()')) !== TEXT; i += 1) { await app.keyCombo('z'); await sleep(300); }
      await sleep(900);
      const undone = await ev('window.__s.text()');
      ok(`E5 ${T} typing at the very end writes there, the footer stays under her words after every key, and Ctrl+Z takes it back`, after.text === TEXT + typed && after.saved === TEXT + typed && after.caret === TEXT.length + typed.length && under.every((v) => v !== null && v >= -3) && after.below >= -3 && undone === TEXT,
        { text: after.text === TEXT + typed, saved: after.saved === TEXT + typed, caret: after.caret, want: TEXT.length + typed.length, under, below: after.below, undone: undone === TEXT });

      await up(theme, 'pn-t', 'revise');
      const t = await read();
      ok(`E6 ${T} a number set top-right stands with page 1's header, and the foot has none`, !!t.head && t.head.b === '1' && t.head.right && !!t.foot && t.foot.b === '' && t.foot.a === 'Draft 2', { head: t.head, foot: t.foot });

      await up(theme, 'pn-f1', 'revise');
      const f1 = await read();
      await up(theme, 'pn-f2', 'revise');
      const f2 = await read();
      ok(`E7 ${T} Sections that flow on: the first has the header and no footer, the second the footer and no header`, !!f1.head && !f1.foot && !f2.head && !!f2.foot && f2.foot.b === '1', { first: [f1.head?.a, f1.foot?.a], second: [f2.head?.a, f2.foot?.a, f2.foot?.b] });

      await up(theme, 'pn-n1', 'revise');
      const n1 = await read();
      await up(theme, 'pn-n2', 'revise');
      const n2 = await read();
      ok(`E8 ${T} a Section that starts a new page: the one above has its footer; the one below its seam at the top and its own footer`, !!n1.foot && n1.foot.a === 'Draft 2' && n1.foot.b === '1' && !n2.head && n2.seams === 1 && !!n2.foot && n2.foot.a === 'Draft 3' && n2.foot.b === '2', { above: [n1.foot?.a, n1.foot?.b], below: [n2.head?.a, n2.seams, n2.foot?.a, n2.foot?.b] });

      await up(theme, 'pn-a', 'drafting');
      const d = await read();
      ok(`E9 ${T} Draft has neither end`, !d.head && !d.foot, { head: d.head, foot: d.foot });

      await up(theme, 'pn-i', 'revise');
      const i = await read();
      ok(`E10 ${T} a page with her ink on it has no seam and no end`, i.breaks > 0 && !i.head && !i.foot && i.seams === 0, { head: i.head?.a, foot: i.foot?.a, seams: i.seams, breaks: i.breaks });
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-ENDS-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPAGE-ENDS-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
