// THE WAY BACK, BEFORE THE WAY IN (FIX; Fable, Dec 24, 10:25: Opens With No Signal, line 1 and the fourth of the five more). public/sw-off.js, copied over sw.js, takes the worker and everything it kept off
// the device. Tried on the phone's REAL worker (/m/sw.js) as it stands today, on the built app. The first part needs no browser.
//   H1  the server says of the workers that nothing may keep them; the pages and the hashed files keep their own rules; index.ts gives that rule to express.static
//   H2  sw-off.js lies beside sw.js for both, the two copies the same
//   W1  the real worker: registered so that its file is never taken from a cache, and it keeps files
//   W2  sw-off over sw.js, one visit: no cache, no worker, the page from the server, and it stays so at the next visit
//   W3  the real one back: registered and keeping again (the way back is not a dead end)
//   HER WORDS FIRST (Fable's question, Dec 25, 2:41 am: "when sw-off.js reloads her open windows, are the words of her last second saved first?")
//   W4  a note half typed in the phone's + sheet (held on the screen until Send): sw-off leaves that window as it is; her word stands, and the worker and its files are gone all the same
//   W5  a word typed on the phone's Write page and the window reloaded at once: the word is on the phone (Write keeps at each keystroke)
// Run (from apps/desktop): node scripts/harness/fix-way-back-dec24.mjs (a box turn, or Actions)
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const desktop = path.join(here, '..', '..');
const root = path.resolve(desktop, '..', '..');
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : '  ' + JSON.stringify(detail).slice(0, 600))); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lf = (f) => readFileSync(f, 'utf8').split('\r\n').join('\n');

// H1, H2 - the server's rule, run as written
const { transform } = createRequire(createRequire(path.join(desktop, 'package.json')).resolve('vite'))('esbuild');
const { code } = await transform(lf(path.join(root, 'apps/server/src/staticHeaders.ts')), { loader: 'ts', format: 'esm' });
const { cacheControlFor } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const said = ['dist-web/m/sw.js', 'dist-web/sw.js', 'dist-web/m/sw-off.js', 'dist-web/sw-off.js', 'dist-web\\m\\sw.js', 'dist-web/m/index.html', 'dist-web/assets/index-abc.js', 'dist-web/icon-192.png'].map(cacheControlFor);
const never = 'no-cache, no-store, must-revalidate';
const index = lf(path.join(root, 'apps/server/src/index.ts'));
ok('H1 nothing may keep the workers; the page is asked again, hashed files are kept for good; express.static is given that rule', JSON.stringify(said) === JSON.stringify([never, never, never, never, never, 'no-cache', 'public, max-age=31536000, immutable', null]) && /express\.static\(distWeb, \{\s*setHeaders:[^}]*cacheControlFor\(filePath\)/.test(index), said);
const off = lf(path.join(desktop, 'public/sw-off.js'));
ok('H2 sw-off.js lies beside the workers, the desk\'s and /m/\'s the same', off === lf(path.join(desktop, 'public/m/sw-off.js')) && off.includes('unregister()') && !off.includes("addEventListener('fetch'"));

// W - the real worker on the built app, in a copy of dist-web that this file may write in
const tmp = mkdtempSync(path.join(os.tmpdir(), 'ws-way-back-'));
const dist = path.join(tmp, 'dist-web');
cpSync(path.join(desktop, 'dist-web'), dist, { recursive: true });
const worker = path.join(dist, 'm', 'sw.js');
const real = readFileSync(worker);
const { withHarness } = await import('../runtime-verify.mjs');
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const state = () => js("(async () => ({ regs: (await navigator.serviceWorker.getRegistrations()).map((r) => [new URL(r.scope).pathname, r.updateViaCache]), caches: await Promise.all((await caches.keys()).map(async (n) => [n, (await (await caches.open(n)).keys()).length])), controlled: !!navigator.serviceWorker.controller, page: !!document.querySelector('.mc-bar') }))()");
    const until = async (test, ms = 30000) => { let s; for (let t = 0; t < ms; t += 250) { try { s = await state(); if (test(s)) return s; } catch { /* the page is reloading under us */ } await sleep(250); } return s; };
    // (the harness's server answers a folder with the desk, so the phone page is asked by name, as the other phone checks do)
    const visit = async () => { await app.cdp('Page.navigate', { url: `${app.base}/m/index.html` }); await sleep(1500); };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await visit();
    await until((s) => s.regs.length === 1 && s.caches.length > 0);
    await visit();
    const w1 = await until((s) => s.controlled && s.page && s.caches.some(([, n]) => n > 0));
    ok('W1 the real worker is in charge, its file never taken from a cache, and it keeps files', w1?.controlled && w1.regs.length === 1 && w1.regs[0][1] === 'none' && w1.caches.some(([, n]) => n > 0), w1);

    writeFileSync(worker, readFileSync(path.join(dist, 'm', 'sw-off.js')));
    await visit();
    const w2 = await until((s) => s.regs.length === 0 && s.caches.length === 0 && s.page);
    await visit(); await sleep(2500);
    const again = await until((s) => s.caches.length === 0 && s.regs.length === 0 && !s.controlled && s.page, 10000);
    ok('W2 sw-off over sw.js: no cache, no worker, the page from the server, and so it stays at the next visit', w2?.regs.length === 0 && w2.caches.length === 0 && again?.caches.length === 0 && again.regs.length === 0 && !again.controlled && again.page, { after: w2, next: again });

    writeFileSync(worker, real);
    await visit(); await sleep(1500); await visit();
    const w3 = await until((s) => s.controlled && s.caches.some(([, n]) => n > 0));
    ok('W3 the real one put back: in charge and keeping again', w3?.controlled && w3.caches.some(([, n]) => n > 0), w3);

    // she is signed in (the harness's server has no account: the phone knows whose it is from its own pointer, as with no signal)
    await js("localStorage.setItem('wrizo.mobile.account', 'u-way-back'); null");
    await visit();
    await until((s) => s.controlled && s.page);
    const there = async (sel) => { for (let t = 0; t < 20000; t += 250) { try { if (await js(`!!document.querySelector(${JSON.stringify(sel)})`)) return true; } catch { /* loading */ } await sleep(250); } return false; };
    await there('.mc-plus');
    await js("document.querySelector('.mc-plus').click(); null");
    await there('#mc-note');
    await app.setText('ballast', '#mc-note');
    await js('window.__stay = 1; null');
    writeFileSync(worker, readFileSync(path.join(dist, 'm', 'sw-off.js')));
    await js("navigator.serviceWorker.getRegistration('/m/').then((r) => r && r.update()).catch(() => {}); null");
    await until((s) => s.regs.length === 0 && s.caches.length === 0);
    await sleep(4000);
    const w4 = { ...(await state()), ...(await js("({ stay: window.__stay ?? null, word: document.querySelector('#mc-note')?.value ?? null })")) };
    ok('W4 a half typed note: sw-off takes the worker off and leaves that window as it is, her word on the screen', w4.regs.length === 0 && w4.caches.length === 0 && w4.stay === 1 && w4.word === 'ballast', w4);

    writeFileSync(worker, real);
    await visit();
    await js("location.hash = '#/write'; null");
    await there('textarea[data-write-page]');
    await app.setText('ferry', 'textarea[data-write-page]');
    await js('window.__stay = 1; location.reload(); null');
    await sleep(2500);
    await there('.mc-shell');
    const w5 = await js("({ reloaded: window.__stay === undefined, kept: Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).some((k) => localStorage.getItem(k).includes('ferry')) })");
    ok('W5 a word on the Write page, then a reload at once: it is on the phone', w5.reloaded && w5.kept, w5);
  }, { dist });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }
finally { rmSync(tmp, { recursive: true, force: true }); }

const bad = checks.filter((c) => !c).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nFIX-WAY-BACK PARKED: PASS (0 checks) — HARNESS_PARKED=1 armed; nothing parked');   // new: it falsifies no prior assertion
console.log(!bad && checks.length === 7 ? `\nFIX-WAY-BACK VERIFY: PASS (${checks.length} checks)` : `\nFIX-WAY-BACK VERIFY: FAIL - ${bad}/${checks.length} failed (of 7)`);
process.exit(!bad && checks.length === 7 ? 0 : 1);   // PARKED (before Dec 25): checks.length === 5 ... (of 5)
