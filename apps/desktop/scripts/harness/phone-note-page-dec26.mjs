// A NOTE WITH A PICTURE IS A PAGE OF TYPE 'note', KEPT IN NOTES (MOBILE-B; Fable's phone brief, 3: "a Card while it is words, a Page with pageType: 'note' once it has ink or a picture"; Fable, Dec 26,
// 9:52 pm: nothing is new but the pageType; "Kept in Notes", not "Kept in Mobile"). Her words and the picture are kept as on every other Page. A Board she picked takes a picture as a Card, as before.
// On the built phone at /m/?anew (390 x 844) against a stand-in account that keeps what it is sent, pictures and all. Ink on the Note has its own checks.
// Run:  node apps/desktop/scripts/harness/phone-note-page-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 700)}]`}`); };
const WANT = 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const then = new Date(Date.now() - 3600e3).toISOString();
put('journalEntries', { id: 'b-harbor', pageType: 'board', text: 'Harbor', projectId: null, boxes: [], source: 'page', origin: 'loose', createdAt: then, updatedAt: then });
const FILES = new Map();
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
    if (p.startsWith('/api/file/') && req.method === 'PUT') { FILES.set(p, Buffer.concat(chunks)); return send(res, 201, { id: p.slice('/api/file/'.length) }); }
    if (p.startsWith('/api/file/') && FILES.has(p)) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(FILES.get(p)); }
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
const rows = () => [...A.rows.journalEntries.values()].map((v) => v.row);
const pagesWith = (mark) => rows().filter((e) => e.pageType === 'note' && !e.deletedAt && (e.text || '').includes(mark));
const cardsWith = (mark) => rows().filter((e) => e.pageType === 'board' && !e.deletedAt).flatMap((e) => (e.boxes ?? []).filter((b) => !b.deletedAt && !b.purgedAt && (b.text || '').includes(mark)).map((b) => ({ ...b, on: e.id })));
const PIC = /!\[\]\(file:[a-z0-9-]+\)\{w=\d+ h=\d+\}/i;

try {
  const picture = path.join(os.tmpdir(), 'phone-note-page-dec26.png');
  writeFileSync(picture, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpUhwAAAABJRU5ErkJggg==', 'base64'));
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await sleep(2000); };
    const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const type = async (text) => { await js("(() => { const e = document.querySelector('[data-note-text]'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); return null; })()"); await app.typeKeys(text); };
    const shoot = async () => { const node = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[data-row-input]')" }); if (node.result?.objectId) await app.cdp('DOM.setFileInputFiles', { files: [picture], objectId: node.result.objectId }); await until("document.querySelector('[data-note-photo]')", 15000); await sleep(1500); };
    const toNotes = async (wait = 3500) => { await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="notes"]', wait); };
    const fresh = async () => { await openAt('/m/?anew'); if (await js("!!document.querySelector('[data-note-plus]')")) await tap('[data-note-plus]', 700); };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    await openAt('/m/?anew');
    await shoot();
    await type('This is how Hesper writes.'); await sleep(900);
    const label = await js("document.querySelector('[data-note-kept]')?.textContent.trim()");
    await toNotes();
    const p1 = pagesWith('how Hesper writes');
    ok('K1 words and a picture: "Kept in Notes", and on the account a Page of type note holding both, with no Card', label === 'Kept in Notes' && p1.length === 1 && PIC.test(p1[0].text) && p1[0].origin === 'loose' && p1[0].source === 'page' && !p1[0].projectId && cardsWith('how Hesper writes').length === 0, { label, p1, cards: cardsWith('how Hesper writes') });

    await fresh();
    await type('Eleven aboard, he says.'); await sleep(900); await toNotes();
    ok('K2 words alone are still a Card in Notes, and no Page', cardsWith('Eleven aboard').length === 1 && pagesWith('Eleven aboard').length === 0, { cards: cardsWith('Eleven aboard'), pages: pagesWith('Eleven aboard') });

    await openAt('/m/?anew');   // within ten minutes: that same Note
    const back = await js("document.querySelector('[data-note-text]')?.value");
    await shoot(); await toNotes();
    const p3 = pagesWith('Eleven aboard'), c3 = cardsWith('Eleven aboard');
    ok('K3 a picture put on words already sent: the Page takes the Card\'s place, her words once', back === 'Eleven aboard, he says.' && p3.length === 1 && PIC.test(p3[0].text) && p3[0].text.split('Eleven aboard').length === 2 && c3.length === 0, { back, p3, c3 });

    await openAt('/m/?anew#/notes');
    const listed = await js("[...document.querySelectorAll('.mc-notes .mc-card')].map((e) => ({ words: e.textContent.trim().slice(0, 40), picture: !!e.querySelector('img') }))");
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="open"]', 900);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, 3:10 am: Open says a note's words once, on its sheet; under it only its kind and when). As they stood:
    //> const tiles = await js("[...document.querySelectorAll('[data-open-tile]')].map((e) => ({ name: e.querySelector('.mc-tt')?.textContent.trim(), kind: e.querySelector('.mc-tk')?.textContent.trim() }))");
    const tiles = await js("[...document.querySelectorAll('[data-open-tile]')].map((e) => ({ name: e.querySelector('.mc-tt')?.textContent.trim() ?? (e.querySelector('.mc-pcs img')?.alt || e.querySelector('.mc-pcs')?.textContent.trim()), kind: e.querySelector('.mc-tk')?.textContent.trim() }))");
    await openAt('/m/?anew#/library/docs');
    const pages = await js("document.querySelector('.mc-body')?.textContent || ''");
    const hesper = listed.filter((n) => /how Hesper/.test(n.words));
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, 3:10 am: under a note in Open stands its kind and when). As it stood:
    //> ok('K4 it stands among her Notes with its picture, is a Note in Open, and is not listed among her Pages', hesper.length === 1 && hesper[0].picture && listed.filter((n) => /Eleven aboard/.test(n.words)).length === 1 && tiles.filter((x) => /how Hesper/.test(x.name || '')).length === 1 && tiles.find((x) => /how Hesper/.test(x.name || '')).kind === 'Note' && !/Hesper|Eleven aboard/.test(pages), { listed, tiles, pages: pages.slice(0, 200) });
    ok('K4 it stands among her Notes with its picture, is a Note in Open, and is not listed among her Pages', hesper.length === 1 && hesper[0].picture && listed.filter((n) => /Eleven aboard/.test(n.words)).length === 1 && tiles.filter((x) => /how Hesper/.test(x.name || '')).length === 1 && tiles.find((x) => /how Hesper/.test(x.name || '')).kind.startsWith('Note') && !/Hesper|Eleven aboard/.test(pages), { listed, tiles, pages: pages.slice(0, 200) });

    await fresh();
    await type('The tide print.'); await sleep(400);
    await tap('[data-note-kept]'); await tap('[data-note-place="b-harbor"]');
    await shoot(); await toNotes();
    const c5 = cardsWith('The tide print');
    ok('K5 a Board she picked takes it as a Card with its picture, as before, and no Page', c5.length === 1 && c5[0].on === 'b-harbor' && !!c5[0].file && pagesWith('The tide print').length === 0, { c5, pages: pagesWith('The tide print') });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-NOTE-PAGE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
