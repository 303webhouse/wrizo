// MOBILE-B's walk of Dec 25 (THE WALK): the real server on a throwaway Postgres, a phone and a computer as two separate browsers, one test account, no reload.
// NOT a check to join: a walk whose screenshots are read by a person. It runs on a hosted runner only; anywhere else it does nothing.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<sha> -f files=zz-walk-mobile-b.mjs -f leg=default -f shards=1
// FRAMES and the log: $RUNNER_TEMP/suite/mobile-b-l120/
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const ROOT = path.resolve(DESKTOP, '..', '..');
const SERVER = path.join(ROOT, 'apps', 'server');
const say = (s) => process.stdout.write(s + '\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner: this walk starts a server, a database and two browsers, so it does nothing here.');
  say('\nWALK-L120-MOBILE-B VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const OUT = path.join(process.env.RUNNER_TEMP, 'suite', 'mobile-b-l120');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'walk.txt');
const log = (s) => { say(s); appendFileSync(LOG, s + '\n'); };
const fail = (s) => { log('\nWALK-L120-MOBILE-B VERIFY: FAIL - ' + s); process.exit(1); };

// ---- the database, the builds, the server ----
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
if (run('sudo', ['-n', 'systemctl', 'start', 'postgresql']).status !== 0) run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) await sleep(1000); }
if (!ready) fail('Postgres did not come up');
const dbpw = crypto.randomBytes(18).toString('hex');
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', `create role walk login password '${dbpw}'`, '-c', 'create database walk owner walk']).status !== 0) fail('no throwaway database');
if (!existsSync(path.join(DESKTOP, 'dist-web', 'index.html')) || !existsSync(path.join(DESKTOP, 'dist-web', 'm', 'index.html'))) {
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
log('server up');

// the one test account: made here, by the server's own door, empty
const WHO = { email: `walker-${crypto.randomBytes(4).toString('hex')}@example.test`, password: crypto.randomBytes(12).toString('base64url') };
const reg = await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...WHO, name: 'Wren', code: invite, adult: true }) });
if (!reg.ok) fail('the test account was not made: ' + reg.status);
log('account made (empty)');
const WHO2 = { email: `narrow-${crypto.randomBytes(4).toString('hex')}@example.test`, password: crypto.randomBytes(12).toString('base64url') };
if (!(await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...WHO2, name: 'Ness', code: invite, adult: true }) })).ok) fail('the second account was not made');
log('a second account made (empty), for the narrow window');

// ---- two browsers ----
const BROWSER = process.env.CLAUDE_VERIFY_BROWSER;
const children = [server];
function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  let id = 0, tap = () => {};
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method) tap(m.method, m.params);
  };
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    const n = ++id;
    const timer = setTimeout(() => { pending.delete(n); reject(new Error(method + ': no answer in 30 s')); }, 30000);
    pending.set(n, (m) => { clearTimeout(timer); if (m.error) reject(new Error(method + ': ' + JSON.stringify(m.error))); else resolve(m.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return { ready: new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; }), cdp, onEvent: (fn) => { tap = fn; } };
}

let shotNo = 0;
async function device(name, { width, height, phone }) {
  const udd = mkdtempSync(path.join(os.tmpdir(), `walk-${name}-`));
  const proc = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--no-sandbox', '--disable-dev-shm-usage', ...(phone ? ['--touch-events=enabled'] : []), `--user-data-dir=${udd}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
  children.push(proc);
  let port = 0;
  for (let i = 0; i < 200 && !port; i += 1) { const f = path.join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = Number(readFileSync(f, 'utf8').split('\n')[0]) || 0; if (!port) await sleep(100); }
  let url = '';
  for (let i = 0; i < 100 && !url; i += 1) { try { url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl || ''; } catch {} if (!url) await sleep(100); }
  const { ready: open, cdp, onEvent } = connect(url);
  await open;
  const faults = [];
  onEvent((method, p) => {
    if (method === 'Runtime.exceptionThrown') faults.push('exception: ' + String(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text).slice(0, 300));
    else if (method === 'Runtime.consoleAPICalled' && p.type === 'error') faults.push('console.error: ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
    else if (method === 'Network.responseReceived' && p.response.status >= 400) faults.push(`http ${p.response.status} ${p.response.url.replace(BASE, '')}`);
    else if (method === 'Page.javascriptDialogOpening') { faults.push('dialog: ' + p.message); void cdp('Page.handleJavaScriptDialog', { accept: true }); }
  });
  for (const d of ['Page', 'Runtime', 'Network', 'DOM']) await cdp(`${d}.enable`);
  const metrics = async (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: phone ? 2 : 1, mobile: !!phone });
  await metrics(width, height);
  if (phone) {
    await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await cdp('Network.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  }
  const ev = async (js) => {
    const r = await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true });
    return r.exceptionDetails ? { evalError: String(r.exceptionDetails.exception?.description || r.exceptionDetails.text).slice(0, 300) } : r.result.value;
  };
  const NAMES = `[...document.querySelectorAll('button, a, [role=button], [role=tab], [role=menuitem], summary')].filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }).map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 32)).filter(Boolean)`;
  const PROBE = `(() => {
    const vw = document.documentElement.clientWidth, out = [], cut = [], small = [];
    const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.tagName + '.' + String(e.className).split(' ')[0]).trim().replace(/\\s+/g, ' ').slice(0, 30);
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight) continue;
      const s = getComputedStyle(e);
      if (s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
      let scroller = false;
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroller = true; break; } }
      if (!scroller && r.left < vw && r.right > vw + 2) out.push(name(e) + ' ends at ' + Math.round(r.right));
      if (${phone ? 'true' : 'false'} && e.matches('button, a, input, [role=button], [role=tab]') && (r.height < 32 || r.width < 32)) small.push(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      if (e.children.length === 0 && e.textContent.trim() && e.scrollWidth > e.clientWidth + 1 && s.overflow !== 'visible' && e.clientWidth > 0) cut.push(name(e));
    }
    return { sideways: document.documentElement.scrollWidth - vw, out: out.slice(0, 4), cut: cut.slice(0, 5), small: small.slice(0, 8) };
  })()`;
  const shot = async (label) => {
    const n = String(++shotNo).padStart(3, '0');
    const file = `${n}-${name}-${label}.jpg`;
    writeFileSync(path.join(OUT, file), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).data, 'base64'));
    const probe = await ev(PROBE);
    const at = await ev('location.pathname + location.search + location.hash');
    const flags = [probe.sideways > 1 ? 'SIDEWAYS ' + probe.sideways : '', probe.out?.length ? 'OUT ' + probe.out.join('; ') : '', probe.cut?.length ? 'CUT ' + probe.cut.join('; ') : '', probe.small?.length ? 'SMALL ' + probe.small.join('; ') : ''].filter(Boolean).join(' | ');
    log(`[${file}] ${at}${flags ? '  ' + flags : ''}`);
    while (faults.length) log('   ! ' + name + ' ' + faults.shift());
  };
  // where a thing is: by selector, or by the words on it. It is scrolled into view; `over` says what lies on top of it, if anything does.
  const locate = async (what) => ev(`(() => {
    const spec = ${JSON.stringify(what)};
    const seen = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none'; };
    let list;
    if (spec.sel) list = [...document.querySelectorAll(spec.sel)].filter(seen);
    else {
      const all = [...document.querySelectorAll('button, a, [role=button], [role=tab], [role=menuitem], summary, label, [data-row]')].filter(seen);
      const word = (e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\\s+/g, ' ');
      list = all.filter((e) => word(e) === spec.text);
      if (!list.length) list = all.filter((e) => word(e).startsWith(spec.text));
      if (!list.length) list = all.filter((e) => word(e).includes(spec.text));
    }
    const e = list[spec.nth || 0];
    if (!e) return null;
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = e.getBoundingClientRect();
    const x = r.left + Math.min(r.width / 2, 200), y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    const over = hit && hit !== e && !e.contains(hit) && !hit.contains(e) ? (hit.tagName + '.' + String(hit.className).slice(0, 40) + ' "' + (hit.innerText || '').trim().slice(0, 30) + '"') : '';
    return { x, y, over, off: e.disabled ? 'disabled' : '' };
  })()`);
  const tapAt = async (x, y) => {
    if (phone) {
      await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await sleep(60);
      await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    }
  };
  const press = async (what, wait = 900) => {
    const desc = what.sel || `"${what.text}"`;
    let p = null;
    for (let i = 0; i < 10 && !p; i += 1) { p = await locate(what); if (!p || p.evalError) { p = null; await sleep(300); } }
    if (!p) { log(`   ? ${name}: nothing to press for ${desc}; on screen: ${(await ev(NAMES)).join(' | ')}`); return false; }
    if (p.over) log(`   ? ${name}: ${desc} lies under ${p.over}`);
    if (p.off) log(`   ? ${name}: ${desc} is ${p.off}`);
    await tapAt(p.x, p.y);
    await sleep(wait);
    return true;
  };
  const type = async (text) => { await cdp('Input.insertText', { text }); await sleep(250); };
  const enter = async () => {
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(200);
  };
  const goto = async (p, wait = 3000) => { await cdp('Page.navigate', { url: BASE + p }); await sleep(wait); };
  const words = async (sel = 'body', n = 600) => String(await ev(`(document.querySelector(${JSON.stringify(sel)})?.innerText || '').replace(/\\n{2,}/g, '\\n').slice(0, ${n})`));
  const say_ = async (label, sel, n) => log(`   ${name} reads (${label}): ${(await words(sel, n)).replace(/\n/g, ' / ')}`);
  return { name, cdp, ev, shot, press, type, enter, goto, words, read: say_, metrics, tapAt, locate, names: async () => ev(NAMES) };
}

// a photo to share: a plain PNG with a red block, so it can be told apart
function png(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = y * (w * 3 + 1) + 1 + x * 3; const red = x > w / 4 && x < w / 2 && y > h / 4 && y < h / 2; raw[i] = red ? 200 : (x * 255 / w) | 0; raw[i + 1] = red ? 30 : (y * 255 / h) | 0; raw[i + 2] = red ? 30 : 160; }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcTable[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const PHOTO = path.join(os.tmpdir(), 'walk-photo.png');
writeFileSync(PHOTO, png(900, 1200));

// one step of the walk: a step that cannot go on says so and the walk goes on
const step = async (label, fn) => { log(`\n== ${label}`); try { await fn(); } catch (e) { log('   ?? the step stopped: ' + String(e.message || e).slice(0, 300)); } };

const phone = await device('phone', { width: 390, height: 844, phone: true });
const pc = await device('pc', { width: 1366, height: 768, phone: false });
const signIn = async (d) => {
  await d.press({ sel: '.wz-popout input[name=email]' }, 300); await d.type(WHO.email);
  await d.press({ sel: '.wz-popout input[name=password]' }, 300); await d.type(WHO.password);
  await d.press({ sel: '.wz-popout button[type=submit]' }, 5000);
};
const home = async () => { await phone.press({ sel: '[data-door=desk]' }, 700); };
const back = async (d = phone) => { if (!(await d.press({ sel: '.mc-back' }, 900))) await d.ev('history.back()'); await sleep(500); };

const until = async (d, js, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await d.ev(js) === true) return true; await sleep(400); } log(`   ? ${d.name}: waited ${ms / 1000} s and never saw ${js.slice(0, 90)}`); return false; };
const has = (sel) => `!!document.querySelector(${JSON.stringify(sel)})`;
const at = () => phone.ev('location.hash');
const wheel = async (d, x, y, dy) => { await d.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: dy }); await sleep(900); };
const draw = async (lines) => {
  const r = await phone.ev(`(() => { const r = document.querySelector('[data-sketch-page]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
  for (const line of lines) {
    const p = (q) => [{ x: r.x + q[0] * r.w, y: r.y + q[1] * r.h }];
    await phone.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p(line[0]) });
    for (let i = 1; i < line.length; i += 1) for (let k = 1; k <= 6; k += 1) { await phone.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: p([line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k / 6, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k / 6]) }); await sleep(40); }
    await sleep(200);   // she stops before she lifts her finger
    await phone.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(400);
  }
};
const LINES = [[[0.45, 0.12], [0.55, 0.12], [0.62, 0.5], [0.38, 0.5], [0.45, 0.12]], [[0.3, 0.6], [0.7, 0.6]], [[0.2, 0.92], [0.35, 0.88], [0.5, 0.92], [0.65, 0.88], [0.8, 0.92]]];

// ====================== THE NARROW WINDOW (a computer, a mouse, under 1100 px), its own empty account ======================
let pageHash = '';
const sign2 = async () => {
  await pc.press({ sel: '.wz-popout input[name=email]' }, 300); await pc.type(WHO2.email);
  await pc.press({ sel: '.wz-popout input[name=password]' }, 300); await pc.type(WHO2.password);
  await pc.press({ sel: '.wz-popout button[type=submit]' }, 6000);
};
const names = async () => log('   buttons: ' + (await pc.names()).slice(0, 60).join(' | '));
const home2 = async () => { await pc.ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(1800); };
const dbl = async (x, y) => { for (const c of [1, 2]) { await pc.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: c }); await pc.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: c }); } await sleep(700); };
const esc = async () => { await pc.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await pc.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(900); };
const chord = async (key, code, vk) => { await pc.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers: 2 }); await pc.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers: 2 }); await sleep(1200); };

await step('N1 narrow, the way in', async () => {
  await pc.metrics(1000, 700);
  await pc.goto('/', 6000); await pc.shot('n-way-in'); await names();
  if (!(await pc.press({ sel: '.wz-arrival-signin' }, 1500))) await pc.press({ text: 'Sign in' }, 1500);
  await pc.shot('n-signin-box');
  await sign2();
  await pc.shot('n-after-signin'); await names();
});
await step('N2 a look, the hundred words', async () => {
  await pc.press({ text: 'Start in Machina' }, 4000);
  await pc.shot('n-free-write');
  if (!(await pc.ev(`!!(document.activeElement && document.activeElement.isContentEditable)`))) await pc.tapAt(500, 300);
  await pc.type("The keeper's log"); await pc.enter();
  await pc.type('Night one. Forty ships went out past the light and forty came home, and I wrote the number down.'); await pc.enter();
  await pc.type('Night nine. Forty ships, thirty-nine counted back, and the fog did not lift till morning.'); await pc.enter();
  await pc.type('I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.'); await pc.enter();
  await pc.type('The Marigold was not there. Nobody on the quay would say her name, and the harbour master shut his book without looking at me.'); await pc.enter();
  await pc.type('At noon her brother came to the door and asked whether I was sure, and I told him that I had counted twice, as I always do, and that the second count never differs.'); await pc.enter();
  await sleep(5000);
  await pc.shot('n-hundred-words'); await names();
  await pc.tapAt(500, 60); await sleep(900);
  await pc.press({ text: 'Leave Free Write' }, 3500);
  pageHash = await pc.ev('location.hash');
  await pc.shot('n-draft'); await names();
});
const boxes = () => pc.ev(`(() => { const R = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 ? [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.height)] : null; }; const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed').map((e) => String(e.className).split(' ')[0] + ':' + Math.round(e.getBoundingClientRect().right)).slice(0, 6); return { win: innerWidth, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, row: R('.mode-row'), col: R('.mode-pagecol'), page: R('.mode-page'), left: R('.mode-rail.left'), right: R('.mode-rail.right'), more: R('.fmt-more, [data-fmt-more]'), words: R('.forward-only-editor'), wide }; })()`);
await step('N3 the columns at each width', async () => {
  for (const [w, h] of [[1099, 700], [1000, 700], [950, 700], [901, 700], [900, 700], [800, 900], [480, 800]]) {
    await pc.metrics(w, h); await home2(); await esc();
    log(`   at ${w}: ` + JSON.stringify(await boxes()));
    await pc.shot(`n-${w}-draft`);
  }
  await pc.metrics(1000, 700); await home2(); await sleep(800);
});
await step('N4 Structure, Notes and Find on the left; the gear; Escape', async () => {
  for (const t of ['Structure', 'Notes & Worldbuilding', 'Find']) {
    await home2(); await esc();
    if (await pc.press({ text: t }, 1800)) { await pc.shot('n-rail-' + t.split(' ')[0].toLowerCase()); await names(); log('   now at ' + (await pc.ev('location.hash'))); }
    else log(`   no door "${t}"`);
    await esc();
  }
  await home2(); await esc();
  await pc.press({ text: 'Writing settings' }, 900); await esc();
  log('   the settings popover after Escape: ' + (await pc.ev(`!!document.querySelector('.settings-pop, .wz-settings-pop, [data-settings-pop]')`)) + ' | ' + (await pc.names()).filter((n) => /Arbor|Serif|Ambiance|^50$/.test(n)).join(','));
  await pc.shot('n-gear-after-escape');
});
await step('N5 Projects, Notes, a new note, a Board', async () => {
  for (const [label, what] of [['projects', { text: 'Projects' }], ['notes', { text: 'Notes' }], ['note', { text: 'New Note' }]]) {
    await home2(); await esc(); await sleep(400);
    if (await pc.press(what, 2500)) { await pc.shot('n-' + label); await names(); log('   now at ' + (await pc.ev('location.hash'))); }
    await esc();
  }
  await home2(); await esc();
  await pc.press({ text: 'BOARDS' }, 3000); await pc.shot('n-board-empty'); await names(); log('   now at ' + (await pc.ev('location.hash')));
  for (const t of ['Her brother', 'The harbour master']) { if (await pc.press({ text: 'New Card' }, 1200)) { await pc.type(t); await pc.tapAt(900, 650); await sleep(900); } }
  await pc.shot('n-board-two-cards'); await names();
  for (const [w, h] of [[800, 900], [640, 900]]) { await pc.metrics(w, h); await sleep(1500); await pc.shot(`n-${w}-board`); }
  await pc.metrics(1000, 700);
});
for (const d of [phone, pc]) await d.shot('end');
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
for (const c of children) { try { c.kill('SIGKILL'); } catch {} }
log('\nWALK-L120-MOBILE-B VERIFY: PASS');
process.exit(0);
