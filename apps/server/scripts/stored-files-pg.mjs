// THE FILE STORE ON A REAL POSTGRES (INK). stored-files-unit.mjs checks the rules over an in-memory store; this one runs the server's OWN boot migration, the shipped router over real HTTP (its real SQL, its real
// body reader, its real rate limiter) and the shipped sync writer's purge, against an actual database.
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine (localhost, 127.0.0.1 or ::1). It can never reach production. It makes its own test writers (fake `.invalid` addresses) and
// deletes them at the end.
//
// Run (needs a local Postgres 13+; harness/stored-files-pg-ci.mjs starts one on a hosted runner):
//   DATABASE_URL=postgres://user:pass@127.0.0.1:5432/dbname node apps/server/scripts/stored-files-pg.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, SERVER_SRC } from './tutor-eval/load-server.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) {
  console.error('STORED-FILES-PG: refused. DATABASE_URL must name a database on this machine (localhost or 127.0.0.1); this check never touches any other.');
  process.exit(2);
}
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const MB = 1024 * 1024;
const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'logSafe.ts', 'build.ts', 'wordCount.ts', 'rail.ts', 'railRoutes.ts', 'sync.ts', 'files.ts', 'fileRoutes.ts', 'accountTables.ts', 'accountDelete.ts'];
const s = loadServer({ files: FILES });
// the loader stands the guard and the limiter in with pass-throughs; this check wants both to bite: the real limiter, and the guard's own rule (401 without a session)
const ts = svRequire('typescript');
writeFileSync(path.join(s.tmp, 'rateLimit.js'), ts.transpileModule(readFileSync(path.join(SERVER_SRC, 'rateLimit.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText);
writeFileSync(path.join(s.tmp, 'auth.js'), "exports.requireAuth = (req, res, next) => (req.session.userId ? next() : res.status(401).json({ error: 'Not authenticated' }));\n");

const made = [];
let server = null; let pool = null;
try {
  pool = s.load('db.ts').pool;
  const { runMigrations } = s.load('migrate.ts');
  let bootErr = null;
  try { await runMigrations(); await runMigrations(); } catch (e) { bootErr = String((e && e.message) || e).slice(0, 200); }
  const cols = (await pool.query(`select column_name, data_type, is_nullable from information_schema.columns where table_name = 'stored_files' order by ordinal_position`)).rows;
  // PARKED (Fable, Dec 3, 7:51 am: the sweep's mark is one more column, the only one that may be empty). The old line, verbatim; PG1-S is its successor.
  // ok('PG1 the boot path makes stored_files, and runs again with no error', bootErr === null && cols.map((c) => c.column_name).join(',') === 'user_id,id,name,mime,size,sha,bytes,created_at' && cols.every((c) => c.is_nullable === 'NO'), bootErr || cols.map((c) => `${c.column_name}:${c.data_type}`).join(' '));
  ok('PG1-S the boot path makes stored_files with the sweep\'s mark, and runs again with no error; only the mark may be empty',
    bootErr === null && cols.map((c) => c.column_name).join(',') === 'user_id,id,name,mime,size,sha,bytes,created_at,unnamed_since' && cols.every((c) => c.is_nullable === (c.column_name === 'unnamed_since' ? 'YES' : 'NO')),
    bootErr || cols.map((c) => `${c.column_name}:${c.data_type}:${c.is_nullable}`).join(' '));

  if (!existsSync(path.join(s.tmp, 'fileRoutes.js'))) throw new Error('apps/server/src/fileRoutes.ts is missing');
  const routes = s.load('fileRoutes.ts');
  const sync = s.load('sync.ts');
  if (typeof sync.watchPurges === 'function' && typeof routes.releaseOnPurge === 'function') sync.watchPurges(routes.releaseOnPurge);

  const express = svRequire('express');
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use((req, _res, next) => { req.session = { userId: req.get('x-test-user') || undefined }; next(); });
  app.use('/api', routes.filesRouter);
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: String(err.type || err.code || 'error') }));
  server = await new Promise((resolve) => { const srv = app.listen(0, '127.0.0.1', () => resolve(srv)); });
  const base = `http://127.0.0.1:${server.address().port}/api/file/`;

  const call = async (method, id, user, bytes, headers = {}) => {
    const r = await fetch(base + id, { method, body: bytes, headers: { ...(user ? { 'x-test-user': user } : {}), ...(bytes ? { 'content-type': 'application/octet-stream' } : {}), ...headers } });
    const buf = Buffer.from(await r.arrayBuffer());
    let json = null; try { json = JSON.parse(buf.toString('utf8')); } catch { /* bytes */ }
    return { status: r.status, json, buf, headers: Object.fromEntries(r.headers) };
  };
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const mk = async (tag) => { const r = await pool.query(`insert into users (email, pass_hash) values ($1, 'x') returning id`, [`pg-files-${tag}-${stamp}@example.invalid`]); made.push(r.rows[0].id); return r.rows[0].id; };
  const count = async (u) => (await pool.query('select count(*)::int as n from stored_files where user_id = $1', [u])).rows[0].n;
  const has = async (u, id) => (await pool.query('select 1 from stored_files where user_id = $1 and id = $2', [u, id])).rows.length === 1;
  const A = await mk('a'); const B = await mk('b');

  const png = Buffer.alloc(300); Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 40, 0, 0, 0, 30, 8, 6, 0, 0, 0]).copy(png); for (let i = 40; i < png.length; i++) png[i] = i % 256;

  const up = await call('PUT', 'picture-0001', A, png, { 'x-file-name': encodeURIComponent('Map — north.png'), 'x-file-type': 'image/png' });
  const row = (await pool.query('select name, mime, size, sha, octet_length(bytes) as len from stored_files where user_id = $1 and id = $2', [A, 'picture-0001'])).rows[0];
  const down = await call('GET', 'picture-0001', A);
  ok('PG2 a picture goes up (201) and comes down byte for byte, inline, with nosniff, a sandbox and a private cache', up.status === 201 && row && row.name === 'Map — north.png' && row.mime === 'image/png' && row.size === 300 && row.len === 300 && down.status === 200 && down.buf.equals(png)
    && down.headers['content-type'] === 'image/png' && /^inline;/.test(down.headers['content-disposition']) && down.headers['x-content-type-options'] === 'nosniff' && /sandbox/.test(down.headers['content-security-policy']) && /private/.test(down.headers['cache-control']), { up: up.status, row, down: down.status, h: down.headers });

  const page = Buffer.from('<!doctype html><script>alert(1)</script>');
  const upH = await call('PUT', 'webpage-0001', A, page, { 'x-file-name': 'x.png', 'x-file-type': 'image/png' });
  const downH = await call('GET', 'webpage-0001', A);
  ok('PG3 a web page that says it is a picture is kept but only ever downloads, as plain bytes', upH.status === 201 && downH.headers['content-type'] === 'application/octet-stream' && /^attachment;/.test(downH.headers['content-disposition']) && downH.buf.equals(page), { up: upH.status, h: downH.headers });
  const asJson = await fetch(base + 'jsonfile-0001', { method: 'PUT', headers: { 'x-test-user': A, 'content-type': 'application/json' }, body: '{"a":1}' });
  const jsonRight = await call('PUT', 'jsonfile-0002', A, Buffer.from('{"a":1}'), { 'x-file-name': 'refs.json', 'x-file-type': 'application/json' });
  ok('PG3 a JSON file sent as bytes is kept as it is; a body the app read as JSON is refused 415', asJson.status === 415 && jsonRight.status === 201 && (await call('GET', 'jsonfile-0002', A)).buf.toString() === '{"a":1}', { asJson: asJson.status, jsonRight: jsonRight.status });

  const same = await call('PUT', 'picture-0001', A, png, { 'x-file-name': 'other name.png' });
  const clash = await call('PUT', 'picture-0001', A, page);
  ok('PG4 the same id and bytes is kept once (200); other bytes under that id are refused (409) and nothing changes', same.status === 200 && clash.status === 409 && (await call('GET', 'picture-0001', A)).buf.equals(png) && (await pool.query('select name from stored_files where user_id = $1 and id = $2', [A, 'picture-0001'])).rows[0].name === 'Map — north.png', { same: same.status, clash: clash.status });

  const bGet = await call('GET', 'picture-0001', B); const bDel = await call('DELETE', 'picture-0001', B);
  const none = [await call('GET', 'picture-0001', null), await call('DELETE', 'picture-0001', null), await call('PUT', 'picture-0009', null, png)];
  ok('PG5 another writer gets 404 and removes nothing; signed out, all three doors answer 401', bGet.status === 404 && bDel.json.deleted === 0 && (await has(A, 'picture-0001')) && none.every((r) => r.status === 401), { bGet: bGet.status, bDel: bDel.json, none: none.map((r) => r.status) });

  const big = await call('PUT', 'toobig-0001', A, Buffer.alloc(10 * MB + 1, 1));
  const bigPic = Buffer.alloc(2 * MB + 1); png.copy(bigPic);
  const bp = await call('PUT', 'toobig-0002', A, bigPic);
  const exact = await call('PUT', 'exact-000001', A, Buffer.alloc(10 * MB, 2));
  ok('PG6 over 10 MB is 413 (with the limit), a picture over 2 MB is 413, exactly 10 MB is kept', big.status === 413 && big.json.limitBytes === 10 * MB && bp.status === 413 && bp.json.limitBytes === 2 * MB && exact.status === 201 && !(await has(A, 'toobig-0001')) && !(await has(A, 'toobig-0002')), { big: big.status, bp: bp.status, exact: exact.status });

  const del = await call('DELETE', 'exact-000001', A);
  ok('PG7 she removes a file: its row is gone and it is 404', del.status === 200 && del.json.deleted === 1 && !(await has(A, 'exact-000001')) && (await call('GET', 'exact-000001', A)).status === 404);

  // PG8 - the caps, with the sizes written straight into the table (the bytes themselves stay small)
  const C = await mk('c'); const D = await mk('d');
  await pool.query(`insert into stored_files (user_id, id, name, mime, size, sha, bytes) select $1, 'filler-' || lpad(g::text, 4, '0'), 'f', 'application/octet-stream', $2, 'x', '\\x00'::bytea from generate_series(1, 49) g`, [C, 10 * MB]);
  const pair = await Promise.all([call('PUT', 'race-0000001', C, Buffer.alloc(6 * MB, 3)), call('PUT', 'race-0000002', C, Buffer.alloc(6 * MB, 4))]);
  const statuses = pair.map((r) => r.status).sort();
  const total = (await pool.query('select sum(size)::float8 as t from stored_files where user_id = $1', [C])).rows[0].t;
  ok('PG8 two uploads at once for the last 10 MB of 500: one is kept, one is refused 507, and the account never passes 500 MB', statuses.join(',') === '201,507' && total <= 500 * MB, { statuses, total });
  await pool.query(`insert into stored_files (user_id, id, name, mime, size, sha, bytes) select $1, 'filler-' || lpad(g::text, 4, '0'), 'f', 'application/octet-stream', 1, 'x', '\\x00'::bytea from generate_series(1, 2000) g`, [D]);
  const over = await call('PUT', 'one-too-many', D, png);
  ok('PG8 the 2,001st file is refused 507', over.status === 507 && (await count(D)) === 2000, { over: over.status });

  // PG12 - the whole store's room, across writers: room for one more 6 MB, four writers at once
  const env = s.load('env.ts').env; const was = env.filesTotalMaxMb;
  const stored = async () => (await pool.query('select coalesce(sum(size), 0)::float8 as t from stored_files')).rows[0].t;
  const four = [await mk('f'), await mk('g'), await mk('h'), await mk('i')];
  const cap = (await stored()) + 10 * MB; env.filesTotalMaxMb = cap / MB;
  const body = (i) => Buffer.alloc(6 * MB, 10 + i);
  const tries = await Promise.all(four.map((u, i) => call('PUT', `store-000000${i}`, u, body(i))));
  const won = tries.findIndex((r) => r.status === 201); const lost = tries.findIndex((r) => r.status === 507);
  const full = await stored();
  const again = won < 0 ? null : await call('PUT', `store-000000${won}`, four[won], body(won));
  env.filesTotalMaxMb = was;
  const later = lost < 0 ? null : await call('PUT', `store-000000${lost}`, four[lost], body(lost));
  ok('PG12 the whole store (2000 MB unless set): four writers at once for its last room, one is kept and three are 507 store full; the same file again is still 200; with room again it goes',
    was === 2000 && tries.map((r) => r.status).sort().join(',') === '201,507,507,507' && tries[lost].json.error === 'store full' && full <= cap && again.status === 200 && later.status === 201,
    { was, statuses: tries.map((r) => r.status), over: full - cap, again: again && again.status, later: later && later.status });

  const E = await mk('e'); const rates = [];
  for (let i = 0; i < 61; i++) rates.push((await call('PUT', `rate-${String(i).padStart(7, '0')}`, E, Buffer.from(`n${i}`))).status);
  ok('PG9 60 uploads a minute, the 61st is 429; another writer is not slowed', rates.slice(0, 60).every((x) => x === 201) && rates[60] === 429 && (await call('PUT', 'picture-0002', B, png)).status === 201, { first: rates.slice(0, 3), last: rates.slice(58) });

  // PG10 - delete for good, through the shipped sync writer
  const P = await mk('p');
  const ids = { onlyPage: 'purge-only-001', shared: 'purge-shared-01', other: 'purge-other-001', fresh: 'purge-fresh-001', inProject: 'purge-proj-0001', inDraft: 'purge-draft-001' };
  for (const id of Object.values(ids)) await call('PUT', id, P, Buffer.from(id));
  await pool.query(`update stored_files set created_at = now() - interval '2 days' where user_id = $1 and id <> $2`, [P, ids.fresh]);
  const now = new Date().toISOString();
  await pool.query(`insert into journal_entries (id, user_id, text, boxes, created_at, updated_at) values ($1, $2, $3, $4::jsonb, $5, $5)`,
    [`pg-p1-${stamp}`, P, `a picture file:${ids.onlyPage} here, file:${ids.fresh}`, JSON.stringify([{ id: 'b1', src: `file:${ids.shared}` }]), now]);
  await pool.query(`insert into journal_entries (id, user_id, text, boxes, deleted_at, created_at, updated_at) values ($1, $2, '', $3::jsonb, $4, $4, $4)`, [`pg-p2-${stamp}`, P, JSON.stringify([{ id: 'b2', src: `file:${ids.shared}` }]), now]);
  await sync.upsertJournalEntries(P, [{ id: `pg-p1-${stamp}`, text: '', createdAt: now, updatedAt: now, deletedAt: now, purgedAt: now }], []);
  const left = {}; for (const [k, id] of Object.entries(ids)) left[k] = await has(P, id);
  ok('PG10 a Page deleted for good takes the file only it named; one a trashed Page still names, one it never named and one under 24 hours old all stay', left.onlyPage === false && left.shared && left.other && left.fresh, left);

  await pool.query(`insert into projects (id, user_id, title, type, tutor, created_at, updated_at) values ($1, $2, 'T', 'creative', $3::jsonb, $4, $4)`, [`pg-pr-${stamp}`, P, JSON.stringify({ pic: `file:${ids.inProject}` }), now]);
  await pool.query(`insert into drafts (id, user_id, text, updated_at) values ($1, $2, $3, $4)`, [`pg-pr-${stamp}`, P, `see file:${ids.inDraft}`, now]).catch(() => {});
  await sync.upsertProjects(P, [{ id: `pg-pr-${stamp}`, title: '', type: 'creative', createdAt: now, updatedAt: now, deletedAt: now, purgedAt: now }], []);
  ok('PG10 a Project deleted for good takes the file it alone named, its scratch draft\'s too', !(await has(P, ids.inProject)) && !(await has(P, ids.inDraft)) && (await has(P, ids.shared)), { inProject: await has(P, ids.inProject), inDraft: await has(P, ids.inDraft) });

  // PARKED (Fable, Dec 3, 7:51 am: the sweep waits - a file nothing names is MARKED and goes only after 7 days marked). The old check, verbatim; PG13-S is its successor.
  // // PG13 - the daily sweep (TRUST's A): a file more than a day old that no row of hers names goes. P's `fresh` is that case: added under a day before its Page was deleted for good, so the purge left it.
  // const Q = await mk('q'); const R = await mk('r');
  // const q = { page: 'sweep-page-001', trashed: 'sweep-trash-01', pref: 'sweep-pref-001', draft: 'sweep-draft-01', project: 'sweep-proj-001', theirs: 'sweep-their-01', lost: 'sweep-lost-001', young: 'sweep-young-01' };
  // for (const id of Object.values(q)) await call('PUT', id, Q, Buffer.from(`q ${id}`));
  // await call('PUT', q.theirs, R, Buffer.from('r holds the same id, and no row of theirs names it'));
  // await pool.query(`update stored_files set created_at = now() - interval '2 days' where (user_id = any($1::uuid[]) and id <> $2) or (user_id = $3 and id = $4)`, [[Q, R], q.young, P, ids.fresh]);
  // await pool.query(`insert into journal_entries (id, user_id, text, created_at, updated_at) values ($1, $2, $3, $4, $4)`, [`pg-q1-${stamp}`, Q, `![](file:${q.page}) and file:${q.theirs}`, now]);
  // await pool.query(`insert into journal_entries (id, user_id, text, boxes, deleted_at, created_at, updated_at) values ($1, $2, '', $3::jsonb, $4, $4, $4)`, [`pg-q2-${stamp}`, Q, JSON.stringify([{ id: 'b', src: `file:${q.trashed}` }]), now]);
  // await pool.query(`update users set prefs = $2::jsonb where id = $1`, [Q, JSON.stringify({ pic: `file:${q.pref}` })]);
  // await pool.query(`insert into projects (id, user_id, title, type, tutor, created_at, updated_at) values ($1, $2, 'T', 'creative', $3::jsonb, $4, $4)`, [`pg-qr-${stamp}`, Q, JSON.stringify({ pic: `file:${q.project}` }), now]);
  // await pool.query(`insert into drafts (id, user_id, text, updated_at) values ($1, $2, $3, $4)`, [`pg-qr-${stamp}`, Q, `see file:${q.draft}`, now]);
  // const sweep = s.load('fileRoutes.ts').sweepUnnamedFiles;
  // const removed = sweep ? await sweep() : null;
  // const kept = {}; for (const [k, id] of Object.entries(q)) kept[k] = await has(Q, id);
  // const other = await has(R, q.theirs); const trustA = await has(P, ids.fresh); const twice = sweep ? await sweep() : null;
  // ok('PG13 the daily sweep removes a file more than a day old that no row of hers names, and only that: named by a Page, a trashed Page, her settings, a Project or a draft it stays; a young one stays; another writer\'s naming does not count',
  //   kept.page && kept.trashed && kept.pref && kept.draft && kept.project && kept.theirs && kept.young && !kept.lost && !other && !trustA && removed >= 3 && twice === 0, { removed, twice, kept, other, trustA });
  // PG13-S - the daily sweep with its wait. P's `fresh` is TRUST's case: added under a day before its Page was deleted for good, so the purge left it.
  try {
    const Q = await mk('q'); const R = await mk('r');
    const q = { page: 'sweep-page-001', trashed: 'sweep-trash-01', pref: 'sweep-pref-001', draft: 'sweep-draft-01', project: 'sweep-proj-001', theirs: 'sweep-their-01', lost: 'sweep-lost-001', young: 'sweep-young-01', synced: 'sweep-sync-001', back: 'sweep-back-001' };
    for (const id of Object.values(q)) await call('PUT', id, Q, Buffer.from(`q ${id}`));
    await call('PUT', q.theirs, R, Buffer.from('r holds the same id, and no row of theirs names it'));
    const page = (n, text) => pool.query(`insert into journal_entries (id, user_id, text, created_at, updated_at) values ($1, $2, $3, $4, $4)`, [`pg-q${n}-${stamp}`, Q, text, now]);
    await page(1, `![](file:${q.page}) and file:${q.theirs}`);
    await pool.query(`insert into journal_entries (id, user_id, text, boxes, deleted_at, created_at, updated_at) values ($1, $2, '', $3::jsonb, $4, $4, $4)`, [`pg-q2-${stamp}`, Q, JSON.stringify([{ id: 'b', src: `file:${q.trashed}` }]), now]);
    await pool.query(`update users set prefs = $2::jsonb where id = $1`, [Q, JSON.stringify({ pic: `file:${q.pref}` })]);
    await pool.query(`insert into projects (id, user_id, title, type, tutor, created_at, updated_at) values ($1, $2, 'T', 'creative', $3::jsonb, $4, $4)`, [`pg-qr-${stamp}`, Q, JSON.stringify({ pic: `file:${q.project}` }), now]);
    await pool.query(`insert into drafts (id, user_id, text, updated_at) values ($1, $2, $3, $4)`, [`pg-qr-${stamp}`, Q, `see file:${q.draft}`, now]);
    const sweep = s.load('fileRoutes.ts').sweepUnnamedFiles;
    // only these writers' marks are aged: the other checks' files are marked too, and stay
    const age = (days) => pool.query(`update stored_files set unnamed_since = now() - make_interval(days => $4) where unnamed_since is not null and (user_id = any($1::uuid[]) or (user_id = $2 and id = $3))`, [[Q, R], P, ids.fresh, days]);
    const marked = async (u, id) => (await pool.query('select unnamed_since from stored_files where user_id = $1 and id = $2', [u, id])).rows[0]?.unnamed_since ?? null;
    const s1 = await sweep();
    const first = { lost: !!(await marked(Q, q.lost)), synced: !!(await marked(Q, q.synced)), theirs: !!(await marked(R, q.theirs)), trustA: !!(await marked(P, ids.fresh)), page: !!(await marked(Q, q.page)), pref: !!(await marked(Q, q.pref)), draft: !!(await marked(Q, q.draft)) };
    await page(3, `file:${q.synced}`);   // a Page that synced a day late
    const s2 = await sweep(); const cleared = (await marked(Q, q.synced)) === null;
    await age(6); const s3 = await sweep(); const sixKept = (await has(Q, q.lost)) && (await has(R, q.theirs));
    await age(8); await page(4, `file:${q.back}`);   // a card brought back after the mark had run out, before the sweep
    const s4 = await sweep();
    const kept = {}; for (const [k, id] of Object.entries(q)) kept[k] = await has(Q, id);
    const other = await has(R, q.theirs); const trustA = await has(P, ids.fresh); const backCleared = (await marked(Q, q.back)) === null; const s5 = await sweep();
    ok('PG13-S the sweep first only marks what nothing of hers names; named again, the mark clears; at 6 days all stay; past 7 only the still unnamed go; named by a Page, a trashed Page, her settings, a Project or a draft it stays',
      s1 === 0 && s2 === 0 && s3 === 0 && s4 === 4 && s5 === 0 && first.lost && first.synced && first.theirs && first.trustA && !first.page && !first.pref && !first.draft && cleared && sixKept && backCleared
      && kept.page && kept.trashed && kept.pref && kept.draft && kept.project && kept.theirs && kept.synced && kept.back && !kept.lost && !kept.young && !other && !trustA,
      { s: [s1, s2, s3, s4, s5], first, cleared, sixKept, backCleared, kept, other, trustA });
  } catch (e) { ok('PG13-S the sweep with its wait ran to the end', false, String((e && e.message) || e).slice(0, 300)); }

  // PG11 - "Download everything" and "Delete my account"
  const tables = s.load('accountTables.ts');
  const columns = tables.EXPORT_COLUMNS && tables.EXPORT_COLUMNS.stored_files;
  const listed = columns ? (await pool.query(`select ${columns} from stored_files where user_id = $1`, [P])).rows : [];
  ok('PG11 the download\'s columns for her files name each one without its bytes', listed.length > 0 && listed.every((r) => r.id && r.name && !('bytes' in r)), { columns, n: listed.length });
  const del2 = s.load('accountDelete.ts');
  await pool.query(`create table if not exists session (sid varchar primary key, sess json not null, expire timestamp(6) not null)`);
  await del2.softDeleteAccount(pool, B);
  await pool.query(`update users set account_deleted_at = now() - interval '15 days' where id = $1`, [B]);
  const purged = await del2.purgeDeletedAccounts(pool);
  ok('PG11 the 14-day purge removes her files with the account, and no one else\'s', purged >= 1 && (await count(B)) === 0 && (await count(A)) > 0, { purged, b: await count(B) });
} catch (e) {
  ok('the check ran to the end', false, String((e && e.stack) || e).slice(0, 500));
} finally {
  try {
    for (const id of made) {
      for (const t of ['stored_files', 'journal_entries', 'drafts', 'projects']) await pool.query(`delete from ${t} where user_id = $1`, [id]).catch(() => {});
      await pool.query('delete from users where id = $1', [id]).catch(() => {});
    }
  } catch { /* best effort */ }
  try { server && server.close(); } catch { /* ignore */ }
  try { await pool.end(); } catch { /* ignore */ }
  s.cleanup();
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  [' + String(c.detail).slice(0, 500) + ']'}`);
const failed = checks.filter((c) => !c.pass);
const EXPECTED = 17;
const pass = checks.length === EXPECTED && failed.length === 0;
console.log(`\nSTORED-FILES-PG VERIFY: ${pass ? `PASS (${checks.length} checks)` : `FAIL (${failed.length} of ${checks.length}${checks.length === EXPECTED ? '' : `, expected ${EXPECTED}`})`}`);
process.exit(pass ? 0 : 1);
