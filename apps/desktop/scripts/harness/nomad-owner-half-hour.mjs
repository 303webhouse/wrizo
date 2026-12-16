// THE OWNER'S HALF HOUR, THE APP'S HALF (NOMAD; Fable, Dec 16, 5:25 am: "clear the numbers when the half hour ends and show the code box again, on a timer in the page itself, never a request").
// TRUST's door opens for 30 minutes from the code it accepted and asking does not lengthen it (dashDoor.ts). The page's own fetch is stood in for /api/owner/* and the page's clock is moved by hand: every answer and every number here is MADE UP, and nothing is sent anywhere.
//   H1  29 minutes after the door opened the numbers stand, and nothing has been asked
//   H2  focus and coming back to the tab before the end change nothing and ask for nothing
//   H3  past 30 minutes, with nobody touching anything: the code box, no number left in the page, and not one request
//   H4  the code opens it again on the screen they were on, with one ask for that screen
//   H5  the next half hour is counted from that code
//   H6  opening another screen does not lengthen the half hour
//   H7  a laptop that slept past the end clears at once on waking, without waiting for the timer
//   H8  when the answer says how long is left (X-Owner-Door-Left, in seconds), that is what is counted
//   H9  an account's facts and the typed address go with the numbers
//   H10 an answer that was on its way when the half hour ended does not put numbers back
// Run (on Actions; on the box only with a grant):  node scripts/harness/nomad-owner-half-hour.mjs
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

const N = (value) => ({ kind: 'exact', value, of: null, text: String(value) });
const six = [N(11), N(12), N(13), N(14), N(15), N(16)];
const BODIES = {
  this_week: { weekStart: '2027-01-11', weekEnd: '2027-01-17', countedOn: '2027-01-18', accounts: { open: N(4321) }, joined: { weeks: [], thisWeek: N(22) }, deleted: { count: N(23) }, wrote: { writers: N(24), trend: six }, minutes: { total: N(25), trend: six }, words: { total: N(26), trend: six } },
  coming_back: { cohorts: [{ start: '2027-01-01', joined: N(8765), back: [N(31), N(32), N(33)] }] },
  support: { opened: [{ at: '2027-01-18T16:04:09Z', who: 'owner', screen: 'sign_in' }] },
};
const FOUND = { kind: 'found', madeOn: '2026-12-03', alpha: 'said yes', leftOut: false, state: 'open', lastSignedInOn: '2027-01-09' };
const ADDRESS = 'probe@example.test';
const MIN = 60_000;

const STUB = `(() => {
  const realNow = Date.now.bind(Date);
  window.__own = { calls: [], bodies: ${J(BODIES)}, found: ${J(FOUND)}, left: null, wait: 0, skew: 0 };
  Date.now = () => realNow() + window.__own.skew;
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    const O = window.__own;
    O.calls.push({ url, method: (o && o.method) || 'GET' });
    const headers = { 'Content-Type': 'application/json' };
    if (O.left !== null) headers['X-Owner-Door-Left'] = String(O.left);
    if (url === '/api/owner/code') return new Response(null, { status: 204, headers });
    if (url === '/api/owner/lookup') return new Response(JSON.stringify(O.found), { status: 200, headers });
    const wait = O.wait; O.wait = 0;
    if (wait) await new Promise((r) => setTimeout(r, wait));
    return new Response(JSON.stringify(O.bodies[url.replace('/api/owner/screen/', '')]), { status: 200, headers });
  };
  return true;
})()`;

const calls = (app) => read(app, "window.__own.calls.map((x) => x.method + ' ' + x.url)");
const clear = (app) => read(app, '(window.__own.calls.length = 0)');
const later = (app, ms) => read(app, `(window.__own.skew += ${ms}, true)`);
const left = (app, v) => read(app, `(window.__own.left = ${J(v)}, true)`);
const seen = (app) => read(app, `(() => { const d = document.querySelector('[data-owner-door]'); if (!d) return null; const m = d.querySelector('[data-owner-screen]');
  return { state: d.getAttribute('data-owner-door'), screen: m ? m.getAttribute('data-owner-screen') : null, box: !!d.querySelector('input[data-owner-code]'), text: d.innerText.replace(/\\s+/g, ' ') }; })()`);
const standing = (s, screen) => !!s && s.state === 'open' && s.screen === screen && !s.box;
const cleared = (s) => !!s && s.state === 'code' && s.box && s.screen === null && !/4,?321|8,?765|Dec 3|example\.test/.test(s.text);
const press = async (app, sel, wait = 800) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(wait);
  return true;
};
const code = async (app) => {
  if (!(await press(app, 'input[data-owner-code]', 300))) return false;
  await app.typeKeys('123456');
  await sleep(300);
  return press(app, '[data-owner-send]', 1500);
};
// longer than the page's own tick, so "nobody touched anything" is what is being read
const TICK = 7000;

async function scenario(app) {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?reorg=1&owner=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: 'the app with the switch', timeout: 30000 });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB);
  await sleep(1500);
  await run(app, "location.hash = '#/owner'; return true;");
  await sleep(2000);
  const opened = await seen(app);

  // H1
  await clear(app);
  await later(app, 29 * MIN);
  await sleep(TICK);
  let s = await seen(app);
  let c = await calls(app);
  ok('H1: 29 minutes after the door opened the numbers stand, and nothing has been asked', standing(opened, 'this_week') && standing(s, 'this_week') && /4,?321/.test(s.text) && c.length === 0, { opened, s, c });

  // H2
  await run(app, "window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); return true;");
  await sleep(900);
  s = await seen(app);
  c = await calls(app);
  ok('H2: focus and coming back to the tab before the end change nothing and ask for nothing', standing(s, 'this_week') && c.length === 0, { s, c });

  // H3
  await later(app, 2 * MIN);
  await sleep(TICK);
  s = await seen(app);
  c = await calls(app);
  ok('H3: past 30 minutes, with nobody touching anything: the code box, no number left in the page, and not one request', cleared(s) && c.length === 0, { s, c });

  // H4 (on Coming Back, so "the screen they were on" is not the first one)
  const reopened = await code(app);
  const moved = await press(app, '[data-owner-go=coming_back]', 1200);
  await later(app, 31 * MIN);
  await sleep(TICK);
  await clear(app);
  const again = await code(app);
  s = await seen(app);
  c = await calls(app);
  ok('H4: the code opens it again on the screen they were on, with one ask for that screen', moved && again && standing(s, 'coming_back') && J(c) === J(['POST /api/owner/code', 'GET /api/owner/screen/coming_back']), { reopened, moved, again, s, c });

  // H5
  await clear(app);
  await later(app, 29 * MIN);
  await sleep(TICK);
  const near = await seen(app);
  await later(app, 2 * MIN);
  await sleep(TICK);
  s = await seen(app);
  c = await calls(app);
  ok('H5: the next half hour is counted from that code', standing(near, 'coming_back') && cleared(s) && c.length === 0, { near, s, c });

  // H6
  await code(app);
  await later(app, 20 * MIN);
  const pressed = await press(app, '[data-owner-go=this_week]', 1200);
  const mid = await seen(app);
  await later(app, 11 * MIN);
  await sleep(TICK);
  s = await seen(app);
  ok('H6: opening another screen does not lengthen the half hour', pressed && standing(mid, 'this_week') && cleared(s), { mid, s });

  // H7
  await code(app);
  const awake = await seen(app);
  await clear(app);
  await run(app, "window.__own.skew += 8 * 3600 * 1000; document.dispatchEvent(new Event('visibilitychange')); return true;");
  await sleep(600);
  s = await seen(app);
  c = await calls(app);
  ok('H7: a laptop that slept past the end clears at once on waking, without waiting for the timer', standing(awake, 'this_week') && cleared(s) && c.length === 0, { awake, s, c });

  // H8
  await left(app, 120);
  await code(app);
  await later(app, 100_000);
  await sleep(TICK);
  const before = await seen(app);
  await later(app, 25_000);
  await sleep(TICK);
  s = await seen(app);
  ok('H8: when the answer says how long is left, that is what is counted', standing(before, 'this_week') && cleared(s), { before, s });
  await left(app, null);

  // H9
  await code(app);
  await press(app, '[data-owner-go=support]', 1200);
  if (await press(app, 'input[data-owner-email]', 300)) await app.typeKeys(ADDRESS);
  await press(app, '[data-owner-look]', 1200);
  const found = await seen(app);
  await later(app, 31 * MIN);
  await sleep(TICK);
  const gone = await seen(app);
  await code(app);
  s = await read(app, "(() => { const i = document.querySelector('input[data-owner-email]'); return { value: i ? i.value : null, answer: !!document.querySelector('[data-owner-answer]') }; })()");
  ok('H9: an account’s facts and the typed address go with the numbers', standing(found, 'support') && /Dec 3/.test(found.text) && cleared(gone) && s.value === '' && s.answer === false, { found, gone, s });

  // H10
  await read(app, '(window.__own.wait = 9000)');
  const asked = await press(app, '[data-owner-go=coming_back]', 400);
  await later(app, 31 * MIN);
  await sleep(TICK);
  const ended = await seen(app);
  await sleep(4500);
  s = await seen(app);
  ok('H10: an answer that was on its way when the half hour ended does not put numbers back', asked && cleared(ended) && cleared(s), { ended, s });
}

await withHarness(async (app) => {
  try { await scenario(app); }
  catch (e) { ok('RUN: the scenario ran to the end', false, String(e && e.message).slice(0, 900)); }
  return checks;
});

const TOTAL = 10;
const pass = checks.length === TOTAL && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNOMAD-OWNER-HALF-HOUR VERIFY: PASS (${TOTAL} checks)` : `\nNOMAD-OWNER-HALF-HOUR VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
