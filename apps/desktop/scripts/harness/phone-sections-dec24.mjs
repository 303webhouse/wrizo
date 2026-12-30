// THE SECTIONS THAT BUILD THEMSELVES, ON THE PHONE (MOBILE-B; Fable, Dec 24, 11:59 am: the first of four). 390 x 844, the built phone at /m/ against a stand-in account: a Page with a Contents, a chapter,
// Characters, a Timeline, a Map and a Section of a kind the phone has no reader for. The phone only reads; nothing is written.
//   S1  the Contents lists the named Sections after it, in their order
//   S2  Characters are the words they are, with no line saying they are drawn on the computer
//   S3  the Timeline is the words it is
//   S4  the Map is the picture her Page and her files use
//   S5  a Section the phone has no reader for says its name and nothing else
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-sections-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-sections-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
put('journalEntries', page('s-one', 'Maren Oake came down to the Harbour before the boats.', 1, { name: 'Chapter One' }));
put('journalEntries', page('s-char', '', 2, { name: 'Who Is Here', builds: builds('characters', 'b-people') }));
put('journalEntries', page('s-time', '', 3, { name: 'What Happened', builds: builds('timeline', 'b-events', { cards: { e1: { who: { in: true, at: AT }, held: { when: { mine: 'At dusk', at: AT }, line: { mine: 'The count came out one higher', at: AT } }, place: { v: 0, at: AT } } } }) }));   // as her press keeps it (store/worldTimeline.ts letIn): what stands on the page is her copy, so an event let in with none is an empty one
put('journalEntries', page('s-map', '', 4, { name: 'Varn and Its Water', builds: builds('map', 'b-map') }));
put('journalEntries', page('s-later', '', 5, { name: 'A Later Kind', builds: builds('later', 'b-people') }));
put('journalEntries', board('b-people', 'People', [def('person', 'Person'), card('maren', 'Maren Oake\nKeeps the harbour.', 0.1, { cardKind: 'person' })]));
put('journalEntries', board('b-events', 'Events', [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]), card('e1', 'The count came out one higher', 0.1, { cardKind: 'event', fields: { when: 'At dusk' } })]));
put('journalEntries', board('b-map', 'Map', [
  { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: lands.hold(lands.roll('island', 3)), at: AT } },
  def('studio-place', 'Place'), card('harbour', 'Harbour\nShut in winter.', 0.2, { cardKind: 'studio-place' }),
]));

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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-sections-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-map')", 30000);

    await goto('#/doc/s-one/read/s-toc', "document.querySelector('.mc-body')");
    await frame('contents');
    const toc = await words(), rows = await js("Array.from(document.querySelectorAll('.mc-toc li'), (l) => l.textContent)");
    // SUPERSEDED (Fable, Dec 26, 12:17 pm: a Contents lists what goes out. A Section of a later kind gives this version nothing to put on a page, so it stays home, as in What Goes Out). The old line verbatim:
    //> ok('S1 the Contents lists the named Sections after it, in order', JSON.stringify(rows) === JSON.stringify(['Chapter One', 'Who Is Here', 'What Happened', 'Varn and Its Water', 'A Later Kind']), { rows, toc });
    ok('S1 the Contents lists the named Sections after it that have something to show, in order', JSON.stringify(rows) === JSON.stringify(['Chapter One', 'Who Is Here', 'What Happened', 'Varn and Its Water']), { rows, toc });

    await goto('#/doc/s-one/read/s-char', "document.querySelector('.mc-body')");
    await frame('characters');
    const who = await words(), whoThere = await there();
    ok('S2 Characters are the words they are', who.includes('Maren Oake') && whoThere.length === 0, { who, whoThere });

    await goto('#/doc/s-one/read/s-time', "document.querySelector('.mc-body')");
    await frame('timeline');
    const time = await words(), timeThere = await there();
    ok('S3 the Timeline is the words it is', time.includes('The count came out one higher') && time.includes('At dusk') && timeThere.length === 0, { time, timeThere });

    await goto('#/doc/s-one/read/s-map', "document.querySelector('.mc-body')");
    await until("(document.querySelector('.mc-page img[data-mc-map]')?.naturalWidth ?? 0) > 0", 40000);
    await frame('map');
    const pic = await js("(() => { const i = document.querySelector('.mc-page img[data-mc-map]'); return i ? { wide: i.naturalWidth, on: Math.round(i.getBoundingClientRect().width) } : null; })()"), mapThere = await there();
    ok('S4 the Map is the picture her Page and her files use', !!pic && pic.wide > 800 && pic.on > 300 && mapThere.length === 0, { pic, mapThere });

    await goto('#/doc/s-one/read/s-later', "document.querySelector('.mc-body')");
    await frame('later');
    const later = await words(), laterThere = await there();
    ok('S5 a Section with no reader says its name and nothing else', /A Later Kind/.test(later) && later.replace(/\s+/g, ' ').trim().replace(/^\d+ · /, '').replace(/^\d+\. /, '').length < 40 && laterThere.length === 0, { later, laterThere });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SECTIONS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
