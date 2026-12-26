// WHAT SHE WROTE GOES WHEN SHE LEAVES (TRUST's second walk; Fable, Dec 25, 5:31 pm: "the laptop shut in the middle of a sentence and the desktop opened"). The walk found the words still on the laptop: they
// waited for the next send, which a hidden window never makes, so the desktop did not have them, she wrote on there, and the paragraph came back twice.
//
//   H1  she types and the window is hidden at once: the words are sent within three seconds
//   H2  hidden with nothing unsent: nothing is sent
//   H3  (L122; Fable, Dec 25, 6:12 pm: a real lid may freeze the browser before it has answered) her words are in the FIRST request made from the hidden window, and it is sent keepalive, so it arrives
//       even if the page does not live to hear the answer
//   H4  a send too big for keepalive (a browser refuses past 64 KB) goes all the same, without it
//
// Run (from apps/desktop, a box turn, or Actions): node scripts/harness/sent-when-hidden-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 4;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const HIDE = "Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); null";
const SHOW = "Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); null";
const SENT = "(window.__sent || []).map((b) => (b.match(/HIDDENWORDS/) ? 'words' : (/\"journalEntries\":\\[\\{/.test(b) ? 'push' : 'pull')))";

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await js("window.wrizoCreateJournalPage({ id: 'sh', source: 'page', origin: 'loose', text: 'Before.' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-sh', 'drafting'); location.hash = '#/page/sh'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 25000 });
    // the first send goes, then the window is asked what it sends from here on
    await js("window.dispatchEvent(new Event('online')); null"); await sleep(4000);
    await js("(() => { window.__sent = []; window.__how = []; const f = window.fetch.bind(window); window.fetch = (u, o) => { if (String((u && u.url) || u).includes('/api/sync')) window.__sent.push(String((o && o.body) || '')); window.__how.push(!!(o && o.keepalive)); return f(u, o); }; return true; })()");
    await js("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
    await app.type(' HIDDENWORDS and we should');
    await sleep(300);
    await js(HIDE); await sleep(3000);
    const one = await js(SENT);
    ok('H1 typed and hidden at once: the words are sent within three seconds', one.includes('words'), one);
    const first = [one[0] ?? null, await js('window.__how[0] ?? null')];
    ok('H3 her words are in the first request from the hidden window, and it is sent keepalive', first[0] === 'words' && first[1] === true, first);
    await js(SHOW); await sleep(4000);
    await js('window.__sent = []; null');
    await js(HIDE); await sleep(3000);
    const two = await js(SENT);
    ok('H2 hidden with nothing unsent: nothing is sent', two.length === 0, two);
    await js(SHOW); await sleep(4000);
    await js("(() => { const e = window.wrizoCreateJournalPage({ id: 'big', source: 'page', origin: 'loose', text: 'BIGPAGE ' + 'ferry '.repeat(15000) + ' HIDDENWORDS' }); window.wrizoFlushNow(); window.__sent = []; window.__how = []; return !!e; })()");
    await js(HIDE); await sleep(4000);
    const big = await js("window.__sent.map((b, i) => ({ size: b.length, words: b.includes('BIGPAGE'), keepalive: window.__how[i] }))");
    ok('H4 a send too big for keepalive goes all the same, without it', big.some((b) => b.words && b.size > 65536 && b.keepalive === false), big);
  }, {});
} catch (e) { ok('RUN', false, String((e && e.message) || e).slice(0, 300)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `SENT-WHEN-HIDDEN-DEC25 VERIFY: PASS (${EXPECTED} checks)` : `SENT-WHEN-HIDDEN-DEC25 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
