// THE FILE STORE, THE SERVER'S RULES, BROWSERLESS AND DATABASE-FREE (INK; Nick, Nov 30: files and pictures kept in Wrizo's own database; the plan: reports/INK.md Dec 2, accepted by Fable Dec 2 11:14 pm).
// The real apps/server/src/files.ts is transpiled and run over an in-memory store. No address, email or password is used or printed. The real database half is apps/server/scripts/stored-files-pg.mjs.
//   U1  a file's id is 8 to 64 of letters, digits, - and _; anything else is 400
//   U2  her file's name is kept clean: no control or direction-override characters, no slashes, at most 200, never empty
//   U3  a picture's width and height are read from its own first bytes (PNG, JPEG, WebP in all three kinds); a picture whose size cannot be read is refused 415
//   U4  a picture over 2 MB or over 2560 px a side is 413; any other file up to 10 MB is kept and one byte more is 413; an empty body is 400
//   U5  only PNG, JPEG and WebP (by their first bytes, whatever she says the type is) are shown inline; every other file comes down as an attachment, as plain bytes; every answer has nosniff and a sandbox
//   U6  the account's room: 500 MB and 2,000 files
//   U7  the same id with the same bytes is kept once (200); with other bytes it is refused (409) and nothing changes; another writer's id is 404 to read and removes nothing
//   U9  the whole store's room (anyone can sign up): an upload that would take the table past its setting is refused 507 'store full'
//   U10 that room is one Railway setting, FILES_TOTAL_MAX_MB (2000 unless set), checked under a lock every writer shares, in the same transaction as the insert
//   U11-S the daily sweep (TRUST's A; the wait is Fable's): a file no row of hers names is marked, the mark clears when it is named again, and only one marked 7 days goes; every table of hers is read (accountTables.ts)
//   U8  the wiring: the server mounts the routes behind requireAuth, tells sync to watch purges, the account's table list holds stored_files, "Download everything" leaves the bytes out, the boot path makes the table
// Mutants (each asserted to have LANDED and to turn its own check red): MU4 no side limit; MU5 inline decided by what she claims; MU7 the same id overwrites.
// Run: node apps/desktop/scripts/harness/stored-files-unit.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'server');
const require = createRequire(path.join(serverDir, 'package.json'));
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const src = (rel) => (existsSync(path.join(serverDir, rel)) ? lf(readFileSync(path.join(serverDir, rel), 'utf8')) : null);
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; if (p.startsWith('node:')) return require(p); throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const J = (v) => JSON.stringify(v);

const MB = 1024 * 1024;
const be32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const be16 = (n) => [(n >> 8) & 255, n & 255];
const le16 = (n) => [n & 255, (n >> 8) & 255];
const le24 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255];
const le32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
const asc = (s) => [...s].map((c) => c.charCodeAt(0));
const sized = (head, length) => { const b = new Uint8Array(Math.max(length, head.length)); b.set(head); return b; };
const png = (w, h, length = 64) => sized([0x89, ...asc('PNG'), 13, 10, 26, 10, ...be32(13), ...asc('IHDR'), ...be32(w), ...be32(h), 8, 6, 0, 0, 0], length);
const jpeg = (w, h, length = 64) => sized([0xff, 0xd8, 0xff, 0xe0, ...be16(16), ...asc('JFIF'), 0, 1, 2, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xc2, ...be16(17), 8, ...be16(h), ...be16(w), 3], length);
const riff = (kind, body, length) => sized([...asc('RIFF'), ...le32(4 + 8 + body.length), ...asc('WEBP'), ...asc(kind), ...le32(body.length), ...body], length);
const webp = (w, h, length = 64) => riff('VP8 ', [0, 0, 0, 0x9d, 0x01, 0x2a, ...le16(w), ...le16(h)], length);
const webpL = (w, h, length = 64) => { const a = w - 1, b = h - 1; const bits = (a | (b << 14)) >>> 0; return riff('VP8L', [0x2f, ...le32(bits)], length); };
const webpX = (w, h, length = 64) => riff('VP8X', [0, 0, 0, 0, ...le24(w - 1), ...le24(h - 1)], length);
const html = new TextEncoder().encode('<!doctype html><script>alert(1)</script>');
const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
const gif = sized([...asc('GIF89a'), 1, 0, 1, 0], 64);
const pdf = sized(asc('%PDF-1.7'), 64);

function memory() {
  const rows = new Map();
  const key = (u, id) => `${u}/${id}`;
  return {
    rows,
    async get(u, id) { return rows.get(key(u, id)) ?? null; },
    async put(u, f) {
      const have = rows.get(key(u, f.id));
      if (have) return have.sha === f.sha ? 'same' : 'conflict';
      rows.set(key(u, f.id), f); return 'stored';
    },
    async remove(u, id) { return rows.delete(key(u, id)) ? 1 : 0; },
  };
}

const NAMES = {
  U1: 'U1 an id is 8 to 64 of letters, digits, - and _; anything else is 400',
  U2: 'U2 her file name is kept clean, at most 200 characters, never empty',
  U3: 'U3 a picture size is read from its own first bytes; one that cannot be read is 415',
  U4: 'U4 pictures: 2 MB and 2560 px a side; other files: 10 MB; empty is 400',
  U5: 'U5 only PNG, JPEG and WebP are shown inline; all else is an attachment of plain bytes; nosniff and sandbox always',
  U6: 'U6 room: 500 MB and 2,000 files an account',
  U7: 'U7 kept once; never overwritten; another writer gets 404 and removes nothing',
  U9: 'U9 the whole store has its own room: an upload that would pass it is 507, store full',
};

async function suite(text) {
  const R = {};
  let M = null; let why = '';
  try { M = load(text, { './rail': load(src('src/rail.ts')) }); } catch (e) { why = String(e.message).slice(0, 160); }
  const run = async (k, fn) => { if (!M) { R[k] = { pass: false, detail: 'apps/server/src/files.ts missing: ' + why }; return; } try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };
  const put = (store, bytes, { u = 'a', id = 'file-0001', name = 'a.png', type = 'image/png' } = {}) => M.filePut(store, u, id, bytes, name, type);

  await run('U1', async () => {
    const good = ['abcd1234', 'A_b-C_d-9999', 'x'.repeat(64), '3f2b8c1a-1111-4222-8333-444455556666'].every((i) => M.validFileId(i) === true);
    const bad = ['', 'short', 'x'.repeat(65), 'has space 1', 'a/b/c/d/e', '../../etc', 'quote\'quote', 'dot.dot.dot', 12345678, undefined].every((i) => M.validFileId(i) === false);
    const s = memory(); const r = await put(s, png(10, 10), { id: '../x' });
    return { pass: good && bad && r.status === 400 && s.rows.size === 0, detail: J({ good, bad, r: r.status }) };
  });
  await run('U2', async () => {
    const c = (v) => M.cleanName(v);
    const got = [c('plain.pdf'), c(encodeURIComponent('Notes — María.docx')), c('a/b\\c.txt'), c('x\u0000\u0007y\u202Egpj.exe'), c('   '), c(undefined), c('..'), c('é'.repeat(300)).length, c('100% sure.txt')];
    const want = ['plain.pdf', 'Notes — María.docx', 'a_b_c.txt', 'xygpj.exe', 'file', 'file', 'file', 200, '100% sure.txt'];
    return { pass: J(got) === J(want), detail: J(got) };
  });
  await run('U3', async () => {
    const got = [png(640, 480), jpeg(800, 600), webp(320, 200), webpL(2000, 1500), webpX(2560, 99)].map((b) => M.pictureSize(b));
    const want = [[640, 480], [800, 600], [320, 200], [2000, 1500], [2560, 99]];
    const s = memory(); const r = await put(s, sized([0xff, 0xd8, 0xff, 0xd9], 32), { type: 'image/jpeg' });
    return { pass: J(got.map((g) => g && [g.width, g.height])) === J(want) && r.status === 415 && s.rows.size === 0, detail: J({ got, r: r.status }) };
  });
  await run('U4', async () => {
    const s = memory(); let n = 0; const at = async (bytes) => (await put(s, bytes, { id: `file-${String(n++).padStart(4, '0')}`, name: 'f', type: 'application/pdf' })).status;
    const got = [
      await at(png(2560, 2560, 2 * MB)), await at(png(100, 100, 2 * MB + 1)), await at(png(2561, 10)), await at(jpeg(10, 4000)),
      await at(sized(asc('%PDF'), 10 * MB)), await at(sized(asc('%PDF'), 10 * MB + 1)), await at(sized(gif, 3 * MB)), await at(new Uint8Array(0)), await at(undefined),
    ];
    const want = [201, 413, 413, 413, 201, 413, 201, 400, 415];
    return { pass: J(got) === J(want) && s.rows.size === 3, detail: J({ got, kept: s.rows.size }) };
  });
  await run('U5', async () => {
    const s = memory(); let n = 0; const got = [];
    for (const [bytes, type] of [[png(9, 9), 'text/html'], [jpeg(9, 9), ''], [webp(9, 9), 'image/webp'], [html, 'image/png'], [svg, 'image/svg+xml'], [gif, 'image/gif'], [pdf, 'application/pdf'], [html, 'text/html']]) {
      const id = `kind-${String(n++).padStart(4, '0')}`;
      const p = await put(s, bytes, { id, name: 'a b "c" é.bin', type });
      const g = await M.fileGet(s, 'a', id);
      const h = g.headers || {};
      got.push({ put: p.status, inline: /^inline;/.test(h['Content-Disposition'] || ''), type: h['Content-Type'], safe: h['X-Content-Type-Options'] === 'nosniff' && /sandbox/.test(h['Content-Security-Policy'] || '') && /default-src 'none'/.test(h['Content-Security-Policy'] || '') && /private/.test(h['Cache-Control'] || ''), name: /filename\*=UTF-8''a%20b%20%22c%22%20%C3%A9\.bin$/.test(h['Content-Disposition'] || ''), bytes: g.bytes && g.bytes.length === bytes.length });
    }
    const wantType = ['image/png', 'image/jpeg', 'image/webp', 'application/octet-stream', 'application/octet-stream', 'application/octet-stream', 'application/octet-stream', 'application/octet-stream'];
    const pass = got.every((g, i) => g.put === 201 && g.inline === (i < 3) && g.type === wantType[i] && g.safe && g.name && g.bytes);
    return { pass, detail: J(got) };
  });
  await run('U6', async () => {
    const full = 500 * MB;
    const got = [M.hasRoom(0, 0, 1), M.hasRoom(10, full - 100, 100), M.hasRoom(10, full - 100, 101), M.hasRoom(1999, 0, 1), M.hasRoom(2000, 0, 1)];
    return { pass: J(got) === J([true, true, false, true, false]), detail: J(got) };
  });
  await run('U7', async () => {
    const s = memory();
    const a = await put(s, png(10, 10), { u: 'a' }); const again = await put(s, png(10, 10), { u: 'a' }); const other = await put(s, png(11, 11), { u: 'a' });
    const kept = await M.fileGet(s, 'a', 'file-0001');
    const theirs = await M.fileGet(s, 'b', 'file-0001'); const drop = await M.fileRemove(s, 'b', 'file-0001');
    const mine = await M.fileRemove(s, 'a', 'file-0001'); const after = await M.fileGet(s, 'a', 'file-0001');
    const got = [a.status, again.status, other.status, M.pictureSize(kept.bytes).width, theirs.status, drop.json.deleted, mine.json.deleted, after.status];
    return { pass: J(got) === J([201, 200, 409, 10, 404, 0, 1, 404]) && a.json.size === 64 && /^[0-9a-f]{64}$/.test(a.json.sha) && a.json.mime === 'image/png', detail: J(got) };
  });
  await run('U9', async () => {
    const got = [M.storeHasRoom(0, 100, 100), M.storeHasRoom(0, 101, 100), M.storeHasRoom(60, 40, 100), M.storeHasRoom(60, 41, 100), M.storeHasRoom(0, 1, 0)];
    const s = memory(); s.put = async () => 'store-full';
    const r = await put(s, png(10, 10));
    return { pass: J(got) === J([true, false, true, false, false]) && r.status === 507 && r.json.error === 'store full', detail: J({ got, status: r.status, json: r.json }) };
  });
  return R;
}

const real = src('src/files.ts') || '';
const R = await suite(real);
for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k] && R[k].pass, R[k] && R[k].detail);

{
  const index = src('src/index.ts') || ''; const routes = src('src/fileRoutes.ts') || ''; const tables = src('src/accountTables.ts') || ''; const account = src('src/accountRoutes.ts') || ''; const migrate = src('src/migrate.ts') || ''; const sync = src('src/sync.ts') || '';
  const w = {
    mounted: /app\.use\('\/api', filesRouter\)/.test(index),
    auth: /filesRouter\.use\('\/file', requireAuth\)/.test(routes) && routes.indexOf("filesRouter.use('/file', requireAuth)") < routes.indexOf('filesRouter.put('),
    limited: /filesRouter\.put\('\/file\/:id', rateLimit\(60, 60_000/.test(routes),
    watched: /watchPurges\(releaseOnPurge\)/.test(index) && /purgeWatcher/.test(sync),
    listed: /\{ table: 'stored_files', key: 'user_id' \}/.test(tables),
    noBytes: /stored_files:\s*'user_id, id, name, mime, size, sha, created_at'/.test(tables) && /EXPORT_COLUMNS/.test(account),
    table: /create table if not exists stored_files/.test(migrate),
  };
  ok('U8 the wiring: mounted behind requireAuth and a 60-a-minute limit, purges watched, listed with the account, bytes left out of the download, the table made at boot', Object.values(w).every(Boolean), w);
}

{
  const env = src('src/env.ts') || ''; const routes = src('src/fileRoutes.ts') || ''; const example = src('.env.example') || '';
  const at = (t) => routes.indexOf(t);
  const w = {
    setting: /filesTotalMaxMb:[\s\S]{0,160}FILES_TOTAL_MAX_MB[\s\S]{0,80}2000/.test(env) || /FILES_TOTAL_MAX_MB[\s\S]{0,200}filesTotalMaxMb:[\s\S]{0,160}2000/.test(env),
    named: /FILES_TOTAL_MAX_MB/.test(example),
    shared: /pg_advisory_xact_lock\(\$1\)', \[STORE_LOCK_KEY\]/.test(routes),
    inOrder: at('[STORE_LOCK_KEY]') > at("query('begin')") && at('storeHasRoom(') > at('[STORE_LOCK_KEY]') && at('storeHasRoom(', at('[STORE_LOCK_KEY]')) < at('insert into stored_files'),
  };
  ok('U10 one setting, FILES_TOTAL_MAX_MB (2000 unless set), checked under a lock all writers share, before the insert and inside its transaction', Object.values(w).every(Boolean), w);
}

// PARKED (Fable, Dec 3, 7:51 am: the sweep waits - a file nothing names is MARKED and goes only after 7 days marked). The old check, verbatim; U11-S is its successor.
// {
//   const job = src('src/accountPurgeJob.ts') || ''; const routes = src('src/fileRoutes.ts') || '';
//   const fn = routes.slice(routes.indexOf('export async function sweepUnnamedFiles'));
//   const w = {
//     daily: /const run = \(\) => \{[\s\S]*sweepUnnamedFiles\(\)[\s\S]*\n  \};/.test(job),
//     everyTable: routes.includes('export async function sweepUnnamedFiles') && /ACCOUNT_TABLES/.test(fn.slice(0, 900)),
//     aDayOld: /created_at < now\(\) - make_interval\(hours => \$1\)/.test(fn.slice(0, 1600)) && /\[RELEASE_AFTER_HOURS\]/.test(fn.slice(0, 1600)),
//   };
//   ok('U11 the daily job also sweeps: a file more than a day old that no row of hers names, looked for in every table of hers', Object.values(w).every(Boolean), w);
// }
{
  const job = src('src/accountPurgeJob.ts') || ''; const routes = src('src/fileRoutes.ts') || ''; const migrate = src('src/migrate.ts') || ''; const rules = src('src/files.ts') || '';
  const at = routes.indexOf('export async function sweepUnnamedFiles'); const fn = at < 0 ? '' : routes.slice(at, routes.indexOf('\n}\n', at));
  const w = {
    daily: /const run = \(\) => \{[\s\S]*sweepUnnamedFiles\(\)[\s\S]*\n  \};/.test(job),
    everyTable: /ACCOUNT_TABLES/.test(fn),
    column: /create table if not exists stored_files[\s\S]{0,400}unnamed_since timestamptz/.test(migrate),
    marks: /update stored_files f set unnamed_since = case when/.test(fn),
    sevenDays: /SWEEP_AFTER_DAYS = 7;/.test(rules) && /delete from stored_files f where f\.unnamed_since < now\(\) - make_interval\(days => \$1\) and not/.test(fn) && /\[SWEEP_AFTER_DAYS\]/.test(fn),
  };
  ok('U11-S the daily sweep only marks a file nothing names, clears the mark when it is named again, and removes one marked 7 days and still unnamed', Object.values(w).every(Boolean), w);
}

const mutants = [
  ['MU4', 'U4', 'IMAGE_MAX_SIDE = 2560', 'IMAGE_MAX_SIDE = 999999'],
  ['MU5', 'U5', 'const shown = sniffPicture(file.bytes);', 'const shown = /^image\\//.test(file.mime) ? file.mime : null;'],
  ['MU7', 'U7', "if (result === 'conflict') return", "if (result === 'never') return"],
];
for (const [name, target, from, to] of mutants) {
  const landed = real.includes(from);
  const M = landed ? await suite(real.replace(from, to)) : {};
  ok(`${name} (mutant) turns ${target} red (LANDED)`, landed && M[target] && M[target].pass === false, landed ? (M[target] || {}).detail : 'anchor not found');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `\n      ${String(c.detail).slice(0, 700)}`}`);
const EXPECTED = 14;
const failed = checks.filter((c) => !c.pass).length;
const pass = checks.length === EXPECTED && failed === 0;
console.log(pass ? `\nSTORED-FILES-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSTORED-FILES-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
