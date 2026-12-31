// TRUST: THE SIGNER, "CONTINUE WITH WRIZO" FROM SOMEBODY NOT YET SIGNED IN (identity draft 1, signed Nov 4: "Signing in from Read ... goes to Write's sign-in page and returns"; the ten-line plan of Dec 30, line 4).
// The server sends her to /?back=read (signerSignIn.ts) and keeps the ask itself; once she is signed in the app sends her to /oauth/resume, which finishes it. Only this one value, and only to that one address.
//
//   R1  /?back=read opens the sign-in box, on a device that never signed out
//   R2  a refused sign-in stays on the form, with the mark kept for the next try
//   R3  a good sign-in goes to /oauth/resume, and nowhere else
//   R4  making an account there goes to /oauth/resume too
//
// The server's half is scripts/signer-signin-pg.mjs (apps/server). Run: node apps/desktop/scripts/harness/signer-signin-return.mjs   (Actions, or a box turn)
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await withHarness(async (app) => {
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 9000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
  const nav = async (path) => {
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.cdp('Page.navigate', { url: `${app.base}${path}` }); await sleep(250);
  };
  const where = () => js('({ path: location.pathname, search: location.search, hash: location.hash })');
  /** a device where nobody is signed in, and nobody ever signed out */
  const nobody = async () => {
    process.env.WS_ANON = '1';   // read per request by runtime-verify.mjs: /auth/me says no
    await nav('/m/index.html');
    await until("document.querySelector('.mc-shell')");
    await js("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); true");
  };
  const form = () => until("document.querySelector('.wz-arrival input[type=\"email\"]') && document.querySelector('.wz-arrival input[type=\"password\"]')");
  const type = async (selector, text) => { await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.focus(); e.select(); return true; })()`); await app.typeKeys(text); };
  const signIn = async () => {
    await type('.wz-arrival input[type="email"]', 'tester@example.com');
    await type('.wz-arrival input[type="password"]', 'a-long-enough-password');
    await app.typeKeys('\n');
  };

  await app.emulateDpr(1, 1366, 768);

  await nobody();
  await nav('/?back=read');
  const up = await form();
  const at = await where();
  ok('R1 /?back=read opens the sign-in box, on a device that never signed out', up && at.path === '/' && at.search === '?back=read', { up, ...at });

  await js(`(() => { const real = window.fetch.bind(window); window.__refuse = true; window.__logins = 0; window.fetch = (u, o) => { if (String(u).includes('/auth/login') && window.__refuse) { window.__logins += 1; return Promise.resolve(new Response(JSON.stringify({ error: 'Wrong email or password' }), { status: 401, headers: { 'content-type': 'application/json' } })); } return real(u, o); }; return true; })()`);
  await signIn();
  const asked = await until('window.__logins === 1');
  await sleep(900);
  const refused = await js("({ path: location.pathname, search: location.search, form: !!document.querySelector('.wz-arrival input[type=\"password\"]'), error: !!document.querySelector('.wz-error') })");
  ok('R2 a refused sign-in stays on the form, with the mark kept', asked && refused.path === '/' && refused.search === '?back=read' && refused.form && refused.error, { asked, ...refused });

  await js('window.__refuse = false; true');
  process.env.WS_ANON = '0';   // the session she is about to get
  await signIn();
  const went = await until("location.pathname === '/oauth/resume'");
  await sleep(600);
  const after = await where();
  ok('R3 a good sign-in goes to /oauth/resume, and nowhere else', went && after.path === '/oauth/resume' && after.search === '', { went, ...after });

  // making an account, on the direct account face (?intake=0: the intake's own road ends at the same place)
  await nobody();
  await nav('/?back=read&intake=0');
  await form();
  await js("document.querySelector('.wz-popout-switch').click(); true");
  const face = await until("document.querySelector('.wz-arrival input[name=\"new-password\"]')");
  await js(`(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => { if (String(u).includes('/auth/register')) return Promise.resolve(new Response(JSON.stringify({ id: 'new-writer', email: 'new@example.com', name: null }), { status: 201, headers: { 'content-type': 'application/json' } })); return real(u, o); }; return true; })()`);
  if (face) {
    await type('.wz-arrival input[name="email"]', 'new@example.com');
    await type('.wz-arrival input[name="new-password"]', 'a-long-enough-password');
    await js("document.querySelector('.wz-adult-box').click(); true");
    process.env.WS_ANON = '0';
    await js("document.querySelector('.wz-arrival input[name=\"new-password\"]').form.requestSubmit(); true");
  }
  const made = await until("location.pathname === '/oauth/resume'");
  ok('R4 making an account there goes to /oauth/resume too', face && made, { face, made, ...(await where()) });
  delete process.env.WS_ANON;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 4;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nSIGNER-SIGNIN-RETURN VERIFY: PASS (${checks.length} checks)` : `\nSIGNER-SIGNIN-RETURN VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
