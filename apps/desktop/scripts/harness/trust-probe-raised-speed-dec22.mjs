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
    const VARIANTS = {
      asBuilt: '',
      noNumber: '.md-fn-n::before{content:none!important}',
      noTop: '.md-fn-n{vertical-align:baseline!important}',
      noBlock: '.md-fn-ch{display:inline!important;font-size:0!important}',
      letter: '.md-fn-ch{display:inline!important;width:auto!important;letter-spacing:-.33em}.md-fn-n::before{letter-spacing:normal}',
      absolute: '.md-fn-ch{display:inline!important;width:auto!important;position:absolute}',
      noWrapRule: '.md-fn{white-space:inherit!important}',
      asPlain: '.md-fn-n::before{content:none!important}.md-fn-ch{display:inline!important;width:auto!important;-webkit-text-fill-color:currentColor!important}.md-fn-n{font-size:inherit!important;vertical-align:baseline!important}.md-fn .md-mark-hidden{font-size:inherit!important;opacity:1!important}.md-fn{white-space:inherit!important}',
    };
    await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'sp', text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-sp', 'journal'); window.wrizoFlushNow(); null`);
    await js("location.hash = '#/page/sp'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > 100000", { label: 'the long page', timeout: 90000 });
    await sleep(4000);
    await js(INSTRUMENT);
    await js("(() => { const s = document.createElement('style'); s.id = 'probe'; document.head.appendChild(s); return null; })()");
    for (let pass = 1; pass <= 2; pass += 1) for (const [name, css] of Object.entries(VARIANTS)) {
      await js(`document.getElementById('probe').textContent = ${JSON.stringify(css)}; ${LIVE}.focus(); null`);
      await sleep(900);
      const t = []; for (let i = 0; i < 40; i += 1) { await app.typeKeys('abcdefghij'[i % 10]); const dt = await js(AFTER); if (i >= 8) t.push(dt); }
      const boxed = await js(`(() => { const m = ${LIVE}.querySelector('.md-fn:not(.md-fn-def)'); return m ? +m.getBoundingClientRect().width.toFixed(1) : -1; })()`);
      console.log(`M50S pass=${pass} ${name} markWidth=${boxed} median ${q(t, 0.5).toFixed(1)} ms p95 ${q(t, 0.95).toFixed(1)} ms`); ran += 1;
    }
  });
} catch (e) { console.log('M50 stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
console.log(`\nTRUST-PROBE-RAISED-SPEED VERIFY: ${ran === 16 ? 'PASS (16 readings)' : `FAIL - ${ran}/16 readings`}`);
process.exit(ran === 16 ? 0 : 1);
