// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   29: await app.waitFor("!document.querySelector('.wz-splash') && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Sign out')", { label: 'Sign out', timeout: 20000 });
//   33: const signedOut = () => ev("!localStorage.getItem('wrizo-reorg-prefs') && ![...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Sign out')");
//   34: await app.click('Sign out');
//   53: ok('B1 Sign out brings the sheet with the ruled words, Cancel and Log Out; nothing is wiped yet',
//   58: await app.click('Sign out');
// TRUST, Fable, Dec 9, 4:53 pm (plan A, lines 7 and 8), in the app: on a device holding more presets than the account takes, Log Out asks first. Red first.
//
//   B1  Sign out brings the sheet: "Presets kept only on this device will be lost.", with Cancel and Log Out; nothing is wiped yet
//   B2  Cancel: she stays signed in and the presets are still there
//   B3  Log Out: the device signs out
//   B4  a device whose presets fit signs out with no sheet, as before
//   B5  writing that cannot be sent arrives while the sheet is up: "Log Out" does not take it with it
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const AT = '2026-12-09T20:00:00.000Z';
const seedPresets = (n) => `(() => { const f = { at: '${AT}', fieldAt: {} }; for (let i = 0; i < ${n}; i += 1) { f['p' + i] = { kind: 'page', name: 'Preset ' + i, made: '${AT}', sections: [], rows: [{ name: 'x'.repeat(10000), level: 0 }] }; f.fieldAt['p' + i] = '${AT}'; } localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ presets: f })); return true; })()`;
const fresh = "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null";

try {
  for (const [label, n] of [['full', 14], ['fits', 3], ['late', 14]]) {
    await withHarness(async (app) => {
      const ev = (js) => app.evalJs(js);
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/');
      await ev(fresh);
      await ev(seedPresets(n));
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Sign Out')", { label: 'Sign Out', timeout: 20000 });
      await sleep(800);
      const kept = () => ev("(() => { const r = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); return r.presets ? Object.keys(r.presets).filter((k) => k.startsWith('p')).length : 0; })()");
      const sheet = () => ev("(() => { const s = document.querySelector('.wz-logout-sheet'); return s ? { words: (s.querySelector('.wz-logout-sheet-body')?.textContent || '').trim(), buttons: [...s.querySelectorAll('button')].map((b) => b.textContent.trim()) } : null; })()");
      const signedOut = () => ev("!localStorage.getItem('wrizo-reorg-prefs') && ![...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Sign Out')");
      await app.click('Sign Out');
      if (label === 'fits') {
        await sleep(6000);
        ok('B4 a device whose presets fit signs out with no sheet', (await sheet()) === null && (await signedOut()), { sheet: await sheet() });
        return;
      }
      await app.waitFor("!!document.querySelector('.wz-logout-sheet')", { label: 'the sheet', timeout: 15000 }).catch(() => {});
      if (label === 'late') {
        // writing that cannot be sent arrives while the sheet is up: "Log Out" answers about the presets only, and must not take it
        await ev("(() => { const f = window.fetch.bind(window); window.fetch = (u, o) => (String(u).includes('/api/sync') ? Promise.reject(new Error('offline')) : f(u, o)); window.wrizoCreateJournalPage({ text: 'words not yet in the account', origin: 'loose' }); })()");
        await ev("[...document.querySelectorAll('.wz-logout-sheet button')].find((b) => b.textContent.trim() === 'Log Out')?.click(); null");
        await sleep(10000);
        const after = await sheet();
        const there = await ev("(localStorage.getItem('writer-studio-journal-entries') || '').includes('words not yet in the account')");
        ok('B5 writing not yet in the account: "Log Out" does not take it; the unsaved-writing sheet comes and she is still signed in',
          there && !!after && after.buttons.includes('Stay signed in') && !(await signedOut()), { after, there });
        return;
      }
      const s = await sheet();
      ok('B1 Sign Out brings the sheet with the ruled words, Cancel and Log Out; nothing is wiped yet',
        // SUCCESSOR (FIX, Dec 31; Fable's small windows of Dec 27: the quiet press stands left and the filled one, Cancel, right). The old line, verbatim:
//>         !!s && s.words === 'Presets kept only on this device will be lost.' && J(s.buttons) === J(['Cancel', 'Log Out']) && (await kept()) === 14, { s, kept: await kept() });
        !!s && s.words === 'Presets kept only on this device will be lost.' && J(s.buttons) === J(['Log Out', 'Cancel']) && (await kept()) === 14, { s, kept: await kept() });
      await ev("[...document.querySelectorAll('.wz-logout-sheet button')].find((b) => b.textContent.trim() === 'Cancel')?.click(); null");
      await sleep(800);
      ok('B2 Cancel: still signed in, presets still there', (await sheet()) === null && !(await signedOut()) && (await kept()) === 14, { kept: await kept() });
      await app.click('Sign Out');
      await app.waitFor("!!document.querySelector('.wz-logout-sheet')", { label: 'the sheet again', timeout: 15000 }).catch(() => {});
      await ev("[...document.querySelectorAll('.wz-logout-sheet button')].find((b) => b.textContent.trim() === 'Log Out')?.click(); null");
      await sleep(4000);
      ok('B3 Log Out: the device signs out', (await signedOut()) && (await sheet()) === null);
    });
  }
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nPREFS-TOO-BIG-APP VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
