// A CONTENTS THAT FILLS ITSELF, LIVE (Fable, Dec 23, 11:56 pm: "Sections by name, the page each starts on by the one shared count, in Publish, Word and the PDF together. Words of her own in that Section stand
// as she wrote them; only an empty one fills itself ... as a book sets it (name, dots, page)"). 1366 x 768.
//   C1  Publish: a row for each named Section after it, with the page that Section starts on
//   C2  each row is set as a book sets it: the name, a line of dots, the page
//   C3  Publish and Revise count the same pages with the Contents in
//   C4  an unticked Section has no row, and the pages count again
//   C5  the Word file: the same names and pages, each after a line of dots
//   C6  the PDF: each name's number is the page of the PDF its Section starts on
//   C7  words of her own in that Section stand; no list is made
//   C8  Before You Export does not count her Contents as a Section with no words
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SET = (name, level = 0) => ({ margins: 'normal', lineSpacing: 1.6, name, level, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: true, text: 'Draft 2' } });
const DOC = (own) => [['ct-0', own, SET('Table of Contents')], ['ct-1', text(10), SET('Chapter One')], ['ct-2', text(14), SET('Chapter Two')], ['ct-3', text(3), SET('The Weir', 1)]];
const NAMES = ['Chapter One', 'Chapter Two', 'The Weir'];

const LIB = `window.__c = (() => {
  const root = () => document.querySelector('.reorg-pub');
  const rows = () => [...root().querySelectorAll('.wz-toc-row')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => { const b = getComputedStyle(e, '::before'), a = getComputedStyle(e, '::after'); return { name: e.textContent, p: Number(e.getAttribute('data-p')), id: e.getAttribute('data-toc'), dots: b.borderBottomStyle, drawn: a.content.replace(/"/g, '') }; });
  const startsOn = (id) => { const w = root().querySelector('[data-pub-part="' + id + '"] .reorg-pub-words'); const t = document.createTreeWalker(w, NodeFilter.SHOW_TEXT).nextNode(); return 1 + [...root().querySelectorAll('.wz-pub-foot')].filter((f) => f.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING).length; };
  const feet = () => root().querySelectorAll('.wz-pub-foot').length;
  const counter = () => { const e = document.querySelector('.wz-pagecount'); return e ? Number(e.getAttribute('data-page-m')) : null; };
  return { root, rows, startsOn, feet, counter };
})(); null`;
const WORD = `(async () => { const b = window.__blobs[window.__blobs.length - 1]; if (!b) return null; const x = await b.text(); const a = x.indexOf('<w:body>'), z = x.indexOf('</w:body>');
  return (x.slice(a, z).match(/<w:p>.*?<\\/w:p>/g) || []).filter((p) => p.includes('w:leader="dot"')).map((p) => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\\/w:t>/g)].map((m) => m[1])); })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (js, label, ms = 30000) => app.waitFor(js, { label, timeout: ms }).catch(() => {});
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, own, open = 'ct-1') => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await until("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", 'the seams');
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        ${q(DOC(own))}.forEach(([id, t, s], i) => { W.wrizoCreateJournalPage({ id, text: t, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id, orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: s }); });
        localStorage.setItem('wrizo-mode-page-${open}', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${open}'); null`);
      await app.reload();
      await until("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", 'the page', 40000);
      await sleep(2500);
    };
    const publish = async () => {
      await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
      await until("!!document.querySelector('.reorg-pub .reorg-pub-words')", 'the publishing view', 25000);
      await sleep(3000);
      await ev(LIB);
    };
    const press = async (sel, wait = 900) => { await ev(`(() => { const e = document.querySelector(${q(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); };

    for (const theme of ['machina', 'plateau', 'nomad']) {
      const T = `[${theme}]`;
      await up(theme, '');
      const revise = await ev("(() => { const e = document.querySelector('.wz-pagecount'); return e ? Number(e.getAttribute('data-page-m')) : null; })()");
      await publish();
      const rows = await ev('window.__c.rows()');
      const starts = await ev(`['ct-1','ct-2','ct-3'].map((id) => window.__c.startsOn(id))`);
      ok(`C1 ${T} a row for each named Section after it, with the page it starts on`, rows.map((r) => r.name).join('|') === NAMES.join('|') && JSON.stringify(rows.map((r) => r.p)) === JSON.stringify(starts) && starts[1] > starts[0], { rows: rows.map((r) => [r.name, r.p]), starts });
      ok(`C2 ${T} each row is set as a book sets it: name, dots, page`, rows.length === 3 && rows.every((r) => r.dots === 'dotted' && r.drawn === String(r.p)), rows);
      const M = await ev('window.__c.counter()');
      ok(`C3 ${T} Publish and Revise count the same pages with the Contents in`, M >= 3 && revise === M, { revise, publish: M });
      await ev(`(() => { const b = document.querySelector('.reorg-pub [data-pub-part="ct-1"] input[type="checkbox"]'); if (b) b.click(); return !!b; })()`); await sleep(3000);
      const off = await ev('window.__c.rows()');
      const two = await ev(`['ct-2','ct-3'].map((id) => window.__c.startsOn(id))`);
      ok(`C4 ${T} an unticked Section has no row, and the pages count again`, off.map((r) => r.name).join('|') === 'Chapter Two|The Weir' && JSON.stringify(off.map((r) => r.p)) === JSON.stringify(two) && off[0].p < rows[1].p, { off: off.map((r) => [r.name, r.p]), two });
    }

    // the files, once (they do not change with the theme)
    await up('machina', '');
    await publish();
    const want = (await ev('window.__c.rows()')).map((r) => [r.name, String(r.p)]);
    await ev("window.__blobs = []; (() => { const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { window.__blobs.push(b); return real(b); }; })(); null");
    await press('[data-pub-window]', 1500);
    await press('[data-export-way="docx"] .wz-export-pick', 900);
    await press('[data-export-go]', 4000);
    const word = await ev(WORD);
    ok('C5 [machina] the Word file: the same names and pages, each after a line of dots', !!word && JSON.stringify(word) === JSON.stringify(want), { word, want });

    await press('[data-export-way="pdf"] .wz-export-pick', 900);
    await until("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]') && !!document.querySelector('[data-export-pager]')", 'the PDF pages', 40000);
    await sleep(1200);
    const pages = [];
    for (let k = 0; k < 14; k += 1) {
      const p = await ev("(() => { const s = document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"]'); const nums = (document.querySelector('[data-export-pager] span')?.textContent ?? '').match(/\\d+/g) || []; return s ? { t: (s.textContent || '').replace(/\\s+/g, ' '), n: Number(nums[0]), m: Number(nums[1]) } : null; })()");
      if (!p) break;
      pages.push(p);
      if (p.n >= p.m) break;
      await press('[data-export-pager] button:last-child', 600);
    }
    const list = pages.find((p) => /Table of Contents/.test(p.t));
    const given = NAMES.map((n) => Number((list?.t.match(new RegExp(`${n} ?\\.{3,} ?(\\d+)`)) || [])[1]));
    const real = NAMES.map((n) => (pages.find((p) => p !== list && p.t.includes(n)) ?? (list && list.t.lastIndexOf(n) > list.t.indexOf(n) ? list : null))?.n);
    ok('C6 [machina] the PDF: each name\'s number is the page its Section starts on', !!list && given.every((g, i) => g > 0 && g === real[i]), { given, real, list: list?.t.slice(0, 300), m: pages.length });
    // every Section here has words, and her Contents fills itself: Before You Export has no Section with no words to name
    const none = await ev("(() => { const b = document.querySelector('[data-export-window] [data-export-before]'); return b ? { there: true, empty: b.querySelector('[data-bx-line=\"emptyParts\"]')?.textContent ?? null } : { there: false }; })()");
    ok('C8 [machina] Before You Export does not call her Contents a Section with no words', none.there && none.empty === null, none);

    await up('machina', 'My own list of what is here.');
    await publish();
    const own = await ev("({ rows: window.__c.rows().length, words: document.querySelector('.reorg-pub [data-pub-part=\"ct-0\"] .reorg-pub-words')?.textContent })");
    ok('C7 [machina] words of her own stand, and no list is made', own.rows === 0 && own.words === 'My own list of what is here.', own);
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nCONTENTS-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nCONTENTS-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
