// THE OWNER'S DOOR, THE APP'S HALF (NOMAD, F3 slices 1 and 2; TRUST's door plan, cleared by Fable Dec 15, 2:33 pm; the routes and their answers: TRUST-door-routes-for-NOMAD-dec15.md). Real presses and real keys at 1366 x 768.
// The page's own fetch is stood in for /api/owner/*, so NOTHING IS SENT ANYWHERE, and every request is kept and read. The server's rules are TRUST's to prove (apps/server/scripts/dash-door-pg.mjs); this file proves what the app asks and draws.
// PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
//   //   D1  CONTROL: without the switch, #/owner draws nothing of the door, asks /api/owner nothing, and the door's code is not downloaded
//   D1  CONTROL: on an ordinary load (the page is on since Dec 30) a visitor the server calls "Not found" is sent home: nothing of the door is drawn
//   D2  switched on, the server says 401 code: the six-digit box stands, after exactly one GET /api/owner/screen/this_week, sent with the session cookie
//   D3  six real keys and a real press: one POST /api/owner/code with {"code":"123456"}; 401 wrong: the box again, empty, with "That code didn't work."
//   D4  429 locked: "Try again in 15 minutes."
//   D5  204: then exactly one GET of the screen, and the door is open
//   D6  once open, focus, visibility, a resize and two quiet seconds ask for nothing more (every GET writes a line in the record of openings)
//   D7  the code is kept nowhere: not in storage, not in the address, not in any URL that was asked for
//   D8  503: "The dashboard can't open right now." and no code box
//   D9  404: she is at the front door, and nothing of the door is drawn
// Run (on Actions; on the box only with a grant):  node scripts/harness/nomad-owner-door.mjs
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

// the stand-in for the door's routes: it answers what the check says and keeps what was asked
const STUB = `(() => {
  window.__own = { calls: [], screen: { status: 401, body: { error: 'code' } }, code: { status: 401, body: { error: 'wrong' } } };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    const O = window.__own;
    O.calls.push({ url, method: (o && o.method) || 'GET', body: o && o.body !== undefined ? String(o.body) : null, credentials: (o && o.credentials) || null });
    const a = url === '/api/owner/code' ? O.code : O.screen;
    if (a.status === 204) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(a.body), { status: a.status, headers: { 'Content-Type': 'application/json' } });
  };
  return true;
})()`;

const MADE_UP = { weekStart: '2027-01-11', weekEnd: '2027-01-17', countedOn: '2027-01-18',
  accounts: { open: { kind: 'exact', value: 34, of: null, text: '34' } },
  joined: { weeks: [], thisWeek: { kind: 'under5', value: null, of: null, text: 'under 5' } },
  deleted: { count: { kind: 'under5', value: null, of: null, text: 'under 5' } },
  wrote: { writers: { kind: 'exact', value: 21, of: null, text: '21' }, trend: [] },
  minutes: { total: { kind: 'soon', value: null, of: null, text: 'not counted yet' }, trend: [] },
  words: { total: { kind: 'soon', value: null, of: null, text: 'not counted yet' }, trend: [] } };

const calls = (app) => read(app, 'window.__own.calls.slice()');
const clear = (app) => read(app, '(window.__own.calls.length = 0)');
const answers = (app, which, value) => read(app, `(window.__own[${J(which)}] = ${J(value)}, true)`);
const door = (app) => read(app, `(() => { const d = document.querySelector('[data-owner-door]'); if (!d) return null;
  const i = d.querySelector('input[data-owner-code]'); const r = i ? i.getBoundingClientRect() : null;
  return { state: d.getAttribute('data-owner-door'), text: d.textContent, box: i ? { value: i.value, seen: r.width > 0 && r.height > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === i } : null }; })()`);
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1500); };
const reopen = async (app) => { await go(app, '#/privacy'); await clear(app); await go(app, '#/owner'); };
const press = async (app, sel) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(700);
  return true;
};
const typeCode = async (app) => {
  if (!(await press(app, 'input[data-owner-code]'))) return false;
  await app.typeKeys('123456');
  await sleep(300);
  return press(app, '[data-owner-send]');
};
// the switch is read from location.search, which sits BEFORE the hash, and app.goto puts its argument after it: so the address is set whole, then reloaded
const fresh = async (app, search) => {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', ${J(`/${search}#/`)})`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: `the app at /${search}`, timeout: 30000 });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB);
  await sleep(1500);
};

async function scenario(app) {
  // D1
  await fresh(app, '?reorg=1');
  await answers(app, 'screen', { status: 404, body: { error: 'Not found' } });
  await clear(app);
  await go(app, '#/owner');
  const d1 = await door(app);
  const c1 = await calls(app);
  const loaded = await read(app, "performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /OwnerDoor/i.test(n))");
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('D1: without the switch, #/owner draws nothing of the door, asks /api/owner nothing, and the door\'s code is not downloaded', d1 === null && c1.length === 0 && loaded.length === 0, { d1, c1, loaded });
  ok('D1: on an ordinary load, "Not found" from the server leaves nothing of the door drawn, after one ask', d1 === null && c1.length === 1 && c1[0].url === '/api/owner/screen/this_week', { d1, c1, loaded });

  // D2
  await fresh(app, '?reorg=1&owner=1');
  await clear(app);
  await go(app, '#/owner');
  const d2 = await door(app);
  const c2 = await calls(app);
  ok('D2: 401 code: the six-digit box stands, after exactly one GET of the screen, sent with the session cookie',
    !!d2 && d2.state === 'code' && !!d2.box && d2.box.seen && c2.length === 1 && c2[0].url === '/api/owner/screen/this_week' && c2[0].method === 'GET' && c2[0].credentials === 'include', { d2, c2 });

  // D3
  await clear(app);
  const sent3 = await typeCode(app);
  const d3 = await door(app);
  const c3 = await calls(app);
  ok('D3: six keys and a press send one POST with {"code":"123456"}; a wrong code brings the box back, empty, with "That code didn\'t work."',
    sent3 && c3.length === 1 && c3[0].url === '/api/owner/code' && c3[0].method === 'POST' && c3[0].body === '{"code":"123456"}' && c3[0].credentials === 'include'
    && !!d3 && d3.state === 'wrong' && !!d3.box && d3.box.value === '' && d3.text.includes('That code didn’t work.'), { sent3, c3, d3 });

  // D4
  await answers(app, 'code', { status: 429, body: { error: 'locked' } });
  await clear(app);
  const sent4 = await typeCode(app);
  const d4 = await door(app);
  ok('D4: five wrong codes (429) say "Try again in 15 minutes."', sent4 && !!d4 && d4.state === 'locked' && d4.text.includes('Try again in 15 minutes.'), { sent4, d4 });

  // D5
  await answers(app, 'code', { status: 401, body: { error: 'wrong' } });
  await reopen(app);
  await answers(app, 'code', { status: 204 });
  await answers(app, 'screen', { status: 200, body: MADE_UP });
  await clear(app);
  const sent5 = await typeCode(app);
  await sleep(1200);
  const d5 = await door(app);
  const c5 = await calls(app);
  ok('D5: a right code (204) is followed by exactly one GET of the screen, and the door is open',
    sent5 && J(c5.map((c) => `${c.method} ${c.url}`)) === J(['POST /api/owner/code', 'GET /api/owner/screen/this_week']) && !!d5 && d5.state === 'open' && d5.box === null, { sent5, c5, d5 });

  // D6
  await clear(app);
  await run(app, "window.dispatchEvent(new Event('focus')); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('online')); return true;");
  await app.emulateDpr(1, 1280, 720);
  await sleep(2200);
  const d6 = await door(app);
  const c6 = await calls(app);
  ok('D6: once open, focus, visibility, a resize and two quiet seconds ask for nothing more', !!d6 && d6.state === 'open' && c6.length === 0, { d6, c6 });
  await app.emulateDpr(1, 1366, 768);

  // D7
  const kept = await read(app, `({ local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }), address: location.href })`);
  const asked = [...c2, ...c3, ...c5].map((c) => c.url).join(' ');
  ok('D7: the code is kept nowhere: not in storage, not in the address, not in any URL asked for', ![kept.local, kept.session, kept.address, asked].some((s) => String(s).includes('123456')), { address: kept.address });

  // D8
  await answers(app, 'screen', { status: 503, body: { error: 'unavailable' } });
  await reopen(app);
  const d8 = await door(app);
  const c8 = await calls(app);
  ok('D8: 503 says "The dashboard can\'t open right now.", with no code box, after one GET', !!d8 && d8.state === 'unavailable' && d8.box === null && d8.text.includes('The dashboard can’t open right now.') && c8.length === 1, { d8, c8 });

  // D9
  await answers(app, 'screen', { status: 404, body: { error: 'Not found' } });
  await reopen(app);
  const d9 = await door(app);
  const at9 = await read(app, "({ hash: location.hash, door: !!document.querySelector('.wz-arrival') })");
  const c9 = await calls(app);
  ok('D9: 404 puts her at the front door, and nothing of the door is drawn', d9 === null && (at9.hash === '#/' || at9.hash === '') && c9.length === 1, { d9, at9, c9 });
}

await withHarness(async (app) => {
  try { await scenario(app); }
  catch (e) { ok('RUN: the scenario ran to the end', false, String(e && e.message).slice(0, 900)); }
  return checks;
});

const TOTAL = 9;
const pass = checks.length === TOTAL && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNOMAD-OWNER-DOOR VERIFY: PASS (${TOTAL} checks)` : `\nNOMAD-OWNER-DOOR VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
