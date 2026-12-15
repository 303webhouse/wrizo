// dash-skeleton.mjs - THE OWNER DASHBOARD'S SKELETON (ops/dash-ui-skeleton/): eight screens drawn with made-up numbers, light and dark (Fable, Dec 13, 2:45 am, taken over by NOMAD at 2:59 am).
// A browserless check (it reads the skeleton's files and renders every screen in plain Node; no browser, no box turn). Run: node apps/desktop/scripts/harness/dash-skeleton.mjs
//   K1  the folder holds index.html, style.css, render.js, app.js, a README and ONE fixture file per screen (S0 to S7)
//   K2  every screen renders, light and dark: its title, the "MADE-UP NUMBERS" ribbon, nothing undefined
//   K3  the numbers on screen are the fixtures' (change a fixture, the screen follows)
//   K4  the colours are the ruled tables, light and dark, and no pure black
//   K5  the three corrections of Dec 12: S6 has no "timed out" and says "stopped by a daily limit"; a hidden big side reads "14 or more of 18"; S4's themes tile names its group
//   K6  the strict floor, as the screens apply it (S2 and S4)
//   K7  nothing a writer can reach: not under apps/ or packages/, not named by the app's build, no package of its own
//   K8  nothing leaves the page: no network call, sign-in code, address, cookie or database
//   K9  light and dark follow the device, with the one switch at the rail's foot; its choice kept in the browser only
//   K10 the rail: seven numbered items in order, the open one marked, and its two foot lines
//   K11 every count is a cell (exact, none, under5, atleast, soon): the cell maker holds F2's four rules and every fixture cell obeys them
//   K12 the screens draw a cell's own words and work out nothing (no floor function or floor words in render.js)
//   K13 S4 follows TRUST's name list: 19 doors, five modes, "The Plan" is Boards, no Export, no Edit
//   K15 S6 follows TRUST's shape (1:40 pm, Dec 14): s6.asks (asked and stopped, each a cell and a seven-day trend), storage (files and db), and the copy tile from readCopies
//   K14 S5 follows TRUST's shape (7:09 am, Dec 14): weekStart, three steps (started, reached, theme) each a cell and a six-week trend, and madeAccount; four rows on screen
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const dir = path.join(root, 'ops', 'dash-ui-skeleton');
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const r = fn(); pass = r === true; if (r !== true) detail = String(r); } catch (e) { detail = `threw: ${e && e.message ? e.message : e}`; }
  checks.push({ name, pass, detail });
};
//   K16 S7 is what is built and no more (Fable, Dec 15, 2:12 pm): the record of who opened the dashboard (TRUST's readOpened) and the account lookup's five facts, read-only
const TOTAL = 16;
const read = (f) => readFileSync(path.join(dir, f), 'utf8');
const SCREENS = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
const TITLES = { s0: 'Wrizo · Owner', s1: 'This Week', s2: 'Coming Back', s3: 'Writing', s4: 'Doors', s5: 'First Steps', s6: 'Upkeep', s7: 'Support and Access' };
const FILES = ['index.html', 'style.css', 'render.js', 'app.js', 'README.md', 'fixtures/cells.js', ...SCREENS.map((s) => `fixtures/${s}.js`)];

// a fresh page's worth of scripts: the cell maker and the fixtures, then render.js, in one sandbox (they are classic scripts: they write to globalThis.DASH)
const load = () => {
  const ctx = vm.createContext({ console });
  for (const f of ['fixtures/cells.js', ...SCREENS.map((s) => `fixtures/${s}.js`), 'render.js']) vm.runInContext(read(f), ctx, { filename: f });
  return ctx;
};
const view = (ctx, id, theme) => vm.runInContext(`DASH.render.view(${JSON.stringify(id)}, ${JSON.stringify(theme)})`, ctx);
const clean = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ');

ok('K1 the folder holds index.html, style.css, render.js, app.js, a README and one fixture file for each of the eight screens', () => {
  const missing = FILES.filter((f) => !existsSync(path.join(dir, f)));
  return missing.length === 0 ? true : `missing: ${missing.join(', ')}`;
});

ok('K2 every screen renders, light and dark, with its title and the MADE-UP NUMBERS ribbon, and nothing undefined', () => {
  const ctx = load();
  const bad = [];
  for (const id of SCREENS) for (const theme of ['light', 'dark']) {
    const text = clean(view(ctx, id, theme));
    if (!text.includes(TITLES[id])) bad.push(`${id}/${theme}: no title`);
    if (!/MADE-UP NUMBERS/.test(text)) bad.push(`${id}/${theme}: no ribbon`);
    if (/undefined|NaN|\[object|null/.test(text)) bad.push(`${id}/${theme}: ${(/undefined|NaN|\[object|null/.exec(text) || [''])[0]} on screen`);
  }
  return bad.length === 0 ? true : bad.join('; ');
});

ok('K3 the numbers on screen are the fixtures\' (change a fixture and the screen follows)', () => {
  const ctx = load();
  const before1 = clean(view(ctx, 's1', 'light')), before6 = clean(view(ctx, 's6', 'light'));
  vm.runInContext('DASH.fixtures.s1.accounts.open = DASH.cell.exact(77); DASH.fixtures.s6.storage.db.cell = DASH.cell.exact(9400000000);', ctx);
  const after1 = clean(view(ctx, 's1', 'light')), after6 = clean(view(ctx, 's6', 'light'));
  const one = / 32 /.test(before1) && / 77 /.test(after1) && !/ 32 /.test(after1);
  const six = /1\.8/.test(before6) && /9\.4/.test(after6) && !/1\.8/.test(after6);
  return one && six ? true : JSON.stringify({ one, six });
});

const LIGHT = { room: '#F3F3F0', card: '#FFFFFF', rail: '#ECECE7', line: '#E2E2DC', line2: '#CFCFC8', big: '#1E2226', body: '#3B4148', quiet: '#6B7178', blue: '#2F6596', red: '#A2423D', hatch: '#C9CDD2', hatchOn: '#F3F3EE', green: '#3E7B57' };
const DARK = { room: '#1A1D21', card: '#22262B', rail: '#1E2125', line: '#30353C', line2: '#454C54', big: '#E6E8EB', body: '#C3C8CE', quiet: '#969DA5', blue: '#82B2DF', red: '#EC8D85', hatch: '#4F565E', hatchOn: '#272B30', green: '#7EC39B' };
ok('K4 the colours are the ruled tables, light and dark, and no pure black', () => {
  const css = read('style.css').toUpperCase();
  const missing = [];
  for (const [set, table] of [['light', LIGHT], ['dark', DARK]]) for (const [k, hex] of Object.entries(table)) if (!css.includes(hex)) missing.push(`${set}.${k} ${hex}`);
  const black = /#000(?:000)?\b|\bBLACK\b|RGBA?\(\s*0\s*,\s*0\s*,\s*0/.test(css);
  return missing.length === 0 && !black ? true : JSON.stringify({ missing, black });
});

ok('K5 S6 has no "timed out" and says "stopped by a daily limit"; S4\'s themes tile names its group; the screens hold no floor function of their own', () => {
  const ctx = load();
  const six = clean(view(ctx, 's6', 'light')), four = clean(view(ctx, 's4', 'light'));
  const sixOk = !/timed out/i.test(six) && /stopped by a daily limit/.test(six) && /\b9\b/.test(six);
  const themes = /Themes this week[^]*?of the 22 who wrote/i.test(four);
  const noFloor = vm.runInContext('[typeof DASH.render.floor, typeof DASH.render.floorLabel]', ctx).join() === 'undefined,undefined';
  return sixOk && themes && noFloor ? true : JSON.stringify({ sixOk, themes, noFloor });
});

ok('K6 the strict floor, as S2 and S4 apply it: October hides every count, November\'s big side reads "10 or more of 14", a true 0 reads "none"', () => {
  const ctx = load();
  const two = clean(view(ctx, 's2', 'light')), four = clean(view(ctx, 's4', 'light'));
  const october = /October 9 joined[^]*?under 5 of 9[^]*?under 5 of 9[^]*?under 5 of 9/.test(two);
  const november = /November 14 joined[^]*?10 or more of 14/.test(two) && /8 of 14/.test(two) && /6 of 14/.test(two);
  // F2 (TRUST, Dec 13): December's 6 joined leave a rest of 1, and the group less 4 is 2: under 5, never "2 or more of 6"
  // a month not yet due is a "soon" cell: its words are the reader's ("not counted yet"), which is not the same as hidden and never a zero
  const december = /December so far 6 joined[^]*?under 5 of 6[^]*?not counted yet[^]*?not counted yet/.test(two) && !/2 or more of 6/.test(two) && !/Too soon to count/.test(two);
  const doors = /14 or more of 18/.test(four) && /18 or more of 22/.test(four) && /Ink Studio\s+none/.test(four) && /Split Screen\s+none/.test(four);
  const noBigUnder = !/Pages\s+under 5/.test(four) && !/Projects\s+under 5/.test(four);
  return october && november && december && doors && noBigUnder ? true : JSON.stringify({ october, november, december, doors, noBigUnder });
});

// K13: TRUST's name list (Dec 14, 12:24 am; Fable, Dec 14, 2:28 am): the Doors card holds the 14 shipped words and the five new doors by the dashboard's own names, the Modes card the five modes; "The Plan" is Boards;
// there is no "Export" or "Edit", and no mode called "Boards".
ok('K13 S4 names follow TRUST\'s list: 19 doors (14 shipped, 5 new), five modes, "The Plan" is Boards, no Export, no Edit, no mode named Boards', () => {
  const ctx = load();
  const four = clean(view(ctx, 's4', 'light'));
  const doorsCard = (/Doors opened this week([^]*?)Where they wrote this week/.exec(four) || [])[1] || '';
  const modesCard = (/Modes used this week([^]*?)Themes this week/.exec(four) || [])[1] || '';
  const doorNames = ['Blank', 'Story', 'Script', 'Paper', 'Work', 'Guide', 'Pages', 'Projects', 'Boards', 'Journal', 'Shelf', 'Trash', 'Themes', 'Settings', 'Search', 'Sources', 'Feedback', 'Ink Studio', 'Split Screen'];
  const modeNames = ['Free Write', 'Draft', 'Revise', 'Workshop', 'Publish'];
  const missingDoors = doorNames.filter((n) => !new RegExp(`(^|\\s)${n}(\\s|$)`).test(doorsCard));
  const missingModes = modeNames.filter((n) => !new RegExp(`(^|\\s)${n}(\\s|$)`).test(modesCard));
  const bad = [/The Plan/.test(four) ? 'The Plan' : '', /\bExport\b/.test(four) ? 'Export' : '', /(^|\s)Edit(\s|$)/.test(four) ? 'Edit' : '', /(^|\s)Boards(\s|$)/.test(modesCard) ? 'Boards as a mode' : ''].filter(Boolean);
  return missingDoors.length === 0 && missingModes.length === 0 && bad.length === 0 ? true : JSON.stringify({ missingDoors, missingModes, bad });
});

// K14: S5's shape, as TRUST's reader returns it (dashRead.ts `s5`, 7:09 am Dec 14; Fable, 9:31 am): s5 = { weekStart, steps: [{ step, cell, trend }] (started, reached, theme), madeAccount: { cell, trend } },
// each trend six cells; the screen shows the three steps and then "Made an account", four rows in that order, and the account tile reads madeAccount's cell.
ok('K14 S5 follows TRUST\'s shape: weekStart, three steps (started, reached, theme) each a cell and six-week trend, madeAccount; four rows on screen in order', () => {
  const ctx = load();
  const d = vm.runInContext('DASH.fixtures.s5', ctx);
  const shape = typeof d.weekStart === 'string' && Array.isArray(d.steps) && d.steps.length === 3 && d.steps.map((s) => s.step).join() === 'started,reached,theme'
    && d.steps.every((s) => s.cell && Array.isArray(s.trend) && s.trend.length === 6) && d.madeAccount && d.madeAccount.cell && Array.isArray(d.madeAccount.trend) && d.madeAccount.trend.length === 6;
  const five = clean(view(ctx, 's5', 'light'));
  const order = /Started the 100 words[^]*?Reached 100 words[^]*?Picked a theme[^]*?Made an account[^]*?Made an account/.test(five);
  const rows = (view(ctx, 's5', 'light').match(/<li>/g) || []).length;
  return shape && order && rows === 4 ? true : JSON.stringify({ shape, order, rows });
});

// K15: S6's shape, as TRUST's reader returns it (dashRead.ts `s6` and `storage`, dashCopies.ts `readCopies`; TRUST 1:40 pm Dec 14, Fable 1:35 pm): s6 = { day, asks: { asked, stopped } } and storage = { day, files, db }, each { cell, trend } with
// a SEVEN-day trend; the copy tile is readCopies' { madeOn, bytes, seen, seenOn, text } ("Seen <date>" only when a person has looked, else "Made <date>, not yet seen"). No cap (nothing we may read knows the plan's limit).
ok('K15 S6 follows TRUST\'s shape: asked and stopped, storage files and database, each a cell with a seven-day trend; the copy tile says what readCopies says', () => {
  const ctx = load();
  const d = vm.runInContext('DASH.fixtures.s6', ctx);
  const pair = (o) => o && o.cell && Array.isArray(o.trend) && o.trend.length === 7;
  const shape = typeof d.day === 'string' && d.asks && pair(d.asks.asked) && pair(d.asks.stopped) && d.storage && typeof d.storage.day === 'string' && pair(d.storage.files) && pair(d.storage.db)
    && d.copy && ['madeOn', 'bytes', 'seen', 'seenOn', 'text'].every((k) => k in d.copy);
  const before = clean(view(ctx, 's6', 'light'));
  vm.runInContext(`(function () { const d = DASH.fixtures.s6; d.copy.text = 'PROBE-COPY'; d.asks.stopped.cell = { kind: 'under5', value: null, of: null, text: 'PROBE-STOP' }; d.storage.files.cell = { kind: 'under5', value: null, of: null, text: 'PROBE-FILES' };
    d.asks.asked.trend[2] = { kind: 'under5', value: null, of: null, text: 'PROBE-DAY' }; })()`, ctx);
  const after = clean(view(ctx, 's6', 'light'));
  const probes = ['PROBE-COPY', 'PROBE-STOP', 'PROBE-FILES', 'PROBE-DAY'].filter((p) => !after.includes(p));
  const words = /stopped by a daily limit/.test(before) && !/timed out|\bcap\b/i.test(before) && /1\.8 GB/.test(before);
  const noJunk = !/undefined|NaN|\[object|null/.test(after);
  return shape && probes.length === 0 && words && noJunk ? true : JSON.stringify({ shape: !!shape, probes, words, noJunk });
});

// K16: S7 (Fable, Dec 15, 2:12 pm; Nick, 2:03 and 2:10 pm). The record is TRUST's `readOpened` (dashOpened.ts, `trust/dash-opened` 02750b95d): rows of { at, who, screen }, newest first, `at` a UTC stamp, `screen` one of the eight words `dash.opened` takes.
// The lookup's answer is the five facts he allowed: the day made, the Alpha state, the "leave me out" state, active or not (open, deleted, waiting to be purged), the day last signed in (which may not be kept yet). The field names and words are TRUST's own (TRUST-door-routes-for-NOMAD-dec15.md): { kind: 'found', madeOn, alpha, leftOut, state, lastSignedInOn }, or { kind: 'none' }.
// Nothing more is drawn even if it is handed over, and the screen offers nothing that writes, deletes or exports.
ok('K16 S7 draws the record of who opened the dashboard and the lookup\'s five facts, nothing more, and no button that writes', () => {
  const ctx = load();
  const words = ['sign_in', 'this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];
  const names = ['Sign-in', 'This Week', 'Coming Back', 'Writing', 'Doors', 'First Steps', 'Upkeep', 'Support and Access'];
  const d = vm.runInContext('DASH.fixtures.s7', ctx);
  const shape = Array.isArray(d.opened) && d.opened.length >= 3 && d.opened.every((r) => Object.keys(r).sort().join() === 'at,screen,who' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(r.at) && words.includes(r.screen) && !r.who.includes('@'))
    && d.answer && Object.keys(d.answer).sort().join() === 'alpha,kind,lastSignedInOn,leftOut,madeOn,state' && d.answer.kind === 'found';
  if (!shape) return 'the fixture is not the shape: opened [{at, who, screen}] and answer {kind, madeOn, alpha, leftOut, state, lastSignedInOn}';
  const draw = (change) => { const c = load(); if (change) vm.runInContext(`(function (d) { ${change} })(DASH.fixtures.s7)`, c); return view(c, 's7', 'light'); };
  const main = (html) => clean((/<main[^]*<\/main>/.exec(html) || [''])[0]);
  const bad = [];
  const want = (label, change, yes, no = []) => {
    const t = main(draw(change));
    for (const w of yes) if (!t.includes(w)) bad.push(`${label}: "${w}" not drawn`);
    for (const w of no) if (t.includes(w)) bad.push(`${label}: "${w}" drawn`);
  };
  want('the record', `d.opened = ${JSON.stringify(words.map((w, i) => ({ at: `2026-12-15T06:0${i}:09Z`, who: 'PROBE-WHO', screen: w })))};`, ['PROBE-WHO', 'Dec 15', '06:07 UTC', ...names], ['first_steps', 'sign_in', 'this_week']);
  want('an empty record', 'd.opened = [];', ['No one has opened it yet']);
  want('an open account', "d.answer = { kind: 'found', madeOn: '2026-10-14', alpha: 'PROBE-ALPHA', leftOut: false, state: 'open', lastSignedInOn: '2026-12-09' };", ['Oct 14, 2026', 'PROBE-ALPHA', 'Counted in the totals', 'Open', 'Dec 9, 2026'], ['Deleted', 'Waiting to be deleted', 'Left out of the totals']);
  want('a deleted account', "d.answer.state = 'deleted'; d.answer.leftOut = true;", ['Deleted', 'Left out of the totals'], ['Counted in the totals', 'Waiting to be deleted']);
  want('an account waiting to be purged', "d.answer.state = 'waiting to be purged';", ['Waiting to be deleted']);
  want('no sign-in day kept', 'd.answer.lastSignedInOn = null;', ['No sign-in day kept yet'], ['Dec 9, 2026']);
  want('no such account', "d.answer = { kind: 'none' };", ['No account found'], ['Last signed in', 'Oct 14, 2026']);
  want('more than the five facts', "d.answer.email = 'PROBE-EMAIL'; d.answer.name = 'PROBE-NAME'; d.answer.pages = 'PROBE-PAGES';", [], ['PROBE-EMAIL', 'PROBE-NAME', 'PROBE-PAGES']);
  want('as shipped', '', [], ['Password Reset', 'Recover', 'Copies she sent', 'Staff actions', 'Pages · Boards', 'email shows here', 'undefined', 'NaN', '[object', 'null']);
  if (/<button|class="btn|<form|<input/.test((/<main[^]*<\/main>/.exec(draw('')) || [''])[0])) bad.push('a control that acts is drawn in the screen');
  return bad.length === 0 ? true : bad.slice(0, 8).join('; ');
});

// K11 + K12: EVERY COUNT IS A CELL and the screen works out nothing (Fable, Dec 14, 2:28 am; TRUST's reader `dashRead.ts`, 1:24 am): {kind, value, of, text}, kind one of exact | none | under5 | atleast | soon.
// The fixtures stand in for the nightly job, so they hold cells (made by fixtures/cells.js, which holds the F2 rules); the screens only DRAW a cell's own words and rank and size rows. F2 (Fable, Dec 13, 6:55 am): the count itself 1 to 4 reads "under 5";
// the REST 1 to 4 reads "G less 4 or more of G" only when G less 4 is 5 or more, and "under 5" when it is not; a true 0 reads "none"; everything else is the number.
const cellsOf = (obj, out = []) => {
  if (Array.isArray(obj)) obj.forEach((x) => cellsOf(x, out));
  else if (obj && typeof obj === 'object') { if (typeof obj.kind === 'string' && 'text' in obj) out.push(obj); else Object.values(obj).forEach((x) => cellsOf(x, out)); }
  return out;
};
ok('K11 the cell maker holds the F2 rules, and every cell in the fixtures obeys them', () => {
  const ctx = load();
  const cases = [[1, 6, 'under 5'], [4, 18, 'under 5'], [3, 9, 'under 5'], [0, 6, 'none'], [0, 18, 'none'],
    [5, 6, 'under 5'], [6, 8, 'under 5'], [5, 8, 'under 5'],
    [5, 9, '5 or more of 9'], [8, 9, '5 or more of 9'], [6, 10, '6 or more of 10'], [10, 14, '10 or more of 14'], [17, 18, '14 or more of 18'], [20, 22, '18 or more of 22'],
    [11, 18, '11'], [8, 14, '8'], [9, 14, '9'], [32, 32, '32']];
  const got = cases.map(([n, g]) => vm.runInContext(`DASH.cell.of(${n}, ${g}).text`, ctx));
  const bad = cases.map(([n, g, want], i) => (got[i] === want ? null : `(${n} of ${g}) wants "${want}", reads "${got[i]}"`)).filter(Boolean);
  const all = [];
  for (const s of SCREENS) cellsOf(vm.runInContext(`DASH.fixtures.${s}`, ctx), all);
  const kinds = new Set(all.map((c) => c.kind));
  for (const c of all) {
    const shape = ['exact', 'none', 'under5', 'atleast', 'soon'].includes(c.kind) && 'value' in c && 'of' in c && typeof c.text === 'string';
    const rule = c.kind === 'exact' ? c.text === String(c.value)
      : c.kind === 'none' ? c.value === 0 && c.of !== null && c.of >= 5 && c.text === 'none'
      : c.kind === 'under5' ? c.value === null && c.of === null && c.text === 'under 5'
      : c.kind === 'atleast' ? c.of - 4 === c.value && c.value >= 5 && c.text === `${c.value} or more of ${c.of}`
      : c.value === null && c.of === null && c.text === 'not counted yet';
    if (!shape || !rule) bad.push(`cell ${JSON.stringify(c)}`);
  }
  if (all.length < 60) bad.push(`only ${all.length} cells in the fixtures`);
  for (const k of ['exact', 'none', 'under5', 'atleast', 'soon']) if (!kinds.has(k)) bad.push(`no ${k} cell in any fixture`);
  return bad.length === 0 ? true : bad.slice(0, 6).join('; ');
});

ok('K12 the screens draw a cell\'s own words and work out nothing: no floor function or floor words in render.js, every kind drawn from the cell', () => {
  const src = read('render.js').replace(/\/\*[^]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const words = ['or more of', 'under 5', 'not counted yet'].filter((w) => src.includes(w));
  const arith = /[\w\])]\s+-\s+4\b/.test(src) ? ['a " - 4" on a count'] : [];
  const ctx = load();
  // swap in cells whose words are NOT the floor's: a screen that worked the words out itself would print its own
  vm.runInContext(`(function () {
    const d = DASH.fixtures, mk = (kind, value, of, text) => ({ kind, value, of, text });
    d.s4.doors.rows[0].cell = mk('atleast', 1, 2, 'PROBE-A'); d.s4.doors.rows[1].cell = mk('under5', null, null, 'PROBE-B'); d.s4.doors.rows[2].cell = mk('none', 0, 18, 'PROBE-C');
    d.s4.doors.rows[3].cell = mk('soon', null, null, 'PROBE-D'); d.s4.doors.rows[4].cell = mk('exact', 7, 18, '7');
    d.s2.cohorts[0].back[0] = mk('soon', null, null, 'PROBE-E'); d.s2.cohorts[1].joined = mk('under5', null, null, 'PROBE-F');
    d.s1.joined.weeks[1].cell = mk('under5', null, null, 'PROBE-G'); d.s1.deleted.count = mk('under5', null, null, 'PROBE-H'); d.s1.wrote.trend[2] = mk('under5', null, null, 'PROBE-I');
    d.s5.madeAccount.cell = mk('atleast', 5, 9, 'PROBE-J');
  })()`, ctx);
  const four = clean(view(ctx, 's4', 'light')), two = clean(view(ctx, 's2', 'light')), one = clean(view(ctx, 's1', 'light')), five = clean(view(ctx, 's5', 'light'));
  const probes = [['A', four], ['B', four], ['C', four], ['D', four], ['E', two], ['F', two], ['G', one], ['H', one], ['J', five]].filter(([k, t]) => !t.includes(`PROBE-${k}`)).map(([k]) => `PROBE-${k} not drawn`);
  const noNumber = /undefined|NaN|\[object|null/.test(one + two + four + five) ? ['an undefined or NaN on screen'] : [];
  const bad = [...words.map((w) => `render.js holds the floor's words "${w}"`), ...arith, ...probes, ...noNumber];
  return bad.length === 0 ? true : bad.join('; ');
});

ok('K7 nothing a writer can reach: not under apps/ or packages/, not named by the app\'s build, no package of its own', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const own = walk(dir).map((p) => path.relative(dir, p).replace(/\\/g, '/'));
  const pkg = own.filter((f) => /(^|\/)(package\.json|package-lock\.json|pnpm-lock\.yaml|node_modules)/.test(f));
  const named = [];
  const scan = (d, depth) => { for (const n of readdirSync(d)) { if (n === 'node_modules' || n === 'dist-web' || n === 'dist' || n.startsWith('.')) continue; const p = path.join(d, n); const s = statSync(p); if (s.isDirectory()) { if (depth < 4) scan(p, depth + 1); } else if (/\.(json|mjs|cjs|js|ts|tsx|html|toml)$/.test(n) && s.size < 400000 && !p.includes(`${path.sep}harness${path.sep}`) && !p.includes(`${path.sep}frames${path.sep}`)) { if (readFileSync(p, 'utf8').includes('dash-ui-skeleton')) named.push(path.relative(root, p).replace(/\\/g, '/')); } } };
  for (const top of ['apps', 'packages']) if (existsSync(path.join(root, top))) scan(path.join(root, top), 0);
  for (const f of ['package.json', 'railway.json']) if (existsSync(path.join(root, f)) && readFileSync(path.join(root, f), 'utf8').includes('dash-ui-skeleton')) named.push(f);
  return pkg.length === 0 && named.length === 0 && own.length > 0 ? true : JSON.stringify({ pkg, named, files: own.length });
});

ok('K8 nothing leaves the page: no network call, sign-in code, address, cookie or database', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const hits = [];
  for (const p of walk(dir)) {
    if (!/\.(js|html|css)$/.test(p)) continue;
    const text = readFileSync(p, 'utf8').replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
    for (const [name, re] of [
      ['network', /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\bimport\s*\(|<link[^>]+href=["']https?:|<script[^>]+src=["']https?:|@import|url\(\s*["']?https?:/],
      ['a web address', /https?:\/\//],
      ['an email address', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
      ['a cookie', /document\.cookie/],
      ['a database or secret', /DATABASE_URL|postgres(?:ql)?:|process\.env|sessionStorage|indexedDB|Authorization|Bearer /i],
      ['sign-in code', /navigator\.credentials|PublicKeyCredential|webauthn/i],
    ]) if (re.test(text)) hits.push(`${path.basename(p)}: ${name}`);
  }
  const keys = [...read('app.js').matchAll(/localStorage\.(?:get|set|remove)Item\(\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const only = keys.length > 0 && keys.every((k) => k === 'dash-skeleton-theme');
  return hits.length === 0 && only ? true : JSON.stringify({ hits, keys });
});

ok('K9 light and dark follow the device, with the one switch at the rail\'s foot; its choice is kept in the browser only', () => {
  const css = read('style.css'), app = read('app.js');
  const ctx = load();
  const light = view(ctx, 's1', 'light'), dark = view(ctx, 's1', 'dark');
  const follows = /prefers-color-scheme:\s*dark/.test(css) && /:root:not\(\[data-theme\]\)/.test(css) && /matchMedia\(\s*['"]\(prefers-color-scheme: dark\)['"]\s*\)/.test(app);
  const sw = (h) => /<button[^>]*role="switch"[^>]*data-theme-switch/.test(h) && (h.match(/role="switch"/g) || []).length === 1;
  const states = /aria-checked="false"/.test(light) && /aria-checked="true"/.test(dark) && />Light</.test(light) && />Dark</.test(dark) && /Follows your device until you switch/.test(light);
  const kept = /localStorage\.setItem\(\s*['"]dash-skeleton-theme['"]/.test(app) && !/cookie/i.test(app);
  return follows && sw(light) && sw(dark) && states && kept ? true : JSON.stringify({ follows, one: sw(light), states, kept });
});

ok('K10 the rail: seven numbered items in order, the open one marked, and its two foot lines', () => {
  const ctx = load();
  const html = view(ctx, 's3', 'light');
  const items = [...html.matchAll(/<a [^>]*class="nav-item[^"]*"[^>]*>([^]*?)<\/a>/g)].map((m) => clean(m[1]).trim());
  const want = ['1 This Week', '2 Coming Back', '3 Writing', '4 Doors', '5 First Steps', '6 Upkeep', '7 Support and Access'];
  const marked = [...html.matchAll(/<a [^>]*aria-current="page"[^>]*>([^]*?)<\/a>/g)].map((m) => clean(m[1]).trim());
  const text = clean(html);
  const foot = /Counts only\. No names, no words\./.test(text) && /No downloads/.test(text);
  return JSON.stringify(items) === JSON.stringify(want) && marked.length === 1 && marked[0] === '3 Writing' && foot ? true : JSON.stringify({ items, marked, foot });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === TOTAL ? `DASH-SKELETON VERIFY: PASS (${TOTAL} checks)` : `DASH-SKELETON VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === TOTAL ? 0 : 1);
