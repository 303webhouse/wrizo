// TRUST: THE DASHBOARD GOES LIVE (Fable, Dec 30, 4:52 pm; Nick, 4:49 pm). Browserless: the switches, the two days, the notice's sentences and the boot order, read from the source that ships.
//   U1  the switches of the turn-on list are ON: first steps (route and call), the Tutor's daily count, the nightly job, the owner's door and the owner's page
//   U2  the account lookup and the day last signed in are ON, and sentence 13 stands in the notice word for word (Nick's yes to its words, Jan 1, 2027, 11:43 am; before it both stayed off)
//   U3  the first week counted is a Monday at least seven days after the notice's new date; the first month of joiners begins after it
//   U4  the notice says sentences 0, 1, 2 and 5 of Dec 13 and sentences 5 and 6 of Part B, word for word, each in its section
//   U5  sentences 3 and 8 are NOT in the notice, and nothing they name is collected: the record takes the fourteen doors only, a sitting keeps no theme
//   U6  the server builds the wall after the migrations and before it listens, and starts the nightly job
//   U7  the notice carries its new date, so her card tells her once
// Run: node scripts/harness/dash-live-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const rd = (url) => (fs.existsSync(url) ? fs.readFileSync(url, 'utf8').split('\r\n').join('\n') : '');
const app = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const srv = (rel) => rd(new URL(`../../../server/src/${rel}`, import.meta.url));
const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const isOn = (src, name) => new RegExp(`export const ${name}(?::\\s*boolean)? = true\\b`).test(code(src));
const isOff = (src, name) => new RegExp(`export const ${name}(?::\\s*boolean)? = false\\b`).test(code(src));
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}

const ON = [
  ['FIRST_STEPS_ON', srv('firstStepsRoutes.ts')], ['FIRST_STEP_CALL_ON', app('store/firstSteps.ts')], ['TUTOR_COUNT_ON', srv('tutorCount.ts')],
  ['DASH_JOB_ON', srv('dashJob.ts')], ['DASH_DOOR_ON', srv('dashDoor.ts')], ['OWNER_PAGE_ON', app('owner/gate.ts')],
];
const notOn = ON.filter(([n, s]) => !isOn(s, n)).map(([n]) => n);
ok('U1 the switches of the turn-on list are on', notOn.length === 0, J(notOn));
// PARKED (Fable, Jan 1: his yes to sentence 13), the old line verbatim:
//> ok('U2 the account lookup and the day last signed in stay off', isOff(srv('accountLookup.ts'), 'ACCOUNT_LOOKUP_ON') && isOff(srv('signedInDay.ts'), 'SIGNED_IN_DAY_ON'));

const facts = load(app('store/legalFacts.ts'));
const changed = facts.LEGAL_FACTS?.privacyChangedOn ?? '';
const job = code(srv('dashJob.ts'));
const firstDay = /DASH_FIRST_DAY = '(\d{4}-\d\d-\d\d)'/.exec(job)?.[1] ?? '';
const firstMonth = /DASH_FIRST_MONTH = '(\d{4}-\d\d-\d\d)'/.exec(job)?.[1] ?? '';
const at = (d) => Date.parse(`${d}T00:00:00Z`);
const gap = (at(firstDay) - at(changed)) / 86400000;
ok('U3 the first week counted is a Monday at least seven days after the notice\'s date; the first month begins after it',
  new Date(at(firstDay)).getUTCDay() === 1 && gap >= 7 && gap <= 20 && firstMonth.endsWith('-01') && at(firstMonth) > at(changed), J({ changed, firstDay, firstMonth }));

const door = (f, k) => ({ [k]: isOn(app(f), k) });
const text = load(app('store/legalText.ts'), {
  './legalFacts': facts, '../reorg/backMenu/notesDoor': door('reorg/backMenu/notesDoor.ts', 'NOTES_DOOR_ON'),
  './fileItDoor': door('store/fileItDoor.ts', 'FILE_IT_ON'), './questionsDoor': door('store/questionsDoor.ts', 'QUESTIONS_ON'),
});
const section = (heading) => (text.PRIVACY.sections.find((s) => s.heading === heading)?.body ?? []);
const all = [...text.PRIVACY.intro, ...text.PRIVACY.sections.flatMap((s) => s.body)].join('\n');
const S = {
  zero: 'For now, Wrizo is for writers in the United States only.',
  // PARKED (Dec 30: the sentence said less than the count takes; the new words wait on Nick's yes), the old line verbatim:
  //   one: "Each day we keep two totals for the whole app, with no account on either: how many times the Tutor or Studio was asked, and how many of those a daily limit stopped. Once a day we also keep how much space writers' files take up together. They are numbers only: never what anyone asked, what it answered or what was written.",
  one: "Each day we keep two totals for the whole app, with no account on either: how many times the AI was asked, and how many of those a daily limit stopped. Once a day we also keep how much space writers' files take up together. They are numbers only: never what anyone asked, what it answered or what was written.",
  two: 'Before you have an account, each time a visitor reaches a first step, such as writing a hundred words or picking a theme, we add one to a daily total. We keep nothing about the visitor: no account, no cookie, and no address with the count. (Like any website, our host can see the network address a request comes from.)',
  five: 'Each time the owner opens the dashboard of totals, we record who, when and which screen. That record is only ever added to.',
  b5: 'We count totals from what your account already holds, such as how many writers wrote this week: never your words, and never a number about fewer than five writers.',
  b6: 'no analytics except those totals and the Alpha record described below',
};
const where = {
  zero: section('Who Wrizo is for').includes(S.zero), one: section('What we keep').includes(S.one), two: section('What we keep').includes(S.two),
  five: section('Who else gets to see it').includes(S.five), b5: section('What we keep').includes(S.b5),
  b6: section('What stays on your device').some((p) => p.includes(S.b6)),
};
ok('U4 sentences 0, 1, 2, 5 and Part B 5 and 6 are in the notice word for word, each in its section', Object.values(where).every(Boolean), J(where));

const thirteen = 'We keep the day you last signed in. If you write to us for help, the owner can look up your account by your email address. They see five things: the day it was made, the day you last signed in, and whether it is open or deleted. They also see whether you share the Alpha record and whether you are left out of the totals. They see nothing you wrote, and we record each time they look.';
ok('U2 the account lookup and the day last signed in are on, and sentence 13 is in the notice word for word', isOn(srv('accountLookup.ts'), 'ACCOUNT_LOOKUP_ON') && isOn(srv('signedInDay.ts'), 'SIGNED_IN_DAY_ON') && section('What we keep').includes(thirteen), J({ look: isOn(srv('accountLookup.ts'), 'ACCOUNT_LOOKUP_ON'), day: isOn(srv('signedInDay.ts'), 'SIGNED_IN_DAY_ON'), said: section('What we keep').includes(thirteen) }));
const record = code(srv('alphaRecord.ts'));
const notYet = {
  three: !/which writing mode you open/i.test(all) && !/ALPHA_DOORS_NEXT/.test(record),
  eight: !/how many minutes you spent in each/i.test(all) && !/sessions_log add column if not exists theme\b/.test(srv('migrate.ts')),
  //> thirteen: !/the day you last signed in/i.test(all),
};
ok('U5 sentences 3 and 8 are not in the notice, and what they name is not collected', Object.values(notYet).every(Boolean), J(notYet));

const index = code(srv('index.ts'));
const order = ['runMigrations()', 'buildWallAtBoot(pool)', 'app.listen(', 'startDashJob(pool)'].map((w) => index.lastIndexOf(w));
ok('U6 the wall is built after the migrations and before the app listens, and the nightly job is started', order.every((n) => n > 0) && order.every((n, i) => i === 0 || n > order[i - 1]), J(order));
//> ok('U7 the notice carries its new date', changed === '2026-12-30', J(changed));
// (Fable at the join, Dec 31: the notice is dated the day it goes live, so the check asks for that day or a later one. ON THAT DAY look at dashJob.ts too: DASH_FIRST_DAY is a Monday at least seven days after it, and DASH_FIRST_MONTH begins after it: U3 is red until both are right.)
ok('U7 the notice carries its new date, or a later one', changed >= '2026-12-30', J(changed));

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass || !c.detail ? '' : `  ${c.detail}`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nDASH-LIVE-UNIT VERIFY: PASS (${checks.length} checks)` : `\nDASH-LIVE-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
