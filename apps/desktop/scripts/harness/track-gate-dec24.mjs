// TRACK CHANGES' SPEED GATE (TRUST; Fable, Dec 24: "a Page of 50,000 words with 2,000 changes types as one with none (Arbor, Enter and a letter): that is the gate, and it is measured before it is named").
// One Page, typed in its middle, with Track Changes off and then on with some 2,000 changes, in turn twice on one machine: from each key to the frame after it, and the middle time of each kind. Also how long
// the comparing takes at a pause. Run (from apps/desktop, after build:web): node scripts/harness/track-gate-dec24.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 3;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const WORDS = 'the tide was low and Maren waited on the quay while no boat came in from the north all that long night'.split(' ');
const para = (i) => Array.from({ length: 80 }, (_, k) => WORDS[(i * 7 + k * 3) % WORDS.length]).join(' ') + ' ' + i + '.';
const PAGE = Array.from({ length: 625 }, (_, i) => para(i)).join('\n');
// the kept copy: three or four words of each paragraph as they were before
const WAS = PAGE.split('\n').map((line) => { const w = line.split(' '); for (const at of [5, 27, 49]) w[at] = 'once'; if (Number(w[w.length - 1].replace('.', '')) % 5 === 0) w.splice(63, 1); return w.join(' '); }).join('\n');
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? Math.round(s[Math.floor(s.length / 2)] * 10) / 10 : null; };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const soft = async (expr, timeout = 60000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoPatchEntry === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`window.wrizoCreateJournalPage(${J({ id: 'gate', text: PAGE, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', pageType: 'manuscript' })}); window.wrizoFlushNow(); window.wrizoTheme.set('plateau'); localStorage.setItem('wrizo-mode-page-gate', 'drafting'); null`);
    const times = { off: { letter: [], enter: [] }, on: { letter: [], enter: [] } };
    let changes = 0;
    for (const turn of ['off', 'on', 'off', 'on']) {
      await js("location.hash = '#/'; null"); await app.reload(); await app.waitFor("typeof window.wrizoPatchEntry === 'function'", { label: 'the desk', timeout: 30000 }); await sleep(600);
      const settings = turn === 'on' ? { margins: 'normal', lineSpacing: 1.5, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, track: { at: '2026-12-24', words: WAS } } : null;
      await js(`window.wrizoPatchEntry('gate', ${J({ text: PAGE, ...(settings ? { pageSettings: settings } : { pageSettings: undefined }) })}); window.wrizoFlushNow(); location.hash = '#/page/gate'; null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 30000 });
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')");
      if (turn === 'on') await soft("!!document.querySelector('[data-track-signs] [data-sign]')", 30000);
      await sleep(2500);
      // the caret at the end of a paragraph in the middle of the Page
      await js("(() => { const ed = document.querySelector('.forward-only-editor'); const rows = ed.querySelectorAll('.wz-row'); const row = rows[312]; row.scrollIntoView({ block: 'center' }); const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let last = null; for (let n = walk.nextNode(); n; n = walk.nextNode()) last = n; ed.focus({ preventScroll: true }); const r = document.createRange(); r.setStart(last, last.textContent.length); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      await sleep(1500);
      await js("window.__k = []; let at = 0; document.addEventListener('keydown', () => { at = performance.now(); }, true); document.addEventListener('keyup', () => {}, true); window.__mark = () => { requestAnimationFrame(() => setTimeout(() => { window.__k.push(performance.now() - at); }, 0)); }; document.addEventListener('keydown', () => window.__mark(), false); null");
      for (const ch of 'and then the harbor bell rang once more') { await app.typeKeys(ch); await sleep(90); }
      const letters = await js('window.__k.splice(0)');
      for (let i = 0; i < 9; i += 1) { await app.typeKeys('\n'); await sleep(140); await app.typeKeys('x'); await sleep(90); await js('window.__k.pop(); null'); }
      const enters = await js('window.__k.splice(0)');
      times[turn].letter.push(...letters.slice(3));
      times[turn].enter.push(...enters);
      if (turn === 'on') changes = await js("(() => { window.dispatchEvent(new CustomEvent('wz-track-refresh')); return document.querySelectorAll('[data-track-signs] [data-sign]').length; })()");
    }
    const off = { letter: median(times.off.letter), enter: median(times.off.enter) }, on = { letter: median(times.on.letter), enter: median(times.on.enter) };
    console.log('TRACK-GATE middle times in ms: off ' + J(off) + ' on ' + J(on) + ' signs in sight ' + changes + ' samples ' + J([times.on.letter.length, times.on.enter.length]));
    ok('G1 with 2,000 changes a letter lands as fast as with none', on.letter !== null && on.letter <= off.letter + 4, [off, on]);
    ok('G2 and Enter too', on.enter !== null && on.enter <= off.enter + 6, [off, on]);
    ok('G3 the signs are there, and only those in sight', changes > 0 && changes < 600, changes);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nTRACK-GATE VERIFY: PASS (${checks.length} checks)` : `\nTRACK-GATE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
