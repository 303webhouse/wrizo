// THE TOP ROW AT 683 (MOBILE-B; Fable, Dec 26, 2:42 am). "A name keeps at least 120 px: before it is cut shorter, the mark steps aside, then BOARDS keeps only its arrow", and nothing stands past the end
// of the bar. In the four looks. From 1100 the row is as it was.
// Run (from apps/desktop, after build:web): node scripts/harness/one-app-top-683.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 10;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

const PROBE = `(() => {
  const bar = document.querySelector('.chrome-top.sprint-nav') || document.querySelector('.sprint-nav');
  if (!bar) return null;
  const b = bar.getBoundingClientRect();
  const all = [...document.querySelectorAll('.reorg-top .desk-mode-tab, .reorg-top .page-plan-door:not([data-top-strut]), .reorg-top-right button:not([data-top-strut]), .reorg-top-notes, .reorg-top-search')].filter((e) => e.getBoundingClientRect().width > 1);
  const n = document.querySelector('.reorg-top-names [data-top-name="doc"] .reorg-top-name-btn') || document.querySelector('.reorg-top-names [data-top-name="doc"]');
  // the mark as it stands on the desk: Machina's nameplate, or the brand mark
  const marks = [...document.querySelectorAll('.machina2-nameplate, .brand-mark')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && s.visibility !== 'hidden' && s.display !== 'none'; });
  const under = !!n && marks.some((m) => { const a = m.getBoundingClientRect(), r = n.getBoundingClientRect(); return a.left < r.right && r.left < a.right && a.top < r.bottom && r.top < a.bottom; });
  const door = [...document.querySelectorAll('.page-plan-door')].find((e) => !e.hasAttribute('data-top-strut'));
  return { controls: all.length, past: all.filter((e) => e.getBoundingClientRect().right > b.right + 0.5).map((e) => String(e.getAttribute('class')).slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().right)), bar: Math.round(b.right),
    name: n ? Math.round(n.getBoundingClientRect().width) : 0, whole: !!n && n.scrollWidth <= n.clientWidth + 1, mark: marks.length > 0, under,
    door: door ? Math.round(door.getBoundingClientRect().width) : 0, doorSays: door ? (door.textContent || '').trim().length > 2 : false };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1366, 800);
    await app.goto('/');
    for (const [n, theme] of [[1, 'machina'], [2, 'plateau'], [3, 'flux'], [4, 'nomad']]) {
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 's1', text: 'The log of the keeper of the north light\\nNight one.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      const at = async (w, h) => {
        await app.emulateDpr(1, w, h);
        await ev("location.hash = '#/'; null"); await sleep(500);
        await ev("location.hash = '#/page/s1'; null");
        await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
        await sleep(1600);
        return ev(PROBE);
      };
      const small = await at(683, 700);
      ok(`T${n}a ${theme} at 683: the Page's name has 120 px or stands whole, no mark lies over it, and BOARDS still says what it opens`, !!small && small.name > 0 && (small.name >= 120 || small.whole) && !small.under && small.doorSays, small);
      ok(`T${n}b ${theme} at 683: every control ends inside the bar`, !!small && small.controls >= 6 && small.past.length === 0, small);
    }
    await ev("localStorage.setItem('wrizo-theme','machina'); null"); await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 's2', text: 'The log of the keeper of the north light\\nNight one.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-s2', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    const wide = async (w, h) => { await app.emulateDpr(1, w, h); await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/s2'; null"); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000); await sleep(1600); return ev(PROBE); };
    let p = await wide(1366, 768);
    ok('W1 at 1366 the mark stands and BOARDS keeps its word', !!p && p.mark && p.door > 40, p);
    await wide(683, 700); p = await wide(1280, 768);
    ok('W2 narrowed and widened again, the mark and the word are back', !!p && p.mark && p.door > 40, p);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nONE-APP-TOP-683 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
