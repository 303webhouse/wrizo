// STORAGE STEP 2, TWO DEVICES ON A REAL SERVER (FIX; Fable, Dec 24, 7:31: "on a runner, with a throwaway database"). One account, two browser profiles that keep their stores between visits, the real server on a
// real Postgres. A hosted runner only (the recipe of auth-limiter-pg-ci.mjs). Elsewhere it checks nothing and says so.
//   T1  device A writes a Page: the server holds it, and A keeps no collection in the small store
//   T2  device B signs in and has it
//   T3  each edits a different line with no network (A also makes a new Page); B comes back first: the server holds B's line
//   T4  A comes back: it holds both lines (the sync base, now in the database, made the three-way merge), and so does the server; A's new Page reaches the server
//   T5  B again: both lines, and A's new Page
//   T6  two windows of A with no network, each edits a Page, the browser is killed: at the next start both go
//   T7  another write lands on the account between A's pull and A's push (Fable, Dec 24: the account takes a row only if it still says what the sender started from): both lines, on the account and on A
// Every edit comes eight seconds after its visit opens and the kill ten seconds after it (Fable, Dec 24, 10:15): Chrome puts the small store on the disk five seconds after its first change and then about once a
// minute, so what is written here is in the database and NOT in the small store when the browser dies.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=fix-storage-two-devices-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'FIX-STORAGE-TWO-DEVICES-PG-CI VERIFY';
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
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
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists two_check', '-c', 'drop role if exists two_check', '-c', `create role two_check login password '${PW}'`, '-c', 'create database two_check owner two_check']).status !== 0) die('could not make the throwaway database');
if (run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT }).status !== 0) die('the server did not build');
const DATABASE_URL = `postgres://two_check:${PW}@127.0.0.1:5432/two_check`;
const PORT = 3919, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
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
const email = `two-${Date.now()}@example.test`;
if (!(await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: 'two', code: INVITE, adult: true }) })).ok) die('register');
const serverText = async (id) => (await db.query('select text from journal_entries where id = $1', [id])).rows[0]?.text ?? null;
const serverWaits = async (id, has, ms = 30000) => { for (let t = 0; t < ms; t += 250) { const x = await serverText(id); if (x !== null && has.every((h) => x.includes(h))) return x; await sleep(250); } return await serverText(id); };

const seen = { a: false, b: false };
// one visit of a device: its own kept profile, signed in; `body`; then time for the small store to reach the disk before the browser is closed
async function visit(device, label, body) {
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      await app.goto('/');
      const marks = () => js("new Promise((ok) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const db = o.result; if (![...db.objectStoreNames].includes('marks')) { db.close(); ok('no marks store'); return; } const r = db.transaction('marks').objectStore('marks').getAllKeys(); r.onsuccess = () => { db.close(); ok(r.result.join()); }; }; o.onerror = () => ok('none'); })").catch(() => '?');
      const look = async (when) => say(`  ${label} ${device} ${when}: ` + await js("(() => JSON.stringify({ rows: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.id.startsWith('two')).map((e) => [e.id, (e.text || '').split('\\n').join(' / ')]), dirty: localStorage.getItem('writer-studio-dirty-v1'), owner: localStorage.getItem('wz.owner'), aside: (localStorage.getItem('wrizo-set-aside-v1') || '').length, out: localStorage.getItem('wrizo-signed-out-here') }))()").catch((x) => String(x && x.message).slice(0, 120)));
      if (seen[device]) { await sleep(1500); await look('at the door'); }
      if (!seen[device]) await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold', '50'); null");
      const res = await js(`fetch('/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: ${J(email)}, password: ${J(PASS)} }) }).then(async (r) => { await r.text(); return r.status; })`);
      if (res !== 200) throw new Error('could not sign in: ' + res);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-arrival') || !!document.querySelector('.wz-arrival-open')", { label: 'signed in', timeout: 30000 }).catch(() => {});
      await sleep(2000);
      await look('signed in');
      await body(app, js);
      await look('leaving'); say(`  ${label} ${device} marks in the database, leaving: ${await marks()}`);
      await sleep(9000);
    }, { targetUrl: ORIGIN, profile: device, keepProfile: seen[device], leaveProfile: true });
  } catch (e) { say('HARNESS ERROR ' + ((e && e.stack) || e)); ok(label + ' ran to its end', false, String((e && e.message) || e).slice(0, 300)); }
  seen[device] = true;
}
const textOn = (js, id) => js(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null`);
const waitsOn = async (js, id, has, ms = 30000) => { for (let t = 0; t < ms; t += 250) { const x = await textOn(js, id); if (x !== null && has.every((h) => x.includes(h))) return x; await sleep(250); } return await textOn(js, id); };
const offline = async (app, on) => { await app.cdp('Network.enable'); await app.cdp('Network.emulateNetworkConditions', { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); };
const edit = (js, id, from, to) => js(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); window.wrizoPatchEntry(${J(id)}, { text: e.text.replace(${J(from)}, ${J(to)}) }); window.wrizoFlushNow(); return null; })()`);
const FIRST = 'the first line\nthe second line\nthe third line';
const rawKeys = (js) => js("Object.keys(localStorage).filter((k) => /^writer-studio-(journal-entries|projects|drafts|sessions|drawers|story-plans)$/.test(k))");

await visit('a', 'T1', async (app, js) => {
  await sleep(8000);
  await js(`window.wrizoCreateJournalPage({ id: 'two-page', text: ${J(FIRST)}, origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  const x = await serverWaits('two-page', ['the third line']);
  ok('T1 device A writes a Page: the server holds it, and A keeps no collection in the small store', x === FIRST && (await rawKeys(js)).length === 0, J([x, await rawKeys(js)]));
});
await visit('b', 'T2', async (app, js) => {
  const x = await waitsOn(js, 'two-page', ['the third line']);
  ok('T2 device B signs in and has it', x === FIRST, x);
  await sleep(8000);
  await offline(app, true);
  await edit(js, 'two-page', 'the third line', 'the third line, from B');
  await sleep(1000);
});
await visit('a', 'T3-a', async (app, js) => {
  await sleep(8000);
  await offline(app, true);
  await edit(js, 'two-page', 'the first line', 'the first line, from A');
  await js("window.wrizoCreateJournalPage({ id: 'two-new', text: 'a Page made on A with no network', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null");
  await sleep(1000);
});
await visit('b', 'T3', async () => {
  const x = await serverWaits('two-page', ['from B']);
  ok('T3 each edited with no network; B comes back first: the server holds B\'s line', !!x && x.includes('the third line, from B') && !x.includes('from A'), x);
});
await visit('a', 'T4', async (app, js) => {
  const both = ['the first line, from A', 'the third line, from B'];
  const here = await waitsOn(js, 'two-page', both), there = await serverWaits('two-page', both), made = await serverWaits('two-new', ['made on A']);
  ok('T4 A comes back: both lines on A and on the server, and A\'s new Page reaches the server', both.every((h) => (here || '').includes(h) && (there || '').includes(h)) && !!made, J([here, there, made]));
});
await visit('b', 'T5', async (app, js) => {
  const both = ['the first line, from A', 'the third line, from B'];
  const here = await waitsOn(js, 'two-page', both), made = await waitsOn(js, 'two-new', ['made on A']);
  ok('T5 B again: both lines, and A\'s new Page', both.every((h) => (here || '').includes(h)) && !!made, J([here, made]));
});
let held = false;
await visit('a', 'T6-a', async (app, js) => {
  // (a second window of the same device: the server refuses to be framed, so it is opened as a window, by a press)
  await app.cdp('Runtime.evaluate', { expression: "window.__second = window.open('/', '_blank'); null", userGesture: true });
  await app.waitFor("typeof window.__second?.wrizoPatchEntry === 'function'", { label: 'the second window', timeout: 30000 });
  await sleep(8000);
  // the account away for BOTH windows (the network switch reaches only the first): every request of either fails as it does offline
  await js("(() => { for (const w of [window, window.__second]) w.fetch = () => Promise.reject(new TypeError('Failed to fetch')); return null; })()");
  await edit(js, 'two-page', 'the second line', 'the second line, window one');
  await sleep(500);
  await js("(() => { const w = window.__second; w.wrizoPatchEntry('two-new', { text: 'a Page made on A with no network, window two' }); w.wrizoFlushNow(); return null; })()");
  await sleep(1000);
  held = !((await serverText('two-page')) || '').includes('window one') && !((await serverText('two-new')) || '').includes('window two');
});
await visit('a', 'T6', async () => {
  const page = await serverWaits('two-page', ['window one']), made = await serverWaits('two-new', ['window two']);
  ok('T6 two windows, no network, one edit each: at the next start both go', held && (page || '').includes('window one') && (made || '').includes('window two'), J([held, page, made]));
});
await visit('a', 'T7', async (app, js) => {
  await sleep(8000);
  // the moment the push leaves, another device's write (stamped between the account's copy and A's edit) reaches the account first: A's page must not go over it
  await js("(() => { const before = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'two-page'); const real = window.fetch.bind(window); window.__between = 0; window.fetch = async (url, opts) => { if (!window.__between && url === '/api/sync' && opts && opts.body && (JSON.parse(opts.body).push?.journalEntries ?? []).some((e) => e.id === 'two-page')) { window.__between = 1; const theirs = { ...before, text: before.text + '\\nthe line from between', updatedAt: new Date(Date.parse(before.updatedAt) + 1).toISOString() }; delete theirs.baseAt; await real(url, { ...opts, body: JSON.stringify({ lastSyncAt: null, push: { journalEntries: [theirs] }, pull: false }) }); } return real(url, opts); }; return null; })()");
  await js(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'two-page'); window.wrizoPatchEntry('two-page', { text: e.text + '\\nthe line typed on A' }); window.wrizoFlushNow(); return null; })()`);
  const want = ['the line from between', 'the line typed on A'];
  const there = await serverWaits('two-page', want, 60000), here = await waitsOn(js, 'two-page', want);
  const between = await js('window.__between');
  ok('T7 another write lands between A\'s pull and its push: both lines, on the account and on A', between === 1 && want.every((h) => (there || '').includes(h) && (here || '').includes(h)), J([between, there, here]));
});
server.kill('SIGKILL');
await db.end();
const passed = checks.filter(Boolean).length;
say(passed === checks.length && checks.length === 7 ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${checks.length - passed}/${checks.length} failed (of 7)`);
process.exit(passed === checks.length && checks.length === 7 ? 0 : 1);
