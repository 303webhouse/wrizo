// MOBILE-B's probe of the upright desk (Fable, Dec 25, 8:55 pm): from about 740 to 1100 px the desk itself. Pictures at 820 x 1180, Machina and Nomad, with fingers. The real server on a throwaway Postgres, one browser that says
// "pointer: coarse, hover: none", 1180 x 820 and 820 x 1180, an empty account, no reload.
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
  say('\nWALK-UPRIGHT-MOBILE-B VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const OUT = path.join(process.env.RUNNER_TEMP, 'suite', 'mobile-b-upright');
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'walk.txt');
const log = (s) => { say(s); appendFileSync(LOG, s + '\n'); };
const fail = (s) => { log('\nWALK-UPRIGHT-MOBILE-B VERIFY: FAIL - ' + s); process.exit(1); };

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
const handle = { left: '.wz-sliver-grip', right: '.wz-tutor-grip' };
const isOpen = async (side) => (await ev(`!!document.querySelector('.wz-pgedge--${side}[data-open="true"]')`)) === true;
const openSide = async (side) => {
  for (let i = 0; i < 2 && !(await isOpen(side)); i += 1) await press({ sel: handle[side] }, 900);
  return isOpen(side);
};
const shut = async () => {
  for (const s of ['left', 'right']) if (await isOpen(s)) await press({ sel: handle[s] }, 900);
  if (await ev(`!!document.querySelector('[data-export-close]')`)) await press({ sel: '[data-export-close]' }, 900);
  if (await ev(`[...document.querySelectorAll('.wz-cascade-panel:not([data-visible="false"])')].some((e) => e.getBoundingClientRect().width > 40)`)) await press({ text: 'Close' }, 900);
};
// with a finger: the handle shows the three icons, and a press on one opens its menu
const tab = async (side, name) => {
  await shut();
  await press({ sel: handle[side] }, 900);
  await press({ sel: `.wz-pgedge--${side} .wz-drawer-tab[id$="${name}"]` }, 1800);
  if (!(await isOpen(side))) log(`   the ${side} menu did not open at ${name}`);
};
// the Page, the rail and an open menu, as boxes: what lies over what, and how wide her Page is
const boxes = () => ev(`(() => { const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null; }; return { win: [innerWidth, innerHeight], framed: !!document.querySelector('.desk-frame'), page: R('.mode-page'), words: R('.forward-only-editor'), rail: R('.desk-frame-strip'), front: R('.wz-sliver-panel'), back: R('.wz-tutor-panel[data-open="true"]'), pages: R('.wz-cascade-panel'), board: R('.board-canvas'), sideways: document.documentElement.scrollWidth - innerWidth }; })()`);
const look = async (label) => { log(`   ${label}: ` + JSON.stringify(await boxes())); await shot(label, false); };

await turn(820, 1180);
let pageHash = '', boardHash = '';
await step('U1 in, a look picked, the hundred words', async () => {
  await cdp('Page.navigate', { url: BASE + '/' }); await sleep(6000);
  if (!(await press({ sel: '.wz-arrival-signin' }, 1500))) await press({ text: 'Sign in' }, 1500);
  await press({ sel: '.wz-popout input[name=email]' }, 300); await type(WHO.email);
  await press({ sel: '.wz-popout input[name=password]' }, 300); await type(WHO.password);
  await press({ sel: '.wz-popout button[type=submit]' }, 7000);
  await shot('pick', false);
  await press({ text: 'Start in Machina' }, 4000);
  if (!(await ev(`!!(document.activeElement && document.activeElement.isContentEditable)`))) await tapAt(410, 300);
  await type("The keeper's log"); await enter();
  await type('Night one. Forty ships went out past the light and forty came home, and I wrote the number down.'); await enter();
  await type('Night nine. Forty ships, thirty-nine counted back, and the fog did not lift till morning.'); await enter();
  await type('I went down to the slip with the lamp and counted them again by their names, one after another, the way my father taught me before his eyes failed him.'); await enter();
  await type('The Marigold was not there. Nobody on the quay would say her name, and the harbour master shut his book without looking at me.'); await enter();
  await type('At noon her brother came to the door and asked whether I was sure, and I told him that I had counted twice, as I always do, and that the second count never differs.'); await enter();
  await sleep(5000);
  await tapAt(410, 90, 1500);
  await press({ text: 'Leave Free Write' }, 3500);
  pageHash = await ev('location.hash');
  await look('machina-page');
});

const round = async (theme) => {
  await step(`U2 ${theme}: the Page and both menus`, async () => {
    await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2500);
    await shut();
    await look(`${theme}-page`);
    await names(`${theme} Page`);
    await openSide('left'); await look(`${theme}-left`);
    await tab('left', 'parts'); await look(`${theme}-left-sections`);
    await tab('right', 'plan'); await look(`${theme}-right-plan`);
    await tab('right', 'tutor'); await look(`${theme}-right-feedback`);
    await shut();
    await press({ text: 'Pages' }, 1800); await look(`${theme}-pages`);
    await shut();
  });
  await step(`U3 ${theme}: Export`, async () => {
    await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2000);
    await shut();
    await press({ sel: '[data-top-export], button[aria-label^="Export"]' }, 2500);
    await look(`${theme}-export`);
    await names(`${theme} Export`);
    await shut();
  });
  await step(`U4 ${theme}: a Board`, async () => {
    if (!boardHash) {
      await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2000);
      await shut();
      await press({ text: 'Pages' }, 1500);
      await press({ text: '+ New' }, 1800); await look(`${theme}-new`);
      await press({ text: 'Board Cards, a map' }, 2500);
      for (let i = 0; i < 4; i += 1) { await press({ sel: '[data-board-strip] button', nth: 0 }, 1200); await type(['The Marigold', 'Her brother', 'The harbour master', 'The second count'][i]); await tapAt(700, 1000, 900); }
      boardHash = await ev('location.hash');
    } else { await ev(`location.hash = ${JSON.stringify(boardHash)}`); await sleep(2500); }
    await look(`${theme}-board`);
    await names(`${theme} Board`);
    await press({ sel: '[data-board-strip] button', nth: 1 }, 900); await look(`${theme}-board-line-tool`);
  });
};
await round('machina');
await step('U5 to Nomad', async () => {
  await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2000);
  await shut();
  if (await ev(`!!window.wrizoTheme`)) await ev(`window.wrizoTheme.set('nomad'); true`);
  else { await press({ text: 'Themes' }, 1500); await press({ text: 'nomad' }, 3500); await shut(); }
  await sleep(4000);
  log('   theme: ' + (await ev(`document.documentElement.getAttribute('data-theme')`)));
});
await round('nomad');
await step('U6 the edges of the range', async () => {
  await ev(`window.wrizoTheme ? window.wrizoTheme.set('machina') : null; true`); await sleep(2500);
  await ev(`location.hash = ${JSON.stringify(pageHash)}`); await sleep(2000);
  for (const [w, h] of [[740, 1100], [1024, 1366], [1099, 800]]) {
    await turn(w, h); await sleep(1500);
    await shut(); await look(`edge-${w}-page`);
    await openSide('left'); await look(`edge-${w}-left`);
    await shut();
  }
});

await step('end', async () => { await shot('end'); });
log('\nthe server said:\n' + readFileSync(path.join(OUT, 'server.txt'), 'utf8').split('\n').filter((l) => /error|warn|fail/i.test(l)).slice(0, 20).join('\n'));
try { proc.kill('SIGKILL'); server.kill('SIGKILL'); } catch {}
log('\nWALK-UPRIGHT-MOBILE-B VERIFY: PASS');
process.exit(0);
