// CREATING AN ACCOUNT DOES NOT ASK FOR HER 100 WORDS AGAIN (Fable, Dec 5, 4:46 pm: "creating an account resets the device's flag, so she is gated again on her next Write. Mend it, red first").
// Real app, the real doors and the real sign-up form, every press with a real pointer; Arbor, night. Signed out at boot (WS_ANON=1); /auth/register answers.
//   R1  signed out: Write, the chooser, 100 words open the menus; Create Account: she lands on her own words with no chooser and no gate (green before the mend too)
//   R2  her next Write, now signed in, has no gate (the red: before the mend the gate stood again)
//   R3  a device whose first run was done but holds no writing (what a sign-out leaves): a new account there still gets the gate
//   R4  a device that has written nothing: a new account gets the gate
//   R5  a writer who left after 20 words (first run not done): she lands on them, and her next Write still gates
// Run: node scripts/harness/register-first-run-dec5.mjs (from apps/desktop; Actions or the box)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => `w${i + 1}`).join(' ');

const WRITE = '.arbor2-front-doors .arbor2-door.wz-arrival-write';
const CREATE = 'button.arbor2-door-create';
const FORM = '.wz-popout[data-popout="account"]';

const STATE = `(() => ({
  hash: location.hash, theme: document.documentElement.getAttribute('data-theme'),
  chooser: !!document.querySelector('[data-theme-chooser]'), banner: document.querySelector('.hb1-gate-instruction')?.textContent || null,
  veil: document.querySelectorAll(".hb1-veil[data-veiled='true']").length, done: localStorage.getItem('wrizo-first-run-complete'),
  page: document.querySelector('.forward-only-editor')?.textContent || '', stored: (localStorage.getItem('writer-studio-journal-entries') || ''),
}))()`;

async function scenario(label, body) {
  try {
    process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads Create Account from the front door after a signed-out Page: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
    await withHarness(async (app) => {
      const ev = (js) => app.evalJs(js);
      const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout });
      const S = () => ev(STATE);
      // a control is pressed only once it can be seen and reached by a real pointer
      const press = async (sel) => {
        const at = `(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), s = getComputedStyle(e);
          const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
          return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
        await wait(`!!(${at})`, `a pointer can reach ${sel}`);
        const p = await ev(at);
        await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y);
      };
      const fill = async (sel, text) => { await press(sel); await app.type(text); };
      const onPage = async () => { await wait("/^#\\/page\\//.test(location.hash) && !!document.querySelector('.forward-only-editor')", 'a page'); await sleep(1200); };
      const home = async () => { await ev("location.hash = '#/'; true"); await wait(`!!document.querySelector(${J(WRITE)})`, 'the front door'); await sleep(600); };
      const boot = async (seed = '') => {
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); ${seed} true`);
        await app.reload();
        await wait("!document.querySelector('.wz-splash')", 'the splash gone');
        await sleep(600);
      };
      const writeDoor = async () => { await press(WRITE); await onPage(); };
      const chooseArbor = async () => { await press('[data-theme-chooser] [data-pick-theme="plateau"]'); await wait("!document.querySelector('[data-theme-chooser]')", 'the chooser gone'); await sleep(800); };
      const type = async (text) => { await press('.forward-only-editor'); await app.typeKeys(text); await sleep(900); };
      const createAccount = async () => {
        await press(CREATE);
        await wait(`!!document.querySelector(${J(`${FORM} input[name="email"]`)})`, 'the sign-up form');
        await sleep(500);
        await fill(`${FORM} .wz-fieldcol input:nth-child(1)`, 'Tester');
        await fill(`${FORM} input[name="email"]`, 'tester@example.com');
        await fill(`${FORM} input[name="new-password"]`, 'harness-pass-1');
        await fill(`${FORM} .wz-fieldcol input:nth-child(4)`, 'harness-invite');
        await press(`${FORM} .wz-adult-box`);
        await press(`${FORM} button[type="submit"]`);
        await onPage();
      };
      await body({ app, ev, S, boot, writeDoor, chooseArbor, type, home, createAccount });
      const worn = await app.roomsWorn();
      const theme = (await S()).theme;
      ok(`${label} wore Arbor, by night`, theme === 'plateau' && worn.includes('plateau:night') && !worn.includes('plateau:day'), J({ theme, worn }));
    }, { room: 'night' });
  } catch (e) {
    console.log('HARNESS ERROR', (e && e.stack) || e);
    ok(`${label} ran to its end`, false, String((e && e.message) || e).slice(0, 300));
  }
}

await scenario('R1/R2', async ({ S, boot, writeDoor, chooseArbor, type, home, createAccount }) => {
  await boot();
  await writeDoor();
  await chooseArbor();
  await type(words(99) + ' last ');
  const wrote = await S();
  ok('R1 signed out, her 100 words open the menus and the first run is done', !wrote.banner && wrote.veil === 0 && wrote.done === '1' && /w99 last/.test(wrote.page), J({ ...wrote, stored: wrote.stored.length }));
  await home();
  await createAccount();
  const landed = await S();
  ok('R1 after Create Account she is on her own words, with no chooser and no gate', /w99 last/.test(landed.page) && !landed.chooser && !landed.banner && landed.veil === 0, J({ ...landed, stored: landed.stored.length }));
  await home();
  await writeDoor();
  const next = await S();
  ok('R2 her next Write, signed in, does not ask for the 100 words again: no gate, no veil, no chooser, and the first run still done', next.page === '' && !next.chooser && !next.banner && next.veil === 0 && next.done === '1', J({ ...next, stored: next.stored.length }));
});

await scenario('R3', async ({ S, boot, chooseArbor, createAccount }) => {
  await boot("localStorage.setItem('wrizo-first-run-complete', '1');");
  const before = await S();
  ok('R3 the device: first run done, no writing', before.done === '1' && !/"text":"[^"]/.test(before.stored), J({ done: before.done, stored: before.stored.slice(0, 200) }));
  await createAccount();
  await chooseArbor();
  const a = await S();
  ok('R3 a new account there still gets the 100-word gate', /100 words/.test(a.banner || '') && a.veil > 0 && a.done !== '1', J({ ...a, stored: a.stored.length }));
});

await scenario('R4', async ({ S, boot, chooseArbor, createAccount }) => {
  await boot();
  await createAccount();
  await chooseArbor();
  const a = await S();
  ok('R4 on a device that has written nothing, a new account gets the gate', /100 words/.test(a.banner || '') && a.veil > 0 && a.done !== '1', J({ ...a, stored: a.stored.length }));
});

await scenario('R5', async ({ S, boot, writeDoor, chooseArbor, type, home, createAccount }) => {
  await boot();
  await writeDoor();
  await chooseArbor();
  await type(words(20) + ' ');
  await home();
  await createAccount();
  const landed = await S();
  ok('R5 who left after 20 words lands on them', /w20/.test(landed.page) && landed.done !== '1', J({ ...landed, stored: landed.stored.length }));
  await home();
  await writeDoor();
  const next = await S();
  ok('R5 and her next Write still gates: the first run was never done', /100 words/.test(next.banner || '') && next.veil > 0, J({ ...next, stored: next.stored.length }));
});

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nREGISTER-FIRST-RUN-DEC5 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nREGISTER-FIRST-RUN-DEC5 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nREGISTER-FIRST-RUN-DEC5 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
