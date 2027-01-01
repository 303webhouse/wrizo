// HER PEOPLE ON THE PHONE (MOBILE-B; Fable, Dec 24, 1:59 pm, and 2:04: yes to all ten lines): a Person Card opens as a page of its own: the figure, the words, the facts, the family and every line that names them, each
// a press from its Section. 390 x 844, the built phone at /m/ against a stand-in account. The phone only reads; nothing is written.
//   P1  the page: name, figure drawn, words, facts
//   P2  the family by name
//   P3  the lines, in reading order, counted
//   P4  a press on a line opens its Section at the sentence; Back returns
//   P5  a relative opens as a person; a House Card opens as before (a Place has its own page since)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-person-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-person-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const SIL = { v: 1, face: 'plain', hair: 'bob', beard: 'none', hat: 'none', build: 'slight', clothes: 'cloak', item: 'none' };
const link = (b) => ({ e: 'b-people', b });
const field = (id, name, type) => ({ id, name, type });
const person = (id, text, y, fields) => card(id, text, y, { cardKind: 'person', ...(fields ? { fields } : {}) });
put('journalEntries', page('s-one', 'Maren Oake came down to the Harbour before the boats. Nobody spoke.\nHesper watched the wall.', 0, { name: 'Chapter One' }));
put('journalEntries', page('s-two', Array.from({ length: 30 }, (_, i) => `The bell rang ${i + 1} times.`).join('\n') + '\nBy noon **Maren Oake** had gone.', 1, { name: 'Chapter Two' }));
put('journalEntries', board('b-people', 'People', [
  def('person', 'Person', [field('parent', 'Parent', 'link'), field('partner', 'Partner', 'link'), field('house', 'House', 'link'), field('born', 'Born', 'text'), field('portrait', 'Portrait', 'link')]),
  def('house', 'House'),
  person('hesper', 'Hesper Oake\nKept the ledger.', 0.1, { house: link('oake') }),
  person('maren', 'Maren Oake\nKeeps the harbour.', 0.3, { parent: link('hesper'), partner: link('ivo'), house: link('oake'), born: 'Ledger 391', portrait: { e: '', sil: SIL } }),
  person('jory', 'Jory Oake', 0.5, { parent: link('maren') }),
  person('ivo', 'Ivo Fen', 0.7),
  card('oake', 'Oake', 0.9, { cardKind: 'house' }),
  card('harbour', 'Harbour\nShut in winter.', 1.1, { cardKind: 'studio-place' }),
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-person-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-people')", 30000);

    const title = () => js("document.querySelector('.mc-head .mc-h')?.textContent ?? ''");
    await goto('#/card/b-people/maren', "document.querySelector('.mc-body')");
    await until("document.querySelector('.mc-person svg.wz-kept')", 40000);
    await until("document.querySelectorAll('[data-mc-line]').length > 0", 15000);
    await frame('person');
    const head = await title(), body = await words(), figure = await js("(() => { const g = document.querySelector('.mc-person svg.wz-kept'); return g ? Math.round(g.getBoundingClientRect().width) : 0; })()");
    ok('P1 her Card opens as her page: the name, the figure drawn, the words and the facts', head === 'Maren Oake' && figure > 100 && body.includes('Keeps the harbour.') && body.includes('Ledger 391') && !body.includes('shows on a computer'), { head, figure, body: body.slice(0, 300) });
    const family = await js("Array.from(document.querySelectorAll('[data-mc-kin]'), (e) => e.textContent.replace(/\\s+/g, ' ').trim())");
    ok('P2 the family: parent, partner, child and House by name', JSON.stringify(family) === JSON.stringify(['ParentHesper Oake', 'PartnerIvo Fen', 'ChildJory Oake', 'HouseOake']), { family });
    const lines = await js("Array.from(document.querySelectorAll('[data-mc-line]'), (e) => e.textContent.trim())"), count = await js("document.querySelector('[data-mc-count]')?.textContent ?? ''"), bold = await js("Array.from(document.querySelectorAll('[data-mc-line] b'), (e) => e.textContent)");
    ok('P3 every line that names her, in reading order, counted, the name bold', JSON.stringify(lines) === JSON.stringify(['Maren Oake came down to the Harbour before the boats.', 'By noon Maren Oake had gone.']) && /2 Lines/.test(count) && JSON.stringify(bold) === JSON.stringify(['Maren Oake', 'Maren Oake']), { lines, count, bold });
    await js("document.querySelectorAll('[data-mc-line]')[1]?.click(); null"); await sleep(1200);
    await frame('line');
    const at = await js("(() => { const f = document.querySelector('.mc-page .mc-found'); if (!f) return { hash: location.hash }; const r = f.getBoundingClientRect(); return { hash: location.hash, words: Array.from(document.querySelectorAll('.mc-page .mc-found'), (x) => x.textContent).join(''), seen: r.top >= 0 && r.bottom <= innerHeight }; })()");
    await js("history.back(); null"); await sleep(1500);
    const back = await title();
    ok('P4 a press on a line opens that Section at the sentence, lit; Back returns to her', at.hash === '#/doc/s-two/read/s-two' && (at.words || '').includes('Maren Oake') && at.seen === true && back === 'Maren Oake', { at, back });
    await js("Array.from(document.querySelectorAll('[data-mc-kin] button'))[0]?.click(); null"); await sleep(1200);
    const next = await title();
    //> ok('P5 a name in the family opens that person; a Place Card opens as a Card, as before', next === 'Hesper Oake' && place === 'Card', { next, place });
    // SUCCESSOR (MOBILE-B; next-wave-3-brief-dec24.md, part 7: a Place opens as a page of its own too): the House's Card is the one that opens as a Card
    await goto('#/card/b-people/oake', "document.querySelector('.mc-card-open')");
    const house = await title();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('P5 a name in the family opens that person; a House Card opens as a Card, as before', next === 'Hesper Oake' && house === 'Card', { next, house });
    ok('P5 a name in the family opens that person; a House Card opens as a Card, as before', next === 'Hesper Oake' && house === 'Note', { next, house });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-PERSON VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
