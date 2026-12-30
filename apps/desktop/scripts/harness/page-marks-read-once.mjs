// FREE WRITE'S PAGE-BREAK MARKS ARE DRAWN WITHOUT READING THE PAGE OVER AGAIN (Fable, Dec 4, 9:17 pm: "build the mend, red first ... count the reads of a text node's string in one redraw; the marks stay where they are, character for
// character"). 150 ms after every scroll components/usePageBreaks.ts redraws the marks; store/pageMeasure.ts cleanPoint counted to a break one character at a time and asked the text node for its whole string at every character
// (about 80 ms at 50,000 words, which any key could land in). No clock judges here: the check counts how often a Text node's string is read.
//   M1  Free Write, 50,000 words: one redraw after a scroll reads a text node's string fewer than LIMIT times (the redraw is shown by the marks changing)
//   M2  ...and so does the redraw at the writer's pause (400 ms after a key)
//   M3  every drawn mark stands on the line of its own character, counted by this file's own walk (struck words and the end guard are not her text): a short Free Write page with a struck word before its break
// INFO prints the longest task around the scroll's redraw (a hosted runner's clock; it never judges). pagebreaks.mjs and pagebreaks-view.mjs hold the marks' shapes and places.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const mutant = (name, judged) => ok(`  mutant ${name}: caught`, judged === false);
const ED = '.forward-only-editor';
const LIMIT = 50000;
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };

const COUNT = `(() => {
  if (window.__reads) return true;
  const R = window.__reads = { n: 0, longest: 0 };
  const d = Object.getOwnPropertyDescriptor(CharacterData.prototype, 'data');
  Object.defineProperty(CharacterData.prototype, 'data', { configurable: true, enumerable: true, get() { R.n += 1; return d.get.call(this); }, set(v) { d.set.call(this, v); } });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) R.longest = Math.max(R.longest, e.duration); }).observe({ entryTypes: ['longtask'] }); } catch {}
  return true; })()`;
const LAYER = "(document.querySelector('.wz-pb-marks')?.innerHTML || '')";
// each drawn mark against the line of its own character
const PLACES = `(() => {
  const ed = document.querySelector('${ED}');
  const struck = (t) => !!t.parentElement?.closest('.fo-struck');
  const rectAt = (o) => { const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let t, p = 0; while ((t = w.nextNode())) { if (struck(t)) continue; const s = t.nodeValue; for (let k = 0; k < s.length; k++) { if (s[k] === '\\u200b') continue; if (p === o) { const r = document.createRange(); r.setStart(t, k); r.setEnd(t, k + 1); return [...r.getClientRects()].find((q) => q.height >= 4) || null; } p++; } } return null; };
  const rows = [...document.querySelectorAll('.wz-pb-marks .wz-pb-pair')].map((pair) => { const at = +pair.getAttribute('data-at'); const q = rectAt(at); const i = pair.querySelector('.wz-pb-mark i'); const b = i ? i.getBoundingClientRect() : null; return { at, off: q && b ? Math.round((b.top + b.height / 2 - q.top) * 10) / 10 : null, h: q ? Math.round(q.height * 10) / 10 : null }; });
  return { pairs: rows.length, struck: ed.querySelectorAll('.fo-struck').length, rows: rows.slice(0, 6) }; })()`;

const j1 = (o) => o.redrawn && o.reads > 0 && o.reads < LIMIT;
const j2 = (o) => o.reads > 0 && o.reads < LIMIT;
const j3 = (o) => o.pairs > 0 && o.struck > 0 && o.rows.every((r) => r.off !== null && Math.abs(r.off) <= r.h * 0.6);

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'splash gone' }).catch(() => {});
  const list = () => ev('(() => { const s = window.wrizoPageBreaks(); return s ? { total: s.total, breaks: s.breaks } : null; })()');
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk and seams', timeout: 30000 });
  const seed = async (id, text) => ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' })}); window.wrizoFlushNow(); null`);
  const open = async (id, mode) => {
    await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('${ED}')`, { label: `page ${id}`, timeout: 60000 });
    await splashGone();
    // SUCCESSOR (FIX; Fable, Dec 30: where a page ends is marked, and a Section's whole foot stands, only where she lays out: Revise and Publish). The stage is let draw them here, and they are measured as before.
    await ev("(() => { const s = document.createElement('style'); s.textContent = '.mode-stage:not([data-page-ends]) .wz-pb-marks{display:block!important}'; document.head.appendChild(s); return true; })()");
    await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await app.waitFor(`(() => { const s = window.wrizoPageBreaks && window.wrizoPageBreaks(); return !!s && s.id === ${JSON.stringify(id)} && s.version > 0; })()`, { label: `list for ${id}`, timeout: 90000 });
    await app.mouseMove(8, 8);
    await sleep(2500);
    await ev(`(() => { const ed = document.querySelector('${ED}'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); return true; })()`);
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`M0 ${id}: Arbor's night room is worn`, worn[0] === 'plateau' && worn[1] === 'night', JSON.stringify(worn));
  };

  await seed('marks-big', pageOf(50000));
  await open('marks-big', 'journal');
  // a few keys first, so the chrome has quieted and the page stands as it does while she writes
  for (const ch of ' and so ') { await app.typeKeys(ch); await sleep(120); }
  await sleep(4000);
  await ev(COUNT);
  const total = (await list()).total;
  const before = await ev(LAYER);
  await ev('window.__reads.n = 0; window.__reads.longest = 0; null');
  await ev("(() => { const s = document.querySelector('.mode-scroll'); s.scrollTop = Math.round(s.scrollHeight / 2); return true; })()");
  await sleep(1500);
  const o1 = { redrawn: (await ev(LAYER)) !== before, reads: await ev('window.__reads.n'), pages: total };
  const longest = await ev('Math.round(window.__reads.longest)');
  console.log(`INFO the scroll's redraw: ${o1.reads} reads of a text node's string, longest task ${longest} ms, ${total} pages`);
  ok(`M1 Free Write, 50,000 words: one redraw after a scroll reads a text node's string fewer than ${LIMIT} times`, j1(o1), JSON.stringify(o1));
  mutant('M1: the page read again at every character', j1({ ...o1, reads: 3000000 }));

  await ev("(() => { const s = document.querySelector('.mode-scroll'); s.scrollTop = s.scrollHeight; return true; })()");
  await sleep(1500);
  await ev('window.__reads.n = 0; window.__reads.longest = 0; null');
  await app.typeKeys('a');
  await sleep(1800);
  const o2 = { reads: await ev('window.__reads.n') };
  console.log(`INFO the pause's redraw: ${o2.reads} reads, longest task ${await ev('Math.round(window.__reads.longest)')} ms`);
  ok(`M2 Free Write, 50,000 words: the redraw at her pause reads a text node's string fewer than ${LIMIT} times`, j2(o2), JSON.stringify(o2));

  // M3: one-line rows; how many a page holds is read from the app's own list
  const SHORT = 'The river ran.';
  await seed('marks-probe', Array.from({ length: 200 }, () => SHORT).join('\n'));
  await open('marks-probe', 'drafting');
  const perPage = Math.round((await list()).breaks[0] / (SHORT.length + 1));
  await seed('marks-struck', [...Array.from({ length: perPage - 3 }, () => SHORT), 'The'].join('\n'));
  await open('marks-struck', 'journal');
  await app.typeKeys(' wrong');
  await app.key('Backspace');
  await sleep(300);
  for (let i = 0; i < 6; i += 1) await app.typeKeys('\nand the writer went on');
  await sleep(1500);
  const o3 = await ev(PLACES);
  ok('M3 every drawn mark stands on the line of its own character, a struck word before it', j3(o3), JSON.stringify(o3));
  mutant('M3: a mark one line off', j3({ ...o3, rows: o3.rows.map((r) => ({ ...r, off: (r.h || 20) * 1.5 })) }));
});

const passed = checks.filter((c) => c.pass).length;
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : `  ${c.detail}`}`);
console.log(`\n${passed}/${checks.length} passed`);
console.log(`PAGE-MARKS-READ-ONCE VERIFY: ${passed === checks.length ? 'PASS' : 'FAIL'}`);
