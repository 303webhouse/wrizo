// THE OWNER'S ACCOUNT LOOKUP, THE APP'S HALF (NOMAD, F4; TRUST's routes: TRUST-door-routes-for-NOMAD-dec15.md, the server's half: dashDoor.ts). Real presses and real keys at 1366 x 768.
// The page's own fetch is stood in for /api/owner/*: every answer here is MADE UP, the address is a made-up one, and nothing is sent anywhere.
//   L1  Support and Access stands with a field and a button, and opening it asks for the record and nothing else
//   L2  typing an address asks for nothing; the button waits for something to be typed
//   L3  one press sends one POST with the address in the body and in no URL, with the session cookie
//   L4  a found account draws its five facts in words
//   L5  the other words: waiting to be deleted, no sign-in day, left out of the totals
//   L6  Enter asks too, and no account says so, with the earlier account's facts gone
//   L7  changing the address takes the answer away, so facts never stand beside another address
//   L8  while an answer is on its way, a second press asks for nothing
//   L9  the refusals are sentences on the same screen: not an address, not turned on, too many, can't open. None of them throws the owner out
//   L10 the address is kept nowhere: not in storage, not in the address bar; leaving the screen and coming back finds the field empty
//   L11 with the owner's page up, the app behind it takes no focus, by Tab or by script
//   L12 leaving the owner's page gives the app behind it back
//   L13 a lookup the server answers with 401 code brings the code box
// Run (on Actions; on the box only with a grant):  node scripts/harness/nomad-owner-lookup.mjs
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

const C = { kind: 'under5', value: null, of: null, text: 'under 5' };
const six = [C, C, C, C, C, C];
const BODIES = {
  this_week: { weekStart: '2027-01-11', weekEnd: '2027-01-17', countedOn: '2027-01-18', accounts: { open: C }, joined: { weeks: [], thisWeek: C }, deleted: { count: C }, wrote: { writers: C, trend: six }, minutes: { total: C, trend: six }, words: { total: C, trend: six } },
  support: { opened: [{ at: '2027-01-18T16:04:09Z', who: 'owner', screen: 'sign_in' }] },
};
const FOUND = { kind: 'found', madeOn: '2026-12-03', alpha: 'said yes', leftOut: false, state: 'open', lastSignedInOn: '2027-01-09' };
const ADDRESS = 'probe@example.test';

const STUB = `(() => {
  window.__own = { calls: [], bodies: ${J(BODIES)}, lookup: { status: 200, body: ${J(FOUND)}, wait: 0 } };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    const O = window.__own;
    O.calls.push({ url, method: (o && o.method) || 'GET', body: o && o.body !== undefined ? String(o.body) : null, credentials: (o && o.credentials) || null });
    if (url === '/api/owner/lookup') {
      const a = { ...O.lookup };
      if (a.wait) await new Promise((r) => setTimeout(r, a.wait));
      return new Response(JSON.stringify(a.body), { status: a.status, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify(O.bodies[url.replace('/api/owner/screen/', '')]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  return true;
})()`;

const calls = (app) => read(app, 'window.__own.calls.slice()');
const clear = (app) => read(app, '(window.__own.calls.length = 0)');
const answer = (app, status, body, wait = 0) => read(app, `(window.__own.lookup = ${J({ status, body, wait })}, true)`);
const seen = (app) => read(app, `(() => { const d = document.querySelector('[data-owner-door]'); if (!d) return null; const i = d.querySelector('input[data-owner-email]'), b = d.querySelector('[data-owner-look]'), a = d.querySelector('[data-owner-answer]'), m = d.querySelector('[data-owner-screen]');
  return { state: d.getAttribute('data-owner-door'), screen: m ? m.getAttribute('data-owner-screen') : null, value: i ? i.value : null, off: b ? b.disabled : null, answer: a ? a.innerText.replace(/\\s+/g, ' ').trim() : null }; })()`);
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1500); };
const press = async (app, sel, wait = 800) => {
  const at = await read(app, `(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(wait);
  return true;
};
const look = (app) => press(app, '[data-owner-look]');
const has = (s, words) => !!s && !!s.answer && words.every((w) => s.answer.includes(w));

async function scenario(app) {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?reorg=1&owner=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: 'the app with the switch', timeout: 30000 });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB);
  // something of the app's that could take focus, standing behind the owner's page whatever Wrizo happens to draw there
  await read(app, "(document.body.insertAdjacentHTML('afterbegin', '<div id=\"zz-behind\"><button id=\"zz-behind-button\">behind</button></div>'), true)");
  await sleep(1500);
  await go(app, '#/owner');

  // L1
  await clear(app);
  const opened = await press(app, '[data-owner-go=support]', 1200);
  let s = await seen(app);
  let c = await calls(app);
  ok('L1: Support and Access stands with a field and a button, and opening it asked for the record and nothing else',
    opened && !!s && s.screen === 'support' && s.value === '' && s.off !== null && s.answer === null && J(c.map((x) => `${x.method} ${x.url}`)) === J(['GET /api/owner/screen/support']), { s, c });

  // L2
  await clear(app);
  const offBefore = s ? s.off : null;
  const focused = await press(app, 'input[data-owner-email]', 300);
  if (focused) await app.typeKeys(ADDRESS);
  await sleep(700);
  s = await seen(app);
  c = await calls(app);
  ok('L2: typing an address asks for nothing, and the button waited for it', focused && offBefore === true && !!s && s.value === ADDRESS && s.off === false && c.length === 0, { offBefore, s, c });

  // L3, L4
  await clear(app);
  const pressed = await look(app);
  s = await seen(app);
  c = await calls(app);
  ok('L3: one press sends one POST with the address in the body and in no URL, with the session cookie',
    pressed && c.length === 1 && c[0].url === '/api/owner/lookup' && c[0].method === 'POST' && c[0].body === J({ email: ADDRESS }) && c[0].credentials === 'include', { pressed, c });
  ok('L4: a found account draws its five facts in words', has(s, ['Open', 'Dec 3', 'Jan 9', 'said yes', 'Counted in the totals']), s);

  // L5
  await answer(app, 200, { ...FOUND, state: 'waiting to be purged', leftOut: true, lastSignedInOn: null });
  await look(app);
  s = await seen(app);
  ok('L5: waiting to be deleted, no sign-in day and left out of the totals each have their words', has(s, ['Waiting to be deleted', 'No sign-in day kept yet', 'Left out of the totals']) && !s.answer.includes('purged'), s);

  // L6
  await answer(app, 200, { kind: 'none' });
  await clear(app);
  if (await press(app, 'input[data-owner-email]', 300)) await app.typeKeys('\n');
  await sleep(900);
  s = await seen(app);
  c = await calls(app);
  ok('L6: Enter asks too, and no account says so, with the earlier facts gone', c.length === 1 && has(s, ['No account found']) && !s.answer.includes('Dec 3'), { s, c });

  // L7
  if (await press(app, 'input[data-owner-email]', 300)) { await app.key('End'); await app.typeKeys('x'); }
  await sleep(500);
  s = await seen(app);
  ok('L7: changing the address takes the answer away', !!s && s.value !== ADDRESS && s.answer === null, s);

  // L8
  await answer(app, 200, FOUND, 2500);
  await clear(app);
  await look(app);
  await look(app);
  if (await press(app, 'input[data-owner-email]', 300)) await app.typeKeys('\n');
  c = await calls(app);
  ok('L8: while an answer is on its way, a second press and Enter ask for nothing', c.length === 1, c);
  await sleep(2500);

  // L9
  const refusals = [];
  for (const [status, body, words] of [[400, { error: 'one address' }, 'That doesn’t look like one email address.'], [404, { error: 'Not found' }, 'Looking up an account isn’t turned on.'], [429, {}, 'Too many lookups. Try again in a minute.'], [503, { error: 'unavailable' }, 'The lookup can’t answer right now.']]) {
    if (await press(app, 'input[data-owner-email]', 300)) { await app.key('End'); await app.typeKeys('x'); }
    await answer(app, status, body);
    await look(app);
    s = await seen(app);
    refusals.push({ status, words, hash: await read(app, 'location.hash'), ...(s || {}) });
  }
  ok('L9: not an address, not turned on, too many and can’t answer are sentences on the same screen', refusals.length === 4 && refusals.every((r) => r.hash === '#/owner' && r.screen === 'support' && r.answer === r.words), refusals);

  // L10
  const kept = await read(app, `({ local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }), address: location.href, urls: window.__own.calls.map((x) => x.url).join(' ') })`);
  await press(app, '[data-owner-go=this_week]', 1200);
  await press(app, '[data-owner-go=support]', 1200);
  s = await seen(app);
  ok('L10: the address is kept nowhere, and leaving the screen and coming back finds the field empty and no answer',
    ![kept.local, kept.session, kept.address, kept.urls].some((v) => String(v).includes('example.test')) && !!s && s.screen === 'support' && s.value === '' && s.answer === null, { address: kept.address, s });

  // L11
  const byScript = await read(app, "(() => { const b = document.getElementById('zz-behind-button'); b.focus(); return document.activeElement === b; })()");
  const escaped = [];
  for (let i = 0; i < 40; i++) {
    await app.key('Tab');
    const where = await read(app, "(() => { const e = document.activeElement; return !e || e === document.body || e === document.documentElement || !!e.closest('[data-owner-door]') ? null : (e.id || e.tagName + ' ' + e.className); })()");
    if (where) escaped.push(where);
  }
  ok('L11: with the owner’s page up, the app behind it takes no focus, by Tab or by script', byScript === false && escaped.length === 0, { byScript, escaped: escaped.slice(0, 6) });

  // L12
  await go(app, '#/privacy');
  const back = await read(app, "(() => { const b = document.getElementById('zz-behind-button'); b.focus(); return { focus: document.activeElement === b, inert: [...document.querySelectorAll('[inert]')].map((e) => e.id || e.tagName) }; })()");
  ok('L12: leaving the owner’s page gives the app behind it back', back.focus === true && !back.inert.includes('root') && !back.inert.includes('zz-behind'), back);

  // L13
  await go(app, '#/owner');
  await press(app, '[data-owner-go=support]', 1200);
  if (await press(app, 'input[data-owner-email]', 300)) await app.typeKeys(ADDRESS);
  await answer(app, 401, { error: 'code' });
  await look(app);
  s = await seen(app);
  ok('L13: a lookup answered with 401 code brings the code box', !!s && s.state === 'code', s);
}

await withHarness(async (app) => {
  try { await scenario(app); }
  catch (e) { ok('RUN: the scenario ran to the end', false, String(e && e.message).slice(0, 900)); }
  return checks;
});

const TOTAL = 13;
const pass = checks.length === TOTAL && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNOMAD-OWNER-LOOKUP VERIFY: PASS (${TOTAL} checks)` : `\nNOMAD-OWNER-LOOKUP VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
