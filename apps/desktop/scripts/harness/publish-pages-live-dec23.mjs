// PAGE NUMBERS S3: PUBLISH WITH ITS PAGES, LIVE (Fable, Dec 23, 7 pm: "yes, all of it as you drew it ... All four themes"). 1366 x 768.
//   P1  page 1's header stands over the title
//   P2  where each page ends: her footer and the number, then the next page's header; the last page's footer at the end; the numbers run 1 to M
//   P3  a page ends where Revise ends it (the same place in her words)
//   P4  no character of a seam is in her words
//   P5  the count at the window's foot counts what goes out: page 1 of M at the top, M of M at the end
//   P6  an unticked Section is grey, has no page in it, and the pages count again without it
//   P7  a Doc with no number, header or footer looks as it did; its count still counts its pages
//   P8  a figure takes its own height and goes whole to the next page when it does not fit; no page ends inside it
//   P9  back to writing: her words and her page as they were
//   P10 a Doc of 50,000 words opens with her words first, the pages laid in after (the two times, and the longest task, are printed)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = (name) => ({ margins: 'normal', lineSpacing: 1.6, ...(name ? { name } : {}), pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Working copy' }, footers: { on: true, text: 'Draft 2' } });
const FIGURE = '```figure:table Cargo landed\n| Hold | Tons |\n| --- | --- |\n' + Array.from({ length: 24 }, (_, i) => `| row ${i} | ${i * 3} |`).join('\n') + '\n```';      // a table as the app writes one: without its head and its rule it is only words, and P8 looked for a figure that was never there
const WITH_FIGURE = `${text(5)}\n${FIGURE}\n${text(3)}`;
const DOCS = {
  mill: [['pp-1', text(10), SETUP('Chapter One')], ['pp-2', text(12), SETUP('Chapter Two')], ['pp-3', text(6), SETUP('Chapter Three')]],
  weir: [['pp-w', text(16), null]],
  lock: [['pp-l', WITH_FIGURE, SETUP()]],
  long: [['pp-long', text(720), SETUP()]],
};

const LIB = `window.__p = (() => {
  const root = () => document.querySelector('.reorg-pub');
  const flow = () => [...root().querySelectorAll('.wz-pub-foot, .wz-pub-head')].map((e) => ({ k: e.classList.contains('wz-pub-foot') ? 'foot' : 'head', a: e.getAttribute('data-a'), b: e.getAttribute('data-b'), sec: e.closest('[data-pub-part]')?.getAttribute('data-pub-part') ?? null, inWords: !!e.closest('.reorg-pub-words') }));
  const overTitle = () => { const h = root().querySelector('.wz-pub-head'), t = root().querySelector('.reorg-pub-title'); return !!h && !!t && h.getBoundingClientRect().bottom <= t.getBoundingClientRect().top + 2; };
  const words = (id) => root().querySelector('[data-pub-part="' + id + '"] .reorg-pub-words').textContent;
  const before = (el, w) => { const r = document.createRange(); r.setStart(w, 0); r.setEndBefore(el); return r.toString().length; };
  const places = (id) => { const w = root().querySelector('[data-pub-part="' + id + '"] .reorg-pub-words'); return [...w.querySelectorAll('.wz-pub-seam')].map((e) => ({ brk: Number(e.getAttribute('data-brk')), at: before(e, w) })); };
  const counter = () => { const e = document.querySelector('.wz-pagecount'); return e ? [Number(e.getAttribute('data-page-n')), Number(e.getAttribute('data-page-m'))] : null; };
  const scroll = (share) => { const s = root().querySelector('[data-pub-scroll]'); s.scrollTop = (s.scrollHeight - s.clientHeight) * share; return s.scrollTop; };
  const page = () => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; };
  return { root, flow, overTitle, words, places, counter, scroll, page };
})(); null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, doc, mode = 'revise') => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      const pages = DOCS[doc], open = pages[0][0];
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        ${q(pages)}.forEach(([id, t, s], i) => { W.wrizoCreateJournalPage({ id, text: t, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id }); if (s) W.wrizoPatchEntry(id, { pageSettings: s }); });
        localStorage.setItem('wrizo-mode-page-${open}', ${q(mode)}); W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${open}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 40000 }).catch(() => {});
      await sleep(2200);
    };
    const publish = async (wait = 2500) => {
      await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('.reorg-pub .reorg-pub-words')", { label: 'the publishing view', timeout: 25000 }).catch(() => {});
      await sleep(wait);
      await ev(LIB);
    };
    const runs = (flow) => { const feet = flow.filter((x) => x.k === 'foot'), heads = flow.filter((x) => x.k === 'head'); return flow.length > 3 && flow.every((x, i) => x.k === (i % 2 ? 'foot' : 'head')) && heads.every((h) => h.a === 'Working copy' && h.b === '') && feet.every((f, i) => f.a === 'Draft 2' && f.b === String(i + 1)); };

    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      const T = `[${theme}]`;
      await up(theme, 'mill');
      const revise = await ev("[...document.querySelectorAll('.forward-only-editor .wz-seam')].map((e) => Number(e.getAttribute('data-brk'))).filter((b) => b > 0)");
      const before = await ev("({ text: document.querySelector('.forward-only-editor').textContent, page: (() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })() })");
      await publish();
      const flow = await ev('window.__p.flow()');
      const M = flow.filter((x) => x.k === 'foot').length;
      ok(`P1 ${T} page 1's header stands over the title`, flow.length > 0 && flow[0].k === 'head' && flow[0].sec === null && (await ev('window.__p.overTitle()')), flow.slice(0, 2));
      ok(`P2 ${T} each page ends with her footer and number, the next header under it, and the numbers run 1 to M`, M >= 3 && runs(flow), { M, flow: flow.slice(0, 12) });
      const places = await ev('window.__p.places("pp-1")');
      ok(`P3 ${T} a page ends where Revise ends it`, revise.length >= 1 && JSON.stringify(places.map((x) => x.brk).filter((b) => b > 0)) === JSON.stringify(revise) && places.every((x) => !x.brk || (x.at <= x.brk && x.brk - x.at < 160)), { revise, places });
      const same = await ev(`['pp-1','pp-2','pp-3'].map((id) => window.__p.words(id))`);
      ok(`P4 ${T} no character of a seam is in her words`, same.every((w, i) => w === DOCS.mill[i][1]), { lengths: same.map((w) => w.length) });
      await ev('window.__p.scroll(0)'); await sleep(350);
      const top = await ev('window.__p.counter()');
      await ev('window.__p.scroll(1)'); await sleep(350);
      const end = await ev('window.__p.counter()');
      ok(`P5 ${T} the count at the foot counts what goes out: 1 of M at the top, M of M at the end`, !!top && !!end && top[0] === 1 && top[1] === M && end[0] === M && end[1] === M, { M, top, end });
      await ev(`(() => { const b = document.querySelector('.reorg-pub [data-pub-part="pp-2"] input[type="checkbox"]'); if (b) b.click(); return !!b; })()`); await sleep(2200);
      const off = await ev('({ flow: window.__p.flow(), grey: window.__p.root().querySelector("[data-pub-part=pp-2]").classList.contains("is-off"), inside: window.__p.root().querySelectorAll("[data-pub-part=pp-2] .wz-pub-foot, [data-pub-part=pp-2] .reorg-pub-words .wz-pub-head").length, counter: window.__p.counter() })');
      const M2 = off.flow.filter((x) => x.k === 'foot').length;
      ok(`P6 ${T} an unticked Section is grey, has no page in it, and the pages count again without it`, off.grey && off.inside === 0 && M2 >= 2 && M2 < M && runs(off.flow) && !!off.counter && off.counter[1] === M2, { M, M2, off: { grey: off.grey, inside: off.inside, counter: off.counter } });
      await ev(`(() => { document.querySelector('.reorg-pub [data-pub-back]').click(); return true; })()`); await sleep(900);
      const after = await ev("({ text: document.querySelector('.forward-only-editor').textContent, page: (() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })(), n: document.querySelectorAll('.reorg-pub, [data-pub-page]').length })");
      ok(`P9 ${T} back to writing: her words and her page as they were`, after.text === before.text && JSON.stringify(after.page) === JSON.stringify(before.page) && after.n === 0, { text: after.text === before.text, page: [before.page, after.page], n: after.n });

      await up(theme, 'weir');
      await publish();
      const bare = await ev('({ flow: window.__p.flow(), counter: window.__p.counter() })');
      ok(`P7 ${T} a Doc with no number, header or footer looks as it did, and its count counts its pages`, bare.flow.length === 0 && !!bare.counter && bare.counter[0] === 1 && bare.counter[1] >= 2, bare);

      await up(theme, 'lock');
      await publish();
      const fig = await ev(`(() => { const w = window.__p.root().querySelector('[data-pub-part="pp-l"] .reorg-pub-words'), f = w.querySelector('figure.wz-fig'); if (!f) return null;
        const seams = [...w.querySelectorAll('.wz-pub-seam')], before = seams.filter((e) => f.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING).pop();
        let between = null; if (before) { const r = document.createRange(); r.setStartAfter(before); r.setEndBefore(f); between = r.toString().trim().length; }
        return { inside: f.querySelectorAll('.wz-pub-seam').length, seams: seams.length, between, tall: Math.round(f.offsetHeight) }; })()`);
      ok(`P8 ${T} a figure that does not fit goes whole to the next page`, !!fig && fig.inside === 0 && fig.seams >= 1 && fig.between === 0, fig);
    }

    // P10, once: the long Doc
    await up('machina', 'long', 'drafting');
    await ev(`(() => { window.__t = { long: 0 }; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (window.__t.at) window.__t.long = Math.max(window.__t.long, e.duration); })).observe({ entryTypes: ['longtask'] }); } catch {}
      new MutationObserver(() => { const t = window.__t; if (!t.at) return; if (!t.words && document.querySelector('.reorg-pub .reorg-pub-words')) requestAnimationFrame(() => setTimeout(() => { t.words = t.words || performance.now() - t.at; t.early = !!document.querySelector('.wz-pub-foot'); }, 0)); if (!t.pages && document.querySelector('.wz-pub-foot')) t.pages = performance.now() - t.at; }).observe(document.body, { childList: true, subtree: true }); return true; })()`);
    await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); window.__t.at = performance.now(); if (b) b.click(); return !!b; })()`);
    await app.waitFor('!!window.__t.pages', { label: 'the pages', timeout: 60000 }).catch(() => {});
    await sleep(800);
    const t = await ev('({ words: Math.round(window.__t.words || 0), pages: Math.round(window.__t.pages || 0), early: window.__t.early, longest: Math.round(window.__t.long), count: (window.__p = null, document.querySelectorAll(".wz-pub-foot").length), n: document.querySelector(".reorg-pub-words").textContent.split(/\\s+/).length })');
    console.log('P10 50,000 words:', JSON.stringify(t));
    ok('P10 [machina] a Doc of 50,000 words shows her words first and its pages after', t.n >= 45000 && t.words > 0 && t.pages > t.words && t.early === false && t.count >= 40, t);
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPUBLISH-PAGES-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPUBLISH-PAGES-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
