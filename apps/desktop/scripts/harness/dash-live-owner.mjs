// TRUST: THE OWNER'S PAGE, LIVE (Fable, Dec 30, 4:52 pm). NOMAD's screens (nomad-owner-*.mjs prove them) with what going live adds. Real presses at 1366 x 768; the page's fetch is stood in for /api/owner/*, so nothing is sent anywhere.
//   G1  with no switch in the address, #/owner asks the server once; "Not found" sends her to the front door and nothing is drawn
//   G4  a visitor who is not signed in gets the app's own "Not authenticated": the front door, never the code box
//   G5  the code box is up and her sign-in has ended: a press of Open sends her to the front door, not "That code didn't work"
//   G2  the account lookup is off (its sentence has no yes): Support and Access shows the record across the width and no box to type an address in
//   G3  CONTROL: an answer that does not say the lookup is off draws the box
//   T1  the dark mode switch Nick asked for (Dec 11): an icon that names itself, on the code box and on the open page; a press turns the page dark and back, and asks the server nothing
//   T2  the choice stays in this browser after a reload; with no choice the page follows the device
// Run (on Actions; on the box only with a grant):  node scripts/harness/dash-live-owner.mjs
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);
const LIGHT = 'rgb(243, 243, 240)';
const DARK = 'rgb(26, 29, 33)';

const STUB = (screen) => `(() => {
  window.__own = { calls: [], screen: ${J(screen)} };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    window.__own.calls.push(url);
    const a = window.__own.screen;
    // one answer for the screen under test; This Week, which the door opens first, has nothing counted yet
    const which = url.split('/api/owner/screen/')[1];
    if (a.status === 200 && which && which !== 'support') return new Response('null', { status: 200, headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify(a.body), { status: a.status, headers: { 'Content-Type': 'application/json' } });
  };
  return true;
})()`;

const RECORD = { opened: [{ at: '2027-01-18T16:04:09Z', who: 'owner', screen: 'sign_in' }] };
const calls = (app) => read(app, 'window.__own.calls.slice()');
const door = (app) => read(app, `(() => { const d = document.querySelector('[data-owner-door]'); if (!d) return null;
  const b = d.querySelector('[data-owner-tone]'); const r = b ? b.getBoundingClientRect() : null;
  const log = d.querySelector('.od-log'); const tile = log ? log.closest('.od-tile') : null; const grid = d.querySelector('.od-grid');
  return { state: d.getAttribute('data-owner-door'), ground: getComputedStyle(d).backgroundColor,
    tone: b ? { name: b.getAttribute('aria-label'), tip: b.getAttribute('title'), words: b.textContent.trim(), seen: r.width >= 24 && r.height >= 24 && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) } : null,
    box: !!d.querySelector('input[data-owner-email]'), wide: !!tile && !!grid && Math.abs(tile.getBoundingClientRect().width - grid.getBoundingClientRect().width) < 2 }; })()`);
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1500); };
const press = async (app, sel) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(600);
  return true;
};
const fresh = async (app, screen, { keep = false } = {}) => {
  await app.goto('/');
  if (!keep) await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: 'the app', timeout: 30000 });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB(screen));
  await sleep(1200);
};
const openSupport = async (app) => { await go(app, '#/owner'); await press(app, '[data-owner-go="support"]'); await sleep(900); };

async function scenario(app) {
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'light' }]);
  // G1
  await fresh(app, { status: 404, body: { error: 'Not found' } });
  await go(app, '#/owner');
  const g1 = await door(app);
  const c1 = await calls(app);
  const where = await read(app, 'location.hash');
  ok('G1: with no switch in the address the page asks once, and "Not found" sends her to the front door with nothing drawn', g1 === null && J(c1) === J(['/api/owner/screen/this_week']) && where === '#/', { g1, c1, where });

  // G4
  await fresh(app, { status: 401, body: { error: 'Not authenticated' } });
  await go(app, '#/owner');
  const g4 = await door(app);
  const where4 = await read(app, 'location.hash');
  ok('G4: not signed in, the address shows no code box and sends her to the front door', g4 === null && where4 === '#/', { g4, where4 });

  // G5
  await fresh(app, { status: 401, body: { error: 'code' } });
  await go(app, '#/owner');
  const up = await door(app);
  await app.evalJs("window.__own.screen = { status: 401, body: { error: 'Not authenticated' } }");
  await app.evalJs("(() => { const i = document.querySelector('input[data-owner-code]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '123456'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(300);
  await press(app, '[data-owner-send]');
  await sleep(900);
  const g5 = await door(app);
  const where5 = await read(app, 'location.hash');
  ok('G5: her sign-in ended while the box was up: Open sends her to the front door', up?.state === 'code' && g5 === null && where5 === '#/', { up, g5, where5 });

  // G2
  await fresh(app, { status: 200, body: { ...RECORD, lookup: false } });
  await openSupport(app);
  const g2 = await door(app);
  ok('G2: with the lookup off there is no box for an address, and the record takes the width', !!g2 && g2.state === 'open' && !g2.box && g2.wide, g2);

  // G3
  await fresh(app, { status: 200, body: RECORD });
  await openSupport(app);
  const g3 = await door(app);
  ok('G3 (control): an answer that does not say the lookup is off draws the box', !!g3 && g3.box && !g3.wide, g3);

  // T1
  await fresh(app, { status: 401, body: { error: 'code' } });
  await go(app, '#/owner');
  const box = await door(app);
  await app.evalJs('window.__own.calls.length = 0');
  await press(app, '[data-owner-tone]');
  const darkBox = await door(app);
  await press(app, '[data-owner-tone]');
  const lightBox = await door(app);
  const quiet = await calls(app);
  ok('T1: on the code box the switch is an icon that names itself; a press turns the page dark and back, and asks the server nothing',
    !!box?.tone && box.tone.seen && box.tone.name === 'Dark mode' && box.tone.tip === 'Dark mode' && box.tone.words === '' && box.ground === LIGHT
    && darkBox?.ground === DARK && darkBox.tone?.name === 'Light mode' && lightBox?.ground === LIGHT && quiet.length === 0, { box, darkBox, lightBox, quiet });

  await fresh(app, { status: 200, body: { ...RECORD, lookup: false } });
  await openSupport(app);
  await app.evalJs('window.__own.calls.length = 0');
  await press(app, '[data-owner-tone]');
  const openDark = await door(app);
  const quiet2 = await calls(app);
  ok('T1: on the open page too', !!openDark?.tone && openDark.tone.seen && openDark.ground === DARK && openDark.state === 'open' && quiet2.length === 0, { openDark, quiet2 });

  // T2
  await fresh(app, { status: 401, body: { error: 'code' } }, { keep: true });
  await go(app, '#/owner');
  const kept = await door(app);
  ok('T2: the choice stays after a reload', kept?.ground === DARK && kept.tone?.name === 'Light mode', kept);
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await fresh(app, { status: 401, body: { error: 'code' } });
  await go(app, '#/owner');
  const device = await door(app);
  await press(app, '[data-owner-tone]');
  const chosen = await door(app);
  ok('T2: with no choice the page follows the device, and her press wins over it', device?.ground === DARK && device.tone?.name === 'Light mode' && chosen?.ground === LIGHT, { device, chosen });
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'light' }]);
}

await withHarness(scenario);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 9 ? `\nDASH-LIVE-OWNER VERIFY: PASS (${checks.length} checks)` : `\nDASH-LIVE-OWNER VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length >= 9 ? 0 : 1);
