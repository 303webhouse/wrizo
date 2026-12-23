// TRUST: WHAT COSTS L106 A FRAME (CHAT 1, Dec 23, 6:36 am). Long pages with NO notes on them: Free Write and Draft, a letter, Enter and a space, keydown to the frame after. A MEASUREMENT: the same file on
// each build, compared. Run: on Actions. Not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0, i = 7; while (w < n) { const len = 40 + (i % 90), line = []; for (let k = 0; k < len && w < n; k += 1) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w += 1; } out.push(line.join(' ') + '.'); i += 13; } return out.join('\n'); };
const q = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const INSTRUMENT = "(() => { if (window.__tk) return true; window.__tk = true; document.addEventListener('keydown', () => { window.__t0 = performance.now(); }, true); return true; })()";
const AFTER = "new Promise((res) => requestAnimationFrame(() => setTimeout(() => res(performance.now() - window.__t0), 0)))";
let ran = 0;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1400, 900);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seam', timeout: 30000 });
    let n = 0;
    for (let pass = 1; pass <= 3; pass += 1) for (const words of [20000, 50000]) for (const mode of ['journal', 'drafting']) {
      n += 1; const id = `l6-${n}`;
      await js(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text: pageOf(words), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
      await js(`location.hash = '#/page/${id}'; null`);
      await app.waitFor(`!!document.querySelector('.forward-only-editor') && document.querySelector('.forward-only-editor').textContent.length > ${words * 3}`, { label: 'the page', timeout: 90000 });
      await sleep(3500);
      await js(INSTRUMENT);
      await js("(() => { const ed = [...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure')); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
      await sleep(600);
      const got = { letter: [], enter: [], space: [] };
      const one = async (kind, ch, keep) => { await app.typeKeys(ch); const dt = await js(AFTER); if (keep) got[kind].push(dt); };
      for (let i = 0; i < 10; i += 1) await one('letter', 'a', false);
      for (let i = 0; i < 30; i += 1) await one('letter', 'xyzabcdefg'[i % 10], true);
      for (let i = 0; i < 20; i += 1) { await one('space', ' ', true); await one('letter', 'm', false); await one('letter', 'n', false); }
      for (let i = 0; i < 12; i += 1) { await one('enter', '\n', true); await one('letter', 'o', false); await one('letter', 'p', false); }
      console.log(`L6M pass=${pass} words=${words} mode=${mode} letter=${q(got.letter).toFixed(1)} enter=${q(got.enter).toFixed(1)} space=${q(got.space).toFixed(1)}`); ran += 1;
      await js("location.hash = '#/'; null"); await sleep(1000);
    }
  });
} catch (e) { console.log('L6M stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e))); }
console.log(`\nTRUST-MEASURE-L106 VERIFY: ${ran === 12 ? 'PASS (12 readings)' : `FAIL - ${ran}/12 readings`}`);
process.exit(ran === 12 ? 0 : 1);
