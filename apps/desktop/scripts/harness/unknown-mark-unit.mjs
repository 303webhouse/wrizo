// TRUST - A SYSTEM MARK THIS APP DOES NOT KNOW (the Notes build, slice 0 line 1; Fable, Dec 16, 6:29 pm). A Board is a system Board by a mark on its board-meta, and the app fills a system Board with Pages by its kind. The filling code took
// every kind that was not the Journal or the Shelf to be the Trash, so an app that met a NEW mark (Notes) would pin every deleted Page onto that Board and save it. BROWSERLESS: the real store/persistence.ts, bundled against a fake browser.
//   U1  a Board marked 'notes' is filled with nothing, however many Pages are in the Trash
//   U2  so is a Board with any other mark this app has never heard of
//   U3  nothing is taken off it either: a Page a later app pinned there stays
//   U4  it is still a system Board: never on the Shelf
//   C1  CONTROL: the Trash is still filled with the deleted Page
//   C2  CONTROL: the Journal and the Shelf are still filled with theirs
// Run: node scripts/harness/unknown-mark-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 500)}]`}`); };

const res = await build({
  stdin: { contents: "export * from './store/persistence';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const map = new Map();
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const meta = (kind) => ({ id: 'meta-' + kind, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: kind });
const card = (id) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: id });
const pin = (id, entryId) => ({ id, kind: 'page-pin', x: 0.5, y: 0.5, w: 0.2, h: 0.1, z: 2, entryId });
const board = (id, boxes) => m.createJournalPage({ id, text: id, pageType: 'board', origin: 'system', source: 'page', boxes });
const pinsOf = (boxes) => (boxes ?? []).filter((b) => b.kind === 'page-pin').map((b) => b.entryId);

m.createJournalPage({ id: 'deleted-one', text: 'deleted', origin: 'loose', source: 'page' });
m.createJournalPage({ id: 'deleted-two', text: 'deleted too', origin: 'loose', source: 'page' });
m.softDeleteEntry('deleted-one');
m.softDeleteEntry('deleted-two');
m.createJournalPage({ id: 'kept-by-later', text: 'pinned by a later app', projectId: 'p1', origin: 'project', source: 'page' });

board('notes-board', [meta('notes'), card('a-note')]);
const u1 = m.reconcileSystemBoard('notes-board');
ok('U1: a Board marked notes is filled with nothing, with two Pages in the Trash', u1 === null, pinsOf(u1));
board('later-board', [meta('something-later'), card('a-card')]);
const u2 = m.reconcileSystemBoard('later-board');
ok('U2: so is a Board with a mark this app has never heard of', u2 === null, pinsOf(u2));
board('notes-with-pin', [meta('notes'), pin('p-later', 'kept-by-later')]);
const u3 = m.reconcileSystemBoard('notes-with-pin');
ok('U3: nothing is taken off it either: a Page pinned there by a later app stays', u3 === null, pinsOf(u3));
ok('U4: it is still a system Board, never on the Shelf', !m.getShelfEntries().some((e) => ['notes-board', 'later-board', 'notes-with-pin'].includes(e.id)), m.getShelfEntries().map((e) => e.id));

const trash = m.getOrCreateSystemBoard('trash');
const c1 = pinsOf(m.reconcileSystemBoard(trash.id));
ok('C1: the Trash is still filled with the deleted Pages', c1.includes('deleted-one') && c1.includes('deleted-two'), c1);
m.createJournalPage({ id: 'in-journal', text: 'journal', origin: 'journal', source: 'page' });
m.createJournalPage({ id: 'on-shelf', text: 'shelf', origin: 'loose', source: 'page' });
const jp = pinsOf(m.reconcileSystemBoard(m.getOrCreateSystemBoard('journal').id));
const sp = pinsOf(m.reconcileSystemBoard(m.getOrCreateSystemBoard('shelf').id));
// PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
//> ok('C2: the Journal and the Shelf are still filled with theirs', J(jp) === J(['in-journal']) && sp.includes('on-shelf') && !sp.includes('in-journal'), { jp, sp });
ok('C2 [successor] nothing is journal-homed now: a Page born in the Journal is on the Shelf with the loose one', jp.length === 0 && sp.includes('on-shelf') && sp.includes('in-journal'), { jp, sp });

console.log(fails ? `\nUNKNOWN-MARK VERIFY: FAIL - ${fails}/${count} failed` : `\nUNKNOWN-MARK VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
