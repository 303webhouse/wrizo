// VISUAL, slice 1 and 2: the new things a drawing saves must come back whole from the server. Nothing in sync.ts reads
// inside `strokes` or `boxes` (both are jsonb, sent and returned as they are); this shows it, and fails if that changes.
//   a stroke's `press`, `shape` and `letter` (on a Page, and on a Board's own ink and an ink card) and a card's `sheet`.
// Browserless: the server's REAL POST /sync handler, transpiled with the repo's own TypeScript, over a fake `./db` that
// only keeps what each journal_entries upsert binds and hands the row back.
// Run: node scripts/harness/visual-2-sync-unit.mjs   (from apps/desktop).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SERVER = path.resolve(DESKTOP, '..', 'server');
const SERVER_SRC = path.join(SERVER, 'src');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };

const ts = createRequire(path.join(DESKTOP, 'package.json'))('typescript');
const svRequire = createRequire(path.join(SERVER, 'package.json'));
// the scratch copy stands inside the server package, so express resolves from it
const scratch = fs.mkdtempSync(path.join(SERVER, '.visual-sync-scratch-'));
process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = 'postgres://unused/unused';

// a table that keeps what was bound, column by column, as Postgres would hand it back (jsonb parsed)
function makeFakeDb() {
  const rows = new Map();
  return {
    rows,
    async query(sql, params = []) {
      const text = sql.trim();
      if (/select now\(\) as t/i.test(text)) return { rows: [{ t: new Date().toISOString() }] };
      if (/^select \* from journal_entries/i.test(text)) return { rows: [...rows.values()] };
      const m = /^insert into journal_entries\s*\(([^)]*)\)\s*values\s*\(([^)]*)\)/i.exec(text);
      if (m) {
        const cols = m[1].split(',').map((c) => c.trim()), vals = m[2].split(',').map((v) => v.trim());
        const row = {};
        cols.forEach((col, i) => {
          const bound = /^\$(\d+)(::jsonb)?$/.exec(vals[i] ?? '');
          if (!bound) return;
          const v = params[Number(bound[1]) - 1];
          row[col] = bound[2] && typeof v === 'string' ? JSON.parse(v) : v;
        });
        rows.set(row.id, row);
        return { rows: [], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
  };
}

function loadSync(db, mutate = (src) => src) {
  const dir = fs.mkdtempSync(path.join(scratch, 'run-'));
  for (const f of fs.readdirSync(SERVER_SRC).filter((n) => n.endsWith('.ts') && n !== 'index.ts')) {
    let src = fs.readFileSync(path.join(SERVER_SRC, f), 'utf8');
    if (f === 'sync.ts') src = mutate(src);
    fs.writeFileSync(path.join(dir, f.replace(/\.ts$/, '.js')), ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText);
  }
  fs.writeFileSync(path.join(dir, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\n');
  const dbFile = path.join(dir, 'db.js');
  fs.writeFileSync(dbFile, '');
  svRequire.cache[dbFile] = { id: dbFile, filename: dbFile, loaded: true, exports: { pool: db } };
  const router = svRequire(path.join(dir, 'sync.js')).syncRouter;
  const handler = router.stack.find((l) => l.route?.path === '/sync' && l.route.methods.post).route.stack.at(-1).handle;
  return (body) => new Promise((resolve) => {
    const res = { statusCode: 200 };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { resolve({ status: res.statusCode, body: b }); return res; };
    handler({ body, session: { userId: 'harness-user' } }, res, (err) => resolve({ status: 599, body: { thrown: String(err) } }));
  });
}

const at = (x, y, p) => (p === undefined ? { x, y } : { x, y, p });
const pen = { points: [at(0.1, 0.1, 0.2), at(0.2, 0.15, 0.9)], tip: 'pen', size: 4, press: true };
const arrow = { points: [at(0.1, 0.5), at(0.8, 0.5)], tip: 'pen', size: 3, shape: { kind: 'arrow', a: { x: 0.1, y: 0.5 }, b: { x: 0.8, y: 0.5 } } };
const frame = { points: [at(0.1, 0.1), at(0.9, 0.1)], tip: 'pen', size: 3, shape: { kind: 'frame', a: { x: 0.1, y: 0.1 }, b: { x: 0.9, y: 0.6 } } };
const speech = { points: [at(0.2, 0.2), at(0.6, 0.2)], tip: 'pen', size: 2, letter: { kind: 'speech', a: { x: 0.2, y: 0.2 }, b: { x: 0.6, y: 0.4 }, tail: { x: 0.3, y: 0.55 }, text: 'I kept the coat.', size: 0.03, upright: true } };
const NOW = '2026-10-01T00:00:00.000Z';
const page = { id: 'p1', text: 'words', strokes: [pen, arrow, speech], createdAt: NOW, updatedAt: NOW };
const sheet = (id, shape) => ({ id, kind: 'ink', x: 0.1, y: 0.1, w: 0.3, h: 0.45, z: 1, sheet: shape, strokes: [pen, frame, speech] });
const board = { id: 'b1', text: '', pageType: 'board', boxes: [sheet('s1', 'page'), sheet('s2', 'frame'), sheet('s3', 'spread')], strokes: [pen, arrow], createdAt: NOW, updatedAt: NOW };

// push both, then pull as another device would
async function roundTrip(mutate) {
  const db = makeFakeDb();
  const sync = loadSync(db, mutate);
  const pushed = await sync({ lastSyncAt: null, push: { journalEntries: [page, board] }, pull: false });
  const pulled = await sync({ lastSyncAt: null, push: {} });
  const back = (id) => (pulled.body?.pull?.journalEntries ?? []).find((e) => e.id === id) ?? {};
  return { pushed, pulled, page: back('p1'), board: back('b1') };
}

try {
  const r = await roundTrip();
  ok('S1 the push is taken, nothing refused, and both come back', r.pushed.status === 200 && !r.pushed.body.rejected && r.pulled.status === 200 && r.page.id === 'p1' && r.board.id === 'b1', { pushed: r.pushed.body.rejected ?? null, status: [r.pushed.status, r.pulled.status], back: [r.page.id ?? null, r.board.id ?? null] });
  ok("S2 a Page's strokes come back whole: press, shape, letter", isDeepStrictEqual(r.page.strokes, page.strokes), r.page.strokes ?? 'none');
  ok("S3 a Board's own ink comes back whole", isDeepStrictEqual(r.board.strokes, board.strokes), r.board.strokes ?? 'none');
  ok('S4 ink cards come back whole: sheet (page, frame, spread) and the strokes inside', isDeepStrictEqual(r.board.boxes, board.boxes), r.board.boxes ?? 'none');

  // the check can see a loss: a server that rebuilt strokes from their points alone must fail S2 to S4
  const lossy = (src) => {
    const bind = 'JSON.stringify(e.strokes ?? null)', boxes = 'JSON.stringify(e.boxes ?? null)';
    if (!src.includes(bind) || !src.includes(boxes)) throw new Error('mutation anchor not found in sync.ts: update this check');
    return src.replace(bind, 'JSON.stringify(e.strokes?.map((s: any) => ({ points: s.points })) ?? null)')
      .replace(boxes, 'JSON.stringify(e.boxes?.map((b: any) => ({ ...b, sheet: undefined })) ?? null)');
  };
  const m = await roundTrip(lossy);
  // the records must be there with the fields gone: an empty answer would prove nothing
  const found = m.page.strokes?.length === 3 && m.board.strokes?.length === 2 && m.board.boxes?.length === 3;
  ok('S5 the same check fails on a server that drops those fields', found && !m.page.strokes[0].press && !isDeepStrictEqual(m.page.strokes, page.strokes) && !isDeepStrictEqual(m.board.strokes, board.strokes) && !m.board.boxes[0].sheet && !isDeepStrictEqual(m.board.boxes, board.boxes), { found, strokes: m.page.strokes?.[0] ?? null });
} catch (err) {
  ok('S0 the server handler loads and answers', false, String(err?.stack || err).slice(0, 600));
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-SYNC-UNIT VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
