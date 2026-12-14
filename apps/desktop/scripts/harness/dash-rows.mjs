// TRUST step C3c, first half (Fable, Dec 13, 6:02 pm: "C3c next, on a branch that merges the table, the floor and the weeks; off by its constant"). THE ROWS, AS A PURE FUNCTION: apps/server/src/dashRows.ts turns the raw numbers of one week (dashCounts.ts) into the rows of dash.totals, each one put through the floor (dashFloor.ts) with ONE group per screen. No database, no clock; the job that writes them is the second half. BROWSERLESS: the real files are transpiled and run.
//   R1  accounts: open, joined, leaving by the week's open accounts (a group under five tells nothing, not even the group)
//   R2  writers who wrote, by the week's open accounts; with no group, every row empty
//   R3  the days-written buckets, MERGED and never half hidden: the unmerged three go empty when a merge happens, and the merged one is stored under its own measure
//   R4  sums and middles: stored empty when fewer than five writers made them
//   R5  doors, by the accounts that said yes; every door of the fixed list gets a row
//   R6  surfaces, by the writers who wrote
//   R7  a month's coming-back, by the writers who joined
//   R8  BY BRUTE FORCE: every row for every group 0 to 60 and every split of the buckets is one the table would accept (a second copy of the table's rule, written here), no bucket row is ever "atleast", the shown buckets add up to the group or none is shown, and a group is written only when it is five or more
//   R9  every measure and part named is on the wall's own lists (dashWall.ts, alphaDoors.ts), and no row is written twice
//   R10 nothing reads the clock
// Mutants (each asserted to have LANDED and to turn its own check red): MR1 no merge; MR2 a middle from fewer than five writers; MR3 the doors counted among the writers instead of the accounts that said yes; MR4 a group under five written; MR5 the merged bucket stored under the wrong measure.
// Run: node scripts/harness/dash-rows.mjs   (from apps/desktop)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const serverSrc = (rel) => { const u = new URL(`../../../server/${rel}`, import.meta.url); return existsSync(u) ? lf(readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
// loads one server file, resolving its sibling imports ('./dashFloor', './alphaDoors') from the real files
function load(name, text, cache = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  const req = (p) => {
    const rel = p.replace(/^\.\//, '');
    if (!p.startsWith('./')) throw new Error('unstubbed import ' + p);
    if (!cache[rel]) { const t = serverSrc(`src/${rel}.ts`); if (t === null) throw new Error('missing ' + rel); cache[rel] = load(rel, t, cache); }
    return cache[rel];
  };
  new Function('require', 'module', 'exports', out)(req, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const src = serverSrc('src/dashRows.ts');
const wallSrc = serverSrc('src/dashWall.ts') || '';
const NAMES = [
  'R1 accounts by the week\'s open accounts', 'R2 writers who wrote by the week\'s open accounts; no group, no number', 'R3 the buckets: merged, never half hidden', 'R4 sums and middles are empty under five writers',
  'R5 doors by the accounts that said yes; every door has a row', 'R6 surfaces by the writers who wrote', 'R7 a month\'s coming back by the writers who joined',
  'R8 brute force: every row is one the table accepts, no bucket is "atleast", the buckets add up or none shows, a group shows only at five or more', 'R9 every name is on the wall\'s lists and no row is twice', 'R10 nothing reads the clock',
  'MR1 (mutant) no merge: R3 turns red (LANDED)', 'MR2 (mutant) a middle from fewer than five writers: R4 turns red (LANDED)', 'MR3 (mutant) doors counted among the writers: R5 turns red (LANDED)',
  'MR4 (mutant) a group under five written: R8 turns red (LANDED)', 'MR5 (mutant) the merged bucket under the wrong measure: R3 turns red (LANDED)',
];

const listFrom = (name) => { const m = new RegExp(`const ${name} = \\[([^\\]]*)\\]`).exec(wallSrc); return m ? m[1].split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean) : []; };
const COUNTS = listFrom('COUNTS'), AMOUNTS = listFrom('AMOUNTS');
const SURFACE_WORDS = (/writers_surface: \[([^\]]*)\]/.exec(wallSrc) || [, ''])[1].split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean);
const DOOR_WORDS = (() => { const t = serverSrc('src/alphaDoors.ts') || ''; return [...t.matchAll(/'([a-z]+:[a-z-]+)'/g)].map((m) => m[1]); })();

// the table's rule (dashWall.ts totals_floor), written again here from its description
const tableTakes = (r) => {
  if (!['exact', 'atleast'].includes(r.how)) return false;
  if (r.value === null) return true;
  if (AMOUNTS.includes(r.measure)) return r.value >= 0 && r.how === 'exact';
  if (!(r.of_group >= 5)) return false;
  if (r.how === 'exact') return r.value <= r.of_group && (r.value === 0 || (r.value >= 5 && (r.of_group - r.value === 0 || r.of_group - r.value >= 5)));
  return r.of_group >= 9 && r.value === r.of_group - 4;
};

const week = (o = {}) => ({
  week: '2026-12-07',
  counts: { accounts_open: 40, accounts_joined: 12, accounts_leaving: 2, writers_wrote: 30, writers_1_day: 12, writers_2_3_days: 12, writers_4_days: 6, writers_1to3_days: 24, writers_2plus_days: 18, ...(o.counts || {}) },
  amounts: { minutes_written: { value: 1030, writers: 30 }, words_written: { value: 87000, writers: 30 }, middle_session_minutes: { value: 10, writers: 30 }, middle_session_words: { value: 65, writers: 30 }, middle_seconds_to_key: { value: 35, writers: 30 }, ...(o.amounts || {}) },
  parts: { writers_door: Object.fromEntries(DOOR_WORDS.map((d) => [d, 0])), writers_surface: { page: 0, journal: 0, sprint: 0, script: 0 }, ...(o.parts || {}) },
  groups: { alpha_open: 20, ...(o.groups || {}) },
});
const find = (rows, measure, part = '') => rows.find((r) => r.measure === measure && r.part === part);
const is = (r, value, how, of) => r && r.value === value && r.how === how && r.of_group === of;

const suite = (text) => {
  const M = load('dashRows', text, {});
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const acc = (o) => M.accountRows('2026-12-07', week({ counts: o }));
  const ses = (o, G = 40, extra = {}) => M.sessionRows('2026-12-07', week({ counts: o, ...extra }), G);
  const bucketCases = [
    // [d1, d23, d4, wrote, expected measure -> [value, how] (everything else empty)]
    [[12, 12, 6], 30, { writers_1_day: [12, 'exact'], writers_2_3_days: [12, 'exact'], writers_4_days: [6, 'exact'] }],
    [[3, 12, 15], 30, { writers_1to3_days: [15, 'exact'], writers_4_days: [15, 'exact'] }],
    [[12, 3, 15], 30, { writers_1_day: [12, 'exact'], writers_2plus_days: [18, 'exact'] }],
    [[3, 3, 24], 30, { writers_1to3_days: [6, 'exact'], writers_4_days: [24, 'exact'] }],
    [[2, 2, 26], 30, {}],
    [[0, 12, 18], 30, { writers_1_day: [0, 'exact'], writers_2_3_days: [12, 'exact'], writers_4_days: [18, 'exact'] }],
    [[1, 1, 2], 4, {}],
  ];
  run('R1', () => {
    const wrong = [];
    let r = acc({ accounts_open: 6, accounts_joined: 3, accounts_leaving: 1 });
    if (!is(find(r, 'accounts_open'), 6, 'exact', 6) || !is(find(r, 'accounts_joined'), null, 'exact', 6) || !is(find(r, 'accounts_leaving'), null, 'exact', 6)) wrong.push('6/3/1 ' + J(r));
    r = acc({ accounts_open: 40, accounts_joined: 12, accounts_leaving: 2 });
    if (!is(find(r, 'accounts_open'), 40, 'exact', 40) || !is(find(r, 'accounts_joined'), 12, 'exact', 40) || !is(find(r, 'accounts_leaving'), null, 'exact', 40)) wrong.push('40/12/2 ' + J(r));
    r = acc({ accounts_open: 3, accounts_joined: 3, accounts_leaving: 0 });
    if (!r.every((x) => x.value === null && x.of_group === null)) wrong.push('3: a group under five tells nothing ' + J(r));
    r = acc({ accounts_open: 40, accounts_joined: 37, accounts_leaving: 0 });
    if (!is(find(r, 'accounts_joined'), 36, 'atleast', 40) || !is(find(r, 'accounts_leaving'), 0, 'exact', 40)) wrong.push('37 of 40 / none ' + J(r));
    r = acc({ accounts_open: 8, accounts_joined: 5, accounts_leaving: 0 });
    if (!is(find(r, 'accounts_joined'), null, 'exact', 8)) wrong.push('5 of 8: the bound would be under five ' + J(r));
    if (!r.every((x) => x.span === 'week' && x.starts === '2026-12-07')) wrong.push('span and start');
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R2', () => {
    const wrong = [];
    let r = find(ses({ writers_wrote: 30 }), 'writers_wrote'); if (!is(r, 30, 'exact', 40)) wrong.push('30 of 40 ' + J(r));
    r = find(ses({ writers_wrote: 37 }), 'writers_wrote'); if (!is(r, 36, 'atleast', 40)) wrong.push('37 of 40 ' + J(r));
    r = find(ses({ writers_wrote: 2 }), 'writers_wrote'); if (!is(r, null, 'exact', 40)) wrong.push('2 of 40 ' + J(r));
    r = find(ses({ writers_wrote: 30 }, null), 'writers_wrote'); if (!is(r, null, 'exact', null)) wrong.push('no group: the row is empty and names none ' + J(r));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R3', () => {
    const wrong = [];
    const five = ['writers_1_day', 'writers_2_3_days', 'writers_4_days', 'writers_1to3_days', 'writers_2plus_days'];
    for (const [[d1, d23, d4], w, want] of bucketCases) {
      const r = ses({ writers_wrote: w, writers_1_day: d1, writers_2_3_days: d23, writers_4_days: d4, writers_1to3_days: d1 + d23, writers_2plus_days: d23 + d4 }, 60);
      for (const m of five) {
        const row = find(r, m); const g = w >= 5 ? w : null;
        const okRow = want[m] ? is(row, want[m][0], want[m][1], g) : is(row, null, 'exact', g);
        if (!okRow) wrong.push(`${J([d1, d23, d4])} ${m}: ${J(row && [row.value, row.how, row.of_group])} want ${J(want[m] || 'empty')}`);
      }
    }
    return { pass: wrong.length === 0, detail: J({ wrong: wrong.slice(0, 5) }) };
  });
  run('R4', () => {
    const wrong = [];
    const r4 = ses({}, 40, { amounts: { minutes_written: { value: 103, writers: 4 }, words_written: { value: 870, writers: 5 }, middle_session_minutes: { value: 10, writers: 4 }, middle_session_words: { value: null, writers: 0 }, middle_seconds_to_key: { value: 35, writers: 5 } } });
    const want = { minutes_written: null, words_written: 870, middle_session_minutes: null, middle_session_words: null, middle_seconds_to_key: 35 };
    for (const [m, v] of Object.entries(want)) { const row = find(r4, m); if (!row || row.value !== v || row.how !== 'exact' || row.of_group !== null) wrong.push(`${m} ${J(row)} want ${v}`); }
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R5', () => {
    const wrong = [];
    const d = Object.fromEntries(DOOR_WORDS.map((w) => [w, 0]));
    d[DOOR_WORDS[0]] = 0; d[DOOR_WORDS[1]] = 3; d[DOOR_WORDS[2]] = 8; d[DOOR_WORDS[3]] = 17;
    let r = M.sessionRows('2026-12-07', week({ parts: { writers_door: d, writers_surface: { page: 0, journal: 0, sprint: 0, script: 0 } }, groups: { alpha_open: 20 } }), 40);
    const doors = r.filter((x) => x.measure === 'writers_door');
    if (doors.length !== DOOR_WORDS.length) wrong.push('a row for every door: ' + doors.length + ' of ' + DOOR_WORDS.length);
    if (!is(find(r, 'writers_door', DOOR_WORDS[0]), 0, 'exact', 20)) wrong.push('none ' + J(find(r, 'writers_door', DOOR_WORDS[0])));
    if (!is(find(r, 'writers_door', DOOR_WORDS[1]), null, 'exact', 20)) wrong.push('3 of 20 ' + J(find(r, 'writers_door', DOOR_WORDS[1])));
    if (!is(find(r, 'writers_door', DOOR_WORDS[2]), 8, 'exact', 20)) wrong.push('8 of 20 ' + J(find(r, 'writers_door', DOOR_WORDS[2])));
    if (!is(find(r, 'writers_door', DOOR_WORDS[3]), 16, 'atleast', 20)) wrong.push('17 of 20 ' + J(find(r, 'writers_door', DOOR_WORDS[3])));
    r = M.sessionRows('2026-12-07', week({ parts: { writers_door: d, writers_surface: { page: 0, journal: 0, sprint: 0, script: 0 } }, groups: { alpha_open: 3 } }), 40);
    if (!r.filter((x) => x.measure === 'writers_door').every((x) => x.value === null && x.of_group === null)) wrong.push('3 who said yes: a group under five tells nothing');
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R6', () => {
    const wrong = [];
    const r = M.sessionRows('2026-12-07', week({ counts: { writers_wrote: 30 }, parts: { writers_door: Object.fromEntries(DOOR_WORDS.map((w) => [w, 0])), writers_surface: { page: 30, journal: 28, sprint: 0, script: 4 } } }), 40);
    if (!is(find(r, 'writers_surface', 'page'), 30, 'exact', 30)) wrong.push('page ' + J(find(r, 'writers_surface', 'page')));
    if (!is(find(r, 'writers_surface', 'journal'), 26, 'atleast', 30)) wrong.push('journal ' + J(find(r, 'writers_surface', 'journal')));
    if (!is(find(r, 'writers_surface', 'sprint'), 0, 'exact', 30)) wrong.push('sprint ' + J(find(r, 'writers_surface', 'sprint')));
    if (!is(find(r, 'writers_surface', 'script'), null, 'exact', 30)) wrong.push('script ' + J(find(r, 'writers_surface', 'script')));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R7', () => {
    const wrong = [];
    let r = M.cohortRows('2026-12-01', { month: '2026-12-01', counts: { writers_joined: 25, writers_back_day1: 20, writers_back_week1: 22, writers_back_week4: 0 } });
    if (!r.every((x) => x.span === 'month' && x.starts === '2026-12-01')) wrong.push('span and start');
    if (!is(find(r, 'writers_joined'), 25, 'exact', 25)) wrong.push('joined ' + J(find(r, 'writers_joined')));
    if (!is(find(r, 'writers_back_day1'), 20, 'exact', 25)) wrong.push('day1 ' + J(find(r, 'writers_back_day1')));
    if (!is(find(r, 'writers_back_week1'), 21, 'atleast', 25)) wrong.push('week1 ' + J(find(r, 'writers_back_week1')));
    if (!is(find(r, 'writers_back_week4'), 0, 'exact', 25)) wrong.push('week4 ' + J(find(r, 'writers_back_week4')));
    r = M.cohortRows('2026-12-01', { month: '2026-12-01', counts: { writers_joined: 3, writers_back_day1: 3, writers_back_week1: 0, writers_back_week4: 0 } });
    if (!r.every((x) => x.value === null && x.of_group === null)) wrong.push('3 joined: nothing');
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R8', () => {
    const wrong = [];
    const note = (s) => { if (wrong.length < 6) wrong.push(s); };
    const bucketMeasures = { writers_1_day: [0], writers_2_3_days: [1], writers_4_days: [2], writers_1to3_days: [0, 1], writers_2plus_days: [1, 2] };
    for (let G = 0; G <= 60; G += 1) {
      for (let c = 0; c <= G; c += 1) {
        const rows = [...acc({ accounts_open: G, accounts_joined: c, accounts_leaving: c }), ...M.cohortRows('2026-12-01', { month: '2026-12-01', counts: { writers_joined: G, writers_back_day1: c, writers_back_week1: c, writers_back_week4: c } })];
        for (const r of rows) {
          if (!tableTakes(r)) note(`table refuses ${J(r)}`);
          if (r.of_group !== null && r.of_group < 5) note(`group under five written ${J(r)}`);
        }
      }
    }
    for (let W = 0; W <= 36; W += 1) {
      for (let d1 = 0; d1 <= W; d1 += 1) for (let d23 = 0; d23 <= W - d1; d23 += 1) {
        const d4 = W - d1 - d23;
        const rows = ses({ writers_wrote: W, writers_1_day: d1, writers_2_3_days: d23, writers_4_days: d4, writers_1to3_days: d1 + d23, writers_2plus_days: d23 + d4 }, 60);
        for (const r of rows) {
          if (!tableTakes(r)) note(`table refuses ${J(r)} (W=${W} ${d1},${d23},${d4})`);
          if (r.of_group !== null && r.of_group < 5) note(`group under five written ${J(r)}`);
        }
        const shown = rows.filter((r) => bucketMeasures[r.measure] && r.value !== null);
        if (shown.some((r) => r.how !== 'exact')) note(`a bucket that is "atleast" (W=${W} ${d1},${d23},${d4})`);
        const covered = shown.flatMap((r) => bucketMeasures[r.measure]);
        const sum = shown.reduce((a, r) => a + r.value, 0);
        if (shown.length && (sum !== W || new Set(covered).size !== covered.length || covered.length !== 3)) note(`the shown buckets do not make the group (W=${W} ${d1},${d23},${d4}): ${J(shown.map((r) => [r.measure, r.value]))}`);
      }
      const doors = Object.fromEntries(DOOR_WORDS.map((w, i) => [w, Math.min(W, i * 3)]));
      for (const r of M.sessionRows('2026-12-07', week({ counts: { writers_wrote: W }, parts: { writers_door: doors, writers_surface: { page: W, journal: Math.max(0, W - 2), sprint: 0, script: Math.min(W, 4) } }, groups: { alpha_open: W } }), 60).filter((x) => x.measure === 'writers_door' || x.measure === 'writers_surface')) {
        if (!tableTakes(r)) note(`table refuses ${J(r)}`);
      }
    }
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('R9', () => {
    const wrong = [];
    const rows = [...acc({}), ...ses({}), ...M.cohortRows('2026-12-01', { month: '2026-12-01', counts: { writers_joined: 25, writers_back_day1: 20, writers_back_week1: 22, writers_back_week4: 0 } })];
    const names = new Set([...COUNTS, ...AMOUNTS]);
    if (!COUNTS.length || !AMOUNTS.length || !DOOR_WORDS.length || !SURFACE_WORDS.length) wrong.push('the wall\'s lists could not be read');
    for (const r of rows) {
      if (!names.has(r.measure)) wrong.push('measure not on the wall: ' + r.measure);
      if (r.measure === 'writers_door' && !DOOR_WORDS.includes(r.part)) wrong.push('door not on the list: ' + r.part);
      if (r.measure === 'writers_surface' && !SURFACE_WORDS.includes(r.part)) wrong.push('surface not on the list: ' + r.part);
      if (r.measure !== 'writers_door' && r.measure !== 'writers_surface' && r.part !== '') wrong.push('a part on a measure that takes none: ' + r.measure);
    }
    const keys = rows.map((r) => `${r.span}|${r.starts}|${r.measure}|${r.part}`);
    if (new Set(keys).size !== keys.length) wrong.push('a row twice');
    return { pass: wrong.length === 0, detail: J({ wrong: wrong.slice(0, 5) }) };
  });
  run('R10', () => ({ pass: !/Date\.now\s*\(|new Date\s*\(\s*\)|performance\.now|hrtime/.test(text), detail: 'no clock read in dashRows.ts' }));
  return R;
};

if (!src) {
  for (const n of NAMES) ok(n, false, 'apps/server/src/dashRows.ts missing');
} else {
  const R = suite(src);
  NAMES.slice(0, 10).forEach((n, i) => ok(n, R['R' + (i + 1)].pass, R['R' + (i + 1)].detail));
  const mut = (name, from, to, key) => {
    if (!src.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 60)); return; }
    let RM; try { RM = suite(src.replace(from, to)); } catch (e) { RM = { [key]: { pass: false } }; }
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut(NAMES[10], 'dashFoldParts(parts, W)', '({ groupHidden: false, parts: parts.map((p, i) => ({ ...dashFloor(p, W), covers: [i] })) })', 'R3');
  mut(NAMES[11], 'const MIN_WRITERS = 5;', 'const MIN_WRITERS = 1;', 'R4');
  mut(NAMES[12], 'const doorGroup = c.groups.alpha_open;', 'const doorGroup = c.counts.writers_wrote;', 'R5');
  mut(NAMES[13], 'g !== null && g >= 5 ? g : null', 'g', 'R8');
  mut(NAMES[14], "'0,1': 'writers_1to3_days'", "'0,1': 'writers_2plus_days'", 'R3');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nDASH-ROWS VERIFY: PASS (${checks.length} checks)` : `\nDASH-ROWS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
