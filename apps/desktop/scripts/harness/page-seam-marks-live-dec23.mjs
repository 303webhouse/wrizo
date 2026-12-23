// A HIGHLIGHT ACROSS A PAGE'S EDGE (Fable, Dec 23, 10:49: "a highlight that runs across a page's edge paints its ground and its line straight over her footer ... hold it with a check: a highlight across a break,
// four themes, nothing of its colour between the line above and the line below"). Revise, 1366 x 768. The break is the app's own: found on a first opening, then a mark is kept across it and the Page opened again.
//   M1  nothing of the highlight stands in the page's seam: no box of it between the line above and the line below
//   M2  it is all still marked: the words under its pieces are the words she marked, on both sides of the break
//   M3  typing inside it, before the break, keeps both true and writes where she types; Ctrl+Z takes it back
//   M4  the seam gone (the header, footer and number off), the highlight is one span again in each of its rows
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const TEXT = Array.from({ length: 16 }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'Draft 2' } };
const LIB = `window.__m = (() => {
  const ed = () => document.querySelector('.forward-only-editor');
  const nodes = () => { const w = document.createTreeWalker(ed(), NodeFilter.SHOW_TEXT); const out = []; let n; while ((n = w.nextNode())) if (!n.parentElement.closest('.md-eof-guard')) out.push(n); return out; };
  const text = () => nodes().map((n) => n.data).join('');
  const offsetBefore = (el) => { const r = document.createRange(); r.setStart(ed(), 0); r.setEndBefore(el); return r.toString().length; };
  const seam = () => { const s = ed().querySelector('.wz-seam'); if (!s) return null; const z = s.getBoundingClientRect(); return { at: offsetBefore(s), top: z.top, bottom: z.bottom }; };
  const marked = () => [...ed().querySelectorAll('.wz-mk')];
  const inSeam = () => { const s = seam(); if (!s) return null; return marked().flatMap((m) => [...m.getClientRects()]).filter((r) => r.width > 0 && r.bottom > s.top + 1 && r.top < s.bottom - 1).map((r) => [Math.round(r.top), Math.round(r.width)]); };
  const words = () => marked().map((m) => m.textContent).join('');
  const put = (o) => { ed().focus(); let acc = 0; for (const n of nodes()) { if (o <= acc + n.data.length) { getSelection().setBaseAndExtent(n, o - acc, n, o - acc); return true; } acc += n.data.length; } return false; };
  return { ed, text, seam, marked, inSeam, words, put };
})(); null`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of (process.env.SEAM_THEMES || 'machina,plateau,flux,nomad').split(',')) {
      const T = `[${theme}]`;
      const open = async () => {
        await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/mk-a'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
        await app.waitFor("!!document.querySelector('.forward-only-editor .wz-seam')", { label: 'the seam', timeout: 20000 }).catch(() => {});
        await sleep(1600);
        await ev(LIB);
      };
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'mk-a', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        W.wrizoPatchEntry('mk-a', { pageSettings: ${q(SETUP)} });
        localStorage.setItem('wrizo-mode-page-mk-a', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await open();
      const s0 = await ev('window.__m.seam()');
      if (!s0) { ok(`M1 ${T} nothing of the highlight stands in the seam`, false, 'no seam'); continue; }
      const from = s0.at - 40, to = s0.at + 40, said = TEXT.slice(from, to);
      const mark = { id: 'mk1', q: said, pre: TEXT.slice(from - 24, from), post: TEXT.slice(to, to + 24), c: 1, at: '2026-04-02T00:00:00.000Z' };
      await ev(`window.wrizoPatchEntry('mk-a', { pageSettings: ${q({ ...SETUP, marks: [mark] })} }); window.wrizoFlushNow(); null`);
      await open();
      const got = await ev('({ over: window.__m.inSeam(), words: window.__m.words(), pieces: window.__m.marked().length, text: window.__m.text(), at: window.__m.seam()?.at })');
      console.log(`SHAPE ${T}`, JSON.stringify(await ev(`(() => { const s = window.__m.ed().querySelector('.wz-seam'); const row = s.closest('.wz-row'); const box = (e) => [...e.getClientRects()].map((r) => [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.width)]);
        return { parent: s.parentElement.className, seam: box(s), marks: window.__m.marked().map((m) => ({ box: box(m), holds: m.contains(s) })), html: row.innerHTML.replace(/>([^<]{14})[^<]{8,}([^<]{14})</g, '>$1…$2<').slice(0, 900) }; })()`)));
      ok(`M1 ${T} nothing of the highlight stands in the seam`, Array.isArray(got.over) && got.over.length === 0 && got.pieces >= 2, { over: got.over, pieces: got.pieces });
      ok(`M2 ${T} it is all still marked, on both sides of the break`, got.words === said && got.text === TEXT && got.at === s0.at, { words: got.words === said, text: got.text === TEXT, at: got.at, was: s0.at, marked: got.words.slice(0, 120) });
      await ev(`window.__m.put(${s0.at - 8}); null`);
      await app.typeKeys('ab'); await sleep(1100);
      const typed = await ev('({ over: window.__m.inSeam(), words: window.__m.words(), text: window.__m.text() })');
      for (let i = 0; i < 6 && (await ev('window.__m.text()')) !== TEXT; i += 1) { await app.keyCombo('z'); await sleep(300); }
      await sleep(900);
      const back = await ev('({ over: window.__m.inSeam(), words: window.__m.words(), text: window.__m.text() })');
      const want = TEXT.slice(0, s0.at - 8) + 'ab' + TEXT.slice(s0.at - 8);
      ok(`M3 ${T} typing inside it writes where she types and paints nothing in the seam; Ctrl+Z takes it back`,
        typed.text === want && Array.isArray(typed.over) && typed.over.length === 0 && typed.words === want.slice(from, to + 2) && back.text === TEXT && back.over?.length === 0 && back.words === said,
        { typed: { text: typed.text === want, over: typed.over, words: typed.words.length }, back: { text: back.text === TEXT, over: back.over, words: back.words === said } });
      await ev(`window.wrizoPatchEntry('mk-a', { pageSettings: ${q({ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, marks: [mark] })} }); null`);
      await sleep(1400);
      const off = await ev('(() => ({ seams: window.__m.ed().querySelectorAll(".wz-seam").length, perRow: [...window.__m.ed().querySelectorAll(".wz-row")].map((r) => r.querySelectorAll(".wz-mk").length).filter(Boolean), cut: window.__m.ed().querySelectorAll("[data-seam-cut]").length, words: window.__m.words() }))()');
      ok(`M4 ${T} with the seam gone the highlight is one span again in each of its rows`, off.seams === 0 && off.cut === 0 && off.perRow.every((n) => n === 1) && off.words === said, off);
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPAGE-SEAM-MARKS-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPAGE-SEAM-MARKS-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
