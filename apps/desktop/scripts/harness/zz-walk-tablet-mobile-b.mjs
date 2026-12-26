// MOBILE-B's second walk (Fable, Dec 25, 6:12 pm): the main app on a tablet, with fingers alone. The real server on a throwaway Postgres, one browser that says
// "pointer: coarse, hover: none", 1180 x 820 and 820 x 1180, an empty account, no reload.
// NOT a check to join: a walk whose pictures and log are read by a person. It runs on a hosted runner only; anywhere else it does nothing.
// FRAMES and the log: $RUNNER_TEMP/suite/mobile-b-tablet/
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
const reg = await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...WHO, name: 'Wren', code: invite, adult: true }) });
if (!reg.ok) fail('the test account was not made: ' + reg.status);
log('server up, an empty account made');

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
await turn(1180, 820);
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
await step('T1 the way in', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(6000);
  log('   media: ' + JSON.stringify(await ev(`({ coarse: matchMedia('(pointer: coarse)').matches, noHover: matchMedia('(hover: none)').matches, anyCoarseOnly: matchMedia('(any-hover: none) and (any-pointer: coarse)').matches, w: innerWidth, h: innerHeight })`)));
  await shot('way-in'); await names('at the door');
  if (!(await press({ sel: '.wz-arrival-signin' }, 1500))) await press({ text: 'Sign in' }, 1500);
  await shot('sign-in-box');
  await press({ sel: '.wz-popout input[name=email]' }, 300); await type(WHO.email);
  await press({ sel: '.wz-popout input[name=password]' }, 300); await type(WHO.password);
  await press({ sel: '.wz-popout button[type=submit]' }, 7000);
  await shot('after-sign-in'); await names('after sign-in');
  log('   theme: ' + (await ev(`document.documentElement.getAttribute('data-theme')`)));
});

await step('T2 pick a look, write the hundred words', async () => {
  await press({ text: process.env.WS_LOOK === 'arbor' ? 'Start in Arbor' : 'Start in Machina' }, 4000);
  await shot('free-write-fresh'); await names('in Free Write');
  if (!(await ev(`!!(document.activeElement && document.activeElement.isContentEditable)`))) { log('   the caret is not in the page yet: a tap on the page'); await tapAt(size.w / 2, 300); }
  await type("The keeper's log"); await enter();
  await type('Night one. Forty ships went out past the light and forty came home, and I wrote the number down.'); await enter();
  await type('Night nine. Forty ships, thirty-nine counted back, and the fog did not lift till morning.'); await enter();
  await type('I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.'); await enter();
  await type('The Marigold was not there. Nobody on the quay would say her name, and the harbour master shut his book without looking at me.'); await enter();
  await type('At noon her brother came to the door and asked whether I was sure, and I told him that I had counted twice, as I always do, and that the second count never differs.'); await enter();
  await sleep(5000);
  await shot('hundred-words'); await names('after the hundred words');
  await tapAt(size.w / 2, 120, 1500);
  await shot('hundred-words-then-a-tap'); await names('after a tap');
  await press({ text: 'Leave Free Write' }, 3500);
  await shot('left-free-write'); await names('after leaving Free Write');
  log('   mode: ' + JSON.stringify(await ev(`({ theme: document.documentElement.getAttribute('data-theme'), at: location.hash, sliver: !!document.querySelector('.wz-sliver-grip'), tutor: !!document.querySelector('.wz-tutor-grip') })`)));
});

await step('T4 choose a line and make it bold', async () => {
  const at = await wordAt('lift');
  log('   the page: ' + (await ev('location.hash')));
  if (!at) { log('   the word "lift" is nowhere on screen'); return; }
  await holdAt(at.x, at.y);
  log('   after a long press: ' + (await selection()));
  await shot('long-press'); await names('after a long press');
  await tapAt(size.w / 2, size.h - 60);
  await doubleAt(at.x, at.y);
  log('   after a double tap: ' + (await selection()));
  await shot('double-tap'); await names('after a double tap');
  let pressed = await press({ sel: '.mc-markbar button[data-mark="bold"], [data-markbar] button[data-mark="bold"], button[aria-label^="Bold"]' }, 900);
  if (!pressed) pressed = await press({ text: 'Bold' }, 900);
  log('   bold in the page now: ' + JSON.stringify(await ev(`[...document.querySelectorAll('[contenteditable] strong, [contenteditable] b, [contenteditable] [data-mark="bold"], .wz-mark-bold, [data-bold]')].map((e) => e.textContent).slice(0, 5)`)));
  await shot('after-bold');
});

const tabs = async (side) => ev(`[...document.querySelectorAll('.wz-pgedge--${side} .wz-drawer-tab')].map((e, i) => ({ i, name: (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\\s+/g, ' '), id: e.id }))`);
const handle = { left: '.wz-sliver-grip', right: '.wz-tutor-grip' };
const openSide = async (side) => {
  await press({ sel: handle[side] }, 900);
  let open = await ev(`document.querySelector('.wz-pgedge--${side}')?.getAttribute('data-open')`);
  if (open !== 'true') { await press({ sel: handle[side] }, 900); open = await ev(`document.querySelector('.wz-pgedge--${side}')?.getAttribute('data-open')`); }
  return open === 'true';
};
const walkSide = async (side) => {
  await shot(`${side}-rest`);
  await press({ sel: handle[side] }, 900);
  await shot(`${side}-first-tap`);
  log('   after one tap: ' + JSON.stringify(await ev(`(() => { const e = document.querySelector('.wz-pgedge--${side}'); return e ? { out: e.getAttribute('data-out'), open: e.getAttribute('data-open') } : null; })()`)));
  const list = await tabs(side);
  log(`   ${side} tabs: ${JSON.stringify(list.map((t) => t.name))}`);
  for (const t of list) {
    if (!(await ev(`document.querySelector('.wz-pgedge--${side}')?.getAttribute('data-out') === 'true'`))) await press({ sel: handle[side] }, 900);
    await press({ sel: `.wz-pgedge--${side} .wz-drawer-tab`, nth: t.i }, 1600);
    await shot(`${side}-${t.name.replace(/[^a-z0-9]+/gi, '') || t.i}`);
    await names(`${side} ${t.name}`);
  }
  if (await ev(`document.querySelector('.wz-pgedge--${side}')?.getAttribute('data-open') === 'true'`)) await press({ sel: handle[side] }, 900);
  await shot(`${side}-shut`);
};
const isOpen = async (side) => (await ev(`!!document.querySelector('.wz-pgedge--${side}[data-open="true"]')`)) === true;
const shutSides = async () => { for (const s of ['left', 'right']) if (await isOpen(s)) await press({ sel: handle[s] }, 700); };
const pageMiddle = async () => ev(`(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.min(r.top + r.height * 0.45, innerHeight - 120) }; })()`);
const rows = () => ev(`[...document.querySelectorAll('.wz-grip-row, [data-part-row]')].filter((e) => !e.parentElement.closest('.wz-grip-row, [data-part-row]') && e.getBoundingClientRect().height > 4).map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim().replace(/\\s+/g, ' ').slice(0, 30), x: r.left, y: r.top, w: r.width, h: r.height }; })`);
let pageHash = '';
const boxes = () => ev(`[...document.querySelectorAll('.board-box')].map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), t: e.innerText.trim().replace(/\\s+/g, ' ').slice(0, 24) }; })`);
const onBoard = async () => ev(`!!document.querySelector('.board-canvas')`);
// how much is painted on the canvases (a drawing is pixels), and where the drawing surface and the paper end
const painted = () => ev(`[...document.querySelectorAll('canvas')].reduce((sum, c) => { if (c.width < 2) return sum; const g = c.getContext('2d'); if (!g) return sum; const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n += 1; return sum + n; }, 0)`);
const surfaces = () => ev(`(() => { const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; }; const ed = document.querySelector('.forward-only-editor'); const c = [...document.querySelectorAll('canvas')].find((x) => !x.classList.contains('wz-ink-margins') && x.parentElement && x.parentElement.contains(ed)); const sheet = c ? c.parentElement : null; const sc = ed && ed.closest('.mode-scroll'); return { sheet: R(sheet), paper: R(ed && ed.closest('.mode-page')), editor: R(ed), scroller: sc ? { rect: R(sc), h: sc.scrollHeight, seen: sc.clientHeight, at: Math.round(sc.scrollTop) } : null, touchAction: sheet ? [sheet, ed].map((e) => getComputedStyle(e).touchAction) : null }; })()`);
const line = async (label, from, to) => {
  const before = await painted(), was = await ev('location.hash');
  const under = await ev(`(() => { const h = document.elementFromPoint(${from.x}, ${from.y}); return h ? h.tagName + '.' + String(h.getAttribute('class') || '').split(' ')[0] : null; })()`);
  await drag(from, to, { steps: 18, step: 25 });
  await sleep(900);
  const after = await painted(), now = await ev('location.hash');
  log(`   ${label} from ${Math.round(from.x)},${Math.round(from.y)} (on ${under}): ${after > before + 40 ? 'DRAWN' : 'nothing drawn'}; painted ${before} to ${after}${was !== now ? '; THE PAGE CHANGED to ' + now : ''}`);
  if (was !== now) { await ev(`location.hash = ${JSON.stringify(was)}`); await sleep(2000); }
};
await step('T10 a drawing with a finger', async () => {
  pageHash = await ev('location.hash');
  await openSide('left'); await press({ text: 'Ink' }, 1500);
  log('   surfaces: ' + JSON.stringify(await surfaces()));
  const s = await surfaces();
  if (!s || !s.sheet || !s.paper) return;
  const [sl, st, sr, sb] = s.sheet, [pl, , pr, pb] = s.paper;
  const mid = (sl + sr) / 2;
  await line('over her words', { x: mid - 100, y: st + 40 }, { x: mid + 100, y: st + 60 });
  await line('just under the drawing sheet', { x: mid - 100, y: Math.min(sb + 25, pb - 60) }, { x: mid + 100, y: Math.min(sb + 40, pb - 45) });
  await line('low on the paper', { x: mid - 100, y: pb - 90 }, { x: mid + 100, y: pb - 70 });
  if (sr + 20 < pr) await line('in the right margin', { x: sr + 12, y: st + 80 }, { x: sr + 22, y: st + 200 });
  await shot('finger-lines');
  log('   surfaces after: ' + JSON.stringify(await surfaces()));
});

await step('T10b a long page, a finger drawing downward', async () => {
  await press({ sel: handle.left }, 700);
  const m = await pageMiddle();
  await tapAt(m.x, m.y + 60, 900);
  for (let i = 0; i < 34; i += 1) { await type('And another line of the night watch, counted and written down.'); await enter(); }
  await sleep(1500);
  await openSide('left'); await press({ text: 'Ink' }, 1500);
  const s = await surfaces();
  log('   surfaces: ' + JSON.stringify(s));
  const [sl, , sr] = s.sheet, mid = (sl + sr) / 2;
  await line('downward, on a long page', { x: mid - 60, y: 300 }, { x: mid - 20, y: 520 });
  await line('upward, on a long page', { x: mid + 40, y: 520 }, { x: mid + 80, y: 300 });
  log('   surfaces after: ' + JSON.stringify(await surfaces()));
  await shot('long-page-lines');
});

let boardHash = '';
await step('T8 a Board with ten Cards', async () => {
  await turn(1180, 820);
  await shutSides();
  await press({ text: 'Pages' }, 1500);
  await press({ text: '+ New' }, 1800);
  await press({ text: 'Board Cards, a map' }, 2500);
  await shot('after-board-tile'); await names('after the Board tile');
  if (!(await onBoard())) await press({ text: 'Blank Board' }, 2500) || await press({ text: 'Board' }, 2500);
  await shot('board-empty'); await names('on the empty Board');
  if (!(await onBoard())) { log('   no Board came'); return; }
  boardHash = await ev('location.hash');
  log('   board strip: ' + JSON.stringify(await ev(`[...document.querySelectorAll('[data-board-strip] button')].map((e) => e.getAttribute('aria-label') || e.innerText)`)));
  for (let i = 0; i < 10; i += 1) {
    const x = 330 + (i % 4) * 190, y = 230 + Math.floor(i / 4) * 170;
    const n0 = (await boxes()).length;
    let how = 'a single tap';
    await tapAt(x, y, 900);
    if ((await boxes()).length === n0) { how = 'a double tap'; await doubleAt(x, y); }
    if ((await boxes()).length === n0) { how = 'the New Card button'; await press({ text: 'New Card' }, 900) || await press({ sel: '[data-board-strip] button[aria-label*="Card" i]' }, 900); }
    if (i < 2) log(`   Card ${i + 1}: ${(await boxes()).length > n0 ? 'made by ' + how : 'not made'}`);
    await type('Card ' + (i + 1));
    await tapAt(size.w - 50, size.h - 30, 600);
    if (i === 0 || i === 9) await shot('card-' + (i + 1));
  }
  const all = await boxes();
  log(`   Cards now: ${all.length} ${JSON.stringify(all.map((b) => b.t))}`);
  await names('on the Board');
  if (all.length < 3) return;
  const c = all[0];
  await drag({ x: c.x + c.w / 2, y: c.y + c.h / 2 }, { x: c.x + c.w / 2 + 30, y: c.y + c.h / 2 + 250 }, { hold: 800 });
  const moved = (await boxes()).find((b) => b.t === c.t);
  log(`   hold and drag the first Card: ${c.x},${c.y} to ${moved?.x},${moved?.y}`);
  await shot('card-held-and-dragged');
  const c2 = (await boxes()).find((b) => b.t === all[1].t);
  await drag({ x: c2.x + c2.w / 2, y: c2.y + c2.h / 2 }, { x: c2.x + c2.w / 2 + 50, y: c2.y + c2.h / 2 + 200 }, { hold: 60 });
  const moved2 = (await boxes()).find((b) => b.t === c2.t);
  log(`   drag the second Card at once: ${c2.x},${c2.y} to ${moved2?.x},${moved2?.y}`);
  const c3 = (await boxes()).find((b) => b.t === all[2].t);
  await tapAt(c3.x + c3.w / 2, c3.y + c3.h - 8, 1200);
  await shot('card-tapped'); await names('with a Card tapped');
  const knobs = await ev(`[...document.querySelectorAll('[class*="knob"], [class*="connect"], [class*="thread"], .board-box [class*="handle"], .board-box [class*="link"]')].filter((e) => e.getBoundingClientRect().width > 2 && getComputedStyle(e).visibility !== 'hidden').slice(0, 8).map((e) => { const r = e.getBoundingClientRect(); return { c: String(e.getAttribute('class')).slice(0, 40), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), op: getComputedStyle(e).opacity }; })`);
  log('   handles: ' + JSON.stringify(knobs));
  const arrows = () => ev(`document.querySelectorAll('.board-connection-hit').length`);
  const k = (knobs || []).find((x) => /knob|connect|thread/i.test(x.c));
  if (k) {
    const c4 = (await boxes()).find((b) => b.t === all[3].t);
    await drag({ x: k.x, y: k.y }, { x: c4.x + c4.w / 2, y: c4.y + c4.h / 2 }, { hold: 120, steps: 22 });
    log('   arrows after dragging from a handle to another Card: ' + (await arrows()));
    await shot('cards-joined');
  }
});

await step('T11 Find or Do, then Tags', async () => {
  await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(1800);
  await shutSides();
  await press({ text: 'Search' }, 1500);
  await shot('find-empty');
  await press({ text: 'Tags' }, 2000);
  await shot('search-panel'); await names('the Search panel');
  const field = await ev(`(() => { const e = [...document.querySelectorAll('input')].find((i) => i.getBoundingClientRect().width > 40); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; })()`);
  if (field) { await tapAt(field.x, field.y, 600); await type('lift'); await sleep(1500); await shot('search-panel-lift'); log('   rows: ' + JSON.stringify(await ev(`[...document.querySelectorAll('[class*="search"] li, [class*="search-row"]')].map((e) => e.innerText.replace(/\\s+/g, ' ').slice(0, 90)).slice(0, 4)`))); }
});

await step('T14 Arbor, the left menu', async () => {
  await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(1800);
  await shutSides();
  await press({ text: 'Themes' }, 1500);
  await press({ text: 'Arbor' }, 3500);
  await press({ text: 'Close' }, 1500);
  log('   theme: ' + (await ev(`document.documentElement.getAttribute('data-theme')`)));
  await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2500);
  await shot('arbor-page');
  await walkSide('left');
  if (boardHash) { await ev(`location.hash = ${JSON.stringify(boardHash)}`); await sleep(2500); await shot('arbor-board'); await turn(820, 1180); await sleep(1200); await shot('upright-board-with-cards'); await names('the Board upright'); }
});

await step('end', async () => { await shot('end'); });
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
try { proc.kill('SIGKILL'); server.kill('SIGKILL'); } catch {}
log('\nWALK-TABLET-MOBILE-B VERIFY: PASS');
process.exit(0);
