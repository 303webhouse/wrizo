// BOX TOMBSTONES (board-context-menu; Fable/Nick, Oct 15) - BROWSERLESS. A card deleted from a board is NOT removed from its `boxes`: it is stamped `deletedAt` IN PLACE (zero schema), hidden from every
// reader (liveBoxes), listed on the Trash board, restorable, and permanently deletable into an id-only marker. This file runs the REAL persistence.ts + boxTombstones.ts (bundled with esbuild against a
// fake browser - the drafts-integrity pattern) and proves, with mutants that each turn the right check RED:
//
//   T1  stash stamps the card (deletedAt + updatedAt) and touches nothing else - not the other cards, not the connection hanging off it; liveBoxes hides the card AND that connection
//   T2  the WRITE BOUNDARY: an editor autosave (live boxes only) can never strip a tombstone or the connection hanging off it
//   T3  a STALE view of a deleted card (an editor that still holds it live) cannot resurrect it
//   T4  an explicit Undo (the id named to the save) brings it back live, stamped newer than the tombstone, its connection live again
//   T5  Restore from Trash clears the flag and the connection returns with it; a second Restore is a no-op
//   T6  a permanent delete leaves ONLY an id-only marker (plus zeros); a stale save cannot resurrect it; it cannot be restored; it is not listed
//   T7  the Trash lists tombstoned CARDS of live ordinary boards - not purged ones, not those of a board that is itself in Trash
//   T8  the Trash board's reconcile gives each its card (trashedFrom), idempotently, and drops it when restored
//   T9  SYNC MERGE BY PER-BOX CHANGE TIME: a stale tab's save cannot strip a newer tombstone; a newer Restore beats an older tombstone and a newer tombstone beats an older live copy; a purge is final; a
//       hard delete behaves exactly as entry-level last-writer-wins always did; the merge applies when the remote wins AND when a local unsynced edit wins - and a survivor travels back (marked unsynced)
//   T10 membership readers skip tombstones: a tombstoned pin is no longer "pinned", and pinning again makes a live one
//   T11 THE READERS GUARD (source): every raw read of a board's `.boxes` in src is accounted for - a NEW one fails until it goes through liveBoxes or is added here with its reason
//
// Browserless. Run: node scripts/harness/box-tombstones.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (t) => t.replace(/\r\n?/g, '\n');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

let nonce = 0;
async function load(overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './store/persistence';\nexport * from './store/boxTombstones';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'ov', setup(b) {
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(SRC, args.path).split('\\').join('/');
        const text = noCR(fs.readFileSync(args.path, 'utf8'));
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  const map = new Map();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
  const mod = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
  return mod;
}

const T1 = '2026-01-01T00:00:00.000Z', T2 = '2026-06-01T00:00:00.000Z', T3 = '2027-01-01T00:00:00.000Z', REMOTE_NEWER = '2030-01-01T00:00:00.000Z';
const card = (id, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: id, ...extra });
const conn = (id, a, b) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: a, connB: b });
const seed = (m, id, boxes, extra = {}) => m.createJournalPage({ id, text: id, pageType: 'board', origin: null, source: null, boxes, ...extra });
const byId = (boxes, id) => (boxes || []).find((b) => b.id === id);
const stored = (m, id) => m.getJournalEntry(id)?.boxes ?? [];

// the whole suite, as a function of the module under test, returning a keyed result map (so a mutant run can be asked WHICH check went red)
async function suite(m) {
  const r = {};
  const keep = (k, pass, detail = '') => { r[k] = { pass: !!pass, detail }; };

  // ---- T1 stash
  seed(m, 'bd1', [card('A'), card('B'), conn('AB', 'A', 'B')]);
  const done = m.stashDeletedBoxes('bd1', ['A', 'AB']);
  let s = stored(m, 'bd1');
  keep('T1a', done.length === 1 && done[0] === 'A' && !!byId(s, 'A').deletedAt && byId(s, 'A').updatedAt === byId(s, 'A').deletedAt && !byId(s, 'B').deletedAt && !byId(s, 'AB').deletedAt && !byId(s, 'AB').updatedAt, JSON.stringify({ done, A: byId(s, 'A') }));
  const live1 = m.liveBoxes(s).map((b) => b.id).sort();
  keep('T1b', JSON.stringify(live1) === JSON.stringify(['B']), JSON.stringify(live1));
  const tombA = byId(s, 'A').deletedAt;

  // ---- T2 write boundary: an editor holds [B] only
  m.saveBoardBoxes('bd1', [card('B')]);
  s = stored(m, 'bd1');
  keep('T2', byId(s, 'A')?.deletedAt === tombA && !!byId(s, 'AB') && !!byId(s, 'B') && s.length === 3, JSON.stringify(s.map((b) => [b.id, !!b.deletedAt])));

  // ---- T3 stale view
  m.saveBoardBoxes('bd1', [card('A'), card('B')]);
  s = stored(m, 'bd1');
  keep('T3', byId(s, 'A')?.deletedAt === tombA, JSON.stringify(byId(s, 'A')));

  // ---- T4 explicit Undo
  m.saveBoardBoxes('bd1', [card('A'), card('B'), conn('AB', 'A', 'B')], ['A']);
  s = stored(m, 'bd1');
  const a4 = byId(s, 'A');
  keep('T4', !!a4 && !a4.deletedAt && a4.updatedAt >= tombA && m.liveBoxes(s).map((b) => b.id).sort().join() === 'A,AB,B', JSON.stringify(a4));

  // ---- T5 restore from Trash
  m.stashDeletedBoxes('bd1', ['A']);
  const r1 = m.restoreDeletedBox('bd1', 'A'), r2 = m.restoreDeletedBox('bd1', 'A');
  s = stored(m, 'bd1');
  keep('T5', r1 === true && r2 === false && !byId(s, 'A').deletedAt && !!byId(s, 'A').updatedAt && m.liveBoxes(s).map((b) => b.id).sort().join() === 'A,AB,B', JSON.stringify({ r1, r2 }));

  // ---- T6 purge
  m.stashDeletedBoxes('bd1', ['B']);
  const p1 = m.purgeDeletedBox('bd1', 'B');
  s = stored(m, 'bd1');
  const marker = byId(s, 'B');
  const markerKeys = Object.keys(marker || {}).sort().join();
  m.saveBoardBoxes('bd1', [card('A'), card('B')]);
  const afterStale = byId(stored(m, 'bd1'), 'B');
  keep('T6a', p1 === true && markerKeys === ['h', 'id', 'kind', 'purgedAt', 'w', 'x', 'y', 'z'].sort().join() && !marker.text, markerKeys);
  keep('T6b', !!afterStale?.purgedAt && !afterStale.text && m.restoreDeletedBox('bd1', 'B') === false && !m.getTrashedCards().some((t) => t.box.id === 'B'), JSON.stringify(afterStale));

  // ---- T7 Trash listing
  seed(m, 'bd2', [card('X'), card('Y')]);
  m.stashDeletedBoxes('bd2', ['X']);
  seed(m, 'bd3', [card('Z')]);
  m.stashDeletedBoxes('bd3', ['Z']);
  m.softDeleteEntry('bd3');
  m.stashDeletedBoxes('bd1', ['A']);
  const listed = m.getTrashedCards().map((t) => `${t.boardId}:${t.box.id}`).sort();
  keep('T7', JSON.stringify(listed) === JSON.stringify(['bd1:A', 'bd2:X']), JSON.stringify(listed));

  // ---- T8 Trash board reconcile
  const tb = m.getOrCreateSystemBoard('trash');
  const rec = m.reconcileSystemBoard(tb.id);
  const pins = (rec || []).filter((b) => b.kind === 'page-pin' && b.trashedFrom).map((b) => `${b.trashedFrom.boardId}:${b.trashedFrom.boxId}`).sort();
  m.saveBoardBoxes(tb.id, rec || []);
  const rec2 = m.reconcileSystemBoard(tb.id);
  m.restoreDeletedBox('bd2', 'X');
  const rec3 = m.reconcileSystemBoard(tb.id);
  const left = (rec3 || []).filter((b) => b.trashedFrom).map((b) => `${b.trashedFrom.boardId}:${b.trashedFrom.boxId}`).sort();
  keep('T8', JSON.stringify(pins) === JSON.stringify(['bd1:A', 'bd2:X']) && rec2 === null && JSON.stringify(left) === JSON.stringify(['bd1:A']), JSON.stringify({ pins, rec2: rec2 === null, left }));

  // ---- T9 sync merge by per-box change time
  const remoteOf = (id, boxes) => ({ ...m.getJournalEntry(id), id, boxes, updatedAt: REMOTE_NEWER });
  const cleanLocal = (id, boxes) => { seed(m, id, []); m.saveJournalEntry({ ...m.getJournalEntry(id), boxes }); m.markClean([{ collection: 'journalEntries', id }]); };
  const dirtyIds = () => new Set((m.getDirtyRecords().journalEntries || []).map((e) => e.id));
  // (a) a stale tab's save (live, unstamped copy of a card someone deleted) arrives as the NEWER entry: the tombstone stands, and it travels back
  cleanLocal('m1', [card('x'), card('t', { deletedAt: T2, updatedAt: T2 })]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m1', [card('x'), card('t')])] });
  let mb = stored(m, 'm1');
  keep('T9a', !!byId(mb, 't')?.deletedAt && dirtyIds().has('m1'), JSON.stringify({ t: byId(mb, 't'), dirty: dirtyIds().has('m1') }));
  // (b) a newer Restore (remote) beats an older tombstone (local)
  cleanLocal('m2', [card('t', { deletedAt: T1, updatedAt: T1 })]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m2', [card('t', { updatedAt: T3 })])] });
  mb = stored(m, 'm2');
  keep('T9b', !byId(mb, 't').deletedAt && byId(mb, 't').updatedAt === T3, JSON.stringify(byId(mb, 't')));
  // (c) a newer tombstone (remote) beats an older live copy (local)
  cleanLocal('m3', [card('t', { updatedAt: T1 })]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m3', [card('t', { deletedAt: T3, updatedAt: T3 })])] });
  mb = stored(m, 'm3');
  keep('T9c', byId(mb, 't').deletedAt === T3, JSON.stringify(byId(mb, 't')));
  // (d) a purge is final, whoever is newer
  cleanLocal('m4', [{ id: 't', kind: 'text', x: 0, y: 0, w: 0, h: 0, z: 0, purgedAt: T1 }]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m4', [card('t', { updatedAt: T3 })])] });
  mb = stored(m, 'm4');
  keep('T9d', !!byId(mb, 't').purgedAt && !byId(mb, 't').text, JSON.stringify(byId(mb, 't')));
  // (e) a hard delete is still entry-level last-writer-wins: the winner's list stands (a live box only the loser has stays gone; one only the winner has stays)
  cleanLocal('m5', [card('local-only'), card('shared')]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m5', [card('shared'), card('remote-only')])] });
  mb = stored(m, 'm5');
  keep('T9e', mb.map((b) => b.id).sort().join() === 'remote-only,shared' && !dirtyIds().has('m5'), JSON.stringify(mb.map((b) => b.id)));
  // (f) a local UNSYNCED edit wins the entry - but a newer remote tombstone still lands in it (and it stays unsynced)
  seed(m, 'm6', []);
  m.saveJournalEntry({ ...m.getJournalEntry('m6'), boxes: [card('t'), card('keep')] });
  m.applyRemoteRecords({ journalEntries: [remoteOf('m6', [card('t', { deletedAt: T3, updatedAt: T3 })])] });
  mb = stored(m, 'm6');
  keep('T9f', !!byId(mb, 't').deletedAt && !!byId(mb, 'keep') && dirtyIds().has('m6'), JSON.stringify(mb.map((b) => [b.id, !!b.deletedAt])));
  // (g) the unstamped, never-deleted world is byte-identical: no tombstones anywhere -> the remote entry is stored as it came (not marked unsynced)
  cleanLocal('m7', [card('p'), card('q')]);
  m.applyRemoteRecords({ journalEntries: [remoteOf('m7', [card('p'), card('q'), card('r')])] });
  keep('T9g', stored(m, 'm7').length === 3 && !dirtyIds().has('m7'), JSON.stringify(stored(m, 'm7').map((b) => b.id)));

  // ---- T10 membership readers
  seed(m, 'pg1', []); seed(m, 'bd4', [], {});
  m.pinPageToBoard('pg1', 'bd4', { display: true });
  const pinBox = stored(m, 'bd4').find((b) => b.kind === 'page-pin' && b.entryId === 'pg1');
  const before = m.getBoardsPinning('pg1').map((x) => x.id);
  m.stashDeletedBoxes('bd4', [pinBox.id]);
  const during = m.getBoardsPinning('pg1').map((x) => x.id);
  m.pinPageToBoard('pg1', 'bd4', { display: true });
  const live10 = m.liveBoxes(stored(m, 'bd4')).filter((b) => b.kind === 'page-pin' && b.entryId === 'pg1').length;
  keep('T10', before.includes('bd4') && !during.includes('bd4') && live10 === 1, JSON.stringify({ before, during, live10 }));
  // ---- T12 a Page / board delete is SOFT (Fable, Oct 15: "prove a Page/board delete still soft-deletes - deletedAt, appears in Trash, Restore works")
  seed(m, 'sd-page', [], { pageType: undefined });
  seed(m, 'sd-board', [card('Q')]);
  m.softDeleteEntry('sd-page'); m.softDeleteEntry('sd-board');
  const rowOf = (id) => JSON.parse(globalThis.localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === id);
  m.flushNow();
  const deletedIds = m.getDeletedEntries().map((e) => e.id);
  const tb2 = m.getOrCreateSystemBoard('trash');
  const rec12 = m.reconcileSystemBoard(tb2.id) || [];
  const pagePins = rec12.filter((b) => b.kind === 'page-pin' && b.entryId).map((b) => b.entryId);
  keep('T12a', !!rowOf('sd-page')?.deletedAt && !!rowOf('sd-board')?.deletedAt && (rowOf('sd-board').boxes || []).length === 1 && deletedIds.includes('sd-page') && deletedIds.includes('sd-board') && pagePins.includes('sd-page') && pagePins.includes('sd-board'), JSON.stringify({ deletedIds, pagePins }));
  m.restoreEntry('sd-page'); m.restoreEntry('sd-board'); m.flushNow();
  keep('T12b', !rowOf('sd-page')?.deletedAt && !rowOf('sd-board')?.deletedAt && !m.getDeletedEntries().some((e) => e.id === 'sd-page' || e.id === 'sd-board'), JSON.stringify({ page: rowOf('sd-page')?.deletedAt, board: rowOf('sd-board')?.deletedAt }));
  return r;
}

// ---- the readers guard (T11): raw reads of `.boxes`, per file, in src - comments stripped
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
function walk(dir, out = []) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(ts|tsx)$/.test(e.name)) out.push(p); } return out; }
function rawReads(srcDir, mutate = {}) {
  const out = {};
  for (const f of walk(srcDir)) {
    const rel = path.relative(srcDir, f).split('\\').join('/');
    const text = noCR(fs.readFileSync(f, 'utf8'));
    const lines = stripComments(mutate[rel] ? mutate[rel](text) : text).split('\n');
    let n = 0;
    for (const l of lines) {
      // a read of an entry's boxes that does NOT go through liveBoxes( on the same line
      for (const m of l.matchAll(/\.boxes\b/g)) { void m; if (!/liveBoxes\(/.test(l)) n += 1; }
    }
    // #13 step 10h: the persistence layer is store/persistence/*; its parts count as the module they were (the baseline's sentence)
    const key = rel.startsWith('store/persistence/') ? 'store/persistence.ts' : rel;
    if (n) out[key] = (out[key] || 0) + n;
  }
  return out;
}
// The accounted-for raw reads: each is a read that must see EVERYTHING stored (a read-modify-write that preserves tombstones, a board-meta lookup, the system boards, the persistence layer's own seam).
const RAW_BASELINE = {
  // TRUST, Dec 24: her Family Tree hands the stored list to the family chart's arithmetic (it tells a trashed Card from a gone one); what it lists comes from liveBoxes
  'store/familyTree.ts': 1,
  // MAPS, Dec 30: a Board to the new map and back. What it shows comes through liveBoxes; an act and its Undo are read-modify-writes of the whole stored list, so tombstones stay
  'components/MapBody.tsx': 1,   // (Fable, L139, Jan 1: what store/worldMap.ts wholeMap let in of her live boxes, read only to know whether her Map must be drawn again)
  'studio/inside/InsideView.tsx': 3,   // the live boxes it is given, spread on their way to the Board's own keep: a room added, one thrown away (with its tombstone), a place laid out anew
  'reorg/split/SplitBoard.tsx': 3,   // an act's own way back asks which boxes are hidden, so that a note it brings back loses its tombstone; MAPS: the new map's keepMap and its Undo - an act's and its Undo's boxes, tombstones and all, on their way to saveBoardBoxes
  'studio/atlas/board.ts': 5,
  // (Fable, Dec 31: two more, the list of what lies off the land; it goes through liveBoxes in studio/atlas/board.ts offLand)
  'studio/atlas/Atlas.tsx': 5,   // MAPS: the open Board's own live boxes, through liveBoxes for the land and handed to board.ts, which reads them through liveBoxes (the fifth, Fable, Dec 31: the free place for a new Card, freeOnLand)
  // THE WORLD PACK (EXPORT, Dec 24; Fable, the L115 join): the folder of notes has a shape of its own ({ id, name, boxes }), and these read that. Going out it is made by worldFolder.ts keptWorld from liveBoxes;
  // coming in it is read from the file and checked. worldPack.ts names its rows' `boxes` after the same live list. No stored Board is read past the door.
  'pages/ImportNotes.tsx': 2,
  'store/notesImport.ts': 4,
  'store/worldFolder.ts': 3,
  'store/worldPack.ts': 2,
  // TRUST, Dec 24: a Card she trashed whose line she let in stays on her Characters page, and its row says so (Fable, 2:02 am): stashedBoxes reads the trashed ones for their names alone
  'store/worldSections.ts': 1,
  // persistence.ts (30): the write boundary and the three acts (they must see everything stored), the Trash listing and one tombstone read, read-modify-write paths that SPREAD the stored boxes (so they carry
  // tombstones; each takes its geometry / membership decisions from liveBoxes), board-meta lookups, the system-board reconcile (no tombstones live on a system board), the sync merge, the seeding write, and the seams.
  // PARKED 2026-12-05 (POLISH, the outside writes: Fable's guard, 4:57 am). The entry as it stood, verbatim:
  // 'store/persistence.ts': 32,        // 30 + connector-b's describeEnd, which reads the OTHER end's box and refuses a tombstoned / purged one itself
  // PARKED 2026-12-16 (TRUST, Notes slice 0 line 2: one Board, two devices). The entry as it stood, verbatim:
  // 'store/persistence.ts': 33,        // 32 + storedCardsMark: it hands back the stored list itself, only to be compared with the one last looked at; it reads no Card, so there is no tombstone to skip
  // PARKED 2026-12-17 (TRUST, Notes slice 1). The entry as it stood, verbatim:
  // 'store/persistence.ts': 38,        // 33 + the two-device Board merge (syncApply mergeBoardInto, 3, and stampAhead, 1) and its base (syncBase, 1). All must see everything stored: a tombstone or a marker one copy has and the other has not IS the merge, and the base marks every Card so a deleted one is not taken for a new one
  // 'store/persistence.ts': 39,        // 38 + saveBoardBoxes on a Notes Board: it hands the stored list to `dated`, which only looks up each Card's made-on time by id and shows none of them
  'store/persistence.ts': 46,        // 39 + one note on several Boards (Jan 1, 2027; boards.ts carrySame, sameElsewhere and what calls them, 7): each must see what is thrown away too, for a note comes back to every Board it went from, and each skips by its own test what it may not touch
                                    // + delete-for-good's clearReferencesTo (ledger 107): it REWRITES a board's stored array - the pins to a purged entry and
                                    //   their connectors become purge markers - so it must see every tombstone and marker already there and carry them
  'components/ConnectionsDrawerPanel.tsx': 1,   // connector-b: the board's own published snapshot (the editor's LIVE boxes), handed to getLinkPeersOfCard
  'components/BoardEditor.tsx': 6,   // an Inside's Undo, through keepMap; the board-meta lookup on open; a deck result's boxes (not stored ones); keepMap (MAPS): an act's and its Undo's boxes, tombstones and all, on their way to saveBoardBoxes
  'pages/CreateProject.tsx': 1,      // a deck result's boxes
  'store/boardKind.ts': 2,           // step 4 S1 (FIX, Dec 9): withNamedKind spreads the caller's own list the same way when it adds the board-meta (it read 1). W1: withHomeView's spread of the caller's own list when it adds the board-meta (a WRITE path: it must carry every tombstone it was handed; its kind / home-view reads go through liveBoxes)
  'store/boardStructure.ts': 1,      // a spread of the caller's own list
  // TRUST piece D (Dec 5): deviceClaim's isWriting asks whether a Page has any Card she would call hers; it filters out tombstones, purge markers and connections itself (someLive) - it reads no stored entry's order or place and writes nothing
  // PARKED 2026-12-17 (TRUST, Notes slice 1). The entry as it stood, verbatim:
  // 'store/deviceClaim.ts': 1,
  'store/deviceClaim.ts': 3,         // 1 + isWriting's line for a Notes Board: it keeps only the text Cards and hands them to someLive, which drops tombstones and markers itself
  // Notes (TRUST, slice 1): a board-meta lookup, and four read-modify-writes of a Notes Board that SPREAD or map the stored list (keep a note, Undo, mark the move, and the harness door that unmarks it), so every tombstone is carried; her notes themselves are read through liveBoxes
  'store/notes.ts': 5,
  // (Fable, Dec 31, L137) a note that has become its Page: the marker that keeps it from coming back goes into the stored list itself, beside everything already hidden there
  'store/notePage.ts': 2,
  'store/sameNote.ts': 1,   // `leave`: the stored list goes back whole, the note's own box replaced by its marker
  // INK I2a (Dec 21): where her ink swatches are kept. Three reads, none of which shows a Card: a Notes Card looked up by its id, to find the Page it came from and so the Project (it reads one note, not the list), the Shelf's board-meta box (a lookup; a read never makes the Shelf), and keeping a list, which SPREADS the stored list so every tombstone is carried (saveBoardBoxes)
  'store/inkSwatchHome.ts': 3,
  'store/childSteps.ts': 1,          // Add scenes: addChildren's `[...boxes, ...made]` - a pure spread of the caller's own list (it reads no stored entry); the board appends only `added`, never this whole list
  'store/pageExport.ts': 1,          // the board-meta lookup (lane titles) - the cards themselves go through liveBoxes
  'store/unbornPage.ts': 3,          // building a NEW page's boxes (writes)
  // CHAT 1, Dec 2 (L31's red; TUTOR-B's saveTalkToPlan): a read-modify-write on the Page's Plan Board. It SPREADS the stored list, so every tombstone is carried, and takes its place and depth from liveBoxes
  'store/tutorSave.ts': 1,
  // the phone companion (MOBILE-B): both must see a card she deleted, so that a note is never added twice
  'mobile/addNote.ts': 3,            // "is this note's Card on any Board" (tombstones count: a deleted card is not added again), the append and the note that changes (MOBILE-B, Dec 26), which SPREAD the stored list and so carry every tombstone
  'mobile/sendNote.ts': 1,           // "has this Card been written / taken already": a deleted card counts
  // the saved rail (reorg-rail-saved): NOT a board's cards. The rail record keeps a map named `boxes` (each Project's box look on the left rail: two letters,
  // a colour, a picture, keyed by Project id), so these reads share the word only; none of them touches a board entry or a card, stored or live.
  'reorg/railMemory.ts': 1,          // the rail's Project box looks, read to hand the left rail its letters / colour / picture
  // PARKED 2026-12-03 (FIX C11: the first Page's honey fill is no longer saved, so one read and one write of `boxes` are gone). The entry as it stood, verbatim:
  // 'reorg/railSaved.ts': 21,          // 20, then +1 Dec 1: boxFactsOf, one box's facts for Box settings (its pin may be set to show something else than a picture). the rail record's `boxes` map: its shape check, canonical form, merge, the box acts, the picture queue and the round (18, then +2 with pins for Pages and Boards, Nov 30: the once-only first Page's box read and written)
  'reorg/railSaved.ts': 19,          // 21 less 2 (C11, Dec 2): the once-only first Page's box is neither read nor written
  // the Preset cards' small maps (PRESETS-B, Dec 4; T11 added after L49's pair, Fable, Dec 4, 9:17 pm): `boxes` here is the dealt result of a deck run in memory (`made.boxes`)
  // and the drawing's own list of rectangles (`card.boxes`, `shape.boxes`). None of the four reads a stored Board, so there is no tombstone to skip.
  // PARKED (PRESETS-B, Dec 24: the Map's card draws a fixed coast, so the two reads of the deal's lines and boxes for its compass and scale bar are gone). The entry as it stood, verbatim:
  //>'components/CardMap.tsx': 4,
  'components/CardMap.tsx': 2,   // `made.boxes` (the deal in memory) and `shape.boxes` (the drawing's rectangles): neither reads a stored Board
  // her tags' list (TUTOR-B, T3; after L68's pair, Dec 10): `e.boxes` is the stored list itself, taken only to be compared with the one last looked at (a Board that is written gets a new list). It reads
  // no Card, so there is no tombstone to skip; the Cards are read through liveBoxes (store/cardTags.ts). The same reason as storedCardsMark above.
  'store/tagOps.ts': 1,
  // a Source's boxes beside her Paper (TRUST, Dec 25): what she writes in one is put into the Board's OWN stored list, which is written back whole, deleted marks and all; what is shown comes through liveBoxes
  'reorg/backMenu/SourcePane.tsx': 1,   // (Dec 31: it was components/LinkDockReader.tsx's) a write to one box of one source, on its Board
  // STUDIO's Undo (TUTOR-B, Dec 14): the open Board takes away a Card storage has since deleted. `e.boxes` is read raw because the tombstones are exactly what it is looking for (a Card this look held, now stamped deleted or
  // purged in storage); it reads no live Card from it, and the live ones are read through liveBoxes just above.
  'components/board/useBoardTakes.ts': 1,
  // STUDIO's Add to Board (TUTOR-B, Dec 14): a read-modify-write of the Board's own stored list that SPREADS it, so every tombstone and marker already there is carried; the Cards it reads (what is "on this Board", what
  // goes to What's Missing?) all go through liveBoxes.
  'reorg/backMenu/StudioFeedback.tsx': 1,
  // THE TWO PICKERS (PRESETS-B, B2, Dec 22): another Board's places. `b.boxes` is the list the editor hands it, already through liveBoxes (BoardEditor, the Card's facts); no stored entry is read here.
  //> 'store/referenceActs.ts': 1,         // Cite 6 (TRUST, Dec 23): a blank Source Card is added to her Board's OWN stored list, which is written back whole, deleted marks and all; what is counted goes through liveBoxes
  'store/referenceActs.ts': 2,         // and a dropped link's Card beside it (MOBILE-B, Dec 24, addSourceCard): the same write of her Board's OWN stored list, whole; its place is worked out through liveBoxes
  'store/peoplePickers.ts': 1,
  // THE PEOPLE CHART (PRESETS-B, Dec 22): the Board's stored list, for a deleted parent's gap alone ("In the Trash" against "Gone"); every Card it draws comes from the editor's live list.
  'reorg/PeopleChartView.tsx': 1,
  // ADD A PERSON (NOMAD, Dec 27; Fable at L129's join): `.boxes(...)` is the call that makes a new Board's first Cards in memory, before anything of it is written; no stored list is read
  'reorg/world/worldData.ts': 1,
};

const base = await load();
const res0 = await suite(base);
for (const [k, v] of Object.entries(res0)) ok(`${k} (baseline)`, v.pass, v.detail);

// the mutants: each must turn a SPECIFIC check red (and prove it landed)
const MUT = [
  ['liveBoxes forgets connections hang off a hidden card', 'store/boxTombstones.ts', (t) => t.replace("if (b.kind === 'connection' && ((b.connA && hidden.has(b.connA)) || (b.connB && hidden.has(b.connB)))) return false;", ''), ['T1b']],
  ['the save boundary stops carrying hidden boxes', 'store/boxTombstones.ts', (t) => t.replace('return [...kept, ...stashed];', 'return kept;'), ['T2']],
  ['a stale view resurrects a tombstoned card', 'store/boxTombstones.ts', (t) => t.replace('kept.push(c);                                                    // a stale view of a card someone deleted: the tombstone stands', 'kept.push(b);'), ['T3']],
  ['an explicit Undo does not stamp the restored card', 'store/boxTombstones.ts', (t) => t.replace('return { ...rest, updatedAt: now };', 'return { ...rest };'), ['T4']],
  ['a purge marker is no longer final in a merge', 'store/boxTombstones.ts', (t) => t.replace('if (isPurged(s)) { out.push(s); continue; }', ''), ['T9d']],
  // PARKED 2026-12-21 (INK I2b: the winning box now also takes the other's swatches, so the pick has its carry around it). The line as it stood, verbatim:
  // ['the merge ignores the per-box change time', 'store/boxTombstones.ts', (t) => t.replace('out.push(changedAt(s) > changedAt(p) ? s : p);', 'out.push(p);'), ['T9a', 'T9f']],
  ['the merge ignores the per-box change time', 'store/boxTombstones.ts', (t) => t.replace('out.push(changedAt(s) > changedAt(p) ? carryBoxSwatches(s, p) : carryBoxSwatches(p, s));', 'out.push(p);'), ['T9a', 'T9f']],
  ['the sync pull never merges boxes', 'store/persistence/syncApply.ts', (t) => t.split('mergeBoxLists(').join('((a) => a)('), ['T9a', 'T9f']],
  // (Jan 1, 2027: a note that went from several Boards at once is one thing in the Trash, so the line goes on; the mutation empties the list it starts from)
  //> ['the Trash board forgets deleted cards', 'store/persistence/systemBoards.ts', (t) => t.replace("const trashedNow = kind === 'trash' ? getTrashedCards() : [];", 'const trashedNow: ReturnType<typeof getTrashedCards> = [];'), ['T8']],
  ['the Trash board forgets deleted cards', 'store/persistence/systemBoards.ts', (t) => t.replace("trashedNow = (kind === 'trash' ? getTrashedCards() : [])", 'trashedNow = ([] as ReturnType<typeof getTrashedCards>)'), ['T8']],
  ['getBoardsPinning counts a tombstoned pin', 'store/persistence/pins.ts', (t) => t.replace('liveBoxes(e.boxes).some(b => b.kind === \'page-pin\' && b.entryId === entryId))\n    .map(e => ({ id: e.id, title:', '(e.boxes ?? []).some(b => b.kind === \'page-pin\' && b.entryId === entryId))\n    .map(e => ({ id: e.id, title:'), ['T10']],
];
for (const [name, file, fn, expectRed] of MUT) {
  const orig = noCR(fs.readFileSync(path.join(SRC, file), 'utf8'));
  const mutated = fn(orig);
  const landed = mutated !== orig;
  let red = [];
  if (landed) { const mm = await load({ [file]: fn }); const rr = await suite(mm); red = Object.entries(rr).filter(([, v]) => !v.pass).map(([k]) => k); }
  ok(`MUTANT "${name}": the mutation landed and turns ${expectRed.join(' + ')} RED (and only checks that rely on it)`, landed && expectRed.every((k) => red.includes(k)), JSON.stringify({ landed, red }));
}

// T11 - the readers guard
{
  const now = rawReads(SRC);
  const keys = new Set([...Object.keys(now), ...Object.keys(RAW_BASELINE)]);
  const drift = [...keys].filter((k) => (now[k] || 0) !== (RAW_BASELINE[k] || 0)).map((k) => `${k}: now ${now[k] || 0}, accounted ${RAW_BASELINE[k] || 0}`);
  ok('T11: every raw read of a board\'s `.boxes` in src is ACCOUNTED FOR (through liveBoxes, or in this file\'s baseline with its reason) - a new reader fails here until it is one or the other', drift.length === 0, drift.join(' | ') || `${Object.keys(now).length} files`);
  const withNew = rawReads(SRC, { 'store/pageExport.ts': (t) => `${t}\nexport const sneaky = (e: { boxes?: unknown[] }) => e.boxes;\n` });
  const drift2 = Object.keys(withNew).filter((k) => (withNew[k] || 0) !== (RAW_BASELINE[k] || 0));
  ok('T11 (mutant): a NEW raw reader of `.boxes` added to a file turns the guard RED (the mutation landed)', drift2.includes('store/pageExport.ts'), JSON.stringify(drift2));
  // Add scenes: the board's Add writes through a functional append of the NEW cards; putting the raw whole-list write back (`setBoxes(made.boxes)`, what Chat 1 found) must turn the guard RED
  const addFn = 'setBoxes(prev => [...prev, ...kids]);';
  const beSrc = noCR(srcText(SRC, 'components/BoardEditor.tsx'));   // #13 step 10g: the module and its parts, joined
  const withRaw = rawReads(SRC, { 'components/BoardEditor.tsx': (t) => t.replace(addFn, 'setBoxes(made.boxes);') });
  const drift3 = Object.keys(withRaw).filter((k) => (withRaw[k] || 0) !== (RAW_BASELINE[k] || 0));
  ok('T11 (mutant): Add scenes writing the card list raw again (`setBoxes(made.boxes)`) turns the guard RED (the mutation landed)', beSrc.includes(addFn) && drift3.includes('components/BoardEditor.tsx'), JSON.stringify({ hasSite: beSrc.includes(addFn), drift3 }));
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nBOX-TOMBSTONES VERIFY: PASS (${checks.length} checks)` : `\nBOX-TOMBSTONES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
