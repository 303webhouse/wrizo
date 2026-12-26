// SAVE A COPY, TWO DEVICES ON A REAL SERVER (FIX; Nick's yes, Dec 26). One account, two browser profiles that keep their stores between visits, the real server
// on a throwaway Postgres (the recipe of fix-storage-two-devices-pg-ci.mjs). A hosted runner only. Elsewhere it checks nothing and says so.
//   C1  device A saves a copy and types on: the server holds the copy in the drafts table, the Page holds the new words
//   C2  device B signs in and has it, letter for letter
//   C3  B deletes it: the server's row is emptied, and A has it no more
//   C4  B saves a copy with no network; A deletes the Page for good; B comes back: no word of any copy is on the server or on B
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'FIX-SAVE-A-COPY-TWO-DEVICES-PG-CI VERIFY';
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const { Client } = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'))('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
if (run('sudo', ['-n', 'systemctl', 'start', 'postgresql']).status !== 0) run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists copy_check', '-c', 'drop role if exists copy_check', '-c', `create role copy_check login password '${PW}'`, '-c', 'create database copy_check owner copy_check']).status !== 0) die('could not make the throwaway database');
if (run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT }).status !== 0) die('the server did not build');
const DATABASE_URL = `postgres://copy_check:${PW}@127.0.0.1:5432/copy_check`;
const PORT = 3923, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
delete env.NODE_ENV;
let serverLog = '';
const server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });
let up = false;
for (let i = 0; i < 150 && !up; i += 1) { try { up = (await fetch(`${ORIGIN}/healthz`)).ok; } catch { /* not yet */ } if (!up) await sleep(200); }
if (!up) die('the server did not answer: ' + serverLog.slice(-600));
const db = new Client({ connectionString: DATABASE_URL });
await db.connect();
const email = `copy-${Date.now()}@example.test`;
if (!(await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: 'two', code: INVITE, adult: true }) })).ok) die('register');
// how many rows of the account hold a word, in any table her words live in
const holds = async (word) => (await db.query("select (select count(*) from drafts where strpos(text, $1) > 0)::int + (select count(*) from journal_entries where strpos(coalesce(text,''), $1) > 0)::int as n", [word])).rows[0].n;
const born = Date.now();
const clock = () => `${Math.round((Date.now() - born) / 1000)}s`;
const until = async (test, ms = 45000) => { const at = Date.now(); let got = false; while (!got && Date.now() - at < ms) { got = !!(await test()); if (!got) await sleep(300); } if (!got) got = !!(await test()); say(`    waited ${Math.round((Date.now() - at) / 100) / 10}s, ${got ? 'got' : 'NOT got'} (at ${clock()})`); return got; };
const seen = { a: false, b: false };
// one visit of a device: its own kept profile, signed in; `body`; then time for the small store to reach the disk before the browser is closed
async function visit(device, label, body) {
  say(`  visit ${label} on ${device} at ${clock()}`);
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      await app.goto('/');
      if (!seen[device]) await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold', '50'); null");
      say(`    at the door: ${await js('(async () => { const db = await new Promise((r) => { const o = indexedDB.open("wrizo-store-v1"); o.onsuccess = () => r(o.result); }); const all = (n) => new Promise((r) => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => r(q.result); }); const names = [...db.objectStoreNames]; const e = await all("journalEntries"), a = names.includes("aside") ? await all("aside") : []; db.close(); return JSON.stringify({ pages: e.filter((x) => x.id === "copy-page").length, aside: a.length, owner: !!localStorage.getItem("wz.owner"), cursor: (localStorage.getItem("writer-studio-last-sync") || "").slice(11, 19), ended: Object.keys(localStorage).filter((k) => /ended|signed-out|claim/.test(k)) }); })()').catch((e) => String(e.message).slice(0, 80))}`);
      const early = [];
      await app.cdp('Network.enable');
      app.tap((method, p) => { if (method === 'Network.responseReceived' && /\/(auth|api)\//.test(p.response.url)) early.push(p.response.url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] + ' ' + p.response.status); if (method === 'Network.loadingFailed') early.push('failed ' + p.errorText); if (method === 'Runtime.exceptionThrown') early.push(String(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text).slice(0, 200)); });
      // a device that is still signed in is not signed in again: the server renews the cookie on every answer, so an answer to a request sent before a second
      // sign-in can arrive after it and put the old, ended cookie back (seen on Actions: login 200, then /auth/me 401, and that visit never synced)
      if (await js(`fetch('/auth/me', { credentials: 'include' }).then(async (r) => { await r.text(); return r.status; })`) !== 200) {
        const res = await js(`fetch('/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: ${J(email)}, password: ${J(PASS)} }) }).then(async (r) => { await r.text(); return r.status; })`);
        if (res !== 200) throw new Error('could not sign in: ' + res);
      }
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-arrival') || !!document.querySelector('.wz-arrival-open')", { label: 'signed in', timeout: 30000 }).catch(() => {});
      await sleep(2000);
      say(`    signed in: ${await js('(async () => { const db = await new Promise((r) => { const o = indexedDB.open("wrizo-store-v1"); o.onsuccess = () => r(o.result); }); const all = (n) => new Promise((r) => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => r(q.result); }); const names = [...db.objectStoreNames]; const e = await all("journalEntries"), a = names.includes("aside") ? await all("aside") : []; db.close(); return JSON.stringify({ pages: e.filter((x) => x.id === "copy-page").length, aside: a.length, owner: !!localStorage.getItem("wz.owner"), cursor: (localStorage.getItem("writer-studio-last-sync") || "").slice(11, 19), ended: Object.keys(localStorage).filter((k) => /ended|signed-out|claim/.test(k)) }); })()').catch((e) => String(e.message).slice(0, 80))}; since the door ${JSON.stringify(early.slice(0, 20))}`);
      const said = [];
      app.tap((method, p) => { if (method === 'Runtime.exceptionThrown') said.push(String(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text).slice(0, 200)); if (method === 'Runtime.consoleAPICalled' && /error|warn/.test(p.type)) said.push(p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200)); if (method === 'Network.responseReceived' && /api\/sync/.test(p.response.url)) said.push('sync answered ' + p.response.status); });
      await app.cdp('Network.enable');
      const before = checks.filter((c) => !c).length;
      await body(app, js);
      say(`    body done at ${clock()}; holds ${await js('(async () => { const db = await new Promise((r) => { const o = indexedDB.open("wrizo-store-v1"); o.onsuccess = () => r(o.result); }); const d = await new Promise((r) => { const q = db.transaction("drafts").objectStore("drafts").getAll(); q.onsuccess = () => r(q.result); }); db.close(); return JSON.stringify(d.map((x) => [x.id.slice(5, 13), x.text.length])) + " dirty " + localStorage.getItem("writer-studio-dirty-v1"); })()')}; server ${JSON.stringify((await db.query('select left(id, 13) as id, length(text) as n from drafts')).rows.map((r) => [r.id.slice(5), r.n]))}; syncs ${said.filter((x) => x.startsWith('sync')).length}`);
      if (checks.filter((c) => !c).length > before) say(`  ${label} on ${device}: cursor ${await js('localStorage.getItem("writer-studio-last-sync")')}; dirty ${await js('localStorage.getItem("writer-studio-dirty-v1")')}; owner ${await js('!!localStorage.getItem("wz.owner")')}; signed out ${await js('localStorage.getItem("wrizo-signed-out-here")')}; online ${await js('navigator.onLine')}; ${JSON.stringify(said.slice(-14))}`);
      await sleep(9000);
    }, { targetUrl: ORIGIN, profile: device, keepProfile: seen[device], leaveProfile: true });
  } catch (e) { say('HARNESS ERROR ' + ((e && e.stack) || e)); ok(label + ' ran to its end', false, String((e && e.message) || e).slice(0, 300)); }
  seen[device] = true;
}
const PAGE = 'copy-page';
const listOn = (js) => js(`window.wrizoCopies.list(${J(PAGE)})`);
const offline = async (app, on) => { await app.cdp('Network.enable'); await app.cdp('Network.emulateNetworkConditions', { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); };
const push = (js) => js("window.dispatchEvent(new Event('online')); true");
const FIRST = 'the first line, quixotry\nthe second line';
// what a device's database holds: each copy row's head (or emptied), the Page's record, and what still waits to be sent
const held = (js) => js(`(async () => { const db = await new Promise((r) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => r(o.result); }); const all = async (n) => new Promise((r) => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => r(q.result); }); const d = await all('drafts'), e = await all('journalEntries'); db.close(); return JSON.stringify({ rows: d.map((x) => [x.id.slice(0, 14), x.text.split('\\n')[0].slice(0, 120)]), page: e.filter((x) => x.id === ${J(PAGE)}).map((x) => ({ text: x.text, purged: !!x.purgedAt })), dirty: localStorage.getItem('writer-studio-dirty-v1') }); })()`);
const serverRows = async () => J((await db.query('select id, left(split_part(text, chr(10), 1), 120) as head from drafts')).rows);

await visit('a', 'C1', async (app, js) => {
  await sleep(6000);
  await js(`window.wrizoCreateJournalPage({ id: ${J(PAGE)}, text: ${J(FIRST)}, origin: 'loose', source: 'page' }); window.wrizoCopies.save(${J(PAGE)}, 'before the cut'); window.wrizoPatchEntry(${J(PAGE)}, { text: 'all new words' }); null`);
  await push(js);
  const got = await until(async () => (await holds('quixotry')) === 1);
  const rows = (await db.query("select id, text from drafts where id like 'copy-%'")).rows;
  ok('C1 device A saves a copy and types on: the server holds the copy in the drafts table, the Page the new words', got && rows.length === 1 && rows[0].text.includes('quixotry') && (await holds('all new words')) === 1, J(rows.map((r) => [r.id, r.text.slice(0, 80)])));
});
await visit('b', 'C2', async (app, js) => {
  const got = await until(async () => (await listOn(js)).length === 1);
  const list = await listOn(js);
  const text = got ? await js(`window.wrizoCopies.sections(${J(list[0].id)})[0].text`) : null;
  ok('C2 device B signs in and has it, letter for letter', got && list[0].name === 'before the cut' && text === FIRST, J([list, text]));
  if (got) await js(`window.wrizoCopies.delete(${J(list[0].id)}); null`);
  await push(js);
  ok('C3 B deletes it: the server row is emptied', await until(async () => (await holds('quixotry')) === 0) && (await db.query("select count(*)::int as n from drafts where id like 'copy-%' and text <> ''")).rows[0].n === 0);
});
await visit('a', 'C3', async (app, js) => {
  const gone = await until(async () => (await listOn(js)).length === 0);
  ok('C3 and A has it no more', gone, J(await listOn(js)));
  await js(`window.wrizoPatchEntry(${J(PAGE)}, { text: 'the page, zyzzyva' }); window.wrizoCopies.save(${J(PAGE)}, 'second'); window.wrizoPatchEntry(${J(PAGE)}, { text: 'the page, mimsy' }); null`);
  await push(js);
  await until(async () => (await holds('zyzzyva')) === 1);
  await sleep(2000);
});
await visit('b', 'C4-b', async (app, js) => {
  await until(async () => (await listOn(js)).length === 1 && (await js(`window.wrizoCopies.sections(window.wrizoCopies.list(${J(PAGE)})[0].id).length`)) === 1);
  await sleep(4000);
  await offline(app, true);
  await js(`window.wrizoCopies.save(${J(PAGE)}, 'made with no network'); null`);
  await sleep(1500);
});
await visit('a', 'C4-a', async (app, js) => {
  await sleep(4000);
  await js(`window.wrizoPatchEntry(${J(PAGE)}, { deletedAt: new Date().toISOString() }); window.wrizoPurgeEntry(${J(PAGE)}); null`);
  await push(js);
  ok('C4 A deletes the Page for good: the server holds no word of its copy', await until(async () => (await holds('zyzzyva')) === 0), J(await holds('zyzzyva')));
});
await visit('b', 'C4-back', async (app, js) => {
  // both ends, and only once B's offline copy has ARRIVED: a server with no word of it is also a server it never reached
  const onServer = async () => (await db.query('select id, text from drafts')).rows.filter((r) => r.id.startsWith('copy-'));
  const onB = async () => JSON.parse(await held(js)).rows.map((r) => r[1]);
  let server3 = [], mine = [];
  const clean = await until(async () => { await push(js); await sleep(1500); server3 = await onServer(); mine = await onB(); return server3.length === 3 && server3.every((r) => r.text === '') && mine.length === 3 && mine.every((t) => t === ''); }, 90000);
  ok('C4 B comes back with the copy it made offline: it arrives, and is emptied, on the server and on B', clean && (await holds('mimsy')) === 0 && (await holds('zyzzyva')) === 0, J([server3.map((r) => r.text.length), mine.map((t) => t.length)]));
});
if (checks.some((c) => !c)) say('  the server said: ' + serverLog.split('\n').filter((l) => /error|warn|refus/i.test(l) && !/@/.test(l)).slice(-8).join(' | '));
server.kill('SIGKILL');
await db.end();
const passed = checks.filter(Boolean).length;
say(passed === checks.length && checks.length === 6 ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${checks.length - passed}/${checks.length} failed (of 6)`);
process.exit(passed === checks.length && checks.length === 6 ? 0 : 1);
