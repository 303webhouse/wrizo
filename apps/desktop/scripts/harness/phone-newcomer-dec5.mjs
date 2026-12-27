// WHAT SOMEONE NEW SEES ON THE PHONE (Fable, Dec 5, 5:59 pm, and the go of 6:10 pm: "signed out, `/m/` shows Sign In and "New to Wrizo? Start on your computer: write your first 100 words there, then sign in here.""),
// shipping when the intake is switched on: behind store/intakeGate.ts (INTAKE_GATE, `?intake=1` or the device's wrizo-intake key; Fable, Dec 5, 8:55 pm). The phone at 390x844.
//
//   N-<theme>  intake on, signed out, wearing Arbor, Flux or Machina (read back from <html data-dress>): the line, once, in those words, under Sign In, whole on the screen at 14 px or more; Sign In stays the one thing to press
//   N-OFF      intake off (today's device), signed out: the line is nowhere, and Sign In is still the one thing to press
//   N-IN       intake on, signed in: the line is nowhere
//   N-AWAY     intake on, no signal, on a phone that knows whose it is: the line is nowhere
//
// Run: node apps/desktop/scripts/harness/phone-newcomer-dec5.mjs   (Actions, or a box turn)
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ON = "localStorage.setItem('wrizo-intake', '1');";   // the intake switched on for this device (store/intakeGate.ts)
const LINE = 'New to Wrizo? Start on your computer: write your first 100 words there, then sign in here.';
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 9000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
  const open = async (query = '') => {
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.cdp('Page.navigate', { url: `${app.base}/m/index.html${query}` }); await sleep(250);
    await until("document.querySelector('.mc-signin, .mc-bar')"); await sleep(500);
  };
  const said = () => js(`document.body.innerText.includes(${J('Start on your computer')})`);

  await app.emulateDpr(1, 390, 844);
  process.env.WS_ANON = '1';   // read per request by runtime-verify.mjs: /auth/me says no
  await open();
  for (const [id, T] of THEMES) {
    await js(`localStorage.clear(); ${ON} localStorage.setItem('wrizo-theme', ${J(id)}); true`);
    await open();
    const r = await js(`(() => {
      const m = document.querySelector('.mc-signin'); if (!m) return null;
      const press = [...m.querySelectorAll('a, button, input')];
      const lines = [...m.querySelectorAll('p')].filter((p) => p.innerText.trim() === ${J(LINE)});
      const b = press[0]?.getBoundingClientRect(); const l = lines[0]?.getBoundingClientRect();
      return { dress: document.documentElement.getAttribute('data-dress'), press: press.map((e) => e.innerText.trim()), lines: lines.length,
        under: !!(b && l && l.top >= b.bottom), whole: !!(l && l.left >= 0 && l.right <= innerWidth && l.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth),
        size: lines[0] ? parseFloat(getComputedStyle(lines[0]).fontSize) : 0 };
    })()`);
    ok(`N-${T} intake on, signed out: the line under Sign In, whole on the screen, and Sign In the one thing to press`,
      !!r && r.dress === id && r.press.length === 1 && r.press[0] === 'Sign In' && r.lines === 1 && r.under && r.whole && r.size >= 14, r);
  }

  // the intake off: today's phone, nothing new on it
  await js("localStorage.clear(); localStorage.setItem('wrizo-theme', 'plateau'); true");
  // PARKED Dec 16 (Nick's rule, Fable 6:20 pm: the intake's switch comes off). Off is asked for with ?intake=0, off before and after the flip. Was, verbatim:
  //> await open();
  await open('?intake=0');
  const offIn = await js("(() => { const m = document.querySelector('.mc-signin'); return m ? [...m.querySelectorAll('a, button, input')].map((e) => e.innerText.trim()) : null; })()");
  ok('N-OFF intake off, signed out: the line is nowhere, and Sign In the one thing to press', !(await said()) && Array.isArray(offIn) && offIn.length === 1 && offIn[0] === 'Sign In', { offIn });

  process.env.WS_ANON = '0';
  await js("localStorage.clear(); " + ON + " true");
  await open();
  const inBar = await until("document.querySelector('.mc-bar')");
  ok('N-IN intake on, signed in: the line is nowhere', inBar && !(await said()), { inBar });

  // no signal: /auth/me never gets through, from the page's first script on; the phone keeps whose it is
  await js("localStorage.clear(); " + ON + " localStorage.setItem('wrizo.mobile.account', 'test-user'); true");
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u).includes('/auth/me') ? Promise.reject(new TypeError('no signal')) : real(u, o)); })();" });
  await open();
  const awayBar = await until("document.querySelector('.mc-bar')");
  ok('N-AWAY intake on, no signal, on a phone that knows whose it is: the line is nowhere', awayBar && !(await said()), { awayBar });
  delete process.env.WS_ANON;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 6;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-NEWCOMER-DEC5 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-NEWCOMER-DEC5 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
