// TRUST: A 50,000-WORD PAGE WITH 40 NOTES, KEY BY KEY (Fable, Dec 22, 6:45 pm: the raised numbers' box turn; on a runner tonight, as CHAT 1 runs no PC leg). A MEASUREMENT: run it on the build before and after, and compare.
// Draft: letters typed at the start of a paragraph that ends in a note mark, and of one that does not. Free Write: letters at the tip. Each key read from keydown to the frame after it.
// Run: on Actions (harness.yml, files=trust-measure-raised-50k-dec22.mjs). Not a box turn locally.
// the app as a writer has it: the harness's older defaults turn the reorganised screens off, and then no mark is drawn
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const lines = []; { let w = 0, i = 7; while (w < 50000) { const len = 40 + (i % 90), line = []; for (let k = 0; k < len && w < 50000; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } lines.push(line.join(' ') + '.'); i += 13; } }
const every = Math.floor(lines.length / 40);
for (let n = 1; n <= 40; n += 1) lines[n * every - 1] += ' [@c-alder|p. ' + n + '].';
const TEXT = lines.join('\n');
const CARDS = [{ id: 'c-alder', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'Tide and Ledger', cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Alder, R.', 'src-year': '2019', 'src-title': 'Tide and Ledger' } }];
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const INSTRUMENT = "(() => { if (window.__tk) return true; window.__tk = true; window.__t0 = 0; document.addEventListener('keydown', () => { window.__t0 = performance.now(); }, true); return true; })()";
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__t0), 0)))";
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
let ran = 0;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 30000 });
    const VARIANTS = { drawn: '', noLine: '.md-cite-t::before{text-decoration:none!important}', border: '.md-cite-t::before{text-decoration:none!important;border-bottom:1px dotted currentColor}', abs: '.md-cite-t .md-fn-ch{display:inline!important;width:auto!important;position:absolute}', drawnAgain: '/* the same as drawn */', today: '.md-cite-t::before{content:none!important}.md-cite-t .md-fn-ch{display:inline!important;width:auto!important;-webkit-text-fill-color:currentColor!important}.md-cite .md-mark-hidden{font-size:inherit!important;opacity:1!important}' };
    await js(`window.wrizoCreateJournalPage({ id: 'ms-src', pageType: 'board', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', text: 'References', boxes: ${JSON.stringify(CARDS)} }); null`);
    for (const mode of ['drafting']) {
      const id = 'sp-' + mode;
      await js(`window.wrizoDocSettings && window.wrizoDocSettings.set('${id}', { styleGuide: 'apa' }); null`);
      await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); null`);
      await js(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); location.hash = '#/page/${id}'; null`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > 100000", { label: 'the long page', timeout: 90000 });
      await sleep(4000);
      await js(INSTRUMENT);
      await js("(() => { let s = document.getElementById('probe'); if (!s) { s = document.createElement('style'); s.id = 'probe'; document.head.appendChild(s); } s.textContent = ''; return null; })()");
      const med = {}, prof = {};
      const profiled = async (name, run) => { await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 200 }); await app.cdp('Profiler.start'); await run(); const { profile } = await app.cdp('Profiler.stop'); await app.cdp('Profiler.disable'); const byId = new Map(profile.nodes.map((n) => [n.id, n])), self = (prof[name] ||= new Map()); profile.samples.forEach((sid, i) => { const cf = byId.get(sid).callFrame; const k = `${cf.functionName || '(anon)'}@${cf.lineNumber + 1}:${cf.columnNumber + 1}`; self.set(k, (self.get(k) || 0) + (profile.timeDeltas[i] || 0)); }); };
      for (let pass = 1; pass <= 10; pass += 1) for (const [name, css] of (pass % 2 ? Object.entries(VARIANTS) : Object.entries(VARIANTS).reverse())) {
        await js(`document.getElementById('probe').textContent = ${JSON.stringify(css)}; null`);
        if (mode === 'drafting') await js(`(() => { const ed = ${LIVE}; ed.focus(); const row = ed.querySelectorAll('.wz-row')[20 * ${every} - 1]; const t = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode(); getSelection().setBaseAndExtent(t, 0, t, 0); row.scrollIntoView({ block: 'center' }); return null; })()`);
        else await js(`${LIVE}.focus(); null`);
        await sleep(900);
        const t = []; for (let i = 0; i < 60; i += 1) { await app.typeKeys('abcdefghij'[i % 10]); const dt = await js(AFTER); if (i >= 8) t.push(dt); }
        (med[name] ||= []).push(...t); ran += 1;
      }
      for (const [name, self] of Object.entries(prof)) console.log(`M50P ${name} ms per key: ${[...self.entries()].filter(([k]) => !k.startsWith('(idle)')).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, v]) => `${k} ${(v / 360000).toFixed(2)}`).join(' | ')}`);
      for (const [name, all] of Object.entries(med)) console.log(`M50S mode=${mode} ${name} keys=${all.length} median ${q(all, 0.5).toFixed(1)} ms mean ${(all.reduce((x, y) => x + y, 0) / all.length).toFixed(1)} p95 ${q(all, 0.95).toFixed(1)} ms`);
      await js("location.hash = '#/'; null"); await sleep(1500);
    }
  });
} catch (e) { console.log('M50 stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
console.log(`\nTRUST-MEASURE-CITES-50K VERIFY: ${ran === 60 ? 'PASS (60 readings)' : `FAIL - ${ran}/60 readings`}`);
process.exit(ran === 60 ? 0 : 1);
