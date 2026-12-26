// A NARROW WINDOW SHOWS ALL HER WORDS (MOBILE-B; the L120 walk on a phone and a narrow window, Dec 25). Between 901 and 1099 px two old side panels, neither of which does anything, lay over a third
// of every line of hers, and the window scrolled sideways at every width under 1100. N1-N3: her line stands clear and nothing scrolls sideways, at 1099, 1000 and 901. N4-N5: at 800 and 480 nothing
// scrolls sideways either. N6: from 1100 up the desk is as it was.
// Run (from apps/desktop, after build:web): node scripts/harness/narrow-window-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1000, 700);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const line = 'I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him, and the last name I said was the Marigold.';
      window.wrizoCreateJournalPage({ id: 's1', text: ['The log of the keeper', line, line, line].join('\\n'), createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);

    const at = async (w, h) => {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(500);
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);
      // points along every drawn piece of her words: what stands there is her page, or something over it
      return ev(`(() => {
        const e = document.querySelector('.forward-only-editor'); if (!e) return null;
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, covered = 0, seen = 0, by = '';
        while ((n = walk.nextNode())) { const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) { if (b.width < 8 || b.top < 0 || b.bottom > innerHeight) continue; for (const x of [b.left + 3, b.left + b.width / 2, b.right - 3]) { seen += 1; const h = document.elementFromPoint(x, b.top + b.height / 2); if (!h || !(e === h || e.contains(h))) { covered += 1; by = by || (h ? h.tagName + '.' + String(h.getAttribute('class')).slice(0, 40) : 'off the window'); } } } }
        const p = e.getBoundingClientRect();
        return { seen, covered, by, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, words: [Math.round(p.left), Math.round(p.right)], win: innerWidth, desk: !!document.querySelector('.desk-frame') };
      })()`);
    };

    for (const [n, w] of [[1, 1099], [2, 1000], [3, 901]]) {
      const got = await at(w, 700);
      ok(`N${n} at ${w} every part of her lines is in sight and the window does not scroll sideways`, !!got && got.seen > 12 && got.covered === 0 && got.sideways <= 1 && got.words[0] >= 0 && got.words[1] <= w, got);
    }
    for (const [n, w, h] of [[4, 800, 900], [5, 480, 800]]) {
      const got = await at(w, h);
      ok(`N${n} at ${w} the same`, !!got && got.seen > 12 && got.covered === 0 && got.sideways <= 1 && got.words[1] <= w, got);
    }
    const desk = await at(1366, 768);
    ok('N6 at 1366 the desk stands as it did', !!desk && desk.desk === true && desk.covered === 0 && desk.sideways <= 1, desk);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nNARROW-WINDOW-DEC25 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
