// AFTER SIGN IN FROM /m/ SHE IS BACK ON /m/ (Fable, Dec 5, 6:10 pm: "after Sign In from `/m/` nothing brings her back to `/m/`): yes, mend it now, red first, its own small tip").
// The companion signed out has one button, Sign In, which goes to the desk's front door. The mend is a mark in that link's address (?back=m): saved nowhere.
//
//   S1  /m/ signed out: one Sign In, and its address carries the mark
//   S2  pressing it reaches the desk's front door with the mark still on the address
//   S3  a refused sign-in stays on the form, on the desk, with the mark kept for the next try
//   S4  a good sign-in lands on /m/, and the signed-out flag is gone (the companion treats a flagged device as signed out)
//   S5  without the mark a sign-in goes where it always did: into the desk
//   S6  any other value of the mark is ignored: nothing sends her anywhere it names
//
// The device signed out before (wz.signedOutHere), so the front door opens straight on the sign-in form. The test double answers /m/ itself with the desk's page; the live server answers it with the companion.
// Run: node apps/desktop/scripts/harness/phone-signin-return-dec5.mjs   (Actions, or a box turn)
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 9000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
  const nav = async (path) => {
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.cdp('Page.navigate', { url: `${app.base}${path}` }); await sleep(250);
  };
  const where = () => js('({ path: location.pathname, search: location.search, hash: location.hash })');
  /** a device that signed out, with nobody signed in */
  const signedOut = async () => {
    process.env.WS_ANON = '1';   // read per request by runtime-verify.mjs: /auth/me says no
    await nav('/m/index.html');
    await until("document.querySelector('.mc-shell')");
    await js("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wz.signedOutHere', '1'); true");
  };
  const form = () => until("document.querySelector('.wz-arrival input[type=\"email\"]') && document.querySelector('.wz-arrival input[type=\"password\"]')");
  /** types the two fields and presses Enter, which submits the form as a person's Enter does */
  const signIn = async () => {
    await js(`(() => { const e = document.querySelector('.wz-arrival input[type="email"]'); e.focus(); e.select(); return true; })()`);
    await app.typeKeys('tester@example.com');
    await js(`(() => { const e = document.querySelector('.wz-arrival input[type="password"]'); e.focus(); e.select(); return true; })()`);
    await app.typeKeys('a-long-enough-password');
    await app.typeKeys('\n');
  };

  await app.emulateDpr(1, 390, 844);

  // ---- from the companion
  await signedOut();
  await nav('/m/index.html');
  await until("document.querySelector('.mc-signin a')");
  const link = await js("(() => { const a = document.querySelector('.mc-signin a'); return { n: document.querySelectorAll('.mc-signin a, .mc-signin button').length, words: a.innerText.trim(), href: a.getAttribute('href') }; })()");
  ok('S1 /m/ signed out: one Sign In, and its address carries the mark', link.n === 1 && link.words === 'Sign In' && link.href === '/?back=m', link);

  const box = await js("(() => { const r = document.querySelector('.mc-signin a').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  await app.mouseDown(box.x, box.y); await app.mouseUp(box.x, box.y);
  const reached = await form();
  const at = await where();
  ok("S2 pressing it reaches the desk's front door with the mark still on the address", reached && at.path === '/' && at.search === '?back=m', { reached, ...at });

  await js(`(() => { const real = window.fetch.bind(window); window.__refuse = true; window.__logins = 0; window.fetch = (u, o) => { if (String(u).includes('/auth/login') && window.__refuse) { window.__logins += 1; return Promise.resolve(new Response(JSON.stringify({ error: 'Wrong email or password' }), { status: 401, headers: { 'content-type': 'application/json' } })); } return real(u, o); }; return true; })()`);
  await signIn();
  const asked = await until('window.__logins === 1');
  await sleep(900);
  const refused = await js("({ path: location.pathname, search: location.search, form: !!document.querySelector('.wz-arrival input[type=\"password\"]'), error: !!document.querySelector('.wz-error') })");
  ok('S3 a refused sign-in stays on the form, on the desk, with the mark kept', asked && refused.path === '/' && refused.search === '?back=m' && refused.form && refused.error, { asked, ...refused });

  await js('window.__refuse = false; true');
  process.env.WS_ANON = '0';   // the session she is about to get
  await signIn();
  const back = await until("location.pathname === '/m/'");
  await sleep(600);
  const after = await js("({ path: location.pathname, search: location.search, flag: localStorage.getItem('wz.signedOutHere') })");
  ok('S4 a good sign-in lands on /m/, and the signed-out flag is gone', back && after.path === '/m/' && after.search === '' && after.flag === null, { back, ...after });

  // ---- without the mark, and with another value of it
  for (const [name, path, label] of [
    ['S5 without the mark a sign-in goes where it always did: into the desk', '/', ''],
    ['S6 any other value of the mark is ignored: she goes into the desk', '/?back=https%3A%2F%2Fexample.com', '?back=https%3A%2F%2Fexample.com'],
  ]) {
    await signedOut();
    await nav(path);
    const up = await form();
    process.env.WS_ANON = '0';
    await signIn();
    const left = await until("/^#\\/(page|project)\\b/.test(location.hash)");
    await sleep(900);
    const now = await where();
    ok(name, up && left && now.path === '/' && now.search === label, { up, left, ...now });
  }
  delete process.env.WS_ANON;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 6;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-SIGNIN-RETURN-DEC5 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-SIGNIN-RETURN-DEC5 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
