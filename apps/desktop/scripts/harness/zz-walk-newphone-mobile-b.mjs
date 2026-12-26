// MOBILE-B's walk of a new writer on a phone held upright (Fable, Dec 26, 6:14 am): from no account to her first hundred words, saved, and found again on the desk. 390 x 844 with a finger; the phone's keyboard stands
// (the window 544 high) while she types. The real server on a throwaway Postgres. Findings only: nothing is mended.
// NOT a check to join: a walk whose pictures and log are read by a person. It runs on a hosted runner only; anywhere else it does nothing.
// FRAMES and the log: $RUNNER_TEMP/suite/mobile-b-upright/
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const ROOT = path.resolve(DESKTOP, '..', '..');
const SERVER = path.join(ROOT, 'apps', 'server');
const say = (s) => process.stdout.write(s + '\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner: this walk starts a server, a database and a browser, so it does nothing here.');
  say('\nWALK-NEWPHONE-MOBILE-B VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const OUT = path.join(process.env.RUNNER_TEMP, 'suite', 'mobile-b-newphone');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'walk.txt');
const log = (s) => { say(s); appendFileSync(LOG, s + '\n'); };
const fail = (s) => { log('\nWALK-NEWPHONE-MOBILE-B VERIFY: FAIL - ' + s); process.exit(1); };

// ---- the database, the build, the server ----
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
if (run('sudo', ['-n', 'systemctl', 'start', 'postgresql']).status !== 0) run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) await sleep(1000); }
if (!ready) fail('Postgres did not come up');
const dbpw = crypto.randomBytes(18).toString('hex');
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', `create role walk login password '${dbpw}'`, '-c', 'create database walk owner walk']).status !== 0) fail('no throwaway database');
if (!existsSync(path.join(DESKTOP, 'dist-web', 'index.html'))) {
  const b = run('pnpm', ['build:web'], { cwd: DESKTOP });
  if (b.status !== 0) fail('web build failed: ' + String(b.stdout).slice(-600));
}
const sb = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
if (sb.status !== 0) fail('server build failed: ' + String(sb.stdout).slice(-600));
const PORT = 4319;
const BASE = `http://127.0.0.1:${PORT}`;
const invite = crypto.randomBytes(9).toString('hex');
const serverLog = openSync(path.join(OUT, 'server.txt'), 'w');
const server = spawn(process.execPath, ['dist/index.js'], {
  cwd: SERVER, stdio: ['ignore', serverLog, serverLog],
  env: { ...process.env, DATABASE_URL: `postgres://walk:${dbpw}@127.0.0.1:5432/walk`, SESSION_SECRET: crypto.randomBytes(24).toString('hex'), INVITE_CODES: invite, PORT: String(PORT), NODE_ENV: 'development' },
});
let up = false;
for (let i = 0; i < 90 && !up; i += 1) { try { up = (await fetch(`${BASE}/healthz`)).ok; } catch {} if (!up) await sleep(1000); }
if (!up) fail('the server did not answer: ' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').slice(-800));
const WHO = { email: `walker-${crypto.randomBytes(4).toString('hex')}@example.test`, password: crypto.randomBytes(12).toString('base64url') };
log('server up, no account yet');

// ---- the tablet ----
const BROWSER = process.env.CLAUDE_VERIFY_BROWSER;
const udd = mkdtempSync(path.join(os.tmpdir(), 'walk-tablet-'));
const proc = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--no-sandbox', '--disable-dev-shm-usage', '--touch-events=enabled', `--user-data-dir=${udd}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
let dport = 0;
for (let i = 0; i < 200 && !dport; i += 1) { const f = path.join(udd, 'DevToolsActivePort'); if (existsSync(f)) dport = Number(readFileSync(f, 'utf8').split('\n')[0]) || 0; if (!dport) await sleep(100); }
let wsUrl = '';
for (let i = 0; i < 100 && !wsUrl; i += 1) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${dport}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl || ''; } catch {} if (!wsUrl) await sleep(100); }
const ws = new WebSocket(wsUrl);
const pending = new Map();
const faults = [];
let mid = 0;
const cdp = (method, params = {}) => new Promise((resolve, reject) => {
  const n = ++mid;
  const timer = setTimeout(() => { pending.delete(n); reject(new Error(method + ': no answer in 30 s')); }, 30000);
  pending.set(n, (m) => { clearTimeout(timer); if (m.error) reject(new Error(method + ': ' + JSON.stringify(m.error))); else resolve(m.result); });
  ws.send(JSON.stringify({ id: n, method, params }));
});
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  const p = m.params;
  if (m.method === 'Runtime.exceptionThrown') faults.push('exception: ' + String(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text).slice(0, 300));
  else if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') faults.push('console.error: ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  else if (m.method === 'Network.responseReceived' && p.response.status >= 400) faults.push(`http ${p.response.status} ${p.response.url.replace(BASE, '')}`);
  else if (m.method === 'Page.javascriptDialogOpening') { faults.push('dialog: ' + p.message); void cdp('Page.handleJavaScriptDialog', { accept: true }); }
};
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
for (const d of ['Page', 'Runtime', 'Network', 'DOM']) await cdp(`${d}.enable`);
let size = { w: 1180, h: 820 };
const turn = async (w, h) => { size = { w, h }; await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } }); await sleep(900); };
await turn(390, 844);
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Android' });

const ev = async (js) => {
  const r = await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true });
  return r.exceptionDetails ? { evalError: String(r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300) } : r.result.value;
};
const MARKS = '.dz-move,.wz-graft-x,.wz-section-x,.wz-row-grip,.wz-section-grip,.wz-row-more,.wz-name-marks,.wz-name-speeches,.wz-marks-bin,.wz-cite-acts,.wz-track-acts,.board-fit,.wz-reorg-pin-more,.wz-shows-row,.reorg-scene-grip,.reorg-scene-board,.board-card-more';
const PROBE = `(() => {
  const vw = innerWidth, vh = innerHeight;
  const name = (e) => String(e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || e.tagName + '.' + String(e.getAttribute('class') || '').split(' ')[0]).trim().replace(/\\s+/g, ' ').slice(0, 30);
  const op = (e) => { let o = 1; for (let p = e; p && p !== document.documentElement; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); return o; };
  const ghost = [], small = [], under = [];
  for (const e of document.querySelectorAll('button, a[href], input, summary, select, [role=button], [role=tab], [role=menuitem], [role=option], [role=switch], [role=checkbox]')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 3 || r.height < 3 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw || s.visibility === 'hidden' || s.pointerEvents === 'none') continue;
    if (op(e) < 0.12) { ghost.push(name(e)); continue; }
    if (r.width < 30 || r.height < 30) small.push(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (hit && hit !== e && !e.contains(hit) && !hit.contains(e)) under.push(name(e) + ' < ' + name(hit));
  }
  const marks = {};
  for (const e of document.querySelectorAll('${MARKS}')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 1 && s.display !== 'none') continue;
    const seen = s.display !== 'none' && s.visibility !== 'hidden' && op(e) > 0.12;
    const k = [...e.classList].find((c) => '${MARKS}'.split(',').includes('.' + c)) || '?';
    marks[k] = marks[k] || [0, 0]; marks[k][seen ? 0 : 1] += 1;
  }
  return { sideways: document.documentElement.scrollWidth - vw, ghost: ghost.slice(0, 12), small: small.slice(0, 10), under: under.slice(0, 6), marks };
})()`;
let shotNo = 0;
const shot = async (label, note = true) => {
  const file = `${String(++shotNo).padStart(3, '0')}-${size.w}-${label}.jpg`;
  writeFileSync(path.join(OUT, file), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 55 })).data, 'base64'));
  const p = await ev(PROBE);
  const at = await ev('location.hash');
  const flags = !note || !p || p.evalError ? [p?.evalError || ''] : [p.sideways > 1 ? 'SIDEWAYS ' + p.sideways : '', p.ghost.length ? 'UNSEEN-BUT-PRESSABLE: ' + p.ghost.join('; ') : '', Object.keys(p.marks).length ? 'MARKS(shown,hidden) ' + JSON.stringify(p.marks) : '', p.under.length ? 'UNDER: ' + p.under.join('; ') : '', p.small.length ? 'SMALL: ' + p.small.join('; ') : ''];
  log(`[${file}] ${at}`);
  for (const f of flags.filter(Boolean)) log('     ' + f);
  while (faults.length) log('   ! ' + faults.shift());
};
const NAMES = `[...document.querySelectorAll('button, a[href], input, select, [role=button], [role=tab], [role=menuitem], summary')].filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('name') || '').trim().replace(/\\s+/g, ' ').slice(0, 28)).filter(Boolean)`;
const names = async (label = '') => { const n = await ev(NAMES); log(`   buttons ${label}: ${Array.isArray(n) ? n.join(' | ') : JSON.stringify(n)}`); return n; };

const locate = async (what) => ev(`(() => {
  const spec = ${JSON.stringify(what)};
  const seen = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none'; };
  let list;
  if (spec.sel) list = [...document.querySelectorAll(spec.sel)].filter(seen);
  else {
    const all = [...document.querySelectorAll('button, a[href], [role=button], [role=tab], [role=menuitem], [role=option], summary, label')].filter(seen);
    const word = (e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\\s+/g, ' ').toLowerCase();
    const t = spec.text.toLowerCase();
    list = all.filter((e) => word(e) === t);
    if (!list.length) list = all.filter((e) => word(e).startsWith(t));
    if (!list.length) list = all.filter((e) => word(e).includes(t));
  }
  const e = list[spec.nth || 0];
  if (!e) return null;
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = e.getBoundingClientRect();
  const x = r.left + Math.min(r.width / 2, 160), y = r.top + r.height / 2;
  const hit = document.elementFromPoint(x, y);
  const over = hit && hit !== e && !e.contains(hit) && !hit.contains(e) ? (hit.tagName + '.' + String(hit.getAttribute('class')).slice(0, 40) + ' "' + (hit.innerText || '').trim().slice(0, 30) + '"') : '';
  return { x, y, over, off: e.disabled ? 'disabled' : '', w: r.width, h: r.height };
})()`);

// ---- a finger ----
const touchAt = (type, pts) => cdp('Input.dispatchTouchEvent', { type, touchPoints: pts });
const tapAt = async (x, y, wait = 700) => { await touchAt('touchStart', [{ x, y }]); await sleep(60); await touchAt('touchEnd', []); await sleep(wait); };
const holdAt = async (x, y, ms = 800) => { await touchAt('touchStart', [{ x, y }]); await sleep(ms); await touchAt('touchEnd', []); await sleep(700); };
const doubleAt = async (x, y) => { await tapAt(x, y, 90); await tapAt(x, y, 800); };
const drag = async (from, to, { hold = 80, steps = 16, step = 30 } = {}) => {
  await touchAt('touchStart', [{ x: from.x, y: from.y }]);
  await sleep(hold);
  for (let i = 1; i <= steps; i += 1) { await touchAt('touchMove', [{ x: from.x + (to.x - from.x) * i / steps, y: from.y + (to.y - from.y) * i / steps }]); await sleep(step); }
  await sleep(120);
  await touchAt('touchEnd', []);
  await sleep(900);
};
const press = async (what, wait = 900) => {
  const desc = what.sel || `"${what.text}"`;
  let p = null;
  for (let i = 0; i < 6 && !p; i += 1) { p = await locate(what); if (!p || p.evalError) { if (p?.evalError) log('   eval: ' + p.evalError); p = null; await sleep(350); } }
  if (!p) { log(`   ? nothing to press for ${desc}`); return false; }
  if (p.over) log(`   ? ${desc} lies under ${p.over}`);
  if (p.off) log(`   ? ${desc} is ${p.off}`);
  await tapAt(p.x, p.y, wait);
  return true;
};
const type = async (text) => { await cdp('Input.insertText', { text }); await sleep(300); };
const enter = async () => {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(250);
};
const wordAt = async (word) => ev(`(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf(${JSON.stringify(word)}); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + ${word.length}); const b = r.getBoundingClientRect(); if (b.width && b.left >= 0 && b.top >= 0 && b.top < innerHeight) return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; } return null; })()`);
const selection = async () => ev(`(() => { const a = document.activeElement; const s = String(getSelection()); const t = a && typeof a.selectionStart === 'number' ? a.value.slice(a.selectionStart, a.selectionEnd) : ''; return JSON.stringify({ selection: s.slice(0, 60), field: t.slice(0, 60), focus: a ? a.tagName + '.' + String(a.getAttribute('class')).slice(0, 30) : '' }); })()`);

const step = async (name, fn) => {
  log(`\n== ${name}`);
  try { await Promise.race([fn(), sleep(150000).then(() => { throw new Error('the step took more than 150 s'); })]); }
  catch (e) { log('   !! ' + String(e?.message || e).slice(0, 300)); try { await shot('error', false); } catch {} }
};

// ======================================================================================
const invite2 = invite;
// what stands where her finger and eyes are: the field with the keys, whether it is inside the window, and the buttons of the screen
const field = () => ev(`(() => { const a = document.activeElement; if (!a || a === document.body) return null; const r = a.getBoundingClientRect(); return { tag: a.tagName + '.' + String(a.className).split(' ')[0], top: Math.round(r.top), bottom: Math.round(r.bottom), win: innerHeight, hidden: r.bottom > innerHeight || r.top < 0, font: parseFloat(getComputedStyle(a).fontSize) }; })()`);
const caret = () => ev(`(() => { const s = getSelection(); if (!s || !s.rangeCount) return null; const r = s.getRangeAt(0).getBoundingClientRect(); const box = r.height ? r : s.anchorNode?.parentElement?.getBoundingClientRect(); return box ? { top: Math.round(box.top), bottom: Math.round(box.bottom), win: innerHeight, hidden: box.bottom > innerHeight || box.top < 0 } : null; })()`);
const words = () => ev(`(() => (document.querySelector('.forward-only-editor, textarea, [contenteditable="true"]')?.innerText || document.querySelector('textarea')?.value || '').trim().split(/\\s+/).filter(Boolean).length)()`);
const small = () => ev(`(() => [...document.querySelectorAll('button, a[href], input, select, [role=button], [role=tab]')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && r.top < innerHeight && r.bottom > 0 && s.pointerEvents !== 'none' && (r.height < 40 || r.width < 40); }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || e.tagName).trim().replace(/\\s+/g, ' ').slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)).slice(0, 14))()`);
const see = async (label) => { await shot(label); await names(label); const s = await small(); if (s && s.length) log('     small targets: ' + s.join('; ')); };
const kb = async (up) => { await turn(390, up ? 544 : 844); };
const server_words = async () => {
  const login = await fetch(`${BASE}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(WHO) });
  if (!login.ok) return 'sign-in failed ' + login.status;
  const cookie = (login.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  const got = await fetch(`${BASE}/api/sync`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify({ push: {}, lastSyncAt: null }) });
  if (!got.ok) return 'sync failed ' + got.status;
  const body = await got.json();
  return (body.pull?.journalEntries || []).map((r) => ({ id: r.id, type: r.pageType, words: String(r.text || '').trim().split(/\s+/).filter(Boolean).length, first: String(r.text || '').slice(0, 30), cards: (r.boxes || []).filter((b) => b.text).map((b) => String(b.text).slice(0, 50)) }));
};
const SENTENCES = [
  'My mother kept bees for thirty years and never once wrote down how she did it.',
  'This spring the second hive woke late, and I stood in her veil with the smoker going out, not knowing what she would have looked for.',
  'So I am writing what I can remember, before the rest of it goes: the sound she called contented, the smell of a hive that is not,',
  'how she counted frames by touching each one with her thumb, and what she said to the bees on the morning of the funeral of her own sister,',
  'which I was not meant to hear and have never told anyone until now.',
];

await step('U1 first sight, a new phone, signed out', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(7000);
  await see('first');
});

await step('U2 the way to an account', async () => {
  if (!(await press({ sel: '.wz-phonefront-signin' }, 2000))) await press({ text: 'Sign in' }, 2000);
  await see('signin');
  log('   any way to make an account here: ' + (await ev(`[...document.querySelectorAll('.wz-popout button, .wz-popout a')].map((e) => e.innerText.trim()).join(' | ')`)));
  log('   the field font: ' + (await ev(`getComputedStyle(document.querySelector('.wz-popout input[name=email]')).fontSize`)) + ' (an iPhone zooms the page into a field under 16px)');
  log('   "Full Screen" can be pressed: ' + (await ev(`(() => { const e = [...document.querySelectorAll('button, a')].find((x) => /full screen/i.test(x.getAttribute('aria-label') || x.innerText || '')); if (!e) return 'not there'; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h === e || e.contains(h) ? 'yes' : 'no, ' + String(h && h.className).slice(0, 40) + ' lies on it'; })()`)));
  // she has no way to make one on the phone, so it is made as her computer would make it (without the hundred words it asks there first)
  const reg = await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...WHO, name: 'Nell', code: invite, adult: true }) });
  log('   an account made elsewhere: ' + reg.status);
});

await step('U3 she signs in on the phone', async () => {
  await press({ sel: '.wz-popout input[name=email]' }, 600); await kb(true); log('   email field, keys up: ' + JSON.stringify(await field())); await type(WHO.email); await shot('signin-keys');
  await press({ sel: '.wz-popout input[name=password]' }, 600); log('   password field: ' + JSON.stringify(await field())); await type(WHO.password);
  log('   the button while the keys stand: ' + JSON.stringify(await ev(`(() => { const b = document.querySelector('.wz-popout button[type=submit]'); if (!b) return null; const r = b.getBoundingClientRect(); return { bottom: Math.round(r.bottom), win: innerHeight }; })()`)));
  await kb(false);
  await press({ sel: '.wz-popout button[type=submit]' }, 9000);
  await see('signed-in');
  for (let i = 0; i < 4; i += 1) {
    const picking = await ev(`/Pick where you/.test(document.body.innerText || '')`);
    if (!picking && await ev(`!!document.querySelector('.forward-only-editor, [contenteditable="true"], textarea')`)) break;
    const went = (await press({ text: 'Start in Machina' }, 4000)) || (await press({ text: 'Write' }, 4000)) || (await press({ text: 'Start Writing' }, 4000)) || (await press({ text: 'New' }, 3500)) || (await press({ text: 'Continue' }, 3000));
    await see('toward-writing-' + i);
    if (!went) break;
  }
  log('   now at ' + (await ev('location.pathname + location.hash')));
});

await step('U4 the first hundred words, the keys standing', async () => {
  const at = await locate({ sel: '.forward-only-editor, [contenteditable="true"], textarea' });
  log('   the place to write: ' + JSON.stringify(at && { y: Math.round(at.y), h: Math.round(at.h), w: Math.round(at.w) }));
  log('   the look now: ' + (await ev(`document.documentElement.getAttribute('data-theme')`)) + '; picker still up: ' + (await ev(`/Pick where you/.test(document.body.innerText || '')`)));
  const room = () => ev(`(() => { const e = document.querySelector('.mode-page, .forward-only-editor'); const t = document.querySelector('.mode-scroll') || e; if (!e) return null; const r = e.getBoundingClientRect(), v = t.getBoundingClientRect(); return { win: innerHeight, sheetTop: Math.round(r.top), viewTop: Math.round(v.top), viewBottom: Math.round(v.bottom) }; })()`);
  log('   keys down, the sheet: ' + JSON.stringify(await room()));
  if (at) await tapAt(at.x, Math.min(at.y, 500), 900);
  await kb(true);
  log('   keys up, the sheet: ' + JSON.stringify(await room()));
  await see('write-keys-up');
  for (let i = 0; i < SENTENCES.length; i += 1) {
    await type(SENTENCES[i]); await enter(); await sleep(700);
    log(`   after sentence ${i + 1}: words ${await words()}; caret ${JSON.stringify(await caret())}`);
    if (i === 1 || i === 4) await shot('writing-' + (i + 1));
  }
  await sleep(3500);
  await shot('writing-faded');
  await kb(false); await sleep(1200);
  await see('written');
});

await step('U5 saved: what the account holds', async () => {
  await sleep(12000);
  log('   the server holds: ' + JSON.stringify(await server_words()));
});

await step('U6 on the phone again, later', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(7000);
  await see('phone-again');
  log('   now at ' + (await ev('location.pathname + location.hash')));
});

await step('U7 the phone companion, signed in', async () => {
  await cdp('Page.navigate', { url: BASE + '/m/' }); await sleep(9000);
  await see('m-signed-in');
  log('   its words: ' + (await ev(`(document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 400)`)));
  if (await press({ sel: '[data-write]' }, 2500)) {
    await press({ sel: '[data-write-page]' }, 600); await kb(true); await see('m-writing-keys');
    await type('Written in the phone app: the smoker goes out if you leave it standing.'); await sleep(900);
    log('   companion caret: ' + JSON.stringify(await caret()));
    await shot('m-written-keys'); await kb(false);
    await press({ sel: '[data-done]' }, 6000); await see('m-after-done');
    await sleep(9000);
    log('   the server holds now: ' + JSON.stringify(await server_words()));
    if (await press({ text: 'Notes' }, 3000)) await see('m-notes');
  }
});

const forget = async () => { await cdp('Page.navigate', { url: 'about:blank' }); await sleep(800); await cdp('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' }); await cdp('Network.clearBrowserCookies'); };

await step('U8 found again on the desk', async () => {
  await forget();
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', platform: 'Windows' });
  size = { w: 1366, h: 768 };
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(8000);
  await see('desk-first');
  if (!(await press({ sel: '.wz-arrival-signin' }, 2000))) await press({ text: 'Sign in' }, 2000);
  await press({ sel: '.wz-popout input[name=email]' }, 400); await type(WHO.email);
  await press({ sel: '.wz-popout input[name=password]' }, 400); await type(WHO.password);
  await press({ sel: '.wz-popout button[type=submit]' }, 9000);
  await see('desk-signed-in');
  if (await press({ text: 'Start in Machina' }, 4000)) await see('desk-after-look');
  if (!(await ev(`(document.body.innerText || '').includes('My mother kept bees')`))) { await press({ text: 'Pages' }, 2500); await see('desk-pages'); }
  log('   her words on the desk: ' + (await ev(`(document.body.innerText || '').includes('My mother kept bees')`)));
  if (await press({ text: 'NOTES' }, 3500)) { await see('desk-notes'); log('   what she wrote in the phone app, in Notes on the desk: ' + (await ev(`(document.body.innerText || '').includes('the smoker goes out')`))); }
});

await step('U9 the companion on a phone that was never signed in', async () => {
  await forget();
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await turn(390, 844);
  await cdp('Page.navigate', { url: BASE + '/m/' }); await sleep(8000);
  await see('m-signed-out');
  log('   its words: ' + (await ev(`(document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 300)`)));
});

await step('end', async () => { while (faults.length) log('   ! ' + faults.shift()); });
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
try { proc.kill('SIGKILL'); server.kill('SIGKILL'); } catch {}
log('\nWALK-NEWPHONE-MOBILE-B VERIFY: PASS (a walk, read by a person)');
process.exit(0);
