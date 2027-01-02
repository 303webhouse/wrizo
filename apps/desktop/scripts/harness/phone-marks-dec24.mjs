// HER HIGHLIGHTS AND COMMENTS ON THE PHONE (MOBILE-B; Fable, Dec 24, 11:59 am: the fourth of four): highlights in their color and comments over her words, read only; a press on one opens her comment at the foot.
// 390 x 844, the built phone at /m/ against a stand-in account. Nothing is written.
//   M1  her highlight and her comment stand over her words in their colors, her words unchanged, with no line saying they are on the computer
//   M2  a press on a comment opens it at the foot, and it shuts; a highlight without one opens nothing
//   M3  a comment whose words changed is listed at the foot with its words
//   M4  (Fable, Jan 1, 2027; MOBILE-B's walk of 2:58 pm) on the new phone she reads on the room itself, dark by night in every look and by day too in Flux: her marked words read at 4.5 to 1 in all ten. RED before (Arbor by night 1.2 to 1)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-marks-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-marks-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { roll, hold } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lands = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---- the stand-in account ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
const PIC = 'phonepic0001';
const PNG = Buffer.alloc(0);
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, y, extra) => ({ id, kind: 'text', x: 0.3, y, w: 0.2, h: 0.08, z: 1, text, ...extra });
const board = (id, text, boxes) => ({ id, text, projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', boxes, createdAt: AT, updatedAt: AT });
const page = (id, text, order, pageSettings) => ({ id, text, projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: order, createdAt: AT, updatedAt: AT, pageSettings });
const builds = (kind, boardId, more = {}) => ({ kind, board: { id: boardId, at: AT }, ...more });
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
const TEXT = 'Maren Oake came down **before the boats** and counted twice.\nThe count came out one higher at dusk.';
const mark = (id, q, c, extra = {}) => { const i = TEXT.indexOf(q); return { id, q, pre: i < 0 ? '' : TEXT.slice(Math.max(0, i - 24), i), post: i < 0 ? '' : TEXT.slice(i + q.length, i + q.length + 24), c, at: AT, ...extra }; };
put('journalEntries', page('s-one', TEXT, 0, { name: 'Chapter One', marks: [
  mark('hl', 'Maren Oake', 1),
  mark('cm', 'down **before the boats**', 2, { note: 'Say how early.' }),
  mark('moved', 'the tide was low', 3, { note: 'Was it?' }),
] }));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const since = JSON.parse(body || '{}').lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p === `/api/file/${PIC}`) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(PNG); }
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: null });
    if (p.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const goto = async (hash, waitFor) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(400); if (waitFor) await until(waitFor, 8000); await sleep(1200); };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-marks-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-one')", 30000);

    await goto('#/doc/s-one/read', "document.querySelector('.mc-page')");
    await until("document.querySelector('.mc-page [data-mk]')", 8000);
    await frame('page');
    const seen = await js("(() => { const p = document.querySelector('.mc-page'); const of = (c) => Array.from(p.querySelectorAll('.wz-mk-' + c), (e) => e.textContent).join(''); const bg = (c) => { const e = p.querySelector('.wz-mk-' + c); return e ? getComputedStyle(e).backgroundColor : null; }; return { one: of(1), two: of(2), grounds: [bg(1), bg(2)], words: p.innerText }; })()");
    ok('M1 her highlight and her comment stand over her words in their colors', seen.one === 'Maren Oake' && seen.two === 'down before the boats' && seen.grounds[0] !== seen.grounds[1] && !!seen.grounds[0] && seen.words.includes('Maren Oake came down before the boats and counted twice.') && !seen.words.includes('**') && !seen.words.includes('on the computer'), { seen });
    const sheet = () => js("(() => { const s = document.querySelector('[data-mc-mark]'); return s ? s.innerText + ' ' + (s.querySelector('textarea')?.value ?? '') : null; })()");
    await js("document.querySelector('.wz-mk-1')?.click(); null"); await sleep(300);
    const onPlain = await sheet();
    await js("document.querySelector('[data-mc-mark] [data-mc-markshut]')?.click(); null"); await sleep(300);
    await js("document.querySelector('.wz-mk-2')?.click(); null"); await sleep(400);
    await frame('comment');
    const onComment = await sheet();
    await js("document.querySelector('[data-mc-mark] [data-mc-markshut]')?.click(); null"); await sleep(300);
    const shut = await sheet();
    //> ok('M2 a press on a comment opens it at the foot, and it shuts; a highlight opens nothing', onPlain === null && (onComment || '').includes('Say how early.') && (onComment || '').includes('down before the boats') && shut === null, { onPlain, onComment, shut });
    // SUCCESSOR (MOBILE-B; Fable, Dec 24, 8:06 pm: a press on any mark of hers opens it, to change or remove it)
    ok('M2 a press on a mark opens it at the foot, its Comment in it, and it shuts', onPlain !== null && !onPlain.includes('Say how early.') && (onComment || '').includes('Say how early.') && (onComment || '').includes('down before the boats') && shut === null, { onPlain, onComment, shut });
    const moved = await js("document.querySelector('[data-mc-marksmoved]')?.innerText ?? ''");
    ok('M3 a comment whose words changed is listed at the foot with its words', moved.includes('the tide was low') && moved.includes('Was it?') && !moved.includes('Say how early.'), { moved });
    const reads = [], RATIO = "(() => { const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), rgb = (c) => { x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; }, lum = ([r, g, b]) => { const f = (v) => { const y = v / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }; return [...document.querySelectorAll('.mc-page .wz-mk')].map((e) => { const s = getComputedStyle(e), a = lum(rgb(s.color)), b = lum(rgb(s.backgroundColor)); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100; }); })()";
    for (const look of ['plateau', 'machina', 'flux', 'nomad', 'volant']) for (const scheme of ['dark', 'light']) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] }); await js(`localStorage.setItem('wrizo-theme', '${look}'); null`);
      await app.cdp('Page.navigate', { url: `${url}/m/?anew=1&say=${look}-${scheme}#/doc/s-one/read` }); await sleep(900); await until("document.querySelector('.mc-page [data-mk]')", 20000); await sleep(700); reads.push([look, scheme, await js("document.documentElement.dataset.dress ?? ''"), await js(RATIO)]);
    }
    ok('M4 on the new phone her marked words read at 4.5 to 1, in every look, by night and by day', reads.length === 10 && reads.every(([, , , r]) => r.length >= 2 && r.every((v) => v >= 4.5)), reads);
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-MARKS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
