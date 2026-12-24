// PUBLISH AS THE FILE IS: HER NOTES, LIVE (Fable, Dec 23, 11:19 pm: "a note at the foot of its page (at the end where her Page says endnotes) ... as Word has them"). 1366 x 768.
//   N1  a footnote stands at the foot of the page that cites it, numbered as it goes out
//   N2  her note lines are not drawn, and each mark in her words shows its number
//   N3  an endnote stands after the last words, in small roman
//   N4  a footnote takes its room: page 1 ends earlier than the same words without it, and Revise ends it at the same place
//   N5  Revise and Publish count the same pages
//   N6  a Doc with no number, header or footer still sets its footnote at its page's foot
//   N7  back to writing: her words are as they were
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 900)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const lines = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`);
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: true, text: 'Draft 2' } };
const BARE = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const BODY = lines(14);
const cited = BODY.map((l, i) => (i === 0 ? `${l}[^1]` : i === 9 ? `${l}[^2]` : i === 10 ? `${l}[^e1]` : l)).join('\n');
const NOTED = `${cited}\n\n[^1]: **A long note.** ${PARA}. ${PARA}.\n[^2]: The second note.\n[^e1]: An end note.`;
const PLAIN = BODY.join('\n');

const LIB = `window.__n = (() => {
  const ed = () => document.querySelector('.forward-only-editor');
  const revise = () => [...ed().querySelectorAll('.wz-seam')].map((e) => Number(e.getAttribute('data-brk'))).filter((b) => b > 0);
  const counter = () => { const e = document.querySelector('.wz-pagecount'); return e ? Number(e.getAttribute('data-page-m')) : null; };
  const note = (e) => ({ n: e.getAttribute('data-n'), text: [...e.children].map((c) => c.getAttribute('data-t')).join(''), bold: e.querySelector('[data-b]')?.getAttribute('data-t') ?? null });
  const pub = () => { const r = document.querySelector('.reorg-pub'), w = r.querySelector('[data-pub-part="nt-1"] .reorg-pub-words');
    const seams = [...w.querySelectorAll('.wz-pub-seam'), ...[...r.querySelectorAll('[data-pub-part="nt-1"] > .wz-pub-seam')]];
    const defs = w.querySelector('.wz-pub-defs');
    return { brk: seams.map((e) => Number(e.getAttribute('data-brk'))).filter((b) => b > 0), feet: seams.map((e) => [...e.querySelectorAll('.wz-pub-note')].map(note)),
      ends: [...r.querySelectorAll('.wz-pub-ends .wz-pub-note')].map(note), defs: defs ? getComputedStyle(defs).display : 'absent',
      marks: [...w.querySelectorAll('sup.wz-pub-ref')].map((e) => ({ n: e.getAttribute('data-n'), shown: getComputedStyle(e, '::before').content, raw: getComputedStyle(e).fontSize })), m: counter() }; };
  return { revise, counter, pub, words: () => ed().textContent };
})(); null`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    const up = async (theme, body, setup) => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'nt-1', text: ${q(body)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id }); W.wrizoPatchEntry('nt-1', { pageSettings: ${q(setup)} });
        localStorage.setItem('wrizo-mode-page-nt-1', 'revise'); W.wrizoFlushNow(); return true; })()`);
      await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/nt-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 40000 }).catch(() => {});
      await sleep(2500);
      await ev(LIB);
    };
    const publish = async () => {
      await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
      await app.waitFor("!!document.querySelector('.reorg-pub .reorg-pub-words')", { label: 'the publishing view', timeout: 25000 }).catch(() => {});
      await sleep(2500);
    };

    for (const theme of ['machina', 'plateau', 'nomad']) {
      const T = `[${theme}]`;
      await up(theme, PLAIN, SETUP);
      const plain = await ev('window.__n.revise()');
      await up(theme, NOTED, SETUP);
      const rev = await ev('({ brk: window.__n.revise(), m: window.__n.counter(), words: window.__n.words() })');
      await publish();
      const pub = await ev('window.__n.pub()');
      const all = pub.feet.flat();
      ok(`N1 ${T} a footnote stands at the foot of the page that cites it, numbered as it goes out`, pub.feet.length >= 2 && pub.feet[0].length === 1 && pub.feet[0][0].n === '1' && pub.feet[0][0].bold === 'A long note.' && all.length === 2 && all[1].n === '2' && all[1].text === 'The second note.', pub.feet);
      ok(`N2 ${T} her note lines are not drawn, and each mark shows its number`, pub.defs === 'none' && pub.marks.length === 3 && pub.marks.map((x) => x.n).join() === '1,2,i' && pub.marks.every((x) => x.raw === '0px' && x.shown !== 'none'), { defs: pub.defs, marks: pub.marks });
      ok(`N3 ${T} an endnote stands after the last words, in small roman`, pub.ends.length === 1 && pub.ends[0].n === 'i' && pub.ends[0].text === 'An end note.', pub.ends);
      ok(`N4 ${T} a footnote takes its room, and the two end page 1 at the same place`, rev.brk.length >= 1 && plain.length >= 1 && rev.brk[0] < plain[0] && pub.brk[0] === rev.brk[0], { plain, revise: rev.brk, publish: pub.brk });
      ok(`N5 ${T} Revise and Publish count the same pages`, rev.m >= 2 && pub.m === rev.m, { revise: rev.m, publish: pub.m });
      await ev(`(() => { document.querySelector('.reorg-pub [data-pub-back]').click(); return true; })()`); await sleep(900);
      const words = await ev('window.__n.words()');
      ok(`N7 ${T} back to writing: her words are as they were`, words === rev.words, { same: words === rev.words });

      await up(theme, NOTED, BARE);
      await publish();
      const bare = await ev('window.__n.pub()');
      ok(`N6 ${T} with no number, header or footer the footnote still stands at its page's foot`, bare.feet.length >= 1 && bare.feet[0].length === 1 && bare.feet[0][0].n === '1', bare.feet);
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nPUBLISH-NOTES-LIVE-DEC23 VERIFY: PASS (${count} checks)` : `\nPUBLISH-NOTES-LIVE-DEC23 VERIFY: FAIL - ${fails}/${count} failed`);
process.exit(fails === 0 ? 0 : 1);
