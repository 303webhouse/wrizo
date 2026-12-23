// DIAGNOSTIC, NEVER MERGED (POLISH, Dec 22; CHAT 1, 9:35 pm: Free Write at 50,000 words is 4 to 9 ms a key slower on L104, in the row measure). Free Write at 5,000 and 50,000 words, the fixture of
// space-enter-cost. Four pages of the same run: as it is; with the hidden measuring copy taken out of the document; with the S4b size sheet's rules taken out; with both. For each: the key-to-frame median,
// and a trace of 12 letters saying which forced style and layout passes cost what, who asked, and over how many elements.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 12 + (i % 20); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const med = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? Math.round(s[Math.floor(s.length / 2)] * 10) / 10 : null; };
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__t0), 0)))";
const VARIANTS = [['as is', ''], ['no copy', "document.querySelectorAll('.wz-letter-measure').forEach((e) => e.remove());"],
  ['no s4b', "for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (let i = rules.length - 1; i >= 0; i--) if (/:root:root:root|--s4b-label/.test(rules[i].cssText)) sh.deleteRule(i); }"]];
VARIANTS.push(['neither', VARIANTS[1][1] + VARIANTS[2][1]]);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
    for (const n of [5000, 50000]) {
      const id = `tr-${n}`;
      await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(n), createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })})`);
      await sleep(500);
      for (const [name, cut] of VARIANTS) {
        await ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-${id}', 'journal'); history.replaceState(null, '', '/#/page/${id}'); return true; })()`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { timeout: 40000, label: 'the page' }).catch(() => {});
        await app.mouseMove(8, 8);
        await sleep(9000);
        const before = await ev("(() => { const c = document.querySelectorAll('.wz-letter-measure'); const host = c[0] && [...c[0].querySelectorAll('*')].find((e) => e.querySelector(':scope > .wz-row')); return { copies: c.length, rows: host ? host.children.length : 0, hostH: host ? Math.round(host.getBoundingClientRect().height) : 0, hostW: host ? Math.round(host.getBoundingClientRect().width) : 0, els: document.getElementsByTagName('*').length }; })()");
        if (cut) await ev(`(() => { ${cut} return true; })()`);
        await sleep(1500);
        await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (document.activeElement !== ed) ed.focus({ preventScroll: true }); if (!window.__k) { window.__k = 1; document.addEventListener('keydown', () => { window.__t0 = performance.now(); }, true); } return true; })()");
        const dts = [];
        for (let i = 0; i < 24; i += 1) { await app.typeKeys('a'); dts.push(await ev(AFTER)); await sleep(60); }
        const events = [];
        const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p && p.value) for (const e of p.value) events.push(e); });
        await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack', transferMode: 'ReportEvents' });
        for (let i = 0; i < 12; i += 1) { await app.typeKeys('b'); await ev(AFTER); await sleep(80); }
        const done = app.waitEvent('Tracing.tracingComplete', 60000);
        await app.cdp('Tracing.end'); await done; off();
        const open = new Map(), acc = new Map();
        for (const e of events) {
          if (e.name !== 'UpdateLayoutTree' && e.name !== 'Layout') continue;
          let dur = e.dur, args = e.args || {};
          if (e.ph === 'B') { open.set(`${e.name}:${e.tid}`, e); continue; }
          if (e.ph === 'E') { const b = open.get(`${e.name}:${e.tid}`); if (!b) continue; open.delete(`${e.name}:${e.tid}`); dur = e.ts - b.ts; args = { ...b.args, ...e.args, beginData: (b.args || {}).beginData }; }
          const stack = (args.beginData && args.beginData.stackTrace) || (args.data && args.data.stackTrace) || [];
          const who = stack.length ? stack.slice(0, 3).map((f) => `${f.functionName || 'anon'}:${f.lineNumber}`).join('<') : '(frame)';
          const key = `${e.name} <- ${who}`;
          const a = acc.get(key) || { n: 0, ms: 0, els: 0, total: 0, dirty: 0 };
          a.n += 1; a.ms += (dur || 0) / 1000; a.els += args.elementCount || 0; a.total += (args.beginData && args.beginData.totalObjects) || 0; a.dirty += (args.beginData && args.beginData.dirtyObjects) || 0;
          acc.set(key, a);
        }
        console.log(`KEY ${n}w [${name}] median ${med(dts)} ms  ${JSON.stringify(before)}`);
        for (const [key, a] of [...acc.entries()].sort((x, y) => y[1].ms - x[1].ms).slice(0, 8)) console.log(`T ${n}w [${name}] ${(a.ms / 12).toFixed(2)} ms/key  n=${a.n}  elements=${Math.round(a.els / a.n)}  layout=${Math.round(a.dirty / a.n)}/${Math.round(a.total / a.n)}  ${key}`);
      }
    }
  });
  console.log('FW-TRACE-DEC22 VERIFY: PASS (1 checks)');
} catch (e) {
  console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1200));
  console.log('FW-TRACE-DEC22 VERIFY: FAIL - 1/1');
  process.exit(1);
}
