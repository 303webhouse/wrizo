// TRUST Q5 - THE ALPHA RECORD, THE SERVER'S HALF (Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm): for the invited writers who say yes, which doors they open and on which day, and nothing else; gone when
// they switch it off, delete their account, or the Alpha ends. BROWSERLESS and DATABASE-FREE: a stand-in database reads the SQL it is given (a condition taken out of the text is a condition not applied); the real src/alphaDoors.ts,
// alphaRecord.ts and accountTables.ts are transpiled and run. No address, name or password is used or printed.
//   A1  nothing is kept unless she is marked, has said yes, is not deleted and the Alpha is not over
//   A2  only doors on the fixed list are kept; anything else sent is dropped
//   A3  at most 100 a request and 500 a day
//   A4  a row holds her id, the door and the day: nothing else, and the day is the server's own
//   A5  yes stamps consent; no clears it and deletes HER rows at once, in one transaction; a writer who is not marked can answer nothing
//   A6  what she is told: invited, asked, on; an Alpha that is over invites no one
//   A7  the end: every row deleted and every mark and answer cleared, in one transaction
//   A8  the end date: only a real YYYY-MM-DD; the Alpha lasts through that day and is over the next
//   A9  the wiring: the columns and the table (which goes with her account), the one table list, three signed-in rate-limited routes, the daily job, the setting
//   A10 the two scripts: invite prints one word and never the address; end deletes the same things and prints a count
// Mutants (each asserted to have LANDED and to turn its own check red): MA1 consent not asked for; MA2 any door kept; MA3 no daily limit; MA4 "no" keeps her rows; MA5 the end keeps the marks.
// Run: node apps/server/scripts/harness/alpha-record.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const serverDir = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const lf = (s) => s.split('\r\n').join('\n');
const src = (rel) => (existsSync(join(serverDir, rel)) ? lf(readFileSync(join(serverDir, rel), 'utf8')) : null);
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();

const TODAY = '2026-12-10';
const YESTERDAY = '2026-12-09';

// A STAND-IN DATABASE. It knows the few statements these rules need and applies only the conditions the SQL text itself carries; anything it does not know throws, so a new statement cannot slip by unread.
function fakeDb(users, events = []) {
  const state = { users: structuredClone(users), events: structuredClone(events), log: [] };
  let snapshot = null;
  const eligible = (u, s) => (!/alpha_invited_at is not null/.test(s) || u.invited) && (!/alpha_consent_at is not null/.test(s) || u.consent) && (!/account_deleted_at is null/.test(s) || !u.deleted);
  const client = {
    async query(sql, params = []) {
      const s = flat(sql);
      state.log.push({ sql: s, params });
      if (s === 'begin') { snapshot = structuredClone({ users: state.users, events: state.events }); return { rows: [], rowCount: 0 }; }
      if (s === 'commit') { snapshot = null; return { rows: [], rowCount: 0 }; }
      if (s === 'rollback') { if (snapshot) { state.users = snapshot.users; state.events = snapshot.events; snapshot = null; } return { rows: [], rowCount: 0 }; }
      if (/^select .*from users where id = \$1/.test(s)) {
        const u = state.users.find((x) => x.id === params[0] && eligible(x, s));
        const rows = u ? [{ id: u.id, alpha_invited_at: u.invited ? new Date() : null, alpha_consent_at: u.consent ? new Date() : null, alpha_asked_at: u.asked ? new Date() : null }] : [];
        return { rows, rowCount: rows.length };
      }
      if (/^select count\(\*\).* from alpha_events where user_id = \$1/.test(s)) {
        const n = state.events.filter((e) => e.user === params[0] && (!/at = current_date/.test(s) || e.at === TODAY)).length;
        return { rows: [{ n }], rowCount: 1 };
      }
      if (/^insert into alpha_events/.test(s)) {
        const cols = /^insert into alpha_events \(([^)]*)\)/.exec(s)[1].split(',').map((c) => c.trim());
        const doors = params.find((p) => Array.isArray(p)) ?? [];
        for (const door of doors) state.events.push({ user: params[0], door, at: /current_date/.test(s) ? TODAY : String(params[2]), cols, nparams: params.length });
        return { rows: [], rowCount: doors.length };
      }
      if (/^update users set /.test(s)) {
        const set = /^update users set (.*?)(?: where (.*?))?(?: returning .*)?$/.exec(s);
        const assigns = set[1]; const where = set[2] ?? '';
        const hit = state.users.filter((u) => (/(^| )id = \$1/.test(where) ? u.id === params[0] : /email = \$1/.test(where) ? u.email === params[0] : true) && eligible(u, where.replace(/alpha_\w+ is not null or .*/, '')) && (!/alpha_invited_at is null/.test(where) || !u.invited));
        for (const u of hit) {
          for (const [col, key] of [['alpha_invited_at', 'invited'], ['alpha_consent_at', 'consent'], ['alpha_asked_at', 'asked']]) {
            const m = new RegExp(`${col} = ([^,]+)`).exec(assigns);
            if (!m) continue;
            const v = m[1].trim();
            u[key] = v.startsWith('now()') ? true : v.startsWith('null') ? false : /case when \$2/.test(v) ? !!params[1] : u[key];
          }
        }
        return { rows: hit.map((u) => ({ id: u.id })), rowCount: hit.length };
      }
      if (/^delete from alpha_events/.test(s)) {
        const before = state.events.length;
        state.events = /where user_id = \$1/.test(s) ? state.events.filter((e) => e.user !== params[0]) : [];
        return { rows: [], rowCount: before - state.events.length };
      }
      if (/^select .*from users where email = \$1/.test(s)) {
        const u = state.users.find((x) => x.email === params[0] && eligible(x, s));
        const rows = u ? [{ id: u.id, alpha_invited_at: u.invited ? new Date() : null }] : [];
        return { rows, rowCount: rows.length };
      }
      throw new Error('stand-in: unknown statement: ' + s.slice(0, 90));
    },
    release() {},
  };
  return { state, query: client.query, async connect() { return client; } };
}

const who = (id, o = {}) => ({ id, email: `${id}@example.invalid`, invited: false, consent: false, asked: false, deleted: false, ...o });
const WRITERS = [
  who('plain'), who('marked', { invited: true }), who('refused', { invited: true, asked: true }), who('yes', { invited: true, asked: true, consent: true }),
  who('gone', { invited: true, asked: true, consent: true, deleted: true }), who('other', { invited: true, asked: true, consent: true }),
];
const ev = (user, n, at = TODAY) => Array.from({ length: n }, () => ({ user, door: 'rail:journal', at }));

const doorsSrc = src('src/alphaDoors.ts');
const recordSrc = src('src/alphaRecord.ts');
const tablesSrc = src('src/accountTables.ts');
let Doors = null; let loadError = '';
const mk = (text) => load(text, { './alphaDoors': Doors });
let R0 = null;
try { Doors = load(doorsSrc); R0 = mk(recordSrc); } catch (e) { loadError = String(e.message).slice(0, 160); }

const LABELS = {
  A1: 'A1 nothing is kept unless she is marked, said yes, is not deleted and the Alpha is not over',
  A2: 'A2 only doors on the fixed list are kept',
  A3: 'A3 at most 100 a request and 500 a day',
  A4: 'A4 a row holds her id, the door and the day, and nothing else',
  A5: 'A5 yes stamps consent; no deletes her rows at once, in one transaction; an unmarked writer answers nothing',
  A6: 'A6 she is told invited, asked and on; an Alpha that is over invites no one',
  A7: 'A7 the end deletes every row and clears every mark and answer, in one transaction',
  A8: 'A8 the end date: a real YYYY-MM-DD only; over from the next day',
};

async function suite(M) {
  const out = {};
  const run = async (k, fn) => { try { out[k] = await fn(); } catch (e) { out[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const note = (db, id, doors, ended = false) => M.alphaNoteDoors(db, id, doors, ended);
  await run('A1', async () => {
    const db = fakeDb(WRITERS);
    const got = [await note(db, 'plain', ['new:blank']), await note(db, 'marked', ['new:blank']), await note(db, 'refused', ['new:blank']), await note(db, 'gone', ['new:blank']), await note(db, 'yes', ['new:blank'], true)];
    const quiet = db.state.events.length;
    const kept = await note(db, 'yes', ['new:blank']);
    return { pass: got.every((n) => n === 0) && quiet === 0 && kept === 1 && db.state.events.length === 1 && db.state.events[0].user === 'yes', detail: J({ got, quiet, kept }) };
  });
  await run('A2', async () => {
    const db = fakeDb(WRITERS);
    const n = await note(db, 'yes', ['rail:trash', 'My secret chapter title', 'rail:../x', 7, null, { door: 'new:blank' }, 'NEW:BLANK', 'new:guide']);
    const odd = [await note(db, 'yes', 'new:blank'), await note(db, 'yes', undefined), await note(db, 'yes', [])];
    const doors = db.state.events.map((e) => e.door);
    return { pass: n === 2 && J(doors) === J(['rail:trash', 'new:guide']) && odd.every((x) => x === 0), detail: J({ n, doors, odd }) };
  });
  await run('A3', async () => {
    const big = fakeDb(WRITERS); const a = await note(big, 'yes', Array(250).fill('rail:plan'));
    const near = fakeDb(WRITERS, [...ev('yes', 498), ...ev('yes', 40, YESTERDAY), ...ev('other', 400)]); const b = await note(near, 'yes', Array(10).fill('rail:plan'));
    const full = fakeDb(WRITERS, ev('yes', 500)); const c = await note(full, 'yes', ['rail:plan']);
    return { pass: a === 100 && big.state.events.length === 100 && b === 2 && c === 0 && full.state.events.length === 500, detail: J({ a, b, c }) };
  });
  await run('A4', async () => {
    const db = fakeDb(WRITERS); await note(db, 'yes', ['new:story']);
    const row = db.state.events[0];
    const migrate = src('src/migrate.ts') || '';
    const body = /create table if not exists alpha_events \(([\s\S]*?)\n\s*\)[`;]/.exec(migrate)?.[1] ?? '';
    const columns = body.split('\n').map((l) => l.trim().split(' ')[0]).filter(Boolean);
    return { pass: !!row && J(row.cols) === J(['user_id', 'door', 'at']) && row.at === TODAY && row.nparams === 2 && J(columns) === J(['id', 'user_id', 'door', 'at']) && /\bat date not null/.test(body), detail: J({ cols: row?.cols, columns }) };
  });
  await run('A5', async () => {
    const yes = fakeDb(WRITERS); const a = await M.alphaAnswer(yes, 'marked', true, false); const u1 = yes.state.users.find((u) => u.id === 'marked');
    const no = fakeDb(WRITERS, [...ev('yes', 3), ...ev('other', 2)]); const b = await M.alphaAnswer(no, 'yes', false, false); const u2 = no.state.users.find((u) => u.id === 'yes');
    const order = no.state.log.map((l) => l.sql.split(' ')[0]);
    const wrap = order[0] === 'begin' && order.at(-1) === 'commit' && order.indexOf('delete') > 0;
    const plain = fakeDb(WRITERS, ev('plain', 1)); const c = await M.alphaAnswer(plain, 'plain', true, false); const d = await M.alphaAnswer(plain, 'plain', false, false);
    const over = fakeDb(WRITERS); const e = await M.alphaAnswer(over, 'marked', true, true);
    const untouched = !plain.state.users.find((u) => u.id === 'plain').consent && !plain.state.users.find((u) => u.id === 'plain').asked && plain.state.events.length === 1;
    return { pass: a === 'ok' && u1.consent && u1.asked && b === 'ok' && !u2.consent && u2.asked && no.state.events.filter((x) => x.user === 'yes').length === 0 && no.state.events.filter((x) => x.user === 'other').length === 2 && wrap && c === 'not invited' && d === 'not invited' && untouched && e === 'not invited' && !over.state.users.find((u) => u.id === 'marked').consent, detail: J({ a, b, c, d, e, wrap, untouched }) };
  });
  await run('A6', async () => {
    const db = fakeDb(WRITERS);
    const s = [];
    for (const id of ['plain', 'marked', 'refused', 'yes', 'gone']) s.push(await M.alphaState(db, id, false));
    const over = await M.alphaState(db, 'yes', true);
    const want = [[false, false, false], [true, false, false], [true, true, false], [true, true, true], [false, false, false]];
    const got = s.map((x) => [x.invited, x.asked, x.on]);
    return { pass: J(got) === J(want) && over.invited === false && over.on === false, detail: J({ got, over }) };
  });
  await run('A7', async () => {
    const db = fakeDb(WRITERS, [...ev('yes', 5), ...ev('other', 4, YESTERDAY)]);
    const r = await M.alphaEnd(db);
    const order = db.state.log.map((l) => l.sql.split(' ')[0]);
    const clear = db.state.users.every((u) => !u.invited && !u.consent && !u.asked);
    return { pass: r.rows === 9 && db.state.events.length === 0 && clear && order[0] === 'begin' && order.at(-1) === 'commit', detail: J({ r, clear, order }) };
  });
  await run('A8', async () => {
    const parse = [M.parseEndsOn('2026-12-31'), M.parseEndsOn(' 2026-12-31 '), M.parseEndsOn('31/12/2026'), M.parseEndsOn('2026-02-30'), M.parseEndsOn('soon'), M.parseEndsOn(''), M.parseEndsOn(undefined)];
    const at = (iso) => M.alphaEnded('2026-12-31', new Date(iso));
    const over = [at('2026-12-30T12:00:00Z'), at('2026-12-31T23:59:00Z'), at('2027-01-01T00:00:01Z'), M.alphaEnded(null, new Date('2030-01-01T00:00:00Z'))];
    return { pass: J(parse) === J(['2026-12-31', '2026-12-31', null, null, null, null, null]) && J(over) === J([false, false, true, false]), detail: J({ parse, over }) };
  });
  return out;
}

if (!R0) {
  for (const n of Object.values(LABELS)) ok(n, false, 'src/alphaDoors.ts or alphaRecord.ts missing: ' + loadError);
  for (const n of ['A9 the wiring', 'A10 the two scripts', 'MA1 (mutant) consent not asked for (LANDED)', 'MA2 (mutant) any door kept (LANDED)', 'MA3 (mutant) no daily limit (LANDED)', 'MA4 (mutant) "no" keeps her rows (LANDED)', 'MA5 (mutant) the end keeps the marks (LANDED)']) ok(n, false, 'files missing');
} else {
  const R = await suite(R0);
  for (const k of Object.keys(LABELS)) ok(LABELS[k], R[k].pass, R[k].detail);

  // A9 - the wiring, read from the real files
  const migrate = src('src/migrate.ts') || ''; const index = src('src/index.ts') || ''; const routes = src('src/alphaRoutes.ts') || ''; const job = src('src/accountPurgeJob.ts') || ''; const env = src('src/env.ts') || ''; const example = src('.env.example') || '';
  const w = {
    columns: ['alpha_invited_at', 'alpha_consent_at', 'alpha_asked_at'].every((c) => new RegExp(`alter table users add column if not exists ${c} timestamptz`).test(migrate)),
    cascade: /create table if not exists alpha_events[\s\S]{0,300}user_id uuid not null references users\(id\) on delete cascade/.test(migrate),
    listed: /\{ table: 'alpha_events', key: 'user_id' \}/.test(tablesSrc || ''),
    routes: /alphaRouter\.get\('\/alpha', requireAuth, /.test(routes) && /alphaRouter\.post\('\/alpha\/consent', requireAuth, limit, /.test(routes) && /alphaRouter\.post\('\/alpha\/events', requireAuth, limit, /.test(routes) && /rateLimit\(\d+, 60_000/.test(routes),
    yesOnlyBoolean: /typeof req\.body\?\.yes !== 'boolean'/.test(routes),
    quietEvents: /alphaNoteDoors\([\s\S]{0,160}res\.status\(204\)\.end\(\)/.test(routes),
    mounted: /app\.use\('\/api', alphaRouter\);/.test(index),
    daily: /alphaEnded\(env\.alphaEndsOn/.test(job) && /alphaEnd\(pool\)/.test(job),
    countOnly: !/console\.(log|error)\([^)]*\b(email|userId|\.id)\b/.test(job + routes),
    // PARKED (Dec 3: env.ts importing a file of ours crashed the checks that load env.ts alone, so the date is read where it is used), the old line verbatim:
    //   setting: /alphaEndsOn: parseEndsOn\(process\.env\.ALPHA_ENDS_ON\)/.test(env) && /^#? ?ALPHA_ENDS_ON=$/m.test(example),
    // SUCCESSOR: env.ts holds the setting as typed and imports no file of ours; the end of the Alpha reads it through the same rule (what is not a real date is no end date); the server still says so at start.
    setting: /alphaEndsOn: process\.env\.ALPHA_ENDS_ON \?\? null/.test(env) && !/from '\.\.?\//.test(env) && /env\.alphaEndsOn && !parseEndsOn\(env\.alphaEndsOn\)/.test(job) && /^#? ?ALPHA_ENDS_ON=$/m.test(example),
    typed: R0.alphaEnded('soon', new Date('2030-01-01T00:00:00Z')) === false && R0.alphaEnded('31/12/2026', new Date('2030-01-01T00:00:00Z')) === false && R0.alphaEnded('2026-13-01', new Date('2030-01-01T00:00:00Z')) === false && R0.alphaEnded(' 2026-12-31 ', new Date('2030-01-01T00:00:00Z')) === true,
  };
  ok('A9 the wiring: columns, the table that goes with her account, the table list, three signed-in rate-limited routes, the daily job, the setting', Object.values(w).every(Boolean), J(w));

  // A10 - the two scripts, on the stand-in
  let r10 = { pass: false, detail: 'invite-alpha.mjs or end-alpha.mjs missing' };
  const inviteSrc = src('scripts/invite-alpha.mjs'); const endSrc = src('scripts/end-alpha.mjs');
  if (inviteSrc && endSrc) {
    try {
      const inv = await import(pathToFileURL(join(serverDir, 'scripts', 'invite-alpha.mjs')).href);
      const end = await import(pathToFileURL(join(serverDir, 'scripts', 'end-alpha.mjs')).href);
      const printed = []; const o1 = console.log; const o2 = console.error; console.log = (...x) => printed.push(x.join(' ')); console.error = (...x) => printed.push(x.join(' '));
      let a; let b; let c; let d; let e; let f;
      const db = fakeDb(WRITERS, [...ev('yes', 2)]);
      try {
        a = await inv.inviteAlpha(db, 'plain@example.invalid'); b = await inv.inviteAlpha(db, 'plain@example.invalid'); c = await inv.inviteAlpha(db, 'nobody@example.invalid'); d = await inv.inviteAlpha(db, 'gone@example.invalid');
        e = await end.endAlpha(db, 'no'); f = await end.endAlpha(db, 'end');
      } finally { console.log = o1; console.error = o2; }
      const clear = db.state.users.every((u) => !u.invited && !u.consent && !u.asked) && db.state.events.length === 0;
      const noLeak = !/console\.(log|error)\(\s*(`[^`]*\$\{\s*(email|url)\b|(email|url)\b)/.test(inviteSrc + endSrc) && !/process\.argv\[[2-9]\]/.test(inviteSrc + endSrc);
      r10 = { pass: a === 'invited' && b === 'already invited' && c === 'no such account' && d === 'no such account' && e === 'nothing changed' && f === 'ended: 2 rows removed' && clear && printed.length === 0 && noLeak, detail: J({ a, b, c, d, e, f, clear, printed: printed.length, noLeak }) };
    } catch (err) { r10 = { pass: false, detail: 'THREW ' + String(err.message).slice(0, 160) }; }
  }
  ok('A10 the two scripts: invite says one thing and never the address; end deletes the same things and says a count', r10.pass, r10.detail);

  const mut = async (name, from, to, key) => {
    if (!recordSrc.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 60)); return; }
    const RM = await suite(mk(recordSrc.split(from).join(to)));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key, detail: String(RM[key] && RM[key].detail).slice(0, 120) }));
  };
  await mut('MA1 (mutant) consent is not asked for: A1 turns red (LANDED)', ' and alpha_consent_at is not null', '', 'A1');
  await mut('MA2 (mutant) any door is kept: A2 turns red (LANDED)', 'listed.has(d)', 'typeof d === \'string\'', 'A2');
  await mut('MA3 (mutant) no daily limit: A3 turns red (LANDED)', 'ALPHA_MAX_PER_DAY - ', 'Number.MAX_SAFE_INTEGER - ', 'A3');
  await mut('MA4 (mutant) "no" keeps her rows: A5 turns red (LANDED)', 'delete from alpha_events where user_id = $1', 'select count(*)::int as n from alpha_events where user_id = $1', 'A5');
  await mut('MA5 (mutant) the end keeps the marks: A7 turns red (LANDED)', 'set alpha_invited_at = null, ', 'set ', 'A7');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nALPHA-RECORD VERIFY: PASS (${checks.length} checks)` : `\nALPHA-RECORD VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
