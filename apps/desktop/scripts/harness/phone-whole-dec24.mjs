// HER WHOLE PAGE ON THE PHONE (MOBILE-B; Fable, Dec 24, 12:55 am: "nothing of the app's own code or marks may show as words, and nothing of hers may be missing without a line that says so"). 390 x 844, the built
// phone at /m/ against a stand-in account seeded with what a Page, a Person and a Board can now carry. Nothing is written by the phone here; it reads.
//   P1  no code or mark of the app's stands as words on the Page
//   P2  a table is a table
//   P3  a chart is drawn, with its caption
//   P4  a picture is shown, with its caption
//   P5  a citation is printed as it goes out, and a note's words stand under their number
//   P6  Comments and highlights stand over her words (Fable, Dec 24; they were said to be on the computer)
//   P7  a Sources Section that builds itself shows its list
//   C1  a Person's Card shows their portrait and their fields
//   C2  a Board with a land shows it, with her Cards (Fable, Dec 24; it said the land was drawn on the computer)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-whole-<screen>.jpg, each the whole height of the screen.
// Run:  node apps/desktop/scripts/harness/phone-whole-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 9;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- the stand-in account ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
const PIC = 'phonepic0001';
// a 40 x 30 green picture, made here so that its checksums are right
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return (~c) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
const head = Buffer.alloc(13); head.writeUInt32BE(40, 0); head.writeUInt32BE(30, 4); head.set([8, 2, 0, 0, 0], 8);
const rows = Buffer.concat(Array.from({ length: 30 }, () => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: 40 }, () => [34, 119, 68]).flat())])));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);

const TEXT = [
  'They reached Varn at dusk [@src1]. The count came out one higher.[^1]',
  '', '```figure:table Cargo landed', '| Port | Tonnes |', '| --- | --- |', '| Varn | 12 |', '```',
  '', '```figure:chart bars Nights on the water', 'Salt | 4', 'Tin | 7', '```',
  '', `![A harbour at dawn](file:${PIC}){w=400 h=300}`,
  '', 'The end of it.',
  '', '[^1]: As the ledger has it.',
].join('\n');
const mark = (id, q, c, extra) => { const h = TEXT.indexOf(q); return { id, q, pre: TEXT.slice(Math.max(0, h - 24), h), post: TEXT.slice(h + q.length, h + q.length + 24), c, at: AT, h, ...extra }; };
const page = (id, text, order, pageSettings) => ({ id, text, projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: order, createdAt: AT, updatedAt: AT, pageSettings });
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, docSettings: { styleGuide: 'apa' }, createdAt: AT, updatedAt: AT });
put('journalEntries', page('p-7', TEXT, 0, { name: 'Chapter Seven', marks: [mark('cm1', 'dusk', 1, { note: 'Check the tide.' }), mark('hl1', 'one higher', 2, {})] }));
put('journalEntries', page('p-src', '', 1, { name: 'Sources' }));
const card = (id, text, y, extra) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: 1, text, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const board = (id, text, boxes) => ({ id, text, projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', boxes, createdAt: AT, updatedAt: AT });
put('journalEntries', board('b-people', 'People', [
  def('person', 'Person', [{ id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }]),
  card('ph1', '', 0.05, { file: `file:${PIC}` }),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.3, { cardKind: 'person', fields: { born: 'Ledger 391', portrait: { e: 'b-people', b: 'ph1' } } }),
  card('src1', 'The Tide Book', 0.6, { cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Oake, Maren', 'src-year': '2026', 'src-title': 'The Tide Book', 'src-publisher': 'Quay Press' } }),
]));
put('journalEntries', board('b-map', 'Map', [
  { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: lands.hold(lands.roll('island', 3)), at: AT } },
  card('ford', 'Orrin’s Ford\nA day upriver.', 0.1, {}),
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-whole-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-map')", 30000);

    await goto('#/doc/p-7/read', "document.querySelector('.mc-page')");
    await frame('page');
    const text = await words();
    const marks = ['```', 'figure:', '| ---', '![', '(file:', '[@', '[^'].filter((m) => text.includes(m));
    ok('P1 no code or mark of the app\'s stands as words on the Page', marks.length === 0, { marks, text });
    ok('P2 a table is a table', await js("Array.from(document.querySelectorAll('.mc-page table')).some((t) => t.innerText.includes('Varn') && t.innerText.includes('12'))"));
    ok('P3 a chart is drawn, with its caption', await js("!!document.querySelector('.mc-page figure svg') && (document.querySelector('.mc-page')?.innerText || '').includes('Nights on the water')"));
    const pic = await js("(() => { const i = document.querySelector('.mc-page figure img'); return i ? { wide: i.naturalWidth, caption: (document.querySelector('.mc-page')?.innerText || '').includes('A harbour at dawn') } : null; })()");
    ok('P4 a picture is shown, with its caption', !!pic && pic.wide > 0 && pic.caption, { pic });
    ok('P5 a citation is printed, and a note\'s words stand under their number', /\(Oake, 2026\)/.test(text) && text.includes('As the ledger has it.') && !text.includes('[^'), { text });
    const said = await js("document.querySelector('[data-mc-oncomputer]')?.textContent ?? null");
    //> ok('P6 Comments and highlights are said to be on the computer', said === 'Comments and highlights are on the computer.', { said });
    // SUCCESSOR (MOBILE-B; Fable, Dec 24, 11:59 am: highlights and comments are drawn over her words): they stand on the page in place of the line
    const over = await js("Array.from(document.querySelectorAll('.mc-page [data-mk]'), (e) => e.textContent)");
    ok('P6 her comment and her highlight stand over their words', over.join('|').includes('dusk') && over.join('|').includes('one higher') && !(said || '').includes('on the computer'), { over, said });

    await goto('#/doc/p-7/read/p-src', "document.querySelector('.mc-body')");
    await frame('sources');
    const list = await words();
    ok('P7 a Sources Section that builds itself shows its list', list.includes('Tide Book') && list.includes('Oake'), { list });

    await goto('#/card/b-people/maren', "document.querySelector('.mc-card-open')");
    await frame('person');
    const person = await js("({ words: document.querySelector('.mc-body')?.innerText || '', picture: Array.from(document.querySelectorAll('.mc-card-open img')).map((i) => i.naturalWidth) })");
    ok('C1 a Person\'s Card shows their portrait and their fields', person.words.includes('Born') && person.words.includes('Ledger 391') && person.picture.some((w) => w > 0), { person });

    await goto('#/board/b-map/list', "document.querySelector('[data-card]')");
    await frame('map');
    const mapped = await words();
    //> ok('C2 a Board with a land says the land is drawn on the computer', mapped.includes('The land is drawn on the computer.') && mapped.includes('Orrin’s Ford'), { mapped });
    // SUCCESSOR (MOBILE-B; Fable, Dec 24, 11:59 am: a Map Board shows its land): the picture stands in place of the line
    await until("(document.querySelector('img[data-mc-land]')?.naturalWidth ?? 0) > 0", 40000);
    const landed = await js("document.querySelector('img[data-mc-land]')?.naturalWidth ?? 0");
    ok('C2 a Board with a land shows it, with her Cards', landed > 0 && (await words()).includes('Orrin’s Ford') && !(await words()).includes('drawn on the computer'), { landed });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-WHOLE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
