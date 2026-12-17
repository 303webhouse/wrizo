// TRUST - NOTES, SLICE 1: what is kept (Fable, Dec 16, 6:29 pm and Dec 17, 4:05 am; the plan's lines 3 to 10 and 15). A note is a text Card on a system Board marked 'notes'. BROWSERLESS: the real store, bundled against a fake browser.
//   N1  the first note makes the Notes Board: marked, no Project; the Card holds her words, the time it was made and the Page she was on
//   N2  the next note goes on the same Board, below the first, and newest is listed first
//   N3  nothing written is no note, and makes no Board
//   N4  two devices each made a Notes Board: new notes go to the older, and the notes of both are listed
//   N5  the Notes Board is not on the Shelf, is not filled with Pages, and cannot be put in the Trash
//   N6  a note she deletes is in the Trash, and Restore brings it back
//   N7  Undo takes a note away without leaving it in the Trash; a note she has changed since is not taken
//   N8  Download Everything has her notes' words
//   N9  a Notes Board with a note on it is writing of hers (sign-out and the device's claim); one with none is not
//   N10 a note copied to another Board keeps when it was made and the Page it came from
//   N11 a Card she makes on the Notes Board itself is dated as it is saved, and a later save keeps that time
//   M1  the move puts her unfiled Journal Pages in the Trash, and nothing else: not a Page in a Project, a loose Page, a very old Page with no origin, a Page pinned on a Board, or a Board
//   M2  once per account: a second run moves nothing, a Page she restored stays, a Journal Page that arrives later stays
//   M3  Put Them Back restores the Pages the move took, and not a Page she deleted herself
//   M4  she is told once: the count is there, not told, until she has been told on this device
//   M5  with no Journal Pages at all, the move is still marked done, so a Page that arrives later is not taken
//   S1  a Journal Page she restores, or one an old phone sends, is on the Shelf
//   S2  a very old Page with no origin is on the Shelf
//   P1  a phone note with no Board picked is a note, under its own id, made when she wrote it; sent twice it is there once
//   P2  a phone drawing is still a Page, and it is on the Shelf
//   P3  a phone note whose Board is gone is a note
//   C1  CONTROL: a phone note with a Board picked is a Card on that Board
//   C2  CONTROL: a Page in a Project and a Page pinned on a Board are not on the Shelf
// Run: node scripts/harness/notes-s1-unit.mjs   (from apps/desktop)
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
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };

const lines = [
  "export * from './store/persistence';",
  "export * from './store/boxTombstones';",
  "export { exportEverythingDocument } from './store/pageExport';",
  "export { isWriting } from './store/deviceClaim';",
  "export { deliverNote } from './mobile/addNote';",
];
if (fs.existsSync(path.join(SRC, 'store', 'notes.ts'))) lines.push("export * from './store/notes';");
const res = await build({
  stdin: { contents: lines.join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const code = res.outputFiles[0].text;
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
let nonce = 0;
async function fresh() {
  nonce += 1;
  const map = new Map();
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  return import('data:text/javascript;base64,' + Buffer.from(`export const __n = ${nonce};\n` + code).toString('base64'));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = async (name, fn) => {
  let m = null;
  try { m = await fresh(); const [pass, detail] = await fn(m); ok(name, pass, detail); }
  catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); }
  finally { try { m?.flushNow(); } catch { /* nothing to write */ } }
};
const meta = (kind, extra = {}) => ({ id: 'meta-' + kind, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: kind, ...extra });
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, ...extra });
const pin = (id, entryId) => ({ id, kind: 'page-pin', x: 0.5, y: 0.5, w: 0.2, h: 0.1, z: 2, entryId });
const page = (m, id, extra) => m.createJournalPage({ id, text: id, source: 'page', ...extra });
const trashed = (m) => m.getDeletedEntries().map((e) => e.id).sort();
const shelf = (m) => m.getShelfEntries().map((e) => e.id).sort();
const words = (m) => m.getNotes().map((n) => n.box.text);
const seedMove = (m) => {
  page(m, 'j1', { origin: 'journal' });
  page(m, 'j2', { origin: 'journal' });
  page(m, 'filed', { origin: 'journal', projectId: 'a-project' });
  page(m, 'loose', { origin: 'loose' });
  page(m, 'old', { origin: null });
  page(m, 'pinned', { origin: 'journal' });
  page(m, 'jboard', { origin: 'journal', pageType: 'board', boxes: [card('c1', 'on a board')] });
  page(m, 'holder', { origin: 'loose', pageType: 'board', boxes: [pin('p1', 'pinned')] });
};

await run('N1: the first note makes the Notes Board, and the Card holds her words, when it was made and the Page she was on', async (m) => {
  page(m, 'ch1', { origin: 'loose' });
  const at = m.addNote('  salt on his coat  ', { from: 'ch1' });
  const b = m.getJournalEntry(at.boardId);
  const c = b.boxes.find((x) => x.id === at.boxId);
  return [m.getSystemKind(b) === 'notes' && b.projectId == null && c.kind === 'text' && c.text === 'salt on his coat' && !Number.isNaN(Date.parse(c.madeAt)) && c.fromPage === 'ch1', { b, c }];
});
await run('N2: the next note goes on the same Board, below the first, and newest is listed first', async (m) => {
  const a = m.addNote('first'); await sleep(8);
  const z = m.addNote('second');
  const b = m.getJournalEntry(a.boardId);
  const ca = b.boxes.find((x) => x.id === a.boxId), cz = b.boxes.find((x) => x.id === z.boxId);
  return [a.boardId === z.boardId && cz.y >= ca.y + ca.h && J(words(m)) === J(['second', 'first']) && !('fromPage' in cz), { words: words(m) }];
});
await run('N3: nothing written is no note, and makes no Board', async (m) => {
  const r = m.addNote('   \n ');
  return [r === null && m.getJournalEntries().length === 0, { r }];
});
await run('N4: two Notes Boards: new notes go to the older, and the notes of both are listed', async (m) => {
  page(m, 'later-made', { origin: 'system', pageType: 'board', boxes: [meta('notes'), card('a', 'from the phone', { madeAt: '2026-12-01T00:00:00.000Z' })] });
  page(m, 'earlier-made', { origin: 'system', pageType: 'board', boxes: [meta('notes'), card('b', 'from the desk', { madeAt: '2026-12-02T00:00:00.000Z' })] });
  const early = m.getJournalEntry('earlier-made'), late = m.getJournalEntry('later-made');
  m.applyRemoteRecords({ journalEntries: [] });
  m.saveJournalEntry({ ...early, createdAt: '2026-11-01T00:00:00.000Z' });
  m.saveJournalEntry({ ...late, createdAt: '2026-11-20T00:00:00.000Z' });
  const at = m.addNote('now');
  return [at.boardId === 'earlier-made' && J(words(m)) === J(['now', 'from the desk', 'from the phone']), { at, words: words(m) }];
});
await run('N5: the Notes Board is not on the Shelf, is not filled with Pages, and cannot be put in the Trash', async (m) => {
  const at = m.addNote('a note');
  page(m, 'gone', { origin: 'loose' }); m.softDeleteEntry('gone');
  const filled = m.reconcileSystemBoard(at.boardId);
  m.softDeleteEntry(at.boardId);
  return [!shelf(m).includes(at.boardId) && filled === null && !!m.getJournalEntry(at.boardId) && !trashed(m).includes(at.boardId), { shelf: shelf(m), filled, trash: trashed(m) }];
});
await run('N6: a note she deletes is in the Trash, and Restore brings it back', async (m) => {
  const at = m.addNote('keep me');
  const took = m.stashDeletedBoxes(at.boardId, [at.boxId]);
  const inTrash = m.getTrashedCards().map((t) => t.box.text);
  const gone = words(m);
  const back = m.restoreDeletedBox(at.boardId, at.boxId);
  return [J(took) === J([at.boxId]) && J(inTrash) === J(['keep me']) && gone.length === 0 && back && J(words(m)) === J(['keep me']), { took, inTrash, gone }];
});
await run('N7: Undo takes a note away without leaving it in the Trash; one she has changed since is not taken', async (m) => {
  const a = m.addNote('oops');
  const took = m.undoNote(a, 'oops');
  const after = { words: words(m), trash: m.getTrashedCards().length };
  const b = m.addNote('draft');
  const board = m.getJournalEntry(b.boardId);
  m.saveBoardBoxes(b.boardId, m.liveBoxes(board.boxes).map((x) => (x.id === b.boxId ? { ...x, text: 'draft, then more' } : x)));
  const took2 = m.undoNote(b, 'draft');
  return [took === true && after.words.length === 0 && after.trash === 0 && took2 === false && J(words(m)) === J(['draft, then more']), { took, after, took2, words: words(m) }];
});
await run('N8: Download Everything has her notes\' words', async (m) => {
  m.addNote('the bell tower, at night');
  m.getOrCreateSystemBoard('trash');
  const out = m.exportEverythingDocument();
  return [out.content.includes('the bell tower, at night'), out.content.slice(0, 500)];
});
await run('N9: a Notes Board with a note on it is writing of hers; one with none is not', async (m) => {
  const yes = m.isWriting('journalEntries', { text: 'Notes', systemKind: 'notes', boxes: [meta('notes'), card('a', 'mine')] });
  const none = m.isWriting('journalEntries', { text: 'Notes', systemKind: 'notes', boxes: [meta('notes')] });
  const trash = m.isWriting('journalEntries', { text: 'Trash', systemKind: 'trash', boxes: [meta('trash'), pin('p', 'x')] });
  return [yes === true && none === false && trash === false, { yes, none, trash }];
});
await run('N10: a note copied to another Board keeps when it was made and the Page it came from', async (m) => {
  page(m, 'ch1', { origin: 'loose' });
  page(m, 'dest', { origin: 'loose', pageType: 'board', boxes: [] });
  const at = m.addNote('carry me', { from: 'ch1' });
  const was = m.getJournalEntry(at.boardId).boxes.find((x) => x.id === at.boxId);
  const copy = m.copyCardToBoard(at.boardId, at.boxId, 'dest');
  return [!!copy && copy.madeAt === was.madeAt && copy.fromPage === 'ch1', { copy }];
});

await run('N11: a Card she makes on the Notes Board itself is dated as it is saved, and a later save keeps that time', async (m) => {
  const at = m.addNote('first');
  const b = m.getJournalEntry(at.boardId);
  m.saveBoardBoxes(at.boardId, [...m.liveBoxes(b.boxes), card('typed-there', 'made on the Board')]);
  const one = m.getJournalEntry(at.boardId).boxes.find((x) => x.id === 'typed-there').madeAt;
  await sleep(12);
  m.saveBoardBoxes(at.boardId, m.liveBoxes(m.getJournalEntry(at.boardId).boxes).map((x) => (x.id === 'typed-there' ? { ...card('typed-there', 'made on the Board, then more') } : x)));
  const two = m.getJournalEntry(at.boardId).boxes.find((x) => x.id === 'typed-there');
  return [!Number.isNaN(Date.parse(one)) && two.madeAt === one && two.text === 'made on the Board, then more', { one, two }];
});

await run('M1: the move puts her unfiled Journal Pages in the Trash, and nothing else', async (m) => {
  seedMove(m);
  const n = m.moveJournalToTrash();
  return [n === 2 && J(trashed(m)) === J(['j1', 'j2']), { n, trash: trashed(m) }];
});
await run('M2: once per account: a second run moves nothing, a Page she restored stays, a later Journal Page stays', async (m) => {
  seedMove(m);
  m.moveJournalToTrash();
  m.restoreEntry('j1');
  page(m, 'late', { origin: 'journal' });
  const n = m.moveJournalToTrash();
  return [n === 0 && J(trashed(m)) === J(['j2']) && !!m.getJournalEntry('late'), { n, trash: trashed(m) }];
});
await run('M3: Put Them Back restores the Pages the move took, and not a Page she deleted herself', async (m) => {
  seedMove(m);
  page(m, 'hers', { origin: 'loose' }); m.softDeleteEntry('hers');
  await sleep(8);
  m.moveJournalToTrash();
  const n = m.putJournalBack();
  return [n === 2 && J(trashed(m)) === J(['hers']), { n, trash: trashed(m) }];
});
await run('M4: she is told once: the count is there until she has been told', async (m) => {
  seedMove(m);
  const before = m.journalMove();
  m.moveJournalToTrash();
  const due = m.journalMove();
  m.markJournalTold();
  const after = m.journalMove();
  return [before === null && due.count === 2 && due.told === false && after.told === true, { before, due, after }];
});
await run('M5: with no Journal Pages at all the move is still marked done, so a Page that arrives later is not taken', async (m) => {
  const n0 = m.moveJournalToTrash();
  page(m, 'late', { origin: 'journal' });
  const n1 = m.moveJournalToTrash();
  return [n0 === 0 && n1 === 0 && !!m.getJournalEntry('late'), { n0, n1 }];
});

await run('S1: a Journal Page she restores, or one an old phone sends, is on the Shelf', async (m) => {
  seedMove(m);
  m.moveJournalToTrash();
  m.restoreEntry('j1');
  page(m, 'old-phone', { origin: 'journal' });
  return [shelf(m).includes('j1') && shelf(m).includes('old-phone') && !shelf(m).includes('j2'), shelf(m)];
});
await run('S2: a very old Page with no origin is on the Shelf', async (m) => {
  seedMove(m);
  m.moveJournalToTrash();
  return [shelf(m).includes('old'), shelf(m)];
});

const WROTE = '2026-12-10T08:30:00.000Z';
await run('P1: a phone note with no Board picked is a note, under its own id, made when she wrote it; sent twice it is there once', async (m) => {
  const note = { id: 'n-1', text: 'on the train', madeAt: WROTE, to: { kind: 'unfiled' } };
  const a = m.deliverNote(note), b = m.deliverNote(note);
  const notes = m.getNotes();
  return [a.result === 'added' && b.result === 'already' && notes.length === 1 && notes[0].box.id === 'n-1' && notes[0].box.madeAt === WROTE && !m.getJournalEntry('n-1'), { a, b, notes }];
});
await run('P2: a phone drawing is still a Page, and it is on the Shelf', async (m) => {
  m.deliverNote({ id: 'n-2', text: '', strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.4 }] }], madeAt: WROTE, to: { kind: 'unfiled' } });
  const e = m.getJournalEntry('n-2');
  return [!!e && e.pageType !== 'board' && e.origin === 'loose' && shelf(m).includes('n-2'), { e, shelf: shelf(m) }];
});
await run('P3: a phone note whose Board is gone is a note', async (m) => {
  page(m, 'b-x', { origin: 'loose', pageType: 'board', boxes: [] });
  m.softDeleteEntry('b-x');
  const r = m.deliverNote({ id: 'n-3', text: 'orphan', madeAt: WROTE, to: { kind: 'board', id: 'b-x' } });
  return [r.result === 'added' && r.rerouted === true && J(words(m)) === J(['orphan']), { r }];
});
await run('C1: CONTROL: a phone note with a Board picked is a Card on that Board', async (m) => {
  page(m, 'b-y', { origin: 'loose', pageType: 'board', boxes: [] });
  const r = m.deliverNote({ id: 'n-4', text: 'for the board', madeAt: WROTE, to: { kind: 'board', id: 'b-y' } });
  return [r.result === 'added' && m.getJournalEntry('b-y').boxes.some((x) => x.id === 'n-4' && x.text === 'for the board'), { r }];
});
await run('C2: CONTROL: a Page in a Project and a Page pinned on a Board are not on the Shelf', async (m) => {
  seedMove(m);
  return [!shelf(m).includes('filed') && !shelf(m).includes('pinned'), shelf(m)];
});

console.log(fails ? `\nNOTES-S1-UNIT VERIFY: FAIL - ${fails}/${count} failed` : `\nNOTES-S1-UNIT VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
