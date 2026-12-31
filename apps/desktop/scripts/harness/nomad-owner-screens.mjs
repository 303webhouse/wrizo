// THE OWNER'S SEVEN SCREENS, IN THE APP (NOMAD, F3 slice 3; TRUST's shapes: TRUST-door-routes-for-NOMAD-dec15.md). Real presses at 1366 x 768. The page's own fetch is stood in for /api/owner/*: every number here is MADE UP and nothing is sent anywhere.
// Every count arrives as a cell { kind, value, of, text }; the screens draw its words and work nothing out, so the cells below carry words no formula would produce.
//   V1  opened, This Week stands: the rail's seven names in order with This Week marked, and each cell's own words
//   V2  one press on each of the other six asks for that screen exactly once and draws what came back
//   V3  a press on the screen that is already open asks for nothing (every GET is a line in the record of openings)
//   V4  Coming Back and Writing draw their cells' own words
//   V5  Doors draws each group's rows by name with the cell's words
//   V6  First Steps draws the three steps and then "Made an account", in that order
//   V7  Upkeep draws the two asks, the two sizes and the copy's own sentence; with no copy written down it says so
//   V8  Support and Access draws the record: UTC time, who, and the screen by its name
//   V9  a screen that answers null says "not counted yet"
//   V10 a screen that answers 401 brings back the code box (the half hour is over); one that answers 503 says it can't open
//   V11 nothing on any screen reads undefined, NaN, null or [object, and no control but the rail's seven is drawn (successor, Dec 16: and the lookup's two on Support and Access)
//   V12 the room is dark on a dark device and light on a light one
// Run (on Actions; on the box only with a grant):  node scripts/harness/nomad-owner-screens.mjs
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

const W = (text) => ({ kind: 'under5', value: null, of: null, text });
const N = (value) => ({ kind: 'exact', value, of: null, text: String(value) });
const six = (v) => [N(v), N(v + 1), W('under 5'), N(v + 2), N(v + 1), N(v + 3)];
const seven = (v) => [...six(v), N(v + 2)];
const BODIES = {
  this_week: { weekStart: '2027-01-11', weekEnd: '2027-01-17', countedOn: '2027-01-18',
    accounts: { open: W('PROBE-OPEN') },
    joined: { weeks: [{ start: '2027-01-04', cell: W('PROBE-WEEK') }, { start: '2027-01-11', cell: N(7) }], thisWeek: W('PROBE-JOINED') },
    deleted: { count: W('PROBE-DELETED') },
    wrote: { writers: W('PROBE-WROTE'), trend: six(9) },
    minutes: { total: W('PROBE-MINUTES'), trend: six(40) },
    words: { total: W('PROBE-WORDS'), trend: six(900) } },
  coming_back: { cohorts: [{ start: '2026-12-01', joined: W('PROBE-COHORT'), back: [W('PROBE-DAY1'), W('PROBE-WEEK1'), W('PROBE-WEEK4')] }] },
  writing: { weeks: [{ start: '2027-01-11', shape: 'three', bands: [{ label: '1 day', cell: W('PROBE-ONE') }, { label: '2 to 3 days', cell: W('PROBE-TWO') }, { label: '4 days or more', cell: W('PROBE-FOUR') }] }],
    sitting: { value: W('PROBE-SITTING'), trend: six(20) }, words: { value: W('PROBE-PER'), trend: six(300) }, first: { value: W('PROBE-FIRST'), trend: six(30) } },
  doors: { weekStart: '2027-01-11', countedOn: '2027-01-21',
    doors: { group: 30, rows: [{ word: 'new:story', name: 'Story', cell: W('PROBE-STORY') }] },
    modes: { group: 30, rows: [{ word: 'mode:draft', name: 'Draft', cell: W('PROBE-DRAFT') }] },
    surfaces: { group: 30, rows: [{ word: 'page', name: 'Page', cell: W('PROBE-PAGE') }] } },
  first_steps: { weekStart: '2027-01-11',
    steps: [{ step: 'started', cell: W('PROBE-STARTED'), trend: six(9) }, { step: 'reached', cell: W('PROBE-REACHED'), trend: six(7) }, { step: 'theme', cell: W('PROBE-THEME'), trend: six(6) }],
    madeAccount: { cell: W('PROBE-MADE'), trend: six(5) } },
  upkeep: { asks: { day: '2027-01-17', asks: { asked: { cell: W('PROBE-ASKED'), trend: seven(20) }, stopped: { cell: W('PROBE-STOPPED'), trend: seven(6) } } },
    storage: { day: '2027-01-17', files: { cell: N(212000000), trend: seven(200000000) }, db: { cell: N(1800000000), trend: seven(1700000000) } },
    copies: { madeOn: '2027-01-16', bytes: 11000000, seen: false, seenOn: null, text: 'PROBE-COPY' } },
  support: { opened: [{ at: '2027-01-18T16:04:09Z', who: 'owner', screen: 'first_steps' }] },
};
const NAMES = [['this_week', 'This Week'], ['coming_back', 'Coming Back'], ['writing', 'Writing'], ['doors', 'Doors'], ['first_steps', 'First Steps'], ['upkeep', 'Upkeep'], ['support', 'Support and Access']];

const STUB = `(() => {
  window.__own = { calls: [], bodies: ${J(BODIES)}, status: {} };
  const real = window.fetch;
  window.fetch = async (u, o) => {
    const url = String(u && u.url ? u.url : u);
    if (!url.includes('/api/owner')) return real(u, o);
    const O = window.__own;
    O.calls.push(((o && o.method) || 'GET') + ' ' + url);
    const name = url.replace('/api/owner/screen/', '');
    const status = O.status[name] || 200;
    if (status !== 200) return new Response(JSON.stringify({ error: status === 401 ? 'code' : 'unavailable' }), { status, headers: { 'Content-Type': 'application/json' } });
    return new Response(JSON.stringify(O.bodies[name]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  return true;
})()`;

const calls = (app) => read(app, 'window.__own.calls.slice()');
const clear = (app) => read(app, '(window.__own.calls.length = 0)');
const seen = (app) => read(app, `(() => { const d = document.querySelector('[data-owner-door]'); if (!d) return null; const m = d.querySelector('[data-owner-screen]');
  const named = (b) => [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  return { state: d.getAttribute('data-owner-door'), screen: m ? m.getAttribute('data-owner-screen') : null, text: m ? m.innerText.replace(/\\s+/g, ' ') : '', all: d.innerText.replace(/\\s+/g, ' '),
    nav: [...d.querySelectorAll('[data-owner-go]')].map(named), marked: [...d.querySelectorAll('[data-owner-go][aria-current="page"]')].map(named),
    others: [...d.querySelectorAll('button, a[href], input, select, textarea')].filter((e) => !e.hasAttribute('data-owner-go')).length,
    room: getComputedStyle(d).backgroundColor }; })()`);
const go = async (app, hash) => { await run(app, `location.hash = ${J(hash)}; return true;`); await sleep(1500); };
const reopen = async (app) => { await go(app, '#/privacy'); await clear(app); await go(app, '#/owner'); };
const press = async (app, name) => {
  const at = await read(app, `(() => { const b = document.querySelector('[data-owner-go=${J(name)}]'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
  if (!at) return false;
  await app.mouseMove(at[0], at[1]);
  await app.mouseDown(at[0], at[1]);
  await app.mouseUp(at[0], at[1]);
  await sleep(900);
  return true;
};
const has = (s, words) => !!s && words.every((w) => s.text.includes(w));

async function scenario(app) {
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); history.replaceState(null, '', '/?reorg=1&owner=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoFlushNow === 'function'", { label: 'the app with the switch', timeout: 30000 });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(STUB);
  await sleep(1500);
  await clear(app);
  await go(app, '#/owner');

  const all = {};
  let s = await seen(app);
  all.this_week = s;
  ok('V1: This Week stands, marked, under the rail\'s seven names in order, with each cell\'s own words',
    !!s && s.screen === 'this_week' && J(s.nav) === J(NAMES.map((n) => n[1])) && J(s.marked) === J(['This Week']) && has(s, ['PROBE-OPEN', 'PROBE-WEEK', 'PROBE-JOINED', 'PROBE-DELETED', 'PROBE-WROTE', 'PROBE-MINUTES', 'PROBE-WORDS']), s);

  const asked = [];
  for (const [name] of NAMES.slice(1)) {
    await clear(app);
    const pressed = await press(app, name);
    const c = await calls(app);
    all[name] = await seen(app);
    asked.push({ name, pressed, c, screen: all[name] ? all[name].screen : null });
  }
  ok('V2: one press on each of the other six asks for that screen exactly once and stands it up', asked.every((a) => a.pressed && a.screen === a.name && J(a.c) === J([`GET /api/owner/screen/${a.name}`])), asked);

  await clear(app);
  const again = await press(app, 'support');
  const c3 = await calls(app);
  ok('V3: a press on the screen that is already open asks for nothing', again && c3.length === 0, { again, c3 });

  ok('V4: Coming Back and Writing draw their cells\' own words', has(all.coming_back, ['PROBE-COHORT', 'PROBE-DAY1', 'PROBE-WEEK1', 'PROBE-WEEK4']) && has(all.writing, ['PROBE-ONE', 'PROBE-TWO', 'PROBE-FOUR', 'PROBE-SITTING', 'PROBE-PER', 'PROBE-FIRST']), [all.coming_back?.text, all.writing?.text]);
  ok('V5: Doors draws each group\'s rows by name with the cell\'s words', has(all.doors, ['Story', 'PROBE-STORY', 'Draft', 'PROBE-DRAFT', 'Page', 'PROBE-PAGE']), all.doors?.text);
  ok('V6: First Steps draws the three steps and then "Made an account", in that order', !!all.first_steps && /PROBE-STARTED[^]*PROBE-REACHED[^]*PROBE-THEME[^]*Made an account[^]*PROBE-MADE/.test(all.first_steps.text), all.first_steps?.text);

  await read(app, '(window.__own.bodies.upkeep.copies = null, true)');
  await press(app, 'upkeep');
  const bare = await seen(app);
  ok('V7: Upkeep draws the two asks, the two sizes and the copy\'s own sentence; with no copy written down it says so', has(all.upkeep, ['PROBE-ASKED', 'PROBE-STOPPED', '1.8 GB', '212 MB', 'PROBE-COPY']) && has(bare, ['no copy written down']) && !bare.text.includes('PROBE-COPY'), [all.upkeep?.text, bare?.text]);
  ok('V8: Support and Access draws the record: UTC time, who, and the screen by its name', has(all.support, ['Jan 18', '16:04 UTC', 'owner', 'First Steps']) && !all.support.text.includes('first_steps'), all.support?.text);

  await read(app, '(window.__own.bodies.doors = null, true)');
  await press(app, 'doors');
  s = await seen(app);
  ok('V9: a screen that answers null says "not counted yet"', !!s && s.screen === 'doors' && s.text.includes('not counted yet'), s);

  await read(app, '(window.__own.status.writing = 401, true)');
  await press(app, 'writing');
  const late = await seen(app);
  await read(app, '(window.__own.status.writing = 0, window.__own.status.this_week = 503, true)');
  await reopen(app);
  const down = await seen(app);
  ok('V10: a screen that answers 401 brings back the code box; one that answers 503 says it can\'t open', !!late && late.state === 'code' && !!down && down.state === 'unavailable' && down.all.includes('The dashboard can’t open right now.'), { late, down });

  const texts = Object.entries(all).map(([name, v]) => ({ name, junk: v ? (v.all.match(/undefined|NaN|\bnull\b|\[object/) || [null])[0] : 'not drawn', others: v ? v.others : null }));
  // PARKED Dec 16 (NOMAD, F4): Support and Access gains the lookup's field and button, ordered in TRUST's door plan. The old line, verbatim:
  // ok('V11: nothing on any screen reads undefined, NaN, null or [object, and no control but the rail\'s seven is drawn', texts.every((t) => t.junk === null && t.others === 0), texts);
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('V11 (successor): nothing on any screen reads undefined, NaN, null or [object, and the only controls but the rail\'s seven are the lookup\'s two, on Support and Access', texts.every((t) => t.junk === null && t.others === (t.name === 'support' ? 2 : 0)), texts);
  ok('V11 (successor): nothing on any screen reads undefined, NaN, null or [object, and the only controls but the rail\'s seven are the light/dark switch on every screen and the lookup\'s two on Support and Access', texts.every((t) => t.junk === null && t.others === (t.name === 'support' ? 3 : 1)), texts);

  await read(app, '(window.__own.status.this_week = 0, true)');
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await reopen(app);
  const dark = await seen(app);
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'light' }]);
  await sleep(400);
  const light = await seen(app);
  ok('V12: the room is dark on a dark device and light on a light one', !!dark && dark.state === 'open' && dark.room === 'rgb(26, 29, 33)' && !!light && light.room === 'rgb(243, 243, 240)', { dark: dark?.room, light: light?.room });
}

await withHarness(async (app) => {
  try { await scenario(app); }
  catch (e) { ok('RUN: the scenario ran to the end', false, String(e && e.message).slice(0, 900)); }
  return checks;
});

const TOTAL = 12;
const pass = checks.length === TOTAL && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nNOMAD-OWNER-SCREENS VERIFY: PASS (${TOTAL} checks)` : `\nNOMAD-OWNER-SCREENS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
