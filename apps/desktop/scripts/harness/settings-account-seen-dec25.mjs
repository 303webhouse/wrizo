// WHAT YOUR ACCOUNT HOLDS IS SEEN WHEN SHE OPENS IT (TRUST's walk, Dec 25: in Arbor at 1366 x 768 a press on "Your Account", at the foot of Settings, showed nothing but the arrow turning: its rows opened
// under the panel's edge). Read live at 1366 x 768 in Arbor, Machina and Flux.
//
//   A1  after the press, the first row and Sign Out stand on screen, each pressable where it is drawn
//   A2  the Page has not moved
//   A3  shut and opened again, the same
//
// Run (from apps/desktop, a box turn, or Actions): node scripts/harness/settings-account-seen-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ACCOUNT_FOLD: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const THEMES = ['plateau', 'machina', 'flux'];
const EXPECTED = THEMES.length * 3;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const PAGE = "(() => { const p = document.querySelector('.mode-pagecol'); if (!p) return '-'; const r = p.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); })()";
const SEEN = `(() => { const a = document.querySelector('[data-account]'); if (!a) return null;
  const at = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + Math.min(40, r.width / 2), r.top + r.height / 2); return r.height > 1 && r.top >= 0 && r.bottom <= innerHeight && !!t && (t === e || e.contains(t)); };
  const rows = [...a.querySelectorAll('button, a')]; const out = rows.find((x) => /^(sign|log) out$/i.test(x.textContent.trim()));
  return { first: at(rows[0]), out: at(out), words: rows.map((x) => x.textContent.trim()).slice(0, 8), h: Math.round(a.getBoundingClientRect().height) }; })()`;

for (const theme of THEMES) {
  const tag = `[${theme}]`;
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      const press = async (sel) => {
        const at = await js(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
        if (!at) return false;
        await app.mouseMove(at[0] - 20, at[1] - 10); await app.mouseMove(at[0], at[1]); await sleep(500); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); await sleep(1100);
        return true;
      };
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await js(`window.wrizoTheme.set(${J(theme)}); window.wrizoCreateJournalPage({ id: 'p1', source: 'page', origin: 'loose', text: 'The tide went out.' }); window.wrizoFlushNow(); location.hash = '#/page/p1'; null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail] [data-category=\"settings\"]') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 30000 });
      await sleep(900);
      const before = await js(PAGE);
      await press('[data-reorg-rail] [data-category="settings"]');
      await press('[data-account-fold]');
      const seen = await js(SEEN);
      ok(`A1 ${tag} after the press, the first row and Sign Out stand on screen`, !!seen && seen.first && seen.out, seen);
      ok(`A2 ${tag} the Page has not moved`, (await js(PAGE)) === before, [before, await js(PAGE)]);
      await press('[data-account-fold]');
      await press('[data-account-fold]');
      const again = await js(SEEN);
      ok(`A3 ${tag} shut and opened again, the same`, !!again && again.first && again.out, again);
    }, {});
  } catch (e) { ok(`RUN ${tag}`, false, String((e && e.message) || e).slice(0, 300)); }
}
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `SETTINGS-ACCOUNT-SEEN-DEC25 VERIFY: PASS (${EXPECTED} checks)` : `SETTINGS-ACCOUNT-SEEN-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
