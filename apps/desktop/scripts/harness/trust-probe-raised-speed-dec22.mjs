// TRUST: A 50,000-WORD PAGE WITH 40 NOTES, KEY BY KEY (Fable, Dec 22, 6:45 pm: the raised numbers' box turn; on a runner tonight, as CHAT 1 runs no PC leg). A MEASUREMENT: run it on the build before and after, and compare.
// Draft: letters typed at the start of a paragraph that ends in a note mark, and of one that does not. Free Write: letters at the tip. Each key read from keydown to the frame after it.
// Run: on Actions (harness.yml, files=trust-measure-raised-50k-dec22.mjs). Not a box turn locally.
// the app as a writer has it: the harness's older defaults turn the reorganised screens off, and then no mark is drawn
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const lines = []; { let w = 0, i = 7; while (w < 50000) { const len = 40 + (i % 90), line = []; for (let k = 0; k < len && w < 50000; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } lines.push(line.join(' ') + '.'); i += 13; } }
const every = Math.floor(lines.length / 40), notes = [];
for (let n = 1; n <= 40; n += 1) { lines[n * every - 1] += `[^${n}]`; notes.push(`[^${n}]: A note about the line above, number ${n}.`); }
const TEXT = lines.join('\n') + '\n\n' + notes.join('\n');
// the same page with the marks written as plain words: what this machine costs with nothing to draw
const PLAIN = TEXT.split('[^').join('(').split(']').join(')');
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
    const VARIANTS = { drawn: '', glued: ".md-fn::before{content:\"\\2060\"}.md-fn::after{content:\"\\2060\"}.md-fn-n::before{content:attr(data-n) \"\\2060\"!important}", today: ".md-fn-n::before{content:none!important}.md-fn-ch{display:inline!important;width:auto!important;-webkit-text-fill-color:currentColor!important}.md-fn-n{font-size:inherit!important;vertical-align:baseline!important}.md-fn .md-mark-hidden{font-size:inherit!important;opacity:1!important}" };
    for (const mode of ['drafting', 'journal']) {
      const id = 'sp-' + mode;
      await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); null`);
      await js(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); location.hash = '#/page/${id}'; null`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > 100000", { label: 'the long page', timeout: 90000 });
      await sleep(4000);
      await js(INSTRUMENT);
      await js("(() => { let s = document.getElementById('probe'); if (!s) { s = document.createElement('style'); s.id = 'probe'; document.head.appendChild(s); } s.textContent = ''; return null; })()");
      const med = {};
      for (let pass = 1; pass <= 6; pass += 1) for (const [name, css] of (pass % 2 ? Object.entries(VARIANTS) : Object.entries(VARIANTS).reverse())) {
        await js(`document.getElementById('probe').textContent = ${JSON.stringify(css)}; null`);
        if (mode === 'drafting') await js(`(() => { const ed = ${LIVE}; ed.focus(); const row = ed.querySelectorAll('.wz-row')[20 * ${every} - 1]; const t = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode(); getSelection().setBaseAndExtent(t, 0, t, 0); row.scrollIntoView({ block: 'center' }); return null; })()`);
        else await js(`${LIVE}.focus(); null`);
        await sleep(900);
        const t = []; for (let i = 0; i < 60; i += 1) { await app.typeKeys('abcdefghij'[i % 10]); const dt = await js(AFTER); if (i >= 8) t.push(dt); }
        (med[name] ||= []).push(...t); ran += 1;
      }
      for (const [name, all] of Object.entries(med)) console.log(`M50S mode=${mode} ${name} keys=${all.length} median ${q(all, 0.5).toFixed(1)} ms mean ${(all.reduce((x, y) => x + y, 0) / all.length).toFixed(1)} p95 ${q(all, 0.95).toFixed(1)} ms`);
      await js("location.hash = '#/'; null"); await sleep(1500);
    }
    // Nomad: where does a line end fall beside a mark, with the number drawn and with today's plain characters?
    const MIX = Array.from({ length: 300 }, (_, i) => ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff', 'ggggggg'][i % 7] + (i % 3 ? '' : '.') + '[^1]' + (i % 4 === 1 ? ',' : i % 4 === 2 ? 'x' : '')).join(' ') + '\n\n[^1]: A note.';
    await js("localStorage.setItem('wrizo-nomad-tour-seen', '1'); null");
    await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'brk2', text: MIX, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-brk2', 'drafting'); window.wrizoFlushNow(); null`);
    for (const [w, h] of [[1366, 768], [2560, 1250]]) for (const theme of ['plateau', 'machina', 'flux', 'nomad']) for (const [name, css] of Object.entries(VARIANTS)) {
      await app.emulateDpr(1, w, h); await js(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await js("location.hash = '#/page/brk2'; null"); await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
      await js(`(() => { const s = document.createElement('style'); s.id = 'probe'; s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); return null; })()`);
      await sleep(1500);
      const r = await js(`(() => { const ed = ${LIVE}; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), texts = []; let t; while ((t = w.nextNode())) texts.push(t); const R = document.createRange(); const box = (n, i) => { R.setStart(n, i); R.setEnd(n, i + 1); return R.getBoundingClientRect(); }; const out = []; let parted = 0; for (const m of ed.querySelectorAll('.md-fn:not(.md-fn-def)')) { const inside = texts.filter((x) => m.contains(x)); let p = texts.indexOf(inside[0]) - 1; while (p >= 0 && !texts[p].data.length) p -= 1; const a = box(texts[p], texts[p].data.length - 1); const own = m.querySelector('.md-fn-n').getBoundingClientRect(); if (Math.abs(a.top - own.top) > a.height * 0.9) out.push(JSON.stringify(texts[p].data.slice(-9)) + ' | ' + JSON.stringify((texts[texts.indexOf(inside[inside.length - 1]) + 1] || { data: '' }).data.slice(0, 5))); const q2 = texts[texts.indexOf(inside[inside.length - 1]) + 1]; if (q2 && /^[,x]/.test(q2.data) && Math.abs(box(q2, 0).top - a.top) > a.height * 0.9) parted += 1; } const s = getComputedStyle(ed.querySelector('.wz-row') || ed); return { parted, n: out.length, at: out.slice(0, 4), face: s.fontFamily.slice(0, 40), wrap: [s.whiteSpace, s.textWrap || '', s.overflowWrap, s.wordBreak, s.hyphens].join('/') }; })()`);
      console.log(`M50B ${theme} ${w} ${name} starts=${r.n} parted=${r.parted} ${r.at.slice(0, 2).join(' ; ')}`); ran += 1;
    }
  });
} catch (e) { console.log('M50 stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
console.log(`\nTRUST-PROBE-RAISED-SPEED VERIFY: ${ran === 60 ? 'PASS (60 readings)' : `FAIL - ${ran}/60 readings`}`);
process.exit(ran === 60 ? 0 : 1);
