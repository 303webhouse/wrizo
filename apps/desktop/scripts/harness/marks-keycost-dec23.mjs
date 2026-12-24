// MARKS TIP 1: WHERE A KEY'S EXTRA COST GOES AT 50,000 WORDS WITH 200 MARKS (INK, Dec 23). K13 of marks-tip1-live reads the whole key (CDP round trip and the browser's frame included) and found
// 5 to 10 ms more with 200 marks than with none. This harness profiles the page's JavaScript while 60 keys are typed at the end of the Page, with none and with 200 marks, and prints the functions
// whose own time grew most. It is a measurement, not a judge: its one verdict is that the profile ran and named something (MARKS-KEYCOST VERIFY: PASS), and the numbers are in the log.
// Run: harness.yml files=marks-keycost-dec23.mjs
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const T = (k) => `2026-12-23T10:00:${String(k).padStart(2, '0')}.000Z`;
const ED = '.forward-only-editor';
const BIG = 'mk9-big';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await wait("!!document.querySelector('.wz-arrival')", 15000);
  await wait("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoPatchEntry === 'function'", 15000);
  const VOCAB = ['river', 'stone', 'winter', 'harbour', 'lantern', 'orchard', 'ferry', 'salt', 'ember', 'quiet', 'thread', 'meadow', 'copper', 'window', 'garden'];
  const pageOf = (n) => { const out = []; let w = 0, i = 3; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } out.push(line.join(' ') + '.'); i += 1; } return out.join('\n'); };
  const BT = pageOf(50000);
  const bigMarks = Array.from({ length: 200 }, (_, i) => { const at = BT.indexOf(' ', 1000 + i * 1400) + 1, q = BT.slice(at, BT.indexOf(' ', at)); return { id: 'bm' + i, q, pre: BT.slice(Math.max(0, at - 24), at), post: BT.slice(at + q.length, at + q.length + 24), c: 1 + (i % 3), at: T(i % 59), h: at }; });
  await ev(`window.wrizoCreateJournalPage(${J({ id: BIG, text: BT, createdAt: '2026-12-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${BIG}', 'drafting'); true`);
  const open = async () => {
    await ev("window.wrizoTheme && window.wrizoTheme.set('machina'); window.wrizoFlushNow(); true");
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/${BIG}'); true`);
    await app.reload();
    await wait(`!!document.querySelector('${ED}') && !!document.querySelector('.wz-tutor-grip')`, 25000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(6000);
  };
  const profile = async () => {
    await ev(`(() => { const ed = document.querySelector('${ED}'); ed.focus({ preventScroll: true }); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return true; })()`);
    await app.typeKeys('aaaaa'); await sleep(3500);   // the autosave of the warm-up keys (2 s after the last) is over before the profile starts
    await app.cdp('Profiler.enable', {});
    await app.cdp('Profiler.setSamplingInterval', { interval: 100 });
    await app.cdp('Profiler.start', {});
    const t0 = Date.now();
    for (let k = 0; k < 60; k += 1) await app.typeKeys('a');
    const wall = Date.now() - t0;
    const { profile: p } = await app.cdp('Profiler.stop', {});
    const self = new Map();
    const byId = new Map(p.nodes.map((n) => [n.id, n]));
    p.samples.forEach((id, i) => { const n = byId.get(id); const f = n.callFrame; const key = `${f.functionName || '(anon)'} ${String(f.url).split('/').slice(-2).join('/')}:${f.lineNumber + 1}`; self.set(key, (self.get(key) || 0) + (p.timeDeltas[i] || 0) / 1000); });
    // who calls the function that grew: the chain of callers (nearest first) of every sample, per key, for the functions asked for
    const parent = new Map(); for (const n of p.nodes) for (const c of n.children || []) parent.set(c, n.id);
    const label = (n) => { const f = n.callFrame; return `${f.functionName || '(anon)'}:${f.lineNumber + 1}:${f.columnNumber + 1}`; };
    const chains = new Map();
    const copiers = new Map();   // who asked for a copy: the caller of the function that deep-copies (Qj), summed over the recursion
    const raws = p.samples.map((id) => { const r = []; let cur = id; for (let d = 0; d < 16 && cur; d += 1) { r.push(label(byId.get(cur))); cur = parent.get(cur); } return r; });
    const selfCallers = new Set(); for (const r of raws) r.forEach((x, k) => { if (k > 0 && r[k - 1] === x) selfCallers.add(x); });
    p.samples.forEach((id, i) => {
      const raw = raws[i];
      const _unused = []; let cur = id; for (let d = 0; d < 16 && cur; d += 1) { raw.push(label(byId.get(cur))); cur = parent.get(cur); }
      const chain = raw.filter((x, k) => raw[k - 1] !== x).slice(0, 6);
      // the deep copy is the one function that calls itself: the first label that repeats in a row names it; its caller is who asked for the copy
      const rec = raw.findIndex((x) => selfCallers.has(x));
      if (rec >= 0) { let k = rec; while (k < raw.length && raw[k] === raw[rec]) k += 1; const who = raw.slice(k, k + 4).filter((x, m, a) => a[m - 1] !== x).slice(0, 3).join(' < '); copiers.set(who, (copiers.get(who) || 0) + (p.timeDeltas[i] || 0) / 1000); }
      const key = chain.join(' < '); chains.set(key, (chains.get(key) || 0) + (p.timeDeltas[i] || 0) / 1000);
    });    const busy = [...self.entries()].filter(([k]) => !/^\((idle|program|root)\)/.test(k)).reduce((x, [, v]) => x + v, 0);
    return { wall, self, busy, chains, copiers };
  };
  await open();
  const none = await profile();
  await ev(`window.wrizoPatchEntry(${J(BIG)}, { pageSettings: { marks: ${J(bigMarks)} } }); window.wrizoFlushNow(); true`);
  await open();
  const withMarks = await profile();
  const rows = [...new Set([...none.self.keys(), ...withMarks.self.keys()])].map((k) => ({ k, none: (none.self.get(k) || 0) / 60, marks: (withMarks.self.get(k) || 0) / 60 })).map((r) => ({ ...r, d: r.marks - r.none }));
  rows.sort((a, b) => b.d - a.d);
  console.log(`  [KEYCOST] 60 keys: wall none ${none.wall} ms, with 200 marks ${withMarks.wall} ms (per key ${(none.wall / 60).toFixed(1)} vs ${(withMarks.wall / 60).toFixed(1)})`);
  console.log(`  [KEYCOST] the page's own JavaScript, all functions, per key: none ${(none.busy / 60).toFixed(2)} ms, with 200 marks ${(withMarks.busy / 60).toFixed(2)} ms`);
  console.log('  [KEYCOST] self ms per key, the functions whose own time grew most (marks minus none):');
  for (const r of rows.slice(0, 14)) console.log(`  [KEYCOST]   ${r.d >= 0 ? '+' : ''}${r.d.toFixed(2)}  (${r.none.toFixed(2)} -> ${r.marks.toFixed(2)})  ${r.k}`);
  const chainRows = [...new Set([...none.chains.keys(), ...withMarks.chains.keys()])].map((k) => ({ k, none: (none.chains.get(k) || 0) / 60, marks: (withMarks.chains.get(k) || 0) / 60 })).map((r) => ({ ...r, d: r.marks - r.none })).sort((a, b) => b.d - a.d).slice(0, 5);
  console.log('  [KEYCOST] the call chains (self first, then its callers) whose time grew most:');
  for (const r of chainRows) console.log(`  [KEYCOST]   +${r.d.toFixed(2)} ms/key  ${r.k}`);
  const copierRows = [...new Set([...none.copiers.keys(), ...withMarks.copiers.keys()])].map((k) => ({ k, none: (none.copiers.get(k) || 0) / 60, marks: (withMarks.copiers.get(k) || 0) / 60 })).map((r) => ({ ...r, d: r.marks - r.none })).sort((a, b) => b.d - a.d).slice(0, 8);
  console.log('  [KEYCOST] who asks for a copy of the whole Page (the deep copy, by its caller), ms per key, marks minus none:');
  for (const r of copierRows) console.log(`  [KEYCOST]   +${r.d.toFixed(2)}  (${r.none.toFixed(2)} -> ${r.marks.toFixed(2)})  ${r.k}`);
  ok('KEYCOST the profile ran on both pages and named what grew', rows.length > 5 && none.self.size > 5 && withMarks.self.size > 5, J({ rows: rows.length }));
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  -- ' + c.detail}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMARKS-KEYCOST VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMARKS-KEYCOST VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
