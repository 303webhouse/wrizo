// THE PAGE WALK RUNS AFTER THE KEY'S FRAME (Fable, Dec 4, 8:32 pm: "Draft's page walk, run after the frame instead of before it: build it as a tip, red first"). Per key, components/usePageBreaks.ts re-measures the caret's row in its
// hidden letter page and walks the pages, only to decide the page-turn sound. It ran before the key's frame was drawn, so every key waited for it (about 10 ms at 50,000 words). Real CDP keys.
//   W1  at 50,000 words, Draft and Free Write: when the key's first frame is done, the hidden letter page has not been touched yet
//   W2  ...and it is touched right after, well before the 400 ms pause (the walk still runs on every key)
//       SUPERSEDED (Fable, Dec 22, 9:40 pm: that one row's layout was 6 to 11 ms of every key at 50,000 words, and only a key near a page's foot can turn a page): W2-B, W4
//   W2-B  at 50,000 words, writing where no page can turn: no key lays the hidden copy at all; her pause does
//   W4  a line written with no pause from seven lines above a page's foot to past it, in the widest letters and in Free Write's hand too: the sound still comes on the very key that turns the page
//   W3  the page-turn sound still comes on the key that turns the page: typed with no pause up to a turn, it plays once; the list then shows a new page, and one Backspace takes that page away again (so no key before it had turned)
// INFO prints the key's time to its first frame (a hosted runner's clock is not Nick's PC; it never judges). The marks and the count are pagebreaks.mjs's to hold.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const mutant = (name, judged) => ok(`  mutant ${name}: caught`, judged === false);
const ED = '.forward-only-editor';
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? Math.round(s[Math.floor(s.length / 2)] * 10) / 10 : null; };

// per key: has the hidden copy changed by the time the first frame after the key is done (a task queued from that frame), and has it by 150 ms later
const WATCH = `(() => {
  const W = window.__walk = { touched: false, atFrame: null, later: null, ms: null, watched: 0 };
  // (any copy, whenever it was made: the copy is made anew when the page's dress changes)
  const inCopy = (n) => !!(n.nodeType === 1 ? n : n.parentElement)?.closest('.wz-letter-measure');
  const mo = new MutationObserver((recs) => { if (recs.some((r) => inCopy(r.target))) W.touched = true; });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  W.watched = document.querySelectorAll('.wz-letter-measure').length;
  document.addEventListener('keydown', () => { const t0 = performance.now(); W.touched = false; W.atFrame = null; W.later = null; mo.takeRecords();
    requestAnimationFrame(() => setTimeout(() => { W.atFrame = W.touched; W.ms = performance.now() - t0; setTimeout(() => { W.later = W.touched; }, 150); }, 0)); }, true);
  return W.watched; })()`;
const READ = "new Promise((res) => { const wait = () => (window.__walk.later === null ? setTimeout(wait, 10) : res([window.__walk.atFrame, window.__walk.later, window.__walk.ms])); wait(); })";

const j1 = (o) => o.watched > 0 && o.keys > 0 && o.atFrame === 0;
const j2 = (o) => o.watched > 0 && o.keys > 0 && o.later === o.keys;
const j2b = (o) => o.watched > 0 && o.keys > 0 && o.later === 0 && o.pause === true && o.room > 0.2 && o.room < 0.7;
const j4 = (o) => o.before === 1 && o.quiet === 0 && o.rangAt !== null && o.rangAt > 60 && o.plays === 1 && o.after === 2 && o.slowest < 400 && (o.back === null || o.back === 1);
const j3 = (o) => o.before === 1 && o.quiet === 0 && o.rangAt !== null && o.plays === 1 && o.after === 2 && o.back === 1;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'splash gone' }).catch(() => {});
  const list = () => ev('(() => { const s = window.wrizoPageBreaks(); return s ? { id: s.id, total: s.total, breaks: s.breaks, version: s.version } : null; })()');
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk and seams', timeout: 30000 });
  const seed = async (id, text) => ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); null`);
  // the copy is complete (its list published) before anything is measured
  const open = async (id, mode) => {
    await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('${ED}')`, { label: `page ${id}`, timeout: 60000 });
    await splashGone();
    await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await app.waitFor(`(() => { const s = window.wrizoPageBreaks && window.wrizoPageBreaks(); return !!s && s.id === ${JSON.stringify(id)} && s.version > 0; })()`, { label: `list for ${id}`, timeout: 90000 });
    await app.mouseMove(8, 8);
    await sleep(2500);
    await ev(`(() => { const ed = document.querySelector('${ED}'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); const s = getSelection(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) if (n.data.replace(/\\u200b/g, '').length) last = n; if (last) { const r = document.createRange(); r.setStart(last, last.data.replace(/\\u200b+$/, '').length); r.collapse(true); s.removeAllRanges(); s.addRange(r); } return true; })()`);
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`W0 ${id}: Arbor's night room is worn`, worn[0] === 'plateau' && worn[1] === 'night', JSON.stringify(worn));
  };

  // (Dec 22: the text ends in the middle of a page, by the app's own list, so the keys of W1 and W2-B are typed where none of them can turn it)
  const BIG = pageOf(50000).split('\n');
  let room = null;
  for (let cut = 0; cut < 40 && (room === null || room <= 0.25 || room >= 0.6); cut += 4) {
    const text = BIG.slice(0, BIG.length - cut).join('\n');
    await seed('walk-big', text);
    await open('walk-big', 'drafting');
    const br = (await list()).breaks;
    room = (text.length - br[br.length - 1]) / (br[br.length - 1] - br[br.length - 2]);
  }
  for (const [mode, label] of [['drafting', 'Draft'], ['journal', 'Free Write']]) {
    await open('walk-big', mode);
    // a few keys first: the chrome quiets on the first one, and the copy may be made anew
    for (const ch of 'xyz ') { await app.typeKeys(ch); await sleep(120); }
    await sleep(4000);
    const watched = await ev(WATCH);
    const o = { watched, keys: 0, atFrame: 0, later: 0 };
    const ms = [];
    for (const ch of 'abcdefghijkl') {
      await app.typeKeys(ch);
      const [atFrame, later, t] = await ev(READ);
      o.keys += 1; if (atFrame) o.atFrame += 1; if (later) o.later += 1; ms.push(t);
      await sleep(80);
    }
    console.log(`INFO ${label}: key to first frame, median ${med(ms)} ms over ${ms.length} keys; copy touched by the frame on ${o.atFrame}, by 150 ms after on ${o.later}`);
    ok(`W1 ${label}, 50,000 words: the page walk does not run before the key's first frame`, j1(o), JSON.stringify(o));
    // SUPERSEDED (Dec 22, W2-B), verbatim:
    // ok(`W2 ${label}, 50,000 words: the walk still runs on every key, right after the frame`, j2(o), JSON.stringify(o));
    // if (mode === 'drafting') { mutant('W1: the walk run before the frame', j1({ ...o, atFrame: o.keys })); mutant('W2: no walk at all', j2({ ...o, later: 0 })); }
    await sleep(900);
    const b = { ...o, room: Math.round(room * 100) / 100, pause: await ev('window.__walk.touched') };
    ok(`W2-B ${label}, 50,000 words, in the middle of a page: no key lays the hidden copy; her pause does`, j2b(b), JSON.stringify(b));
    if (mode === 'drafting') { mutant('W1: the walk run before the frame', j1({ ...o, atFrame: o.keys })); mutant('W2-B: the copy laid on every key', j2b({ ...b, later: b.keys })); mutant('W2-B: her pause lays nothing', j2b({ ...b, pause: false })); }
  }

  // W3: a page one wrapped line short of its second page. How many one-line rows a page holds is read from the app's own list.
  const SHORT = 'The river ran.';
  await seed('walk-probe', Array.from({ length: 200 }, () => SHORT).join('\n'));
  await open('walk-probe', 'drafting');
  const perPage = Math.round((await list()).breaks[0] / (SHORT.length + 1));
  await seed('walk-turn', [...Array.from({ length: perPage - 1 }, () => SHORT), 'The'].join('\n'));
  await ev("window.wrizoTurnSound.set('plateau', 'on'); null");
  await open('walk-turn', 'drafting');
  await ev("(() => { window.__plays = 0; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (/page-turn|line-feed/.test(this.src || '')) window.__plays++; return play.call(this); }; return true; })()");
  await ev(WATCH);
  const obs = { perPage, before: (await list()).total, quiet: await ev('window.__plays'), rangAt: null, plays: 0, after: null, back: null, slowest: 0 };
  const words = ' writer kept going past midnight and the quiet river ran on under the window of the room where she had left her coat again tonight and the writer went on';
  let last = Date.now();
  for (let i = 0; i < words.length && obs.rangAt === null; i += 1) {
    await app.typeKeys(words[i]);
    await ev(READ);
    if (i > 0) obs.slowest = Math.max(obs.slowest, Date.now() - last);
    last = Date.now();
    if (await ev('window.__plays') > 0) obs.rangAt = i;
  }
  await sleep(900);
  obs.plays = await ev('window.__plays');
  obs.after = (await list()).total;
  await app.key('Backspace');
  await sleep(900);
  obs.back = (await list()).total;
  ok('W3 the page-turn sound comes on the key that turns the page, typed with no pause', j3(obs), JSON.stringify(obs));
  mutant('W3: no sound until the pause', j3({ ...obs, rangAt: null }));
  mutant('W3: the sound a key late', j3({ ...obs, back: 2 }));

  // W4: seven lines above the foot, in capital Ws (the fewest letters a line can hold), never a pause: the copy is left alone at first and must be asked again in time
  for (const [mode, label] of [['drafting', 'Draft'], ['journal', 'Free Write']]) {
    await seed(`walk-long-${mode}`, [...Array.from({ length: perPage - 7 }, () => SHORT), 'W'].join('\n'));
    await open(`walk-long-${mode}`, mode);
    await ev("(() => { window.__plays = 0; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (/page-turn|line-feed/.test(this.src || '')) window.__plays++; return play.call(this); }; return true; })()");
    const w4 = { before: (await list()).total, quiet: await ev('window.__plays'), rangAt: null, plays: 0, after: null, back: null, slowest: 0 };
    let at = Date.now();
    for (let i = 0; i < 700 && w4.rangAt === null; i += 1) {
      await app.typeKeys(i % 6 === 4 ? ' ' : 'W');
      const n = await ev("new Promise((res) => requestAnimationFrame(() => setTimeout(() => setTimeout(() => res(window.__plays), 0), 0)))");
      if (i > 0) w4.slowest = Math.max(w4.slowest, Date.now() - at);
      at = Date.now();
      if (n > 0) w4.rangAt = i;
    }
    await sleep(900);
    w4.plays = await ev('window.__plays');
    w4.after = (await list()).total;
    if (mode === 'drafting') { await app.key('Backspace'); await sleep(900); w4.back = (await list()).total; }
    ok(`W4 ${label}: from seven lines above the foot, typed with no pause, the sound comes on the key that turns the page`, j4(w4), JSON.stringify(w4));
    if (mode === 'drafting') { mutant('W4: no sound until the pause', j4({ ...w4, rangAt: null })); mutant('W4: the sound a key late', j4({ ...w4, back: 2 })); }
  }
});

const passed = checks.filter((c) => c.pass).length;
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : `  ${c.detail}`}`);
console.log(`\n${passed}/${checks.length} passed`);
console.log(`PAGE-WALK-AFTER-FRAME VERIFY: ${passed === checks.length ? 'PASS' : 'FAIL'}`);
