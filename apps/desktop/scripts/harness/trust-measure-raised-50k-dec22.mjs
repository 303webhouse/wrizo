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
    for (const mode of ['drafting', 'journal']) {
      const id = 'm50-' + mode;
      await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); null`);
      const opened = Date.now();
      await js(`location.hash = '#/page/${id}'; null`);
      await app.waitFor(`!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > 100000`, { label: 'the long page', timeout: 90000 });
      const openMs = Date.now() - opened;
      await sleep(4000);
      await js(INSTRUMENT);
      const drawn = await js(`${LIVE}.querySelectorAll('.md-fn').length`);
      const type = async (label) => { const t = []; for (let i = 0; i < 52; i += 1) { await app.typeKeys('abcdefghij'[i % 10]); const dt = await js(AFTER); if (i >= 12) t.push(dt); } console.log(`M50 mode=${mode} ${label} drawn=${drawn} open=${openMs}ms keys=${t.length} median ${q(t, 0.5).toFixed(1)} ms p95 ${q(t, 0.95).toFixed(1)} ms`); ran += 1; await sleep(1500); };
      if (mode === 'drafting') {
        const atRow = (n) => js(`(() => { const ed = ${LIVE}; ed.focus(); const row = ed.querySelectorAll('.wz-row')[${n}]; const t = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode(); getSelection().setBaseAndExtent(t, 0, t, 0); row.scrollIntoView({ block: 'center' }); return null; })()`);
        await atRow(20 * every - 1); await sleep(600); await type('paragraph with a mark');
        await atRow(20 * every); await sleep(600); await type('paragraph without one');
      } else {
        await js(`${LIVE}.focus(); null`); await sleep(600); await type('at the tip');
      }
      await js("location.hash = '#/'; null"); await sleep(1500);
    }
  });
} catch (e) { console.log('M50 stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
console.log(`\nTRUST-MEASURE-RAISED-50K VERIFY: ${ran === 3 ? 'PASS (3 readings)' : `FAIL - ${ran}/3 readings`}`);
process.exit(ran === 3 ? 0 : 1);
