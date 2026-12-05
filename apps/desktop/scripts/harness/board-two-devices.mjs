// BOARD, TWO DEVICES (TRUST; Fable, Dec 5, 4:21 am): a Card added on the phone is not lost when this computer has an unsent change to the same Board.
// Two devices, each the app's REAL client store and sync (bundled with esbuild, its own storage), over the server's REAL POST /sync handler (transpiled, as
// visual-2-sync-unit does) with a fake `./db` that keeps rows and applies the upsert's own rule: a push is taken only when it is NEWER than what is kept.
// Part U is the app in a browser (one device): Ctrl+Z after a move, with a Card added in between.
// Run: node scripts/harness/board-two-devices.mjs   (from apps/desktop; needs the web build and a browser).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const SERVER = path.resolve(DESKTOP, '..', 'server');
const SERVER_SRC = path.join(SERVER, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const ts = require('typescript');
const { build } = createRequire(require.resolve('vite'))('esbuild');   // esbuild is vite's dependency (as b101 resolves it)
const svRequire = createRequire(path.join(SERVER, 'package.json'));

let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = 'postgres://unused/unused';
const scratch = fs.mkdtempSync(path.join(SERVER, '.board-two-devices-scratch-'));   // inside the server package, so express resolves
const RULE = 'excluded.updated_at > journal_entries.updated_at';

// ---- the account: one table that keeps what was bound, with the upsert's newer-only rule and the pull's cursor --------------
function makeFakeDb() {
  const rows = new Map();
  const seen = { rule: false };
  return {
    rows, seen,
    async query(sql, params = []) {
      const text = sql.trim();
      if (/^select now\(\) as t/i.test(text)) return { rows: [{ t: new Date().toISOString() }] };
      if (/^select \* from journal_entries/i.test(text)) {
        const [, since, overlap] = params;
        return { rows: [...rows.values()].filter((r) => !since || Date.parse(r.synced_at) > Date.parse(since) - overlap).map((r) => structuredClone(r)) };
      }
      if (/^select text from journal_entries/i.test(text)) return { rows: rows.has(params[0]) ? [{ text: rows.get(params[0]).text }] : [] };
      const m = /^insert into journal_entries\s*\(([^)]*)\)\s*values\s*\(([^)]*)\)/i.exec(text);
      if (m) {
        if (text.includes(RULE)) seen.rule = true;
        const cols = m[1].split(',').map((c) => c.trim()), vals = m[2].split(',').map((v) => v.trim());
        const row = {};
        cols.forEach((col, i) => {
          const bound = /^\$(\d+)(::jsonb)?$/.exec(vals[i] ?? '');
          if (!bound) return;
          const v = params[Number(bound[1]) - 1];
          row[col] = bound[2] && typeof v === 'string' ? JSON.parse(v) : v;
        });
        const kept = rows.get(row.id);
        if (kept && !(Date.parse(row.updated_at) > Date.parse(kept.updated_at))) return { rows: [], rowCount: 0 };
        row.synced_at = new Date().toISOString();
        rows.set(row.id, row);
        return { rows: [], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
  };
}

function makeAccount() {
  const db = makeFakeDb();
  const dir = fs.mkdtempSync(path.join(scratch, 'run-'));
  for (const f of fs.readdirSync(SERVER_SRC).filter((n) => n.endsWith('.ts') && n !== 'index.ts')) {
    const src = fs.readFileSync(path.join(SERVER_SRC, f), 'utf8');
    fs.writeFileSync(path.join(dir, f.replace(/\.ts$/, '.js')), ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText);
  }
  fs.writeFileSync(path.join(dir, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\n');
  const dbFile = path.join(dir, 'db.js');
  fs.writeFileSync(dbFile, '');
  svRequire.cache[dbFile] = { id: dbFile, filename: dbFile, loaded: true, exports: { pool: db } };
  const router = svRequire(path.join(dir, 'sync.js')).syncRouter;
  const handler = router.stack.find((l) => l.route?.path === '/sync' && l.route.methods.post).route.stack.at(-1).handle;
  const post = (body) => new Promise((resolve) => {
    const res = { statusCode: 200 };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { resolve({ status: res.statusCode, body: b }); return res; };
    handler({ body, session: { userId: 'harness-user' } }, res, (err) => resolve({ status: 599, body: { thrown: String(err) } }));
  });
  const cards = (boardId) => (db.rows.get(boardId)?.boxes ?? []).filter((b) => !b.deletedAt && !b.purgedAt);
  return { db, post, cards };
}

// ---- a device: the real store and sync, with a browser of its own ------------------------------------------------------------
const bundle = (await build({
  stdin: {
    contents: [
      "export { syncOnce, getSyncStatus, stopSync } from './store/sync';",
      "export { saveJournalEntry, saveBoardBoxes, getJournalEntry, flushNow } from './store/persistence';",
      "export { liveBoxes } from './store/boxTombstones';",
      "export { deliverNote } from './mobile/addNote';",
    ].join('\n'),
    resolveDir: SRC, loader: 'ts',
  },
  bundle: true, write: false, format: 'iife', globalName: 'Dev', platform: 'browser', logLevel: 'silent',
  define: { 'import.meta.env': '{}' }, loader: { '.css': 'empty', '.svg': 'text', '.png': 'empty' },
  nodePaths: [path.join(DESKTOP, 'node_modules')],
})).outputFiles[0].text;

function makeDevice(account) {
  const map = new Map([['writer-studio-journal-resync-v1', '1']]);   // the one-time journal backfill, already done
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
  const target = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  const location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', hash: '#/' };
  const window = { ...target, localStorage: storage, setTimeout, clearTimeout, setInterval, clearInterval, location };
  const document = { ...target, visibilityState: 'visible', querySelectorAll: () => [], querySelector: () => null };
  const fetch = async (url, init) => {
    if (!String(url).endsWith('/api/sync')) return { ok: false, status: 404, json: async () => ({}) };
    const r = await account.post(JSON.parse(init.body));
    return { ok: r.status === 200, status: r.status, json: async () => JSON.parse(JSON.stringify(r.body)) };
  };
  const dev = new Function('window', 'document', 'localStorage', 'location', 'navigator', 'fetch', `${bundle}\nreturn Dev;`)(
    window, document, storage, location, { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, fetch);
  const sync = async () => { dev.flushNow(); await sleep(15); await dev.syncOnce(); dev.flushNow(); await sleep(15); return dev.getSyncStatus(); };
  const cards = (boardId) => dev.liveBoxes(dev.getJournalEntry(boardId)?.boxes);
  return { dev, sync, cards };
}

const BOARD = 'btd-board';
const AT = '2026-04-01T00:00:00.000Z';
const has = (list, id) => list.some((b) => b.id === id);
const ids = (list) => list.map((b) => b.id);
const xOf = (list, id) => list.find((b) => b.id === id)?.x;

async function start() {
  const account = makeAccount();
  const desk = makeDevice(account), phone = makeDevice(account);
  desk.dev.saveJournalEntry({ id: BOARD, text: 'Her board', pageType: 'board', projectId: null, source: 'page', origin: 'loose', createdAt: AT, updatedAt: AT, boxes: [{ id: 'card-a', kind: 'text', text: 'Alpha', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1 }] });
  const first = [await desk.sync(), await phone.sync()];
  return { account, desk, phone, first };
}
/** A change she makes to the Board on this computer, saved as the Board's own autosave saves it: card A moved. */
const move = (d, x) => { d.dev.saveBoardBoxes(BOARD, d.cards(BOARD).map((b) => (b.id === 'card-a' ? { ...b, x } : b))); d.dev.flushNow(); };
/** The phone's own delivery of a note to a Board, then its sync. */
async function phoneAdds(phone) {
  const r = phone.dev.deliverNote({ id: 'note-1', text: 'From the phone', madeAt: new Date().toISOString(), to: { kind: 'board', id: BOARD } });
  await phone.sync();
  return r.result;
}

try {
  { // control: nothing unsent here
    const { account, desk, phone, first } = await start();
    ok('P1 both devices start with the Board and its Card', first.every((s) => s === 'synced') && has(desk.cards(BOARD), 'card-a') && has(phone.cards(BOARD), 'card-a'), { first, desk: ids(desk.cards(BOARD)), phone: ids(phone.cards(BOARD)) });
    ok('P2 the fake account runs the upsert that takes only a newer copy', account.db.seen.rule === true);
    const added = await phoneAdds(phone);
    await desk.sync();
    ok('C1 control: with nothing unsent here, the phone\'s Card arrives on this computer', added === 'added' && has(account.cards(BOARD), 'note-1') && has(desk.cards(BOARD), 'note-1'), { added, account: ids(account.cards(BOARD)), desk: ids(desk.cards(BOARD)) });
  }
  { // hers is the newer change
    const { account, desk, phone } = await start();
    const added = await phoneAdds(phone);
    ok('N0 the account took the phone\'s Card', added === 'added' && has(account.cards(BOARD), 'note-1'), ids(account.cards(BOARD)));
    await sleep(30);
    move(desk, 0.4);                       // not yet synced, and newer than the phone's
    await desk.sync();
    ok('N1 her later change is sent, and the account still holds the phone\'s Card', has(account.cards(BOARD), 'note-1'), ids(account.cards(BOARD)));
    ok('N2 this computer holds the phone\'s Card', has(desk.cards(BOARD), 'note-1'), ids(desk.cards(BOARD)));
    await phone.sync();
    ok('N3 the phone still holds its Card', has(phone.cards(BOARD), 'note-1'), ids(phone.cards(BOARD)));
    ok('N4 her change is on the account', xOf(account.cards(BOARD), 'card-a') === 0.4, xOf(account.cards(BOARD), 'card-a'));
  }
  { // hers is the older change
    const { account, desk, phone } = await start();
    move(desk, 0.4);                       // unsent
    await sleep(30);
    const added = await phoneAdds(phone);  // newer than hers
    ok('O0 the account took the phone\'s Card', added === 'added' && has(account.cards(BOARD), 'note-1'), ids(account.cards(BOARD)));
    await desk.sync();
    ok('O1 this computer takes the phone\'s Card', has(desk.cards(BOARD), 'note-1'), ids(desk.cards(BOARD)));
    move(desk, 0.5);                       // her next change on the same Board
    await desk.sync();
    ok('O2 after her next change, the account still holds the phone\'s Card', has(account.cards(BOARD), 'note-1'), ids(account.cards(BOARD)));
    await phone.sync();
    ok('O3 the phone still holds its Card', has(phone.cards(BOARD), 'note-1'), ids(phone.cards(BOARD)));
    ok('O4 her latest change is on the account', xOf(account.cards(BOARD), 'card-a') === 0.5, xOf(account.cards(BOARD), 'card-a'));
  }
} catch (e) {
  ok('HARNESS the run reached its end', false, String((e && e.stack) || e).slice(0, 900));
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}

// ---- U: ONE device, in the app itself (a browser). Ctrl+Z after a move must not also take a Card added since. -----------------
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    // only what a real pointer can see and reach
    const spot = (find, dy) => ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + ${dy ?? 'r.height / 2'}; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    const press = async (find) => {
      const p = await spot(find);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(1200);
      return true;
    };
    const drag = async (find, dx, dy) => {
      const p = await spot(find, 18);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y);
      for (let i = 1; i <= 16; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + (dx * i) / 16, y: p.y + (dy * i) / 16, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(30); }
      await app.mouseUp(p.x + dx, p.y + dy); await sleep(400);
      return true;
    };
    const cardA = `document.querySelector('.board-canvas .board-box[data-box-id=${J('u-a')}]')`;
    const stored = () => ev("(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'u-board'); return (e?.boxes || []).filter((b) => !b.deletedAt && !b.purgedAt).map((b) => ({ id: b.id, text: (b.text || '').slice(0, 30), x: Math.round(b.x * 1000), y: Math.round(b.y * 1000) })); })()");
    const added = (list) => list.find((b) => b.text === 'Added since the move');
    const board = { id: 'u-board', text: 'Undo board', pageType: 'board', boxes: [{ id: 'u-a', kind: 'text', text: 'Alpha', x: 0.3, y: 0.05, w: 0.2, h: 0.08, z: 0 }], createdAt: AT, updatedAt: AT, origin: 'loose', source: 'page', projectId: null };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoApplyRemoteBoard === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoApplyRemoteBoard(${J(board)}); null`);
    await ev("location.hash = '#/page/u-board'");
    await app.waitFor(`!!${cardA} && !!document.querySelector('.wz-sliver-grip') && !document.querySelector('.wz-splash')`, { label: 'the Board', timeout: 20000 });
    await sleep(1500);

    const before = (await stored()).find((b) => b.id === 'u-a');
    const moved = await drag(cardA, 160, 90);
    await sleep(3200);                                   // past the Board's own save
    const afterMove = (await stored()).find((b) => b.id === 'u-a');
    ok('U1 she moves a Card, and the move is saved', moved && !!afterMove && (afterMove.x !== before.x || afterMove.y !== before.y), { moved, before, afterMove });

    const open = (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || await press("document.querySelector('.wz-sliver-grip')");
    const pressed = open && await press("[...document.querySelectorAll('.wz-sliver-panel .wz-sliver-item-btn')].find((e) => e.getClientRects().length && /^Add Card$/i.test(e.textContent.trim()))");
    await app.type('Added since the move');
    await sleep(500);
    const closed = await press("document.querySelector('.board-popup-done')");
    await sleep(3200);
    const withNew = await stored();
    ok('U2 she adds a Card and writes on it, and it is saved', !!pressed && closed && !!added(withNew), { pressed, closed, withNew });

    await ev('document.activeElement && document.activeElement.blur(); null');
    await app.keyCombo('z');
    await sleep(3200);
    const undone = await stored();
    const a = undone.find((b) => b.id === 'u-a');
    ok('U3 Ctrl+Z puts the moved Card back', !!a && a.x === before.x && a.y === before.y, { before, now: a });
    ok('U4 the Card added since the move is still saved', !!added(undone), undone);
    ok('U5 and still on the Board', await ev("[...document.querySelectorAll('.board-canvas .board-box')].some((e) => e.textContent.includes('Added since the move'))"));
  });
} catch (e) {
  ok('HARNESS [U] the browser part reached its end', false, String((e && e.stack) || e).slice(0, 900));
}

console.log(`\nBOARD-TWO-DEVICES VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
