// BROWSERLESS CHECK: PINS FOR PAGES AND BOARDS, THE SAVED DATA AND THE SERVER'S RULES (Nick, Nov 30: "saved to the Account"; Fable placed them 5:07 pm: the
// same record as today's pinned Projects, users.rail; no new column or table). The real modules, bundled: apps/desktop/src/reorg/railSaved.ts and
// apps/server/src/rail.ts over an in-memory store that keeps the SQL's contract. The SQL itself is read from source (no Postgres here).
//
//   D1  a pin carries its kind (page, board); a Project's pin has none, so old records read unchanged; the Project list holds only Projects
//   D2  the merge keeps a kind from either side, and is the same from either side
//   D3  a pin's look: show (letters, icon, picture) and icon are facts of their own, merged beside letters and colour
//   D4  her first Page is pinned for her once (no colour saved since C11, Dec 2); unpinned, it is never pinned again, whichever device asks
//   S1  an older app, which drops what it does not know, cannot erase kinds, looks or the first-pin record by writing back
//   S2  a Page deleted for good loses its pin and look, cannot be sent back, and takes no picture
//   S3  the server counts a purged Page or Board (journal_entries) and clears its pin when it is deleted for good
//
// Run (from anywhere):  node apps/desktop/scripts/harness/rail-pins-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const SERVER = path.resolve(here, '..', '..', '..', 'server', 'src');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const load = async (code) => import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const ls = new Map();
globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
globalThis.location = { search: '?reorg=1', hash: '', href: 'http://wrizo.test/?reorg=1' };
globalThis.window = { addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, localStorage: globalThis.localStorage, location: globalThis.location };
globalThis.document = { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible', documentElement: { setAttribute() {}, getAttribute() { return null; } } };

const stub = { name: 'stub', setup(b) {
  b.onResolve({ filter: /store\/sync$/ }, () => ({ path: 'sync', namespace: 'stub' }));
  b.onResolve({ filter: /\.\/useReorg$/ }, () => ({ path: 'use', namespace: 'stub' }));
  b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: a.path === 'sync' ? 'export const subscribeSyncStatus = () => () => {};' : 'export const reorgInMachina = () => false;', loader: 'js' }));
} };
const client = await load((await esbuild.build({ entryPoints: [path.join(SRC, 'reorg/railSaved.ts')], bundle: true, format: 'esm', write: false, platform: 'node', plugins: [stub], logLevel: 'silent' })).outputFiles[0].text);
const rules = await load((await esbuild.build({ entryPoints: [path.join(SERVER, 'rail.ts')], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' })).outputFiles[0].text);

const db = { rail: null, purged: new Set(), pictures: new Map() };
const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const canon = (v) => client.canon(v);
const store = {
  async getRail() { return clone(db.rail); },
  async casRail(_u, base, next) { if (canon(db.rail) !== canon(base)) return false; db.rail = clone(next); return true; },
  async purgedDrawerIds(_u, ids) { return new Set(ids.filter((i) => db.purged.has(i))); },
  async getPicture(_u, id) { return db.pictures.get(id) || null; },
  async putPicture(_u, id, p) { db.pictures.set(id, p); return 'stored'; },
  async pictureCount() { return db.pictures.size; },
  async deletePictureIfOlder(_u, id) { db.pictures.delete(id); },
};
const attempt = (fn) => { try { return fn(); } catch (e) { return { threw: String(e && e.message) }; } };
const rec = () => clone(client.getSavedRail());
const T = (n) => new Date(Date.parse('2026-11-30T12:00:00.000Z') + n * 1000).toISOString();

// D1
attempt(() => client.togglePinSaved('drawer-1'));
attempt(() => client.togglePinSaved('page-1', 'page'));
attempt(() => client.togglePinSaved('board-1', 'board'));
const r1 = rec();
const all = attempt(() => client.allPinsOf(r1));
ok('D1 a pin carries its kind (page, board); a Project\'s pin has none; the Project list holds only Projects',
  r1.pins['page-1']?.kind === 'page' && r1.pins['board-1']?.kind === 'board' && r1.pins['drawer-1'] && !('kind' in r1.pins['drawer-1'])
  && canon(client.pinnedIdsOf(r1)) === canon(['drawer-1']) && canon(all) === canon([{ id: 'drawer-1', kind: 'project' }, { id: 'page-1', kind: 'page' }, { id: 'board-1', kind: 'board' }]),
  { pins: r1.pins, projects: client.pinnedIdsOf(r1), all });

// D2
const a = { pins: { p: { order: 1, at: T(1), kind: 'page' } }, boxes: {} };
const b = { pins: { p: { order: 1, at: T(2) }, q: { order: 2, at: T(1), kind: 'board' } }, boxes: {} };
const ab = client.mergeRail(a, b), ba = client.mergeRail(b, a);
ok('D2 the merge keeps a kind from either side, and is the same from either side', ab.pins.p?.kind === 'page' && ab.pins.p?.at === T(2) && ab.pins.q?.kind === 'board' && canon(ab) === canon(ba), { ab, ba });

// D3
const x = { pins: {}, boxes: { p: { show: 'icon', showAt: T(1), icon: 'quill', iconAt: T(1) } } };
const y = { pins: {}, boxes: { p: { colour: '#41658A', colourAt: T(2), icon: 'map', iconAt: T(3), show: 'banner', showAt: T(9) } } };
const xy = client.mergeRail(x, y);
attempt(() => client.setBoxFactsSaved('page-1', { show: 'icon', icon: 'leaf' }));
const own = rec().boxes['page-1'] || {};
ok('D3 show and icon are facts of their own, merged beside colour; an unknown value is dropped', xy.boxes.p?.show === 'icon' && xy.boxes.p?.icon === 'map' && xy.boxes.p?.colour === '#41658A' && canon(xy) === canon(client.mergeRail(y, x)) && own.show === 'icon' && own.icon === 'leaf' && !!own.showAt,
  { merged: xy.boxes.p, own });

// D4
const f1 = attempt(() => client.pinFirstPageSaved('page-first'));
const after = rec();
attempt(() => client.togglePinSaved('page-first', 'page'));
const f2 = attempt(() => client.pinFirstPageSaved('page-other'));
const done = rec();
const merged = client.mergeRail({ pins: {}, boxes: {} }, done);
// PARKED, NOT DELETED (FIX, Dec 2; Nick's C11: the pale honey goes; the first pin's colour is worked out when drawn, not saved). The old lines, verbatim, then the successor.
//>  ok('D4 her first Page is pinned once, in honey; unpinned, it is never pinned again, and the record of it survives a merge',
//>    f1 === true && after.first?.id === 'page-first' && after.pins['page-first']?.kind === 'page' && after.boxes['page-first']?.colour === client.HONEY
//>    && f2 === false && !done.pins['page-other'] && client.isPinnedFact(done.pins['page-first']) === false && merged.first?.id === 'page-first',
//>    { f1, f2, first: after.first, box: after.boxes['page-first'] });
ok('D4 [successor] her first Page is pinned once, with no colour saved (its colour is drawn per theme); unpinned, it is never pinned again, and the record of it survives a merge',
  f1 === true && after.first?.id === 'page-first' && after.pins['page-first']?.kind === 'page' && after.boxes['page-first']?.colour === undefined
  && f2 === false && !done.pins['page-other'] && client.isPinnedFact(done.pins['page-first']) === false && merged.first?.id === 'page-first',
  { f1, f2, first: after.first, box: after.boxes['page-first'] });

// S1
db.rail = { pins: { 'page-1': { order: 1, at: T(1), kind: 'page' } }, boxes: { 'page-1': { show: 'icon', showAt: T(1), icon: 'leaf', iconAt: T(1) } }, first: { id: 'page-1', at: T(1) } };
const base = clone(db.rail);
const older = { pins: { 'page-1': { order: 1, at: T(1) }, 'drawer-9': { order: 2, at: T(5) } }, boxes: {} };   // what an app from before this writes back
const put = await rules.railPut(store, 'u', { rail: older, base });
ok('S1 an older app writing back cannot erase a kind, a look or the first-pin record; what it adds is kept',
  put.status === 200 && db.rail.pins['page-1'].kind === 'page' && db.rail.boxes['page-1']?.icon === 'leaf' && db.rail.boxes['page-1']?.show === 'icon' && db.rail.first?.id === 'page-1' && !!db.rail.pins['drawer-9'],
  { status: put.status, rail: db.rail });

// S2
db.purged.add('page-1');
const stale = { pins: { 'page-1': { order: 1, at: T(8), kind: 'page' } }, boxes: { 'page-1': { icon: 'leaf', iconAt: T(8) } } };
const put2 = await rules.railPut(store, 'u', { rail: stale, base: clone(db.rail) });
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const pic = await rules.picturePut(store, 'u', 'page-1', png, T(9));
ok('S2 a Page deleted for good loses its pin and look, cannot be sent back, and takes no picture',
  put2.status === 200 && !db.rail.pins['page-1'] && !db.rail.boxes?.['page-1'] && (put2.json.dropped || []).includes('page-1') && pic.status === 410, { put2: put2.json, pic: pic.status });

// S3
const routes = fs.readFileSync(path.join(SERVER, 'railRoutes.ts'), 'utf8');
const sync = fs.readFileSync(path.join(SERVER, 'sync.ts'), 'utf8');
const shell = sync.slice(sync.indexOf('async function writeShell'), sync.indexOf("} else if (table === 'projects')"));
ok('S3 the server counts a purged Page or Board (journal_entries) and clears its pin when it is deleted for good',
  /select id from journal_entries where user_id = \$1 and id = any\(\$2::text\[\]\) and purged_at is not null/.test(routes) && /purgeRailDrawer\(userId, r\.id\)/.test(shell),
  { sql: /from journal_entries where user_id/.test(routes), shell: /purgeRailDrawer/.test(shell) });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 7;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nRAIL-PINS-DATA VERIFY: PASS (${checks.length} checks)`
  : `\nRAIL-PINS-DATA VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
