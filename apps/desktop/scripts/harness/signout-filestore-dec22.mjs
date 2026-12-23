// TRUST, Dec 22 (the `mobile-shell` sign-out trace, its cause): SIGN OUT WHILE THE DEVICE'S FILE STORE NEVER ANSWERS.
// Caught on a runner: sign-out saved her words, pushed them, asked the file store (IndexedDB) what was still waiting to upload, and never got an answer. No sheet; "Signing out…" for as long as the page stood;
// she stayed signed in, and the phone's waiting note was sent afterwards. Every other wait in the sign-out has a limit; this read had none, and neither had the store's part after the wipe.
//
// The store is made silent by the check, so the timing is not the machine's. A: silent from the start: she is still signed out. B (unchanged rule): a file that cannot go still stops her with the sheet.
// C: she then chooses to sign out anyway and the store has gone silent: the screen still reaches the door.
// Run (from apps/desktop): node scripts/harness/signout-filestore-dec22.mjs   (a box turn, or GitHub Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail = '') => {
  checks.push({ name, pass: !!pass, detail });
  console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass ? '' : ' | ' + String(detail).slice(0, 200))); // eslint-disable-line no-console
};

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* between two screens */ } await sleep(100); }
      return false;
    };
    const signOut = "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Sign Out')";
    const pressSignOut = async () => {
      await until(`${signOut} || document.querySelector('[aria-label="Desk menu"]')`);
      if (!(await js(`!!(${signOut})`))) await js(`document.querySelector('[aria-label="Desk menu"]')?.click()`);
      if (!(await until(signOut))) return false;
      await js(`(${signOut}).click()`);
      return true;
    };
    const flagged = "localStorage.getItem('wz.signedOutHere') === '1'";
    const door = "!document.body.innerText.includes('Signing out') && [...document.querySelectorAll('button, a')].some((b) => /^(sign|log) in$/i.test(b.textContent.trim()))";
    const onScreen = () => js('document.body.innerText.slice(0, 160)');
    // the file store, made silent: a request that never settles, as the runner's did
    const silence = () => js("(() => { window.__realOpen ||= indexedDB.open.bind(indexedDB); indexedDB.open = (name, v) => (name === 'wrizo-files' ? {} : window.__realOpen(name, v)); return true; })()");

    await app.freshSprint();
    await sleep(1500);
    ok('P0 she is signed in and on a writing page', await until(`${signOut} || document.querySelector('[aria-label="Desk menu"]')`) && !(await js(flagged)));

    // ---- A: silent from the start ----
    await silence();
    ok('A1 Sign Out is pressed', await pressSignOut());
    ok('A2 with a file store that never answers she is still signed out', await until(flagged, 16000), await onScreen());
    ok('A3 and the screen reaches the door: nothing still says Signing out', await until(door, 8000), await onScreen());

    // ---- B: the rule that must not change: a file that cannot go stops her ----
    await js("localStorage.removeItem('wz.signedOutHere'); true");
    await app.reload();
    await sleep(1500);
    await js("(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u).includes('/api/file/') ? Promise.reject(new Error('no network')) : real(u, o)); return true; })()");
    const left = await js("(async () => { const me = await (await fetch('/auth/me', { credentials: 'include' })).json(); return await new Promise((res) => { const req = indexedDB.open('wrizo-files', 1); req.onupgradeneeded = () => req.result.createObjectStore('waiting', { keyPath: 'id' }); req.onsuccess = () => { const db = req.result; const tx = db.transaction('waiting', 'readwrite'); tx.objectStore('waiting').put({ id: 'waitingfile01', user: String(me.id), name: 'harbour.png', type: 'image/png', blob: new Blob(['x'], { type: 'image/png' }), at: Date.now() }); tx.oncomplete = () => { db.close(); res(true); }; }; }); })()");
    ok('B0 a file of hers is waiting on the device and cannot go', left === true, String(left));
    const sheet = "document.querySelector('.wz-logout-sheet')";
    ok('B1 it still stops the sign-out: the sheet is up', (await pressSignOut()) && (await until(sheet, 20000)), await onScreen());
    ok('B2 she is still signed in', !(await js(flagged)));

    // ---- C: she signs out anyway, and the store has gone silent ----
    await silence();
    await js("document.querySelector('.wz-logout-sheet .wz-logout-anyway')?.click(); true");
    await until("document.querySelector('.wz-logout-confirm')");
    await js("document.querySelector('.wz-logout-confirm')?.click(); true");
    ok('C1 "sign out anyway" signs her out though the store has stopped answering', await until(flagged, 16000), await onScreen());
    ok('C2 and the screen reaches the door', await until(door, 16000), await onScreen());
  });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
}

const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nSIGNOUT-FILESTORE-DEC22 VERIFY: PASS (${checks.length} checks)`
  : `\nSIGNOUT-FILESTORE-DEC22 VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
