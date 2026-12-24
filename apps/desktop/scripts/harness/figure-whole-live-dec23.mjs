// FIGURES TIP 5, LIVE (Fable, Dec 23, 11:19 pm): "Revise counts a figure as it stands, at its drawn height, whole on one page, as Publish does, so that the two end a page at the same word." 1366 x 768.
//   F1  a chart that does not fit at the foot of page 1 opens page 2 in Revise: page 1 ends at the figure's first line
//   F2  Publish ends page 1 at that same place
//   F3  the seam stands above the drawing, never inside the figure
//   F4  Revise and Publish count the same pages
//   F5  a table longer than a page breaks between its rows: the two still count the same, and no seam is drawn inside the figure
//   F6  her words are as they were
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: true, text: 'Draft 2' } };
const CHART = '```figure:chart bars Boats landed\nJan | 41\nFeb | 38\nMar | 52\n```';
const TABLE = '```figure:table Cargo landed\n| Hold | Tons |\n| --- | --- |\n' + Array.from({ length: 44 }, (_, i) => `| row ${i} | ${i * 3} |`).join('\n') + '\n```';
// the chart: its own few lines would fit at the foot of page 1, the chart as it is drawn does not
const CHART_DOC = `${text(6)}\n${CHART}\n${text(4)}`;
const TABLE_DOC = `${text(3)}\n${TABLE}\n${text(5)}`;

const LIB = `window.__f = (() => {
  const ed = () => document.querySelector('.forward-only-editor');
  const revise = () => [...ed().querySelectorAll('.wz-seam')].map((e) => Number(e.getAttribute('data-brk'))).filter((b) => b > 0);
  const counter = () => { const e = document.querySelector('.wz-pagecount'); return e ? Number(e.getAttribute('data-page-m')) : null; };
  const over = () => { const art = ed().querySelector('.md-fig-art'); if (!art) return null; const row = art.closest('.wz-row'), s = row.querySelector(':scope > .wz-seam'); return { own: !!s, inside: ed().querySelectorAll('.md-fig .wz-seam').length, gap: s ? Math.round(art.getBoundingClientRect().top - s.getBoundingClientRect().bottom) : null }; };
  const pub = () => { const w = document.querySelector('.reorg-pub [data-pub-part="fw-1"] .reorg-pub-words'); return { brk: [...w.querySelectorAll('.wz-pub-seam')].map((e) => Number(e.getAttribute('data-brk'))).filter((b) => b > 0), inside: w.querySelectorAll('figure.wz-fig .wz-pub-seam').length, feet: document.querySelectorAll('.reorg-pub .wz-pub-foot').length, m: counter() }; };
  return { revise, counter, over, pub, words: () => ed().textContent };
})(); null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, body) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'fw-1', text: ${q(body)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id }); W.wrizoPatchEntry('fw-1', { pageSettings: ${q(SETUP)} });
        localStorage.setItem('wrizo-mode-page-fw-1', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/fw-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor .md-fig')", { label: 'the page and its figure', timeout: 40000 }).catch(() => {});
      await sleep(2500);
      await ev(LIB);
    };
    const publish = async () => {
      await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('.reorg-pub figure.wz-fig')", { label: 'the publishing view', timeout: 25000 }).catch(() => {});
      await sleep(2500);
    };

    for (const theme of ['machina', 'plateau', 'nomad']) {
      const T = `[${theme}]`;
      await up(theme, CHART_DOC);
      const at = CHART_DOC.indexOf('```figure:');
      const rev = await ev('({ brk: window.__f.revise(), m: window.__f.counter(), over: window.__f.over(), words: window.__f.words() })');
      ok(`F1 ${T} a chart that does not fit at the foot of page 1 opens page 2 in Revise`, rev.brk[0] === at, { at, brk: rev.brk });
      ok(`F3 ${T} the seam stands above the drawing, never inside the figure`, !!rev.over && rev.over.own && rev.over.inside === 0 && rev.over.gap >= -1, rev.over);
      await publish();
      const pub = await ev('window.__f.pub()');
      ok(`F2 ${T} Publish ends page 1 at that same place`, pub.brk[0] === rev.brk[0], { revise: rev.brk, publish: pub.brk });
      ok(`F4 ${T} Revise and Publish count the same pages`, rev.m >= 2 && pub.feet === rev.m, { revise: rev.m, publish: pub.feet });
      await ev(`(() => { document.querySelector('.reorg-pub [data-pub-back]').click(); return true; })()`); await sleep(900);
      const words = await ev('window.__f.words()');
      ok(`F6 ${T} her words are as they were`, words === rev.words, { same: words === rev.words });

      await up(theme, TABLE_DOC);
      const long = await ev('({ brk: window.__f.revise(), m: window.__f.counter(), inside: window.__f.over() })');
      await publish();
      const pl = await ev('window.__f.pub()');
      const a = TABLE_DOC.indexOf('```figure:'), z = TABLE_DOC.indexOf('\n```', a) + 4;
      const none = (list) => list.every((b) => b <= a || b >= z);
      ok(`F5 ${T} a table longer than a page breaks between its rows: the same count in both, no seam inside the figure`, long.m >= 3 && pl.m === long.m && none(long.brk) && none(pl.brk) && long.inside.inside === 0 && pl.inside === 0, { revise: long, publish: pl, figure: [a, z] });
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nFIGURE-WHOLE-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nFIGURE-WHOLE-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
