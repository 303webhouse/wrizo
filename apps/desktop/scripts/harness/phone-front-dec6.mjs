// WHAT A PHONE SEES AT `/` WITH THE INTAKE ON (Fable, Dec 6, 4:55 am, item 7: "your (a) under 600 px only: gate on and no account, `/` shows your line and Sign In in place of the doors"). The intake's Page
// needs the desk frame, which does not draw under 1100 px; FIX gives it a Page from 600 px up, so under 600 the front is the phone's own: the line and Sign In, and no door that leads to a screen she cannot write on.
// THE REAL APP, signed out, ?intake=1 on this device, touch emulation, the splash held short.
//
//   F1  390 x 844, intake on, a device that has never signed in: the line (the phone's, in those words) and Sign In, whole on the screen at 14 px or more; Sign In is a touch target of 44 px or more; NO Start Writing,
//       Resume Writing or Create Account anywhere
//   F2  the same at 599 px wide; and at 600 px the doors are as they are today (Start Writing present, no phone front)
//   F3  intake OFF at 390: today's doors, no phone front
//   F4  signed in at 390 with the intake on: no phone front
//   F5  a device that has signed in before (its marks are here) at 390: no phone front (it goes to the sign-in form as it does today)
//   F6  Sign In by touch opens the sign-in form (an email field)
//
// Run: node apps/desktop/scripts/harness/phone-front-dec6.mjs   (Actions, or a box turn)
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const LINE = 'New to Wrizo? Start on your computer: write your first 100 words there, then sign in here.';

await withHarness(async (app) => {
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(150); } return false; };
  const phone = (w, h = 844) => app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 3, mobile: true });
  const tap = async (x, y) => { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  // open `/` at a width with a given device state, wait for the splash to be done and a front (the phone's or the doors) to be drawn
  const open = async (w, { gate = true, anon = true, owner = false } = {}) => {
    process.env.WS_ANON = anon ? '1' : '0';
    await phone(w); await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.goto('/');
    await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); ${gate ? "localStorage.setItem('wrizo-intake','1');" : ''} ${owner ? "localStorage.setItem('wz.owner','someone');" : ''} true`);
    // PARKED Dec 16 (Nick's rule, Fable 6:20 pm: the intake's switch comes off). Off is asked for with ?intake=0, which is off before and after the flip; no key at all is off only before it. Was, for both, verbatim:
    //> await app.reload();
    if (gate) await app.reload(); else { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100); await app.cdp('Page.navigate', { url: `${app.base}/?intake=0` }); await sleep(300); }
    await until("!document.querySelector('.wz-splash')", 30000);
    // a front is up when the phone's own is drawn, or the Write door is drawn solid (the doors fade in a few seconds after the splash), or the sign-in form stands
    await until("document.querySelector('.wz-phonefront, .wz-popout') || (() => { const e = document.querySelector('.wz-arrival-write'); if (!e) return false; const s = getComputedStyle(e); return s.visibility === 'visible' && parseFloat(s.opacity) > 0.95 && e.getBoundingClientRect().width > 0; })()", 40000);
    await sleep(1200);
  };
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. In SEE, was, verbatim:
  //> start: door(/^start writing$/i), resume: door(/^resume writing$/i),
  const SEE = `(() => {
    const vis = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.5 && b.width > 0 && b.height > 0; };
    const f = document.querySelector('.wz-phonefront');
    const press = f ? [...f.querySelectorAll('a, button, input')].filter(vis).map((e) => { const b = e.getBoundingClientRect(); return { text: (e.innerText || '').trim(), x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height }; }) : [];
    const lines = f ? [...f.querySelectorAll('p')].filter((p) => p.innerText.trim() === ${J(LINE)}) : [];
    const l = lines[0] ? lines[0].getBoundingClientRect() : null;
    const door = (re) => [...document.querySelectorAll('button, a')].some((e) => vis(e) && re.test((e.innerText || '').trim()));
    return { front: !!f, press, lines: lines.length, size: lines[0] ? parseFloat(getComputedStyle(lines[0]).fontSize) : 0,
      whole: !!(l && l.left >= 0 && l.right <= innerWidth && l.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth),
      start: door(/^(write|new)$/i), resume: door(/^(resume|continue)$/i), create: door(/^create account$/i), write: door(/^write$/i), vw: innerWidth };
  })()`;

  for (const w of [390, 599]) {
    await open(w);
    const r = await js(SEE);
    ok(`F1 ${w} px, intake on, never signed in: the line and Sign In, whole, 14 px or more, Sign In 44 px or more, and no door`,
      r.front && r.lines === 1 && r.whole && r.size >= 14 && r.press.length === 1 && r.press[0].text === 'Sign In' && r.press[0].h >= 44 && !r.start && !r.resume && !r.create && !r.write, r);
  }

  await open(600);
  const r600 = await js(SEE);
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> ok('F2 600 px, intake on: the doors are as today (Start Writing there), no phone front', !r600.front && r600.start, r600);
  ok('F2 600 px, intake on: the doors are as today (the first door there), no phone front', !r600.front && r600.start, r600);

  await open(390, { gate: false });
  const off = await js(SEE);
  // SUCCESSOR (FIX, Dec 16: the first-time intake is on for everyone): "intake OFF" is now a device holding the way back (wrizo-intake = 0, set in open() above; it used to be a device holding nothing). The claim is unchanged.
  ok('F3 390 px, intake OFF: today\'s doors, no phone front', !off.front && off.start, off);

  await open(390, { anon: false });
  const authed = await js(SEE);
  ok('F4 390 px, signed in, intake on: no phone front', !authed.front, authed);

  await open(390, { owner: true });
  const owned = await js(SEE);
  ok('F5 390 px, a device that has signed in before: no phone front', !owned.front, owned);

  await open(390);
  const s = await js(SEE);
  if (s.press[0]) await tap(s.press[0].x, s.press[0].y);
  const form = await until("document.querySelector('.wz-popout input[type=email], .wz-popout input.wz-field')", 8000);
  ok('F6 Sign In by touch opens the sign-in form', form, s.press);
  delete process.env.WS_ANON;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 7;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-FRONT-DEC6 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-FRONT-DEC6 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
