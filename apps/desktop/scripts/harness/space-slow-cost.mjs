// PROBE BRANCH ONLY, never merged: WHY SOME SPACES ARE SLOW (CHAT 1, Dec 4, 8:02 pm: on Nick's PC a Space has two speeds, about 40 ms and about 115 ms, with and without the Space mend). A 50,000-word Free Write page, the same keys as
// space-enter-cost.mjs (a, b, Space, c, Enter; 20 rounds), EVERY key timed by itself to its frame and traced: for the slow keys, what each thread was busy with between the key and that frame, and what the main thread did, in order.
// TWO TIMES A KEY: "first" = key to the first frame after it (the wait is set up inside the keydown); "late" = space-enter-cost's own way (the wait is set up after the key has been sent, so it can land on a later frame).
// Env: SS_SIZES (words, default 50000), SS_ROUNDS (default 20).
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const WORDS = Number(process.env.SS_SIZES || 50000);
const ROUNDS = Number(process.env.SS_ROUNDS || 20);
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null);

const INSTRUMENT = `(() => {
  const S = window.__ss = { n: 0, t0: 0, done: null };
  document.addEventListener('keydown', () => { const t0 = S.t0 = performance.now(); S.done = null; console.timeStamp('ss-key-' + (S.n += 1));
    requestAnimationFrame(() => setTimeout(() => { S.done = performance.now() - t0; console.timeStamp('ss-frame-' + S.n); }, 0)); }, true);
  return true; })()`;
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => { const late = performance.now() - window.__ss.t0; console.timeStamp('ss-late-' + window.__ss.n); const wait = () => (window.__ss.done === null ? requestAnimationFrame(wait) : res([window.__ss.done, late])); wait(); }, 0)))";

// self time per event: an event's time less what is nested inside it, on its own thread
function selfTimes(events) {
  const threads = new Map(); const names = new Map(); const open = new Map();
  for (const e of events) {
    const k = `${e.pid}:${e.tid}`;
    if (e.ph === 'M' && e.name === 'thread_name') { names.set(k, e.args.name); continue; }
    if (e.ph === 'X') { if (!threads.has(k)) threads.set(k, []); threads.get(k).push({ name: e.name, ts: e.ts, dur: e.dur || 0, args: e.args }); }
    else if (e.ph === 'B') { if (!open.has(k)) open.set(k, []); open.get(k).push(e); }
    else if (e.ph === 'E') { const b = open.get(k)?.pop(); if (b) { if (!threads.has(k)) threads.set(k, []); threads.get(k).push({ name: b.name, ts: b.ts, dur: e.ts - b.ts, args: b.args }); } }
  }
  for (const list of threads.values()) {
    list.sort((a, b) => a.ts - b.ts || b.dur - a.dur);
    const stack = [];
    for (const e of list) {
      e.kids = [];
      while (stack.length && stack[stack.length - 1].ts + stack[stack.length - 1].dur <= e.ts) stack.pop();
      if (stack.length) stack[stack.length - 1].kids.push(e);
      stack.push(e);
    }
  }
  return { threads, names };
}
const clip = (e, a, b) => Math.max(0, Math.min(e.ts + e.dur, b) - Math.max(e.ts, a));
const detail = (e) => { const d = e.args?.data || e.args?.beginData || {}; const bits = [];
  if (d.functionName !== undefined) bits.push(`${d.functionName || '(anon)'} ${String(d.url || '').split('/').pop()}:${d.lineNumber}:${d.columnNumber}`);
  if (d.type) bits.push(d.type); if (d.timeout !== undefined) bits.push(`timeout ${d.timeout}`); if (d.dirtyObjects !== undefined) bits.push(`dirty ${d.dirtyObjects}/${d.totalObjects}`);
  if (e.args?.elementCount !== undefined) bits.push(`elements ${e.args.elementCount}`); if (e.args?.src_func) bits.push(`${e.args.src_func}`);
  return bits.join(' '); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const splashGone = () => app.waitFor("!document.querySelector('.wz-splash')", { timeout: 15000, label: 'splash gone' }).catch(() => {});
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau');");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
    await splashGone();
    const id = `sec-${WORDS}-${Date.now()}`;
    await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(WORDS), createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
    await sleep(500);
    await ev(`(() => { localStorage.setItem('wrizo-mode-page-${id}', 'journal'); history.replaceState(null, '', '/#/page/${id}'); })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { timeout: 60000, label: 'the page' });
    await splashGone();
    await app.mouseMove(8, 8);
    await sleep(9000);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); return true; })()");
    await ev(INSTRUMENT);

    const events = [];
    const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p && p.value) for (const e of p.value) events.push(e); });
    await app.cdp('Tracing.start', { categories: 'toplevel,devtools.timeline,disabled-by-default-devtools.timeline,v8,blink,cc,viz,gpu', transferMode: 'ReportEvents' });
    const keys = [];
    for (let round = 0; round < ROUNDS; round += 1) {
      for (const [kind, ch] of [['letter', 'a'], ['letter', 'b'], ['space', ' '], ['letter', 'c'], ['enter', '\n']]) {
        await app.typeKeys(ch);
        const [first, ms] = await ev(AFTER);
        keys.push({ n: keys.length + 1, round: round + 1, kind, first, ms });
        await sleep(60);
      }
    }
    await sleep(500);
    const done = app.waitEvent('Tracing.tracingComplete', 90000);
    await app.cdp('Tracing.end');
    await done;
    off();

    for (const kind of ['letter', 'space', 'enter']) {
      for (const way of ['first', 'ms']) {
        const ms = keys.filter((k) => k.kind === kind).map((k) => k[way]);
        const label = way === 'ms' ? 'late' : 'first';
        console.log(`SS ${kind} ${label}: ${ms.length} keys, median ${f1(q(ms, 0.5))} p95 ${f1(q(ms, 0.95))}, over 70 ms: ${ms.filter((x) => x > 70).length}`);
        console.log(`SS ${kind} ${label} each: ${ms.map((x) => Math.round(x)).join(' ')}`);
      }
    }

    const { threads, names } = selfTimes(events);
    const marks = new Map();
    for (const e of events) if (e.name === 'TimeStamp' && String(e.args?.data?.message).startsWith('ss-')) marks.set(e.args.data.message, e);
    console.log(`SS trace: ${events.length} events, ${marks.size} marks for ${keys.length} keys`);
    const mainKey = marks.size ? `${[...marks.values()][0].pid}:${[...marks.values()][0].tid}` : null;

    const report = (k, label) => {
      const a = marks.get(`ss-key-${k.n}`)?.ts; const b = marks.get(`ss-late-${k.n}`)?.ts;
      if (a === undefined || b === undefined) { console.log(`SS ${label} key ${k.n}: no marks`); return; }
      console.log(`\nSS ${label}: key ${k.n} (round ${k.round}, ${k.kind}) first ${f1(k.first)} ms, late ${f1(k.ms)} ms (the first frame at +${f1((marks.get(`ss-frame-${k.n}`)?.ts - a) / 1000)})`);
      const busy = [];
      for (const [t, list] of threads) {
        const self = new Map(); let total = 0;
        for (const e of list) {
          const own = clip(e, a, b) - e.kids.reduce((s, c) => s + clip(c, a, b), 0);
          if (own <= 0) continue;
          self.set(e.name, (self.get(e.name) || 0) + own); total += own;
        }
        if (total > 3000) busy.push([t, total, [...self.entries()].sort((x, y) => y[1] - x[1]).slice(0, 7)]);
      }
      for (const [t, total, top] of busy.sort((x, y) => y[1] - x[1]).slice(0, 6)) console.log(`  thread ${names.get(t) || t}${t === mainKey ? ' (the page)' : ''}: ${f1(total / 1000)} ms | ${top.map(([n, us]) => `${n} ${f1(us / 1000)}`).join(', ')}`);
      // the page's own thread, in order: everything of 2 ms or more between the key and its frame (offsets from the key)
      const seen = (threads.get(mainKey) || []).filter((e) => clip(e, a - 1000, b) >= 2000 && !/^(RunTask|ThreadControllerImpl::RunTask|SequenceManager)/.test(e.name));
      for (const e of seen.slice(0, 60)) console.log(`    +${f1((e.ts - a) / 1000)} ${e.name} ${f1(e.dur / 1000)} ${detail(e)}`);
    };
    // EVERY TIMER OF 20 ms OR MORE over the whole run, by the function it runs: how often, how long, and its source (the bundle is minified)
    const long = (threads.get(mainKey) || []).filter((e) => e.name === 'FunctionCall' && e.dur >= 20000 && e.args?.data?.url);
    const by = new Map();
    for (const e of long) { const d = e.args.data; const k = `${d.url}|${d.lineNumber}|${d.columnNumber}`; if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
    const first = marks.get('ss-key-1')?.ts ?? 0; const last = marks.get(`ss-late-${keys.length}`)?.ts ?? 0;
    console.log(`SS the run: ${f1((last - first) / 1e6)} s for ${keys.length} keys`);
    for (const [k, list] of [...by.entries()].sort((x, y) => y[1].length - x[1].length).slice(0, 8)) {
      const [url, line, col] = k.split('|');
      const src = await ev(`fetch(${JSON.stringify(url)}).then((r) => r.text())`);
      const text = String(src).split('\n')[Number(line) - 1] || '';
      const during = list.filter((e) => e.ts >= first && e.ts <= last);
      console.log(`SS long call ${url.split('/').pop()}:${line}:${col}: ${during.length} times while she typed, median ${f1(q(list.map((e) => e.dur / 1000), 0.5))} ms, at ${during.slice(0, 20).map((e) => f1((e.ts - first) / 1e6)).join(' ')} s`);
      console.log(`SS   SRC ${text.slice(Math.max(0, Number(col) - 1 - 60), Number(col) - 1 + 520)}`);
      // what it spends the time on, from the first one
      const e = list[0]; const self = new Map();
      for (const x of threads.get(mainKey)) { if (x.ts < e.ts || x.ts >= e.ts + e.dur) continue; const own = x.dur - x.kids.reduce((s, c) => s + c.dur, 0); if (own > 0) self.set(x.name, (self.get(x.name) || 0) + own); }
      console.log(`SS   INSIDE ${[...self.entries()].sort((x, y) => y[1] - x[1]).slice(0, 7).map(([n, us]) => `${n} ${f1(us / 1000)}`).join(', ')}`);
    }
    const spaces = keys.filter((k) => k.kind === 'space').sort((x, y) => y.ms - x.ms);
    spaces.slice(0, 3).forEach((k, i) => report(k, `slow Space ${i + 1}`));
    report(spaces[Math.floor(spaces.length / 2)], 'typical Space');
    const letters = keys.filter((k) => k.kind === 'letter').sort((x, y) => y.ms - x.ms);
    report(letters[Math.floor(letters.length / 2)], 'typical letter');
    report(letters[0], 'slowest letter');
  });
  console.log('\nSPACE-SLOW-COST VERIFY: PASS (a measurement)');
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); console.log('SPACE-SLOW-COST VERIFY: FAIL'); }
