// ONE SET OF WORDS IN SETTINGS (FIX; Fable, Dec 25, 12:31: "Goal, Progress Bars, Use the Theme's Progress Tracker", in every look; the approved notice keeps its own words).
//   W1  Settings' Page Defaults says "Progress Bars"; its Session says "Goal" and "Use the Theme's Progress Tracker"; no "Quota", no second name for them
//   W2  and in Flux "Timer", "Progress" and "Progress Style", as the other looks say (Fable, 2:08)
// Machina, Arbor, Flux, Nomad. Run: node scripts/harness/fix-one-words-dec25.mjs   (the Actions harness, or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const TRACKER = "Use the Theme's Progress Tracker";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js("window.wrizoCreateJournalPage({ id: 'ow-a', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true }); window.wrizoFlushNow(); null");
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-mode-page-ow-a', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ow-a'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      await js("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); null"); await sleep(900);
      await js("document.querySelector('.wz-cascade-panel [data-defaults-fold]')?.click(); null"); await sleep(250);
      await js("document.querySelector('.wz-cascade-panel [data-session-fold]')?.click(); null"); await sleep(400);
      const got = await js("(() => { const t = (e) => (e ? e.textContent.replace(/\\s+/g, ' ').trim() : null); const a = document.querySelector('[data-reorg-default=\"progress\"] .wz-reorg-default-label'); const rows = [...document.querySelectorAll('[data-session-row] .wz-reorg-default-label')].map(t); const panel = t(document.querySelector('.wz-cascade-panel')); return { bars: t(a), rows, stray: /Quota|Show the meter|(theme|skin).s meter/i.test(panel || '') }; })()");
      ok(`W1 [${theme}] Settings says "Progress Bars", "Goal" and "${TRACKER}"; no "Quota", no second name for them`, got.bars === 'Progress Bars' && got.rows.includes('Goal') && got.rows.includes(TRACKER) && !got.stray, got);
      if (theme === 'flux') ok(`W2 [${theme}] its Session says "Timer", "Progress" and "Progress Style": no "Clock", no "Load", no "Meter style"`, got.rows.includes('Timer') && got.rows.includes('Progress') && got.rows.includes('Progress Style') && !got.rows.some((r) => /^(Clock|Load|Meter style)$/i.test(r)), got.rows);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 5;
console.log(!fails && count === EXPECTED ? `\nFIX-ONE-WORDS VERIFY: PASS (${count} checks)` : `\nFIX-ONE-WORDS VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
