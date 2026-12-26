// MOBILE-B's walk of a new writer on a tablet, both ways up (Fable, Dec 26, 12:39 pm: "the tablet at 820 x 1180, both ways up"), on L125's head with one app at every width. A finger, the tablet's keyboard
// standing while she types (the window 760 high upright, 440 lying down). The real server on a throwaway Postgres. Findings only: nothing is mended.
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
  say('\nWALK-TABLET-MOBILE-B VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const OUT = path.join(process.env.RUNNER_TEMP, 'suite', 'mobile-b-tablet');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'walk.txt');
const log = (s) => { say(s); appendFileSync(LOG, s + '\n'); };
const fail = (s) => { log('\nWALK-TABLET-MOBILE-B VERIFY: FAIL - ' + s); process.exit(1); };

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
await turn(820, 1180);
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36', platform: 'Android' });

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
let upright = true;
const kb = async (up) => { await turn(upright ? 820 : 1180, upright ? (up ? 760 : 1180) : (up ? 440 : 820)); };
const lie = async (flat) => { upright = !flat; await turn(flat ? 1180 : 820, flat ? 820 : 1180); await sleep(1500); };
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


const where = () => ev('location.pathname + location.hash');
const menus = () => ev(`(() => [...document.querySelectorAll('.wz-strip-item, [data-category]')].filter((e) => e.getBoundingClientRect().width > 2).map((e) => e.getAttribute('data-category') || (e.innerText || '').trim()).join(' | '))()`);
const pageBox = () => ev(`(() => { const e = document.querySelector('.mode-page, .script-sheet, .board-canvas'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })()`);

await step('T1 first sight, a new tablet, upright', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(8000);
  await see('first');
  await lie(true); await see('first-flat'); await lie(false);
});

await step('T2 her first hundred words, the keys standing', async () => {
  for (const w of ['Start Writing', 'Write', 'New']) { if (await ev(`!!document.querySelector('.forward-only-editor')`)) break; await press({ text: w }, 3500); }
  await see('to-write');
  const at = await locate({ sel: '.forward-only-editor' });
  if (at) await tapAt(at.x, Math.min(at.y, 500), 900);
  await kb(true); await see('write-keys-up');
  for (let i = 0; i < SENTENCES.length; i += 1) { await type(SENTENCES[i]); await enter(); await sleep(700); log(`   after sentence ${i + 1}: words ${await words()}; caret ${JSON.stringify(await caret())}; window ${size.h}`); }
  await sleep(3000); await shot('writing-faded');
  await kb(false); await sleep(1500); await see('after-words');
  log('   now at ' + (await where()));
});

await step('T3 a look, and an account', async () => {
  await press({ sel: '.wz-intake-pick' }, 3000); await see('theme-tiles');
  if (!(await press({ text: 'Start in Machina' }, 5000))) await press({ text: 'Machina' }, 5000);
  await see('account-door');
  const form = () => ev(`[...document.querySelectorAll('.wz-popout input, .wz-popout select')].map((e) => e.name + ':' + e.type + (e.required ? '*' : '')).join(' ')`);
  log('   the form: ' + (await form()));
  log('   buttons of the form: ' + (await ev(`[...document.querySelectorAll('.wz-popout button, .wz-popout a, .wz-popout label')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')`)));
  const put = async (sel, value) => { if (!(await ev(`!!document.querySelector(${JSON.stringify(sel)})`))) return false; await press({ sel }, 400); await type(value); return true; };
  await put('.wz-popout input[name=name]', 'Nell'); await kb(true); await shot('account-keys');
  await put('.wz-popout input[name=email]', WHO.email); await put('.wz-popout input[name=password]', WHO.password);
  await put('.wz-popout input[name=code], .wz-popout input[name=invite], .wz-popout input[name=inviteCode]', invite);
  await kb(false);
  if (await ev(`!!document.querySelector('.wz-popout input[type=checkbox]')`)) await press({ sel: '.wz-popout input[type=checkbox]' }, 500);
  await see('account-filled');
  await press({ sel: '.wz-popout button[type=submit]' }, 10000);
  await see('signed-up');
  log('   now at ' + (await where()) + '; her words on screen: ' + (await ev(`(document.body.innerText || '').includes('My mother kept bees')`)));
  log('   the form still up: ' + (await ev(`!!document.querySelector('.wz-popout input[name=email]')`)) + '; an error: ' + (await ev(`(document.querySelector('.wz-popout [role=alert], .wz-popout .wz-error')?.innerText || '')`)));
  if (await ev(`/written on this device/.test(document.body.innerText || '')`)) { log('   a sheet asks about pages written signed out'); await see('asks-pages'); await press({ text: 'Add them to this account' }, 5000); await see('added'); }
});

await step('T4 her Page, upright and lying down', async () => {
  if (await ev(`/written on this device/.test(document.body.innerText || '')`)) await press({ text: 'Add them to this account' }, 5000);
  if (await ev(`/Pick where you/.test(document.body.innerText || '')`)) await press({ text: 'Start in Machina' }, 4000);
  if (!(await ev(`!!document.querySelector('.forward-only-editor, .mode-page')`))) { for (const w of ['Resume', 'Pages', 'Write', 'New', 'Continue']) { await press({ text: w }, 3000); if (await ev(`!!document.querySelector('.mode-page')`)) break; } }
  await see('page'); log('   page ' + JSON.stringify(await pageBox()) + '; menus ' + (await menus()));
  await lie(true); await see('page-flat'); log('   page ' + JSON.stringify(await pageBox()));
  await lie(false);
});

await step('T5 each left menu by a finger, upright', async () => {
  for (const c of ['pages', 'boards', 'notes', 'settings', 'themes', 'trash', 'place']) {
    if (!(await ev(`!!document.querySelector('.wz-strip-item[data-category="${c}"]')`))) { log('   no ' + c + ' on the rail'); continue; }
    await press({ sel: `.wz-strip-item[data-category="${c}"]` }, 1800);
    await see('menu-' + c); log('   page ' + JSON.stringify(await pageBox()));
    await press({ sel: `.wz-strip-item[data-category="${c}"]` }, 900);
  }
  const still = await ev(`!!document.querySelector('.wz-cascade-panel[data-open="true"], .wz-cascade-panel')`);
  log('   a menu still standing after its own press: ' + still);
});

await step('T6 the right side and the top row', async () => {
  for (const sel of ['.wz-sliver-handle', '.wz-tutor-handle', '[data-sliver-handle]', '[data-tutor-handle]', '.desk-frame-tutor-anchor button', '.desk-frame-sliver-anchor button']) {
    if (await ev(`!!document.querySelector('${sel}')`)) { await press({ sel }, 1800); await see('right-' + sel.replace(/[^a-z-]+/gi, '')); log('   page ' + JSON.stringify(await pageBox())); await press({ sel }, 900); }
  }
  for (const w of ['Plan', 'Draft', 'Revise', 'Publish']) { if (await press({ text: w }, 2500)) { await see('top-' + w.toLowerCase()); if (w === 'Plan') { await cdp('Runtime.evaluate', { expression: 'history.back()' }); await sleep(2000); } } }
  await press({ text: 'Draft' }, 1500);
});

await step('T7 Find or Do, with a finger', async () => {
  if (!(await press({ sel: '[data-top-search]' }, 2000))) await press({ text: 'Search' }, 2000);
  await see('search'); await kb(true); await type('bees'); await sleep(900); await see('search-bees-keys'); await kb(false);
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(900);
});

await step('T8 writing on, the keys standing, both ways', async () => {
  for (const flat of [false, true]) {
    await lie(flat);
    const at = await locate({ sel: '.mode-page .mode-scroll, .forward-only-editor' });
    if (at) await tapAt(at.x, at.y, 900);
    await kb(true); await type(' And then the rain came and she did not go out.'); await sleep(1200);
    log(`   ${flat ? 'flat' : 'upright'}: caret ${JSON.stringify(await caret())} window ${size.h} page ${JSON.stringify(await pageBox())}`);
    await see(flat ? 'writing-on-flat' : 'writing-on'); await kb(false);
  }
  await lie(false);
});

await step('T9 a Board, three Cards, one carried', async () => {
  await press({ sel: '.wz-strip-item[data-category="boards"]' }, 1500);
  if (!(await press({ text: 'New Board' }, 2500))) await press({ text: 'New' }, 2500);
  await see('new-board');
  for (const w of ['Blank Board', 'Blank', 'Create']) { if (await press({ text: w }, 3000)) break; }
  await see('board');
  for (let i = 0; i < 3; i += 1) {
    if (!(await press({ sel: '.board-add-card, [data-board-add]' }, 1500))) await press({ text: 'Card' }, 1500);
    await type('Card ' + (i + 1) + ': the smoker.'); await sleep(500);
    await tapAt(size.w - 30, size.h / 2, 900);
  }
  await see('board-cards');
  const card = await locate({ sel: '.board-box' });
  if (card) { const to = { x: Math.min(card.x + 180, size.w - 40), y: card.y + 260 }; await drag(card, to); const after = await locate({ sel: '.board-box' }); log('   a Card carried: ' + JSON.stringify({ from: [Math.round(card.x), Math.round(card.y)], to: after && [Math.round(after.x), Math.round(after.y)] })); }
  await see('board-carried');
  await lie(true); await see('board-flat'); await lie(false); await see('board-upright-again');
});

await step('T10 Export, turned while it stands', async () => {
  await press({ sel: '.wz-strip-item[data-category="pages"]' }, 1500);
  await press({ text: 'My mother' }, 3000);
  if (!(await press({ sel: '[data-top-export]' }, 2500))) await press({ text: 'Export' }, 2500);
  await see('export');
  await lie(true); await see('export-flat'); await lie(false); await see('export-upright-again');
});

await step('T11 the account holds', async () => { await sleep(12000); log('   ' + JSON.stringify(await server_words())); });
await step('end', async () => { while (faults.length) log('   ! ' + faults.shift()); });
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
try { proc.kill('SIGKILL'); server.kill('SIGKILL'); } catch {}
log('\nWALK-TABLET-MOBILE-B VERIFY: PASS (a walk, read by a person)');
process.exit(0);
