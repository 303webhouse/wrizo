// HIGHLIGHT AND COMMENT ON THE PHONE (MOBILE-B; Fable, Dec 24, 8:06 and 8:21 pm): a long press picks words, the small bar has the three colors and Comment, a press on one of hers changes or removes it; the
// desk's own mark engine, nothing new kept. 390 x 844, the built phone at /m/ against a stand-in account that keeps what it is sent.
//   N1  the bar, and a highlight   N2  a Comment   N3  change and bin   N4  words beside a note number   N5  none on a built Section
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-marking-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-marking-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const WANT = 5;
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
put('journalEntries', page('s-toc', '', 0, { name: 'Table of Contents' }));
put('journalEntries', page('s-one', 'They reached **Varn** at dusk. The count came out one higher.[^1]\nNobody spoke of it.\n\n[^1]: a note', 1, { name: 'Chapter One' }));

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
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-marking-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-one')", 30000);

    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    // her long press, stood in: the words are selected as a phone would select them
    const pick = async (from, to) => { await js(`(() => { const root = document.querySelector('[data-mc-words]'); const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = []; for (let n = walk.nextNode(); n; n = walk.nextNode()) nodes.push(n); const full = nodes.map((n) => n.data).join(''); const a = full.indexOf(${JSON.stringify(from)}), z = full.indexOf(${JSON.stringify(to)}, a) + ${JSON.stringify(to)}.length; const at = (p) => { let off = 0; for (const n of nodes) { if (p <= off + n.data.length) return [n, p - off]; off += n.data.length; } }; const r = document.createRange(); r.setStart(...at(a)); r.setEnd(...at(z)); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })(); null`); await sleep(500); };
    const marks = () => (A.rows.journalEntries.get('s-one').row.pageSettings?.marks || []);
    const until2 = async (f) => { for (let i = 0; i < 30 && !f(); i += 1) await sleep(300); };
    const lit = (c) => js(`Array.from(document.querySelectorAll('.mc-page .wz-mk-${c}'), (e) => e.textContent).join('')`);
    await goto('#/doc/s-one/read/s-one', "document.querySelector('[data-mc-words]')");
    await pick('count came', 'out');
    const bar = await js("Array.from(document.querySelectorAll('[data-mc-markbar] button'), (x) => x.getAttribute('aria-label') || x.textContent.trim())");
    await press('[data-mc-markbar] [data-mc-colour="1"]', 1500);
    await until2(() => marks().length === 1);
    await frame('highlight');
    const one = marks()[0];
    ok('N1 her words bring the bar, three colors and Comment; a press highlights them as the desk would', JSON.stringify(bar) === JSON.stringify(['Blue', 'Rose', 'Stone', 'Comment']) && one?.q === 'count came out' && one.c === 1 && (await lit(1)) === 'count came out', { bar, one, lit: await lit(1) });
    await pick('Nobody', 'spoke');
    await press('[data-mc-markbar] [data-mc-newcomment]', 600);
    await js("(() => { const i = document.querySelector('[data-mc-note]'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(i, 'Why not?'); i.dispatchEvent(new Event('input', { bubbles: true })); })(); null"); await sleep(200);
    await press('[data-mc-markdone]', 1500);
    await until2(() => marks().some((m) => m.note === 'Why not?'));
    await frame('comment');
    ok('N2 a Comment is made on the words she picked', marks().some((m) => m.q === 'Nobody spoke' && m.note === 'Why not?'), { marks: marks() });
    await press('.mc-page .wz-mk-1', 600);
    const sheet = await js("!!document.querySelector('[data-mc-mark]')");
    await press('[data-mc-mark] [data-mc-colour="2"]', 1200);
    await until2(() => marks().some((m) => m.q === 'count came out' && m.c === 2));
    await press('[data-mc-mark] [data-mc-bin]', 1500);
    await until2(() => marks().some((m) => m.gone));
    const after = marks();
    ok('N3 a press on hers opens it: a new color, then binned as the desk bins it', sheet && after.some((m) => m.gone === true) && !(await lit(2)) && (await lit(1)) === 'Nobody spoke', { sheet, after, lit: await lit(1) });   // (her Comment of N2 is blue too, and stands: Fable, the L118 join)
    await pick('dusk. The', 'higher.');
    await press('[data-mc-markbar] [data-mc-colour="3"]', 1500);
    await until2(() => marks().some((m) => m.c === 3));
    const third = marks().find((m) => m.c === 3);
    ok('N4 words picked beside a note number and her bold land on the right words', !!third && third.q === 'dusk. The count came out one higher.', { third });
    await goto('#/doc/s-one/read/s-toc', "document.querySelector('.mc-page')");
    ok('N5 a Section that builds itself offers no marking', await js("!document.querySelector('[data-mc-words]')"));
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-MARKING VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
