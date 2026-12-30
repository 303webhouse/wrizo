// HER MARKS ON TWO DEVICES, ON A REAL SERVER (Fable, Dec 24, L118; MOBILE-B's ten lines on a mark made on the phone while the Page is written in at the desk). One account; the desk and the phone's app are two browser
// profiles that keep their stores between visits; the real server on a real Postgres. A hosted runner only (the recipe of fix-storage-two-devices-pg-ci.mjs). Elsewhere it checks nothing and says so.
//   M1  a Comment made at the desk, a highlight made on the phone by her finger's road: both stand on the account
//   M2  the Comment's words changed on both while the phone had no signal, and the Page renamed a word at the desk: the account and the phone hold the desk's words, BOTH wordings, and the phone's highlight
//   M3  the desk again: the same
//   M4  the phone bins the highlight with no signal, the desk gives it another color after: the newer press stands, on the account, on the phone and at the desk
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=marks-two-devices-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'MARKS-TWO-DEVICES-PG-CI VERIFY';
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
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists marks_check', '-c', 'drop role if exists marks_check', '-c', `create role marks_check login password '${PW}'`, '-c', 'create database marks_check owner marks_check']).status !== 0) die('could not make the throwaway database');
if (run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT }).status !== 0) die('the server did not build');
const DATABASE_URL = `postgres://marks_check:${PW}@127.0.0.1:5432/marks_check`;
const PORT = 3921, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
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
const email = `marks-${Date.now()}@example.test`;
if (!(await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: 'marks', code: INVITE, adult: true }) })).ok) die('register');

const seen = { desk: false, phone: false };
// one visit of a device: its own kept profile, signed in; `body`; then time for the small store to reach the disk before the browser is closed
async function visit(device, label, body) {
  try {
    await withHarness(async (app) => {
      await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
      const js = (e) => app.evalJs(e);
      await app.goto('/');
      const marks = () => js("new Promise((ok) => { const o = indexedDB.open('wrizo-store-v1'); o.onsuccess = () => { const db = o.result; if (![...db.objectStoreNames].includes('marks')) { db.close(); ok('no marks store'); return; } const r = db.transaction('marks').objectStore('marks').getAllKeys(); r.onsuccess = () => { db.close(); ok(r.result.join()); }; }; o.onerror = () => ok('none'); })").catch(() => '?');
      const look = async (when) => say(`  ${label} ${device} ${when}: ` + await js("(() => JSON.stringify({ rows: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.id.startsWith('mk')).map((e) => [e.id, (e.text || '').split('\\n').join(' / ')]), dirty: localStorage.getItem('writer-studio-dirty-v1'), owner: localStorage.getItem('wz.owner'), aside: (localStorage.getItem('wrizo-set-aside-v1') || '').length, out: localStorage.getItem('wrizo-signed-out-here') }))()").catch((x) => String(x && x.message).slice(0, 120)));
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
const offline = async (app, on) => { await app.cdp('Network.enable'); await app.cdp('Network.emulateNetworkConditions', { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); };
const TEXT = 'The count came out one higher.\nNobody spoke of it.\nThe lamp went out.\nShe wrote it down.';
const NOW = () => new Date().toISOString();
const pageOn = (js) => js("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'mk-page')) ?? null");
const held = async () => { const r = (await db.query('select text, page_settings from journal_entries where id = $1', ['mk-page'])).rows[0]; return r ? { text: r.text, marks: r.page_settings?.marks ?? [] } : null; };
const holds = async (f, ms = 40000) => { let h = null; for (let t = 0; t < ms; t += 250) { h = await held(); if (h && f(h)) return h; await sleep(250); } return h; };
const comesTo = async (js, f, ms = 40000) => { let e = null; for (let t = 0; t < ms; t += 250) { e = await pageOn(js); if (e && f({ text: e.text, marks: e.pageSettings?.marks ?? [] })) break; await sleep(250); } return e ? { text: e.text, marks: e.pageSettings?.marks ?? [] } : null; };
const of = (h, q) => (h?.marks ?? []).find((m) => m.q === q);
// the desk changes one mark as its own box does: the whole list back with that mark's new state, stamped now
const desk = (js, id, patch, words) => js(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mk-page'); const marks = (e.pageSettings.marks || []).map((m) => m.id === ${J(id)} ? { ...m, ...${J(patch)}, at: new Date().toISOString() } : m); window.wrizoPatchEntry('mk-page', { ${words ? `text: e.text.replace(${J(words[0])}, ${J(words[1])}), ` : ''}pageSettings: { ...e.pageSettings, marks } }); window.wrizoFlushNow(); return null; })()`);
// the phone's app at a phone's size, on that Page
const phone = async (app, js) => {
  await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await app.cdp('Page.navigate', { url: ORIGIN + '/m/#/doc/mk-page/read/mk-page' });
  await app.waitFor("!!document.querySelector('[data-mc-words]')", { label: 'her words on the phone', timeout: 40000 });
  await sleep(2500);
};
const press = async (js, sel, wait = 600) => { const there = await js(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`); await sleep(wait); return there; };
const pick = (js, words) => js(`(() => { const root = document.querySelector('[data-mc-words]'), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) { const at = n.data.indexOf(${J(words)}); if (at < 0) continue; const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + ${words.length}); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } return false; })()`).then(async (r) => { await sleep(500); return r; });

await visit('desk', 'M1-desk', async (app, js) => {
  await sleep(6000);
  await js(`window.wrizoCreateJournalPage({ id: 'mk-page', text: ${J(TEXT)}, origin: 'loose', source: 'page' }); window.wrizoPatchEntry('mk-page', { pageSettings: { marks: [{ id: 'k1', q: 'count came out', pre: 'The ', post: ' one higher.\\nNobody spok', c: 1, at: ${J(NOW())}, note: 'Which count?' }] } }); window.wrizoFlushNow(); null`);
  await holds((h) => h.marks.length === 1);
});
await visit('phone', 'M1', async (app, js) => {
  await phone(app, js);
  const picked = await pick(js, 'Nobody spoke'), bar = await press(js, '[data-mc-markbar] [data-mc-colour="2"]', 1500);
  const h = await holds((x) => !!of(x, 'Nobody spoke') && !!of(x, 'count came out'));
  ok('M1 a Comment made at the desk, a highlight made on the phone: both stand on the account', picked && bar && of(h, 'count came out')?.note === 'Which count?' && of(h, 'Nobody spoke')?.c === 2, J([picked, bar, h]));
  // no signal: the Comment's words changed here, and kept here
  await offline(app, true);
  await press(js, '.mc-page .wz-mk-1', 800);
  await js("(() => { const i = document.querySelector('[data-mc-note]'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(i, 'Which count, the first?'); i.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await sleep(300);
  await press(js, '[data-mc-mark] [data-mc-markshut]', 1500);
});
await visit('desk', 'M2-desk', async (app, js) => {
  await comesTo(js, (x) => !!of(x, 'Nobody spoke'));
  await sleep(6000);
  await desk(js, 'k1', { note: 'Whose count?' }, ['The lamp', 'The lantern']);
  await holds((h) => h.text.includes('The lantern') && of(h, 'count came out')?.note === 'Whose count?');
});
const both = (n) => !!n && n.includes('Which count, the first?') && n.includes('Whose count?');
await visit('phone', 'M2', async (app, js) => {
  await phone(app, js);
  const want = (x) => x.text.includes('The lantern') && both(of(x, 'count came out')?.note) && of(x, 'Nobody spoke')?.c === 2;
  const h = await holds(want), here = await comesTo(js, want);
  ok('M2 changed on both, a word renamed at the desk between: the desk\'s words, both wordings and the phone\'s highlight, on the account and on the phone', !!h && want(h) && !!here && want(here), J([h, here]));
  await offline(app, true);
  await press(js, '.mc-page .wz-mk-2', 800);
  await press(js, '[data-mc-mark] [data-mc-bin]', 1500);
});
await visit('desk', 'M3', async (app, js) => {
  const want = (x) => x.text.includes('The lantern') && both(of(x, 'count came out')?.note) && of(x, 'Nobody spoke')?.c === 2;
  const here = await comesTo(js, want);
  ok('M3 the desk again: the same words, both wordings, the highlight', !!here && want(here), J(here));
  await sleep(6000);
  await desk(js, of(here, 'Nobody spoke')?.id ?? '', { c: 3 });
  await holds((h) => of(h, 'Nobody spoke')?.c === 3);
});
const newer = (x) => { const m = of(x, 'Nobody spoke'); return !!m && !m.gone && m.c === 3 && both(of(x, 'count came out')?.note); };
let onPhone = null;
await visit('phone', 'M4-phone', async (app, js) => { await phone(app, js); await sleep(5000); onPhone = await comesTo(js, newer); });
await visit('desk', 'M4', async (app, js) => {
  const h = await holds(newer), here = await comesTo(js, newer);
  ok('M4 binned on the phone, then given another color at the desk: the newer press stands, on the account, on the phone and at the desk', !!h && newer(h) && !!onPhone && newer(onPhone) && !!here && newer(here), J([h, onPhone, here]));
});
server.kill('SIGKILL');
await db.end();
const passed = checks.filter(Boolean).length;
say(passed === checks.length && checks.length === 4 ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${checks.length - passed}/${checks.length} failed (of 4)`);
process.exit(passed === checks.length && checks.length === 4 ? 0 : 1);
