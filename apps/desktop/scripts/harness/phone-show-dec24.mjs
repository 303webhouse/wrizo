// HAND OVER, READ ONLY (MOBILE-B; Fable, hand-over-brief-dec24.md, part 2, and 4:14 pm): Show, the Sections she ticks, a code; the phone is then a plain reader of those and nothing else. The door is open
// since Nick's yes of Dec 24, 5:12 pm (a mark is kept on the device while it is handed over). 390 x 844, the built phone at /m/ against a stand-in account. Nothing of hers is written.
//   H0  the door stands (the switch opened, Dec 24)
//   H1  Show: her Sections, none ticked, and the honest line
//   H2  the reader gets the ticked Sections and nothing else
//   H3  Back, a typed address, a long press; larger text
//   H4  three wrong codes: a wait
//   H5  a reload holds; leaving then takes her password
//   H6  the front door comes back to it; the right code lets her out
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-show-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-show-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const WANT = 7;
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
put('journalEntries', page('s-one', 'Maren Oake came down before the boats.', 1, { name: 'Chapter One', marks: [{ id: 'cm', q: 'came down', pre: 'Maren Oake ', post: ' before the boats.', c: 2, note: 'Private thought.', at: AT }] }));
put('journalEntries', page('s-two', 'By noon the harbor was shut.', 2, { name: 'Chapter Two' }));
put('journalEntries', page('s-mine', 'Do not show this to anyone.', 3, { name: 'Notes To Self' }));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p === '/auth/login') return JSON.parse(body || '{}').password === 'stand-in' ? send(res, 200, { id: 'main', email: 'writer@example.test', name: 'main' }) : send(res, 401, { error: 'Invalid email or password' });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: 'writer@example.test', name: 'main' });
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-show-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-mine')", 30000);

    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const type = (sel, value) => js(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    const reader = () => js("({ on: !!document.querySelector('[data-mc-reader]'), words: document.querySelector('[data-mc-reader]')?.innerText ?? '', bars: document.querySelectorAll('.mc-bar, .mc-tab, [data-mc-share], [data-mc-aloud]').length, marks: document.querySelectorAll('[data-mk], .wz-mk').length })");
    await goto('#/doc/s-one/read', "document.querySelector('.mc-body')");
    //> ok('H0 with the switch shut there is no door', await js("!document.querySelector('[data-mc-show]')"));
    // SUCCESSOR (MOBILE-B; Nick's yes, Dec 24, 5:12 pm: the switch is open)
    ok('H0 her Doc has the door', await js("!!document.querySelector('[data-mc-show]')"));
    const boot = async (at) => { await app.cdp('Page.navigate', { url: url + at }); await sleep(1500); };
    await boot('/m/?on#/doc/s-one/read');
    await until("document.querySelector('[data-mc-show]')", 30000);
    await press('[data-mc-show]', 800);
    const picks = await js("Array.from(document.querySelectorAll('[data-mc-pick]'), (i) => [i.getAttribute('data-mc-pick'), i.checked])");
    await frame('pick');
    const home = await js("document.querySelector('.mc-body')?.innerText ?? ''");
    ok('H1 Show lists her Sections, none ticked, and says what a web page cannot stop', JSON.stringify(picks) === JSON.stringify([['s-toc', false], ['s-one', false], ['s-two', false], ['s-mine', false]]) && /Pin the app/.test(home) && /Guided Access/.test(home), { picks });
    const hand = async (code) => { await goto('#/show/s-one', "document.querySelector('[data-mc-pick]')"); for (const id of ['s-toc', 's-one', 's-two']) await press(`[data-mc-pick="${id}"]`, 100); await type('[data-mc-newcode]', code); await sleep(150); await press('[data-mc-showgo]', 1500); };
    await hand('4321');
    await frame('reader');
    const seen = await reader(), toc = await js("Array.from(document.querySelectorAll('[data-mc-reader] .mc-toc li'), (l) => l.textContent)");
    ok('H2 the reader gets the ticked Sections and nothing else: no other Section, no comment, no bar', seen.on && seen.words.includes('came down before the boats') && seen.words.includes('harbor was shut') && !seen.words.includes('Do not show') && !seen.words.includes('Notes To Self') && !seen.words.includes('Private thought') && seen.bars === 0 && seen.marks === 0 && JSON.stringify(toc) === JSON.stringify(['Chapter One', 'Chapter Two']), { seen, toc });
    await js('history.back(); null'); await sleep(700);
    const afterBack = await reader();
    await js("location.hash = '#/desk'; null"); await sleep(700);
    const afterType = await reader();
    const held = await js("(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); document.querySelector('[data-mc-reader] .mc-page').dispatchEvent(e); return e.defaultPrevented; })()");
    const small = await js("parseFloat(getComputedStyle(document.querySelector('[data-mc-reader] .mc-page')).fontSize)");
    await press('[data-mc-larger]', 200);
    const large = await js("parseFloat(getComputedStyle(document.querySelector('[data-mc-reader] .mc-page')).fontSize)");
    ok('H3 Back, a typed address and a long press stay inside; the text goes larger', afterBack.on && afterType.on && held === true && large > small, { afterBack: afterBack.on, afterType: afterType.on, held, small, large });
    await press('[data-mc-done]');
    for (let i = 0; i < 3; i++) { await type('[data-mc-code]', '1111'); await sleep(100); await press('[data-mc-codego]', 300); }
    const shut = await js("({ off: !!document.querySelector('[data-mc-code]')?.disabled, says: document.querySelector('[data-mc-says]')?.textContent ?? '' })");
    ok('H4 three wrong codes: a wait', shut.off && /Wait 30 seconds/.test(shut.says), { shut });
    await boot('/m/?held#/desk');
    await until("document.querySelector('[data-mc-reader]')", 20000);
    const kept = await reader();
    await press('[data-mc-done]');
    const asks = await js("({ code: !!document.querySelector('[data-mc-code]'), password: !!document.querySelector('[data-mc-password]') })");
    await type('[data-mc-password]', 'no'); await sleep(100); await press('[data-mc-codego]', 1500);
    const refused = await reader();
    await type('[data-mc-password]', 'stand-in'); await sleep(100); await press('[data-mc-codego]', 1800);
    const out = await js("({ reader: !!document.querySelector('[data-mc-reader]'), hash: location.hash, kept: localStorage.getItem('wz.showing') })");
    ok('H5 after a reload the reader\'s page stands; leaving takes her password, and a wrong one is refused', kept.on && !asks.code && asks.password && refused.on && !out.reader && out.hash === '#/doc/s-one/read' && out.kept === null, { kept: kept.on, asks, refused: refused.on, out });
    await hand('9876');
    await boot('/');
    await until("document.querySelector('[data-mc-reader]')", 20000);
    const door = await js("({ path: location.pathname, on: !!document.querySelector('[data-mc-reader]') })");
    await press('[data-mc-done]');
    await type('[data-mc-password]', 'stand-in'); await sleep(100); await press('[data-mc-codego]', 1800);
    await hand('2468'); await press('[data-mc-done]'); await type('[data-mc-code]', '2468'); await sleep(100); await press('[data-mc-codego]', 1200);
    const home2 = await reader();
    ok('H6 the front door comes back to the reader\'s page; the right code lets her out', door.path === '/m/' && door.on && !home2.on, { door, out: !home2.on });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHOW VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
