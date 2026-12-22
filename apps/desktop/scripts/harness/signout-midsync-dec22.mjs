// TRUST, Dec 22 (the `mobile-shell` sign-out trace; Fable, Dec 21 and Dec 22, 12:05 pm): SIGN OUT WHILE A SYNC IS UNDER WAY.
// `mobile-shell`'s three sign-out lines went red in two full pairs and passed alone. The cause, held here without a long shard: sign-out's "last push" is `syncOnce()`, which returns at once when a
// sync is already running; the unsent records are then counted straight away, and she is refused ("not saved yet") for words that were a moment from saved. On a slow machine, or a slow connection,
// the sync that started with the page is still running when she presses Sign Out.
//
// The sync is held at `fetch`, so the timing is the check's and not the machine's. A: a sync under way with one unsent Page: Sign Out waits for it, sends, and signs her out.
// B and C are what must not change: a sync that FAILS still refuses the sign-out, and a sync that NEVER answers still ends at the sheet inside the cap. Signing out past unsaved words is never the mend.
// Run (from apps/desktop): node scripts/harness/signout-midsync-dec22.mjs   (a box turn, or GitHub Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 14;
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
    await app.freshSprint();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'");
    // the sync, in the check's hands: held (no answer until released), failing (503), or passed through; `sent` is every record id a push that was ANSWERED carried
    await js(`(() => {
      const real = window.fetch.bind(window);
      const s = window.__sync = { hold: false, fail: false, waiting: [], sent: [] };
      window.fetch = async (u, o) => {
        if (!String(u).includes('/api/sync')) return real(u, o);
        if (s.hold) await new Promise((r) => s.waiting.push(r));
        if (s.fail) return new Response('{}', { status: 503 });
        const res = await real(u, o);
        if (res.ok) for (const rows of Object.values(JSON.parse(o?.body || '{}').push || {})) for (const row of rows || []) s.sent.push(row.id);
        return res;
      };
      return true;
    })()`);
    const release = () => js('window.__sync.hold = false; window.__sync.waiting.splice(0).forEach((r) => r()); true');
    const unsent = (id) => js(`(localStorage.getItem('writer-studio-dirty-v1') || '').includes(${JSON.stringify(id)})`);
    const signedOut = () => js("localStorage.getItem('wz.signedOutHere') === '1'");
    const sheet = "document.querySelector('.wz-logout-sheet')";
    const signOut = "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Sign Out')";
    const pressSignOut = async () => {
      await until(`${signOut} || document.querySelector('[aria-label="Desk menu"]')`);
      if (!(await js(`!!(${signOut})`))) await js(`document.querySelector('[aria-label="Desk menu"]').click()`);
      if (!(await until(signOut))) return false;
      await js(`(${signOut}).click()`);
      return true;
    };
    const stay = async () => { await js(`document.querySelector('.wz-logout-sheet button.wz-primary')?.click()`); await until(`!${sheet}`); };
    // a sync is made to start and is held; then one Page is written, which that run did not carry
    const syncUnderWay = async (id, words) => {
      await js('window.__sync.hold = true; true');
      for (let i = 0; i < 20 && !(await js('window.__sync.waiting.length')); i += 1) { await js("window.dispatchEvent(new Event('online')); true"); await sleep(250); }
      await js(`window.wrizoCreateJournalPage({ id: ${JSON.stringify(id)}, text: ${JSON.stringify(words)}, origin: 'loose', source: 'page' }); true`);
      return (await js('window.__sync.waiting.length')) > 0 && (await unsent(id));
    };
    await sleep(1500);   // the start-up sync is done

    // ---- B: the sync fails ----
    await js('window.__sync.fail = true; true');
    await js("window.wrizoCreateJournalPage({ id: 'b-failing', text: 'words with no way out', origin: 'loose', source: 'page' }); true");
    ok('B0 a Page is unsent and the sync fails', await unsent('b-failing'));
    ok('B1 Sign Out is pressed', await pressSignOut());
    ok('B2 a failing sync still refuses the sign-out: the sheet is up', await until(sheet, 15000));
    ok('B3 she is still signed in and the Page is still unsent', !(await signedOut()) && (await unsent('b-failing')));
    await stay();
    await js('window.__sync.fail = false; true');
    await js("window.dispatchEvent(new Event('online')); true");
    await until("!(localStorage.getItem('writer-studio-dirty-v1') || '').includes('b-failing')");

    // ---- C: the sync never answers ----
    ok('C0 a sync is under way and a Page is unsent', await syncUnderWay('c-stalled', 'words behind a sync that never answers'));
    ok('C1 Sign Out is pressed', await pressSignOut());
    ok('C2 a sync that never answers still ends at the sheet, inside the cap', await until(sheet, 15000));
    ok('C3 she is still signed in and the Page is still unsent', !(await signedOut()) && (await unsent('c-stalled')));
    await stay();
    await release();
    await js("window.dispatchEvent(new Event('online')); true");
    await until("!(localStorage.getItem('writer-studio-dirty-v1') || '').includes('c-stalled')");
    await sleep(800);

    // ---- A: a sync under way that answers a moment later (the fault) ----
    ok('A0 a sync is under way and a Page is unsent', await syncUnderWay('a-midsync', 'words written while a sync was running'));
    ok('A1 Sign Out is pressed', await pressSignOut());
    await sleep(900);
    ok('A2 while that sync still runs she is not refused: no sheet', !(await js(`!!(${sheet})`)), await js(`(${sheet})?.innerText || ''`));
    await release();
    ok('A3 when it answers, she is signed out', await until("localStorage.getItem('wz.signedOutHere') === '1'", 15000));
    ok('A4 the unsent Page reached the account before this device was cleared', await js("window.__sync.sent.includes('a-midsync')"), await js('JSON.stringify(window.__sync.sent)'));
    ok('A5 nothing of it is left on the device', !(await unsent('a-midsync')) && !(await js("(localStorage.getItem('writer-studio-journal-entries') || '').includes('a-midsync')")));
  });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
}

const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nSIGNOUT-MIDSYNC-DEC22 VERIFY: PASS (${checks.length} checks)`
  : `\nSIGNOUT-MIDSYNC-DEC22 VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
