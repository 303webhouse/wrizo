// THE FIRST SCREEN'S CORNER (FIX; the walk with no mouse; Fable, Dec 25, 3:54: "while the first drawing stands, the bars under it take no keyboard").
//   A1  on the first screen every corner control is out of the keyboard's reach exactly where the drawing covers it (and nowhere it can be seen and pressed)
//   A2  Tab there never lands on a covered control
//   A3  on a Page the corner is hers again
// Signed in; Machina, Arbor, Flux, Nomad at 1366, and Machina at 390. Run: node scripts/harness/fix-arrival-bars-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const CORNER = "[...document.querySelectorAll('[data-corner-inline] button, .chrome-fade > button, .chrome-fade .wz-fullscreen-toggle')].filter((b, i, all) => all.indexOf(b) === i && b.getClientRects().length && !b.closest('[data-rail-more-menu]')).map((b) => { const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), r.top + r.height / 2); return { name: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 20), covered: !(hit && (b.contains(hit) || hit.closest?.('.chrome-fade') === b.closest('.chrome-fade'))), inert: !!b.closest('[inert]') }; })";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const at = async (theme, w, h, hash) => {
      await app.emulateDpr(1, w, h);
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); location.hash = ${J(hash)}; null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'the screen', timeout: 30000 }).catch(() => {});
      await sleep(2500);
    };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js("window.wrizoCreateJournalPage({ id: 'ab-a', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true }); window.wrizoFlushNow(); null");
    for (const [theme, w, h] of [['machina', 1366, 768], ['plateau', 1366, 768], ['flux', 1366, 768], ['nomad', 1366, 768], ['machina', 390, 844]]) {
      const T = `[${theme} ${w}]`;
      await at(theme, w, h, '#/');
      const seen = await js(CORNER);
      ok(`A1 ${T} each corner control is out of reach exactly where the drawing covers it`, Array.isArray(seen) && seen.every((b) => b.covered === b.inert), seen);
      const landed = [];
      for (let i = 0; i < 14; i += 1) {
        await app.key('Tab'); await sleep(120);
        landed.push(await js("(() => { const e = document.activeElement; if (!e || e === document.body) return null; const b = e.closest('.chrome-fade'); if (!b) return null; const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return hit && (e.contains(hit) || hit.closest?.('.chrome-fade') === b) ? null : (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20); })()"));
      }
      ok(`A2 ${T} Tab never lands on a covered corner control`, landed.every((x) => x === null), landed.filter(Boolean));
      await at(theme, w, h, '#/page/ab-a');
      // (her chrome fades out of reach while she writes, by its own rule: the reading is taken at rest, of the corner's own controls)
      await app.mouseMove(w - 40, 10); await sleep(900);
      const onPage = await js("[...document.querySelectorAll('.wz-fullscreen-toggle, .gh-corner-glyph')].filter((b) => b.getClientRects().length && b.closest('[inert]') && !b.closest('[data-rail-more-menu]')).map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 20) + ' in ' + String(b.closest('[inert]').className).slice(0, 30))");
      ok(`A3 ${T} on a Page the corner's own controls are in reach`, onPage.length === 0, onPage);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 15;
console.log(!fails && count === EXPECTED ? `\nFIX-ARRIVAL-BARS VERIFY: PASS (${count} checks)` : `\nFIX-ARRIVAL-BARS VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
