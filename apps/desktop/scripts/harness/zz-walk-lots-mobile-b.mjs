// MOBILE-B's walk with a lot in it (Fable, Dec 25, 2:46 pm), on the parts of THE WALK: the real server on a throwaway Postgres, a phone and a computer as two separate browsers, one test account, no reload.
// NOT a check to join: a walk whose screenshots are read by a person. It runs on a hosted runner only; anywhere else it does nothing.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<sha> -f files=zz-walk-mobile-b.mjs -f leg=default -f shards=1
// FRAMES and the log: $RUNNER_TEMP/suite/mobile-b-lots/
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
  say('\nLOTS-MOBILE-B VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const OUT = path.join(process.env.RUNNER_TEMP, 'suite', 'mobile-b-lots');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'walk.txt');
const log = (s) => { say(s); appendFileSync(LOG, s + '\n'); };
const fail = (s) => { log('\nLOTS-MOBILE-B VERIFY: FAIL - ' + s); process.exit(1); };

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
const until = async (d, js, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await d.ev(js) === true) return true; await sleep(250); } log(`   ? ${d.name}: waited ${ms / 1000} s and never saw ${js.slice(0, 90)}`); return false; };
const has = (sel) => `!!document.querySelector(${JSON.stringify(sel)})`;
// from the press to the first frame with the thing on it, timed in the page
const timed = async (label, act, wait) => {
  const ms = await phone.ev(`(async () => { const t0 = performance.now(); ${act}; const end = t0 + 20000; while (performance.now() < end) { await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); if (${wait}) return Math.round(performance.now() - t0); } return -1; })()`);
  log(`   ${label}: ${typeof ms === 'number' ? ms + ' ms' : JSON.stringify(ms)}`);
};
const click = (sel) => `document.querySelector(${JSON.stringify(sel)})?.click()`;

await step('S1 both sign in; the computer makes a lot', async () => {
  await phone.goto('/m/');
  await phone.press({ sel: '.mc-signin a' }, 500);
  await until(phone, has('.wz-popout input[name=email]'));
  await until(phone, `!document.querySelector('.wz-splash')`, 40000); await sleep(1500);
  await signIn(phone);
  await until(phone, `location.pathname === '/m/' && !!document.querySelector('[data-write]')`); await sleep(2000);
  await pc.goto('/', 3000);
  await until(pc, has('.wz-arrival-signin, .arbor2-front-doorbox button, .wz-arrival-doors button')); await sleep(2500);
  if (!(await pc.press({ sel: '.wz-arrival-signin' }, 1500))) await pc.press({ text: 'Resume' }, 1500);
  await until(pc, has('.wz-popout input[name=email]'));
  await signIn(pc);
  await until(pc, `typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.forward-only-editor, [contenteditable], .desk-frame-strip')`); await sleep(6000);
  const made = await pc.ev(`(async () => {
    const words = 'river lantern harbour ledger keeper ninth night ship count fog'.split(' ');
    const line = (i) => Array.from({ length: 12 }, (_, k) => words[(i * 7 + k * 3) % words.length]).join(' ');
    const pause = () => new Promise((r) => setTimeout(r, 0));
    for (let i = 0; i < 300; i += 1) { window.wrizoCreateJournalPage({ text: 'Page ' + (i + 1) + ': ' + line(i) + '.\\n' + line(i + 1) + '.', origin: 'loose' }); if (i % 25 === 0) await pause(); }
    const boxes = Array.from({ length: 80 }, (_, i) => ({ id: 'c-lot-' + i, kind: 'text', x: 0.05 + (i % 4) * 0.22, y: 0.05 + Math.floor(i / 4) * 0.12, w: 0.2, h: 0.1, z: i + 1, text: 'Card ' + (i + 1) + '\\n' + line(i) }));
    window.wrizoCreateJournalPage({ text: 'The big wall', pageType: 'board', boxes, origin: 'loose' });
    const drawer = window.wrizoCreateDrawer('The long book');
    const book = window.wrizoCreateBinder('A book of forty', 'book', drawer.id);
    for (let i = 0; i < 40; i += 1) window.wrizoCreateJournalPage({ projectId: book.id, origin: 'project', pageType: 'manuscript', orderIndex: i, text: 'Chapter ' + (i + 1) + '\\n' + line(i) + '. ' + line(i + 2) + '.' });
    window.wrizoFlushNow();
    return 'made';
  })()`);
  log('   ' + JSON.stringify(made));
  const t0 = Date.now();
  await until(phone, `[...document.querySelectorAll('[data-row] .mc-name')].some((e) => /Page |big wall|book of forty|Chapter /i.test(e.textContent))`, 120000);
  log(`   the phone had them after ${Math.round((Date.now() - t0) / 1000)} s`);
  await sleep(8000);
});

await step('S2 the phone at a quarter of this machine\'s speed', async () => {
  await phone.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  await phone.ev(`window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: false }); true`);
  await timed('Desk to Library', click('[data-door=library]'), `document.querySelector('[data-tab]')`);
  await timed('Library: Pages', click('[data-tab=docs]'), `document.querySelectorAll('.mc-list [data-row]').length > 100`);
  await phone.shot('library-pages');
  const letters = await phone.ev(`(async () => { const i = document.querySelector('.mc-find input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const out = []; let v = ''; for (const c of 'harbour') { v += c; const t0 = performance.now(); set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); out.push(Math.round(performance.now() - t0)); } return out; })()`);
  log(`   Find box, each letter typed with the Pages tab under it: ${JSON.stringify(letters)} ms`);
  await timed('Find: the results', `document.querySelector('.mc-find').requestSubmit()`, `location.hash.startsWith('#/find') && document.querySelector('.mc-list .mc-row, .mc-dim')`);
  await phone.shot('find-results');
  await phone.ev(`location.hash = '#/desk'`); await sleep(2500);
  await timed('Library: Shelf, then back to the Desk', `${click('[data-door=library]')}`, `document.querySelector('[data-tab]')`);
  await timed('Desk again', click('[data-door=desk]'), `document.querySelector('[data-write]')`);
  await phone.shot('desk');
  await phone.ev('window.__long = []; true'); await sleep(25000);
  log(`   25 s standing on the Desk, long tasks: ${JSON.stringify(await phone.ev('window.__long'))} ms`);
  const wall = await phone.ev(`[...document.querySelectorAll('[data-row]')].find((e) => /big wall/i.test(e.innerText))?.getAttribute('data-row') || ''`);
  if (!wall) { await phone.ev(`location.hash = '#/library/unfiled'`); await sleep(3000); }
  const wallId = wall || await phone.ev(`[...document.querySelectorAll('[data-row]')].find((e) => /big wall/i.test(e.innerText))?.getAttribute('data-row') || ''`);
  await timed('A Board of 80 Cards: wall', `location.hash = '#/board/' + ${JSON.stringify(wallId)} + '/wall'`, `document.querySelectorAll('[data-card]').length >= 80`);
  await phone.shot('wall-80');
  await timed('the same as a list', click('[data-as=list]'), `document.querySelector('ul.mc-list [data-card]')`);
  await phone.ev(`location.hash = '#/library/projects'`); await sleep(2500);
  await phone.press({ text: 'The long book' }, 2500);
  await phone.shot('project');
  await timed('A Doc of 40 Sections opens', click('.mc-list [data-row]'), `document.querySelectorAll('[data-part]').length >= 40`);
  await phone.shot('doc-40');
  await timed('its last Section', `[...document.querySelectorAll('[data-part]')].at(-1)?.click()`, `document.querySelector('.mc-body')?.innerText.includes('Chapter 40')`);
  await phone.shot('doc-40-last');
  await phone.ev(`location.hash = '#/desk'`); await sleep(2500);
  await timed('the + sheet', click('.mc-plus'), `document.querySelector('[data-change]')`);
  await timed('Send To: Change', click('[data-change]'), `document.querySelectorAll('[data-place-doc]').length > 100`);
  await phone.shot('send-to-lots');
  const typed = await phone.ev(`(async () => { const i = document.querySelector('#mc-note'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; const out = []; let v = ''; for (const c of 'a note') { v += c; const t0 = performance.now(); set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); out.push(Math.round(performance.now() - t0)); } return out; })()`);
  log(`   typing a note with the places list open, each letter: ${JSON.stringify(typed)} ms`);
  await phone.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
});

for (const c of children) { try { c.kill('SIGKILL'); } catch {} }
log('\nLOTS-MOBILE-B VERIFY: PASS');
process.exit(0);
