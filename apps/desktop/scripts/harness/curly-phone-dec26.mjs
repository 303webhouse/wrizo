// CURLY QUOTES IN THE PHONE'S OWN BOXES (MOBILE-B; Fable, Dec 26, 11:58 am: "the phone's own box for a note: the same rule, by INK's store/curly.ts"). Real keys, 390 x 844, the built phone at /m/ against a stand-in
// account. C1: a note's title and words curl as she types. C2: what reaches the account is curled. C3: one undo gives the straight mark back, and it stays. C4: Write. C5: Write at the End. C6: a Comment's box.
// C7: the Library's Find box keeps her mark as typed. WS_CURLY=1: this file asks for her marks curled (runtime-verify pins them straight for every other).
// Run:  node apps/desktop/scripts/harness/curly-phone-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
process.env.WS_CURLY = '1';
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { withHarness } = await import('../runtime-verify.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-curly');
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const WANT = 7;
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

const sent = () => [...A.rows.journalEntries.values()].map((v) => JSON.stringify(v.row)).join(' ');

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-curly-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const fill = async (sel, value) => { await js(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i) return; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); })(); null`); await sleep(300); };
    const value = (sel) => js(`document.querySelector(${JSON.stringify(sel)})?.value ?? null`);
    const type = async (sel, text) => { await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e?.focus(); e?.setSelectionRange?.(e.value.length, e.value.length); return null; })()`); await app.typeKeys(text); await sleep(300); };
    const desk = async () => { await js("location.hash = '#/desk'"); await until("document.querySelector('[data-write]')", 8000); await sleep(600); };

    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await sleep(1500);

    // C1-C3: a note
    await press('.mc-plus');
    await type('#mc-title', "O'Brien's hives");
    await type('#mc-note', `"Stay," she said. Don't go in the '90s; 'em. `);
    const t = await value('#mc-title'), n = await value('#mc-note');
    ok('C1 a note on the phone curls as she types, its title and its words', t === 'O’Brien’s hives' && n === '“Stay,” she said. Don’t go in the ’90s; ’em. ', { t, n });
    await type('#mc-note', 'He said "');
    const curled = await value('#mc-note');
    await js("document.execCommand('undo'); null"); await sleep(300);
    const back = await value('#mc-note');
    await type('#mc-note', 'no');
    const stays = await value('#mc-note');
    ok('C3 one undo gives the straight mark back, and it stays', !!curled && curled.endsWith('He said “') && !!back && back.endsWith('He said "') && !!stays && stays.endsWith('He said "no'), { curled, back, stays });
    await frame('note');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]', 100);
    await press('[data-sheet-back]', 100);
    await until("!document.querySelector('[data-waiting]')", 15000); await sleep(800);
    ok('C2 the note reaches the account curled', sent().includes('“Stay,” she said.') && sent().includes('O’Brien’s hives'), sent().slice(0, 300));

    // C4: Write
    await desk();
    await press('[data-write]', 800);
    await type('[data-write-page]', `"Wait," he said. The keeper's lamp. `);
    const w = await value('[data-write-page]');
    await press('[data-done]', 200);
    await until("document.querySelector('[data-write]')", 8000); await sleep(2500);
    ok('C4 Write curls as she types, and the Page it makes is curled', w === '“Wait,” he said. The keeper’s lamp. ' && sent().includes('“Wait,” he said.'), { w });

    // C5: Write at the End, on that Page
    const id = [...A.rows.journalEntries.values()].map((v) => v.row).find((r) => (r.text || '').includes('“Wait,”'))?.id ?? [...A.rows.journalEntries.values()].map((v) => v.row).find((r) => (r.text || '').includes('Wait,'))?.id;
    await js(`location.hash = '#/doc/${id}/read'`); await until("document.querySelector('[data-mc-writeon]')", 8000); await sleep(600);
    await press('[data-mc-writeon]', 900);
    await type('[data-mc-append]', `"Yes."`);
    const a = await value('[data-mc-append]');
    ok('C5 Write at the End curls too', a === '“Yes.”', { a, id });
    await press('[data-done]', 900);

    // C6: a Comment's box
    await js(`location.hash = '#/doc/${id}/read'`); await until("document.querySelector('[data-mc-words]')", 8000); await sleep(900);
    await js("(() => { const w = document.querySelector('[data-mc-words]'); const it = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) { const i = n.data.indexOf('lamp'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 4); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.dispatchEvent(new Event('selectionchange')); return true; } } return false; })()");
    await until("document.querySelector('[data-mc-newcomment]')", 8000); await sleep(400);
    await press('[data-mc-newcomment]', 600);
    await type('[data-mc-note]', `Is this O'Brien's "lamp"?`);
    const c = await value('[data-mc-note]');
    ok('C6 a Comment\'s box curls too', c === 'Is this O’Brien’s “lamp”?', { c });

    // C7: a box that searches keeps her mark
    await js("location.hash = '#/library/docs'"); await until("document.querySelector('.mc-find input')", 8000); await sleep(800);
    await type('.mc-find input', `O'`);
    const f = await value('.mc-find input');
    ok('C7 the Library\'s Find box keeps her mark as typed', f === "O'", { f });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nCURLY-PHONE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
