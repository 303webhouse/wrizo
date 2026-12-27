// THE PHONE ONCE THE INTAKE IS ON FOR EVERYONE (Nick's standing rule, Fable Dec 16, 6:20 pm: FIX takes store/intakeGate.ts's switch off). The phone's front (Dec 6) and /m/'s line (Dec 5) come on with it. Two ends were open:
// /m/'s Sign In landed on the phone's front, which is the same line and the same button again; and the sign-in form kept "Write your first 100 words", which sends a phone to the screen the front sends it to a computer for.
// THE REAL APP, intake on, touch emulation.
//
//   P1  390, signed out, never signed in: ONE press of Sign In on /m/ reaches the sign-in form (an email field, no phone front), the mark still on the address
//   P2  that form at 390 has no way into the 100-word screen: no "Write your first 100 words"; Back and Forgot are there
//   P3  Back from that form is the phone's front: its line and Sign In
//   P4  Sign In on the phone's front opens the same form at 599: no "Write your first 100 words"
//   P5  390, a phone that signed out (it opens on the form): no "Write your first 100 words", Forgot is there
//   P6  600, the same device: "Write your first 100 words" is there, as today
//   P7  390, never signed in, /m/'s Sign In and a good sign-in: she is back on /m/
//
// Run: node apps/desktop/scripts/harness/phone-live-dec16.mjs   (Actions, or a box turn)
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(150); } return false; };
  const size = (w) => app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 844, deviceScaleFactor: 3, mobile: true });
  const tapOn = async (sel) => {
    const p = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
    if (!p) return false;
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await sleep(60);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return true;
  };
  const nav = async (path) => {
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.cdp('Page.navigate', { url: `${app.base}${path}` }); await sleep(300);
  };
  /** a device with the intake on and nobody signed in; `marks` is anything else it remembers */
  const device = async (w, marks = '') => {
    process.env.WS_ANON = '1';   // read per request by runtime-verify.mjs: /auth/me says no
    await size(w); await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await nav('/m/index.html');
    await until("document.querySelector('.mc-shell')");
    await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-intake', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); ${marks} true`);
  };
  /** waits for whichever front this device gets: the sign-in form, or the phone's own */
  const settled = async () => {
    await until("!document.querySelector('.wz-splash')");
    await until("document.querySelector('.wz-phonefront, .wz-arrival input[type=\"password\"]')", 40000);
    await sleep(1200);
  };
  const SEE = `(() => ({ front: !!document.querySelector('.wz-phonefront'), form: !!document.querySelector('.wz-arrival input[type="email"]') && !!document.querySelector('.wz-arrival input[type="password"]'),
    hundred: !!document.querySelector('.wz-popout-intake') || /first 100 words ›/i.test(document.body.innerText), back: !!document.querySelector('.wz-popout-back'), forgot: !!document.querySelector('.wz-popout-forgot'),
    line: document.body.innerText.includes('Start on your computer'), path: location.pathname, search: location.search, vw: innerWidth }))()`;

  // ---- from /m/
  await device(390);
  await nav('/m/index.html');
  await until("document.querySelector('.mc-signin a')");
  const pressed = await tapOn('.mc-signin a');
  await until("location.pathname === '/'");
  await settled();
  const p1 = await js(SEE);
  ok("P1 390: one press of Sign In on /m/ reaches the sign-in form, the mark still on the address", pressed && p1.form && !p1.front && p1.path === '/' && p1.search === '?back=m', { pressed, ...p1 });
  ok('P2 390: that form has no way into the 100-word screen; Back and Forgot are there', p1.form && !p1.hundred && p1.back && p1.forgot, p1);
  if (p1.form) { await tapOn('.wz-popout-back'); await until("document.querySelector('.wz-phonefront')", 8000); }
  const p3 = await js(SEE);
  ok("P3 390: Back from that form is the phone's front, its line and Sign In", p1.form && p3.front && p3.line && !p3.form, { from: p1, ...p3 });

  // ---- from the phone's front
  await device(599);
  await nav('/');
  await settled();
  const before = await js(SEE);
  await tapOn('.wz-phonefront-signin');
  await until("document.querySelector('.wz-arrival input[type=\"password\"]')", 8000);
  await sleep(700);
  const p4 = await js(SEE);
  ok("P4 599: Sign In on the phone's front opens the form, with no way into the 100-word screen", before.front && p4.form && !p4.hundred, { before, ...p4 });

  // ---- a device that signed out, both sides of the line
  await device(390, "localStorage.setItem('wz.signedOutHere', '1');");
  await nav('/');
  await settled();
  const p5 = await js(SEE);
  ok('P5 390, a phone that signed out: the form has no way into the 100-word screen, Forgot is there', p5.form && !p5.hundred && p5.forgot, p5);

  await device(600, "localStorage.setItem('wz.signedOutHere', '1');");
  await nav('/');
  await settled();
  const p6 = await js(SEE);
  ok('P6 600, the same device: the way into the 100-word screen is there, as today', p6.form && p6.hundred, p6);

  // ---- and home again
  await device(390);
  await nav('/m/index.html');
  await until("document.querySelector('.mc-signin a')");
  await tapOn('.mc-signin a');
  await until("location.pathname === '/'");
  await settled();
  if (!(await js(SEE)).form) { await tapOn('.wz-phonefront-signin'); await until("document.querySelector('.wz-arrival input[type=\"password\"]')", 8000); }
  await sleep(700);
  await js(`(() => { const e = document.querySelector('.wz-arrival input[type="email"]'); e.focus(); e.select(); return true; })()`);
  await app.typeKeys('tester@example.com');
  await js(`(() => { const e = document.querySelector('.wz-arrival input[type="password"]'); e.focus(); e.select(); return true; })()`);
  await app.typeKeys('a-long-enough-password');
  process.env.WS_ANON = '0';   // the session she is about to get
  await app.typeKeys('\n');
  const home = await until("location.pathname === '/m/'", 15000);
  ok("P7 390, never signed in: /m/'s Sign In and a good sign-in bring her back to /m/", home, await js(SEE));
  delete process.env.WS_ANON;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 7;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-LIVE-DEC16 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-LIVE-DEC16 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
