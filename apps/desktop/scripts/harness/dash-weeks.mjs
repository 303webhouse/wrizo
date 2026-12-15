// TRUST step C3b (Fable, Dec 13, 4:01 pm: "the C3 plan is approved as written ... the counts take the week's start as an argument and never read the clock").
// THE WEEK BOUNDARIES AS A PURE FUNCTION, before any count or job uses them. apps/server/src/dashWeeks.ts says which spans (weeks, Monday to Sunday in UTC, or calendar months) are CLOSED and still unfilled, so the nightly job fills each once, oldest first, and never a half-finished one. BROWSERLESS: the real file is transpiled and run, no database, no clock.
//   B1  weekStart: Monday on or before any day, across a month end, a year end and a leap day; a Monday and a Sunday stay in their own week
//   B2  addDays and monthStart across month, year and leap boundaries
//   B3  the lags: a week's ACCOUNT numbers are due the day after its last day; its SESSION numbers three days after that; the same for a month
//   B4  weeksDue returns the unfilled closed weeks, oldest first, never one already filled, never one before the first full week, never a week still open; a night the job did not run is made up the next night
//   B5  nothing reads the clock: no Date.now, no new Date() with no argument, no performance or hrtime (the day is always passed in)
//   B6  months: the span, the first full month, December into January
//   B7  a bad day, a bad first day or a missing list gives nothing and never throws; a run makes up at most eight spans
//   B8  a month's COMING-BACK (C3c, Fable Dec 13, 6:02 pm: "a third lag for a month's coming-back (about 38 days): yes"): the cohort lag is 38 days after the month ends, so the last joiner's day 34 and the sync days have passed
//   B9  a DAY is a span too (S6, Fable Dec 14, 9:31 am: "the day span: yes"): a day's numbers are due the day after it, the first day is the first day itself (no part-span to skip), a filled day is skipped, at most eight a run
// Mutants (each asserted to have LANDED and to turn its own check red): MB1 the account lag one day short; MB2 sessions given no extra days; MB3 newest first; MB4 the part-week before the first Monday counted; MB5 the clock read; MB6 the cohort lag cut to the sessions' three days.
// Run: node scripts/harness/dash-weeks.mjs   (from apps/desktop)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const serverSrc = (rel) => { const u = new URL(`../../../server/${rel}`, import.meta.url); return existsSync(u) ? lf(readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const same = (a, b) => J(a) === J(b);

const src = serverSrc('src/dashWeeks.ts');
const NAMES = [
  'B1 weekStart: the Monday on or before, across month ends, year ends and a leap day', 'B2 addDays and monthStart across month, year and leap boundaries',
  'B3 the lags: accounts the day after the span ends, sessions three days after that', 'B4 weeksDue: closed, unfilled, oldest first, none before the first full week, a missed night made up',
  'B5 nothing reads the clock', 'B6 months: the span, the first full month, December into January', 'B7 bad input gives nothing and never throws; at most eight spans a run', 'B8 the cohort lag: the coming-back of a month is due 38 days after the month ends',
  'MB1 (mutant) the account lag one day short: B3 turns red (LANDED)', 'MB2 (mutant) sessions given no extra days: B3 turns red (LANDED)', 'MB3 (mutant) newest first: B4 turns red (LANDED)',
  'MB4 (mutant) the part-week before the first Monday counted: B4 turns red (LANDED)', 'MB5 (mutant) the clock read: B5 turns red (LANDED)', 'MB6 (mutant) the cohort lag cut to three days: B8 turns red (LANDED)', 'B9 days: a day is due the day after it, from the first day itself, filled days skipped, eight at most', 'MB7 (mutant) a day span that steps two days: B9 turns red (LANDED)',
];

const suite = (text) => {
  const M = load(text);
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const due = (o) => M.spansDue({ span: 'week', lag: 'accounts', filled: [], firstDay: '2026-12-07', today: '2026-12-14', ...o });
  run('B1', () => {
    const t = [['2026-12-07', '2026-12-07'], ['2026-12-13', '2026-12-07'], ['2026-12-14', '2026-12-14'], ['2026-12-31', '2026-12-28'], ['2027-01-01', '2026-12-28'], ['2027-01-03', '2026-12-28'], ['2027-01-04', '2027-01-04'],
      ['2028-02-29', '2028-02-28'], ['2028-03-01', '2028-02-28'], ['2026-03-01', '2026-02-23'], ['2024-12-30', '2024-12-30'], ['2026-07-04', '2026-06-29']];
    const bad = t.filter(([d, w]) => M.weekStart(d) !== w).map(([d, w]) => `${d}->${M.weekStart(d)} (want ${w})`);
    return { pass: bad.length === 0, detail: J({ bad }) };
  });
  run('B2', () => {
    const t = [['2026-12-31', 1, '2027-01-01'], ['2028-02-28', 1, '2028-02-29'], ['2028-02-29', 1, '2028-03-01'], ['2027-02-28', 1, '2027-03-01'], ['2026-12-28', 7, '2027-01-04'], ['2026-03-01', -1, '2026-02-28'], ['2026-12-14', 0, '2026-12-14']];
    const bad = t.filter(([d, n, w]) => M.addDays(d, n) !== w).map(([d, n, w]) => `${d}+${n}->${M.addDays(d, n)} (want ${w})`);
    const ms = [['2026-12-31', '2026-12-01'], ['2026-02-17', '2026-02-01'], ['2028-02-29', '2028-02-01']].filter(([d, w]) => M.monthStart(d) !== w);
    return { pass: bad.length === 0 && ms.length === 0, detail: J({ bad, ms }) };
  });
  run('B3', () => {
    // the week 2026-12-07 to 2026-12-13
    const a = (today) => due({ today, lag: 'accounts' }); const s = (today) => due({ today, lag: 'sessions' });
    const wrong = [];
    if (!same(a('2026-12-13'), [])) wrong.push('accounts on the last day: ' + J(a('2026-12-13')));
    if (!same(a('2026-12-14'), ['2026-12-07'])) wrong.push('accounts the day after: ' + J(a('2026-12-14')));
    if (!same(s('2026-12-14'), [])) wrong.push('sessions the day after: ' + J(s('2026-12-14')));
    if (!same(s('2026-12-16'), [])) wrong.push('sessions two days after the day after: ' + J(s('2026-12-16')));
    if (!same(s('2026-12-17'), ['2026-12-07'])) wrong.push('sessions three days after: ' + J(s('2026-12-17')));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('B4', () => {
    const wrong = [];
    const three = due({ firstDay: '2026-12-07', today: '2026-12-29', filled: [] });
    if (!same(three, ['2026-12-07', '2026-12-14', '2026-12-21'])) wrong.push('oldest first: ' + J(three));
    const skip = due({ firstDay: '2026-12-07', today: '2026-12-29', filled: ['2026-12-14'] });
    if (!same(skip, ['2026-12-07', '2026-12-21'])) wrong.push('skips filled: ' + J(skip));
    const mid = due({ firstDay: '2026-12-09', today: '2026-12-29', filled: [] });
    if (!same(mid, ['2026-12-14', '2026-12-21'])) wrong.push('first day mid-week, the part-week is never filled: ' + J(mid));
    const open = due({ firstDay: '2026-12-07', today: '2026-12-27', filled: [] });
    if (!same(open, ['2026-12-07', '2026-12-14'])) wrong.push('the open week (21st to 27th) is not due: ' + J(open));
    const all = due({ firstDay: '2026-12-07', today: '2026-12-29', filled: ['2026-12-07', '2026-12-14', '2026-12-21'] });
    if (!same(all, [])) wrong.push('everything filled gives nothing: ' + J(all));
    const catchUp = due({ firstDay: '2026-12-07', today: '2027-01-12', filled: ['2026-12-07'] });
    if (!same(catchUp, ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04'])) wrong.push('a missed fortnight is made up: ' + J(catchUp));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('B5', () => ({ pass: !/Date\.now\s*\(|new Date\s*\(\s*\)|performance\.now|hrtime|process\.uptime/.test(text), detail: 'no clock read in dashWeeks.ts' }));
  run('B6', () => {
    const m = (o) => M.spansDue({ span: 'month', lag: 'accounts', filled: [], firstDay: '2026-11-01', today: '2026-12-01', ...o });
    const wrong = [];
    if (!same(m({}), ['2026-11-01'])) wrong.push('November closes on 1 December: ' + J(m({})));
    if (!same(m({ today: '2026-11-30' }), [])) wrong.push('not on 30 November: ' + J(m({ today: '2026-11-30' })));
    if (!same(m({ firstDay: '2026-11-15', today: '2027-01-01' }), ['2026-12-01'])) wrong.push('first full month: ' + J(m({ firstDay: '2026-11-15', today: '2027-01-01' })));
    if (!same(m({ firstDay: '2026-12-01', today: '2027-01-01' }), ['2026-12-01'])) wrong.push('December into January: ' + J(m({ firstDay: '2026-12-01', today: '2027-01-01' })));
    if (!same(m({ lag: 'sessions', firstDay: '2026-12-01', today: '2027-01-03' }), [])) wrong.push('sessions wait three more: ' + J(m({ lag: 'sessions', firstDay: '2026-12-01', today: '2027-01-03' })));
    if (!same(m({ lag: 'sessions', firstDay: '2026-12-01', today: '2027-01-04' }), ['2026-12-01'])) wrong.push('sessions on the 4th: ' + J(m({ lag: 'sessions', firstDay: '2026-12-01', today: '2027-01-04' })));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('B7', () => {
    const wrong = [];
    for (const o of [{ today: 'nope' }, { today: '2026-02-30' }, { firstDay: '' }, { firstDay: '2026-13-01' }, { filled: null }, { span: 'year' }, { lag: 'nobody' }, { today: undefined }]) {
      let r; try { r = due(o); } catch (e) { wrong.push('threw ' + J(o)); continue; }
      if (!Array.isArray(r) || r.length !== 0) wrong.push('not empty ' + J(o) + ' -> ' + J(r));
    }
    const long = due({ firstDay: '2024-01-01', today: '2026-12-29' });
    if (long.length !== 8 || long[0] !== '2024-01-01') wrong.push('eight at most, oldest first: ' + long.length + ' ' + long[0]);
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('B8', () => {
    const m = (o) => M.spansDue({ span: 'month', lag: 'cohort', filled: [], firstDay: '2026-11-01', today: '2027-01-08', ...o });
    const wrong = [];
    if (!same(m({ today: '2027-01-07' }), [])) wrong.push('the day before: ' + J(m({ today: '2027-01-07' })));
    if (!same(m({}), ['2026-11-01'])) wrong.push('38 days after 30 November: ' + J(m({})));
    if (!same(m({ today: '2027-02-08' }), ['2026-11-01', '2026-12-01'])) wrong.push('both months: ' + J(m({ today: '2027-02-08' })));
    if (!same(m({ today: '2027-02-07' }), ['2026-11-01'])) wrong.push('December not yet: ' + J(m({ today: '2027-02-07' })));
    if (!same(m({ filled: ['2026-11-01'], today: '2027-02-08' }), ['2026-12-01'])) wrong.push('November already filled: ' + J(m({ filled: ['2026-11-01'], today: '2027-02-08' })));
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  run('B9', () => {
    const d = (o) => M.spansDue({ span: 'day', lag: 'accounts', filled: [], firstDay: '2026-12-07', today: '2026-12-10', ...o });
    const wrong = [];
    if (!same(d({ today: '2026-12-07' }), [])) wrong.push('the day itself: ' + J(d({ today: '2026-12-07' })));
    if (!same(d({ today: '2026-12-08' }), ['2026-12-07'])) wrong.push('the day after: ' + J(d({ today: '2026-12-08' })));
    if (!same(d({}), ['2026-12-07', '2026-12-08', '2026-12-09'])) wrong.push('three days: ' + J(d({})));
    if (!same(d({ filled: ['2026-12-08'] }), ['2026-12-07', '2026-12-09'])) wrong.push('one filled: ' + J(d({ filled: ['2026-12-08'] })));
    if (!same(d({ firstDay: '2026-12-09', today: '2026-12-11' }), ['2026-12-09', '2026-12-10'])) wrong.push('a first day mid-week: ' + J(d({ firstDay: '2026-12-09', today: '2026-12-11' })));
    if (d({ today: '2027-01-30' }).length !== 8) wrong.push('eight at most: ' + d({ today: '2027-01-30' }).length);
    return { pass: wrong.length === 0, detail: J({ wrong }) };
  });
  return R;
};

if (!src) {
  for (const n of NAMES) ok(n, false, 'apps/server/src/dashWeeks.ts missing');
} else {
  const R = suite(src);
  NAMES.slice(0, 8).forEach((n, i) => ok(n, R['B' + (i + 1)].pass, R['B' + (i + 1)].detail));
  const mut = (name, from, to, key) => {
    if (!src.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 60)); return; }
    let RM; try { RM = suite(src.replace(from, to)); } catch (e) { RM = { [key]: { pass: false } }; }
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut(NAMES[8], 'accounts: 0,', 'accounts: -1,', 'B3');
  mut(NAMES[9], 'sessions: 3,', 'sessions: 0,', 'B3');
  mut(NAMES[10], '// ORDER-BEGIN', 'out.reverse();\n  // ORDER-BEGIN', 'B4');
  mut(NAMES[11], '// FIRST-BEGIN', 'return firstDay;\n  // FIRST-BEGIN', 'B4');
  mut(NAMES[12], '// CLOCK-BEGIN', 'const _clock = Date.now();\n  // CLOCK-BEGIN', 'B5');
  mut(NAMES[13], 'cohort: 38,', 'cohort: 3,', 'B8');
  ok(NAMES[14], R.B9.pass, R.B9.detail);
  mut(NAMES[15], 'addDays(start, 1)', 'addDays(start, 2)', 'B9');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nDASH-WEEKS VERIFY: PASS (${checks.length} checks)` : `\nDASH-WEEKS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
