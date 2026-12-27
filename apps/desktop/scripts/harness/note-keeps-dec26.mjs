// A NOTE THAT KEEPS ITSELF (MOBILE-B; Fable, Dec 26, 3:43 pm, from Nick's "notetaking-first companion"). No Send. Her words are on the phone's own queue within a second of her pausing and at once when the app
// is put away; the note goes up when she leaves it; the same id throughout, so a second going-up changes the same note; a call that cuts her off loses nothing; an empty note is never kept; and words changed
// at the desk meanwhile are not written over. 390 x 844, the built phone at /m/ against a stand-in account.
// Run:  node apps/desktop/scripts/harness/note-keeps-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-note-keeps');
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const WANT = 6;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---- the stand-in account: empty, and it keeps what it is sent ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });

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
    // the phone's one yes-or-no before it calls a note sent: does the account hold this Page or Card?
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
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

// every live card or Page of hers on the account whose words hold a mark
const found = (mark) => [...A.rows.journalEntries.values()].flatMap(({ row }) => row.deletedAt ? [] : row.pageType === 'board' ? (row.boxes ?? []).filter((b) => !b.deletedAt && (b.text || '').includes(mark)).map((b) => ({ id: b.id, text: b.text })) : (row.text || '').includes(mark) ? [{ id: row.id, text: row.text }] : []);

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-curly-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const fill = async (sel, value) => { await js(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i) return; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); })(); null`); await sleep(300); };
    const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes.map((n) => ({ id: n.id, text: n.text })))");
    const type = async (sel, text) => { await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e?.focus(); e?.setSelectionRange?.(e.value.length, e.value.length); return null; })()`); await app.typeKeys(text); };
    const seen = async (mark, n = 1, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (found(mark).length >= n) break; await sleep(250); } await sleep(600); return found(mark); };
    const away = () => js("Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); null");
    const back = () => js("Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); null");
    const openNote = async () => { await press('.mc-plus', 800); };
    const closeNote = async () => { await press('[data-sheet-back]', 800); };
    const boot = async () => { await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800); await until("document.querySelector('.mc-bar')", 30000); await sleep(1500); };

    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await boot();

    await openNote();
    await type('#mc-note', 'Salt on the shoulders.'); await sleep(1000);
    const q1 = await queued(), up1 = found('Salt on the shoulders.').length, send = await js("!!document.querySelector('[data-send]')");
    ok('K1 her words are on the phone within a second, with no Send to press, and nothing has gone up while she is on the note', q1.length === 1 && q1[0].text === 'Salt on the shoulders.' && up1 === 0 && !send, { q1, up1, send });
    await closeNote();
    const c1 = await seen('Salt on the shoulders.');
    ok('K2 leaving the note sends it, once, under the id it had from the first word', c1.length === 1 && c1[0].id === q1[0]?.id && (await queued()).length === 0, { c1, q: await queued() });

    await openNote();
    await type('#mc-note', 'The first half'); await sleep(300);
    await away(); const a1 = await seen('The first half');
    await back(); await type('#mc-note', ' and the second.'); await sleep(600);
    await closeNote();
    const c2 = await seen('and the second.'), all2 = found('The first half');
    ok('K3 put away, it goes up; written on, the same note changes and no second one is made', a1.length === 1 && c2.length === 1 && all2.length === 1 && all2[0].id === a1[0]?.id && all2[0].text === 'The first half and the second.', { a1, c2, all2 });

    await openNote();
    await type('#mc-note', 'Cut off mid wo');
    await boot();   // a call, and the app is gone with it
    const c3 = await seen('Cut off mid wo');
    ok('K4 cut off mid-word, the app gone, nothing is lost: at the next opening the note goes up, once', c3.length === 1 && c3[0].text === 'Cut off mid wo' && (await queued()).length === 0, { c3 });

    const before = found('').length;
    await openNote(); await closeNote();
    await openNote(); await type('#mc-note', 'x'); await js("(() => { const e = document.querySelector('#mc-note'); e.focus(); e.select(); document.execCommand('delete'); return null; })()"); await sleep(400); await closeNote();
    await sleep(3000);
    ok('K5 an empty note is never kept: opened and left, or written and wiped, nothing waits and nothing goes up', (await queued()).length === 0 && found('').length === before, { q: await queued(), n: found('').length, before });

    await openNote();
    await type('#mc-note', 'Alpha.'); await sleep(300);
    await away(); await seen('Alpha.');
    const board = [...A.rows.journalEntries.values()].map((v) => v.row).find((r) => (r.boxes ?? []).some((b) => b.text === 'Alpha.'));
    const later = new Date(Date.now() + 2000).toISOString();
    put('journalEntries', { ...board, updatedAt: later, boxes: board.boxes.map((b) => (b.text === 'Alpha.' ? { ...b, text: 'Alpha. (at the desk)', updatedAt: later } : b)) });
    await back(); await type('#mc-note', ' Beta.'); await sleep(600);
    await closeNote();
    const c6 = await seen('Beta.');
    ok('K6 words changed at the desk meanwhile are not written over: one note, both kept', c6.length === 1 && c6[0].text.includes('(at the desk)') && c6[0].text.includes('Beta.') && found('Alpha').length === 1, { c6, all: found('Alpha') });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNOTE-KEEPS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
