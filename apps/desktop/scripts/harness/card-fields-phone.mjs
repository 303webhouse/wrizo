// CARD FIELDS, PROOF 3, THE PHONE (written by PRESETS-B for MOBILE-B to run; Fable, Dec 9, 7:53 pm: "the phone keeps it through a save and draws nothing"), on today's live code, no product line.
// Shape A: a definition is a `connection` entry with no ends, carrying `cardKindDef`. The phone's one way of saving a Board is a new Card (Add Card; a photo takes the same path: mobile/addNote.ts).
// It serves the built app with a stand-in account, as mobile-shell.mjs does (newer wins). The account's rows reach the phone by its own sync; nothing is written to the app's storage.
//   P0  the companion shows her Boards
//   P1  [Wall, List] a Board carrying a definition reads the same as one without
//   P2  the same definition written as a text box IS seen (the red: P1 can fail)
//   P3  Add Card on that Board: the Card lands, and the definition is on the account and on the phone byte for byte, the other Card keeping its values
//   P4  the definition ARRIVES while the Board is open (made on another device), then she adds a Card: it is still on the account and on the phone
//
// Run (from apps/desktop):  node scripts/harness/card-fields-phone.mjs
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

// ---- the stand-in account ----------------------------------------------------------------------------------------------------------------------------------
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), rail: null, prefs: null };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const account = (id) => A.rows.journalEntries.get(id)?.row;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', updatedAt: AT };
const LINE = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'k1', name: 'Person', fields: [{ id: 'f1', name: 'Role', type: 'text' }] } };
const VALUES = { cardKind: 'k1', fields: { f1: 'Guild captain' } };
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.08, y, w: 0.28, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const PLAIN = [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.3), META];
const BOARDS = {
  'ph-plain': PLAIN,
  'ph-def': [card('a', 'Ser Odren', 0.08, VALUES), card('b', 'Ilse Varro', 0.3), META, LINE],
  'ph-mutant': [...PLAIN, { ...LINE, kind: 'text', x: 0.5, y: 0.6, w: 0.2, h: 0.1, text: 'Person definition' }],
  'ph-arrive': PLAIN,
};
for (const [id, boxes] of Object.entries(BOARDS)) put('journalEntries', { id, text: 'People of Corrow', projectId: null, source: 'page', origin: 'loose', pageType: 'board', boxes, createdAt: AT, updatedAt: AT });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const b = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: [...A.rows.journalEntries.values()].some((v) => v.row.id === id || (v.row.boxes || []).some((x) => x.id === id)) }); }
    if (p === '/api/rail') return send(res, 200, { rail: A.rail });
    if (p === '/api/prefs') { if (req.method === 'PUT') A.prefs = JSON.parse(body || '{}').prefs ?? null; return send(res, 200, { prefs: A.prefs }); }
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
    const js = (e) => app.evalJs(e);
    const until = async (expr, label, ms = 20000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is loading */ } await sleep(150); }
      console.log(`WAITED IN VAIN for ${label} :: ${await js("document.body.innerText.slice(0,300)").catch(() => '')}`);
      return false;
    };
    const click = async (sel) => { if (!(await until(`document.querySelector(${J(sel)})`, sel))) return false; await js(`document.querySelector(${J(sel)}).click()`); await sleep(200); return true; };
    const goto = async (hash) => { await js(`location.hash = ${J(hash)}`); await sleep(600); };
    const held = (id) => js(`(() => (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}) || {}).boxes || [])()`);
    const read = () => js("(() => ({ nodes: document.querySelectorAll('.mc-shell *').length, words: (document.querySelector('.mc-shell')?.innerText || '').replace(/\\s+/g, ' ').trim() }))()");
    const addCard = async (id, words) => {
      await goto(`#/board/${id}/wall`);
      await click('[data-add-card]');
      await app.setText(words, '#mc-note');
      await click('[data-send]');
      const end = Date.now() + 30000;
      while (Date.now() < end && !(account(id)?.boxes || []).some((x) => x.text === words)) await sleep(250);
      await sleep(800);
    };

    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('ph-arrive')", 'the account to reach this device');
    await app.cdp('Page.navigate', { url: url + '/m/' });
    await sleep(800);
    ok('P0: the companion shows her Boards', await until("document.querySelector('.mc-bar') && document.body.innerText.includes('People of Corrow')", 'the companion'));

    const seen = {};
    for (const id of ['ph-plain', 'ph-def', 'ph-mutant']) {
      seen[id] = {};
      for (const view of ['wall', 'list']) { await goto(`#/board/${id}/${view}`); await until("document.body.innerText.includes('Ser Odren')", `${id} ${view}`); seen[id][view] = await read(); }
    }
    for (const view of ['wall', 'list']) {
      const p = seen['ph-plain'][view], d = seen['ph-def'][view];
      ok(`P1 [${view}]: a Board carrying a definition reads the same as one without`, p.words.includes('Ser Odren') && p.words === d.words && p.nodes === d.nodes, J({ plain: p, def: d }));
    }
    ok('P2: the same definition written as a text box IS seen, so P1 can fail', ['wall', 'list'].every((v) => seen['ph-mutant'][v].words.includes('Person definition')), J(seen['ph-mutant'].wall));

    await addCard('ph-def', 'from the train');
    const onAccount = account('ph-def').boxes, onPhone = await held('ph-def');
    ok('P3: Add Card lands, and the definition is on the account and on the phone byte for byte, the other Card keeping its values',
      onAccount.some((x) => x.text === 'from the train') && J(onAccount.filter((x) => x.cardKindDef)) === J([LINE]) && J(onPhone.filter((x) => x.cardKindDef)) === J([LINE]) && J(onAccount.find((x) => x.id === 'a')?.fields) === J(VALUES.fields),
      J({ account: onAccount.map((x) => x.id), phone: onPhone.map((x) => x.id) }));

    await goto('#/board/ph-arrive/wall');
    await until("document.body.innerText.includes('Ser Odren')", 'the open Board');
    // made on another device: the account's copy gains it, and the phone learns by its own sync
    put('journalEntries', { ...account('ph-arrive'), boxes: [...account('ph-arrive').boxes, LINE], updatedAt: new Date().toISOString() });
    await js("window.dispatchEvent(new Event('online')); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus'))");
    const arrived = await until("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ph-arrive')?.boxes || []).some((b) => b.id === 'kind-person')", 'the definition to arrive', 45000);
    await addCard('ph-arrive', 'after it arrived');
    const a2 = account('ph-arrive').boxes, p2 = await held('ph-arrive');
    ok('P4: the definition arrived while the Board was open, she added a Card, and it is still on the account and on the phone',
      arrived && a2.some((x) => x.text === 'after it arrived') && J(a2.filter((x) => x.cardKindDef)) === J([LINE]) && J(p2.filter((x) => x.cardKindDef)) === J([LINE]), J({ arrived, account: a2.map((x) => x.id), phone: p2.map((x) => x.id) }));
  }, { targetUrl: url });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  server.close();
}

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 6 ? `\nCARD-FIELDS-PHONE VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-PHONE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length >= 6 ? 0 : 1);
