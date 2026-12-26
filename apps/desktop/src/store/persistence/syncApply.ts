import { type BoardBase, BOARD_OWN, canon, clearSyncBases, getBoardBase, getSyncBase, markOf, noteStamp, noteSyncBase, PAGE_OWN, setBoardBase, setSyncBase, stampsOf } from './syncBase';
import { carryPageSettings } from '../carryPageSettings';
import type { Project, StoryPlan, SessionLog, Draft, JournalEntry, Drawer, Box, Stroke } from '../../types';
import { clearProofingLocal } from '../proofing';
import { setTutorDisclosureSeen } from '../tutorDisclosure';
import { clearRailLocal } from '../../reorg/railSavedKey';
import { changedAt, isHiddenSelf, isPurged, mergeBoxLists } from '../boxTombstones';
import { type CollectionName, COLLECTIONS, DIRTY_KEY, KEYS, cache, clone, dirty, flushTimers, isUnflushed, lastRaw, notify, onDisk, onDiskText, persistDirty, scheduleFlush, setPreFlush, forgetDeviceStore } from './core';
import { carryProjectSwatches } from '../carrySwatches';
import { carryProjectKept } from '../carryKept';
import { carryProjectIndex } from '../carryIndex';
import { mergeText } from '../textMerge';
import { dropShared } from '../shareHold';
import { mergeScriptDocs } from '../scriptMerge';
import { announceKeptBoth, noteMerge } from '../mergeNotice';
import { isSignedOutHere } from '../signedOutHere';
import { adoptLegacyScratch } from './drafts';
import { rehomeCopies, sweepCopies } from './copies';
import { announcePurged, purgedToAnnounce } from './purge';
import { wipeAllWaiting, wipeWaitingOf } from '../../mobile/noteQueue';

// --- Sync integration -----------------------------------------------------
// Apply records pulled from the server into the cache (W2). Locally-dirty
// records are skipped — unsynced on-device edits always win — and applied
// records are NOT marked dirty (they came from the server).

export interface RemoteRecords {
  projects?: Project[];
  storyPlans?: StoryPlan[];
  sessions?: SessionLog[];
  drafts?: Draft[];
  journalEntries?: JournalEntry[];
  drawers?: Drawer[];
}

// HER KEPT GOALS (Nomad S4; store/keptSky.ts). The copy of a Page that wins brings the other copy's goals with it; nothing here happens on a Page that keeps none. When a copy that came from elsewhere wins AND
// gains a goal, it must go back: stamped ONE MILLISECOND after the copy it is (the account takes only a newer stamp, and any real edit made elsewhere since is newer still), its words the merge base, as for any
// Page about to be unsynced.
function sendSkyBack(name: CollectionName, page: JournalEntry, from: JournalEntry): void {
  page.updatedAt = new Date(Date.parse(from.updatedAt) + 1).toISOString();
  noteSyncBase(from.id, from.text, from.updatedAt);
  dirty[name].add(from.id);
  persistDirty();
  scheduleFlush(name);
}

function applyCollection<T extends { id: string; updatedAt: string }>(
  name: CollectionName,
  collection: T[],
  remote: T[] | undefined,
  flushAfter = true,
  ignoreDirty = false,
): boolean {
  if (!remote || remote.length === 0) return false;
  let changed = false;
  for (const rec of remote) {
    if (!rec || !rec.id) continue;
    // DELETE FOR GOOD: a record deleted for good elsewhere WINS - the one place a pulled record beats a local unsynced edit (the writer chose
    // to destroy it). The local copy becomes the shell and its dirty flag clears, so the stale edit is never pushed.
    if ((rec as { purgedAt?: string }).purgedAt) {
      const index = collection.findIndex(r => r.id === rec.id);
      const was = index >= 0 ? (collection[index] as unknown as { purgedAt?: string; deletedAt?: string }) : null;
      if (!was || !was.purgedAt) {
        if (index >= 0) collection[index] = clone(rec); else collection.push(clone(rec));
        if (dirty[name].delete(rec.id)) persistDirty();
        if (name === 'journalEntries' && was && !was.deletedAt) purgedToAnnounce.push(rec.id);
        changed = true;
      }
      continue;
    }
    if (!ignoreDirty && dirty[name].has(rec.id)) {
      // local unsynced edit wins - but its BOARD BOXES still merge by per-box change time (BOARD CONTEXT MENU): a newer tombstone / purge from elsewhere must not be undone by a stale local copy of the card
      if (name === 'journalEntries') {
        // HER OWN LAST SEND (Fable, Dec 24): its answer was lost and it comes back as if another's. It is what her copy here grew from: it becomes the base and nothing is merged, or her newer paragraph would stand twice
        const own = rec as unknown as JournalEntry;
        if (stampsOf(rec.id).sent === rec.updatedAt && typeof own.text === 'string') { setSyncBase(rec.id, own.text, rec.updatedAt); setBoardBase(own); continue; }
        const newer = rec.updatedAt > (stampsOf(rec.id).from ?? '');   // (read before the merge below moves it on)
        const idx = collection.findIndex(r => r.id === rec.id);
        if (idx >= 0) {
          const loc = collection[idx] as unknown as JournalEntry, rem = rec as unknown as JournalEntry;
          const met = sinceMet(rec.id);   // (read before the joins below move the base on)
          const board = mergeBoardInto(loc, rem);
          if (board ? board.changed : mergeBoxesInto(loc, loc, rem)) changed = true;
          if (!board && newer && mergePageRest(loc, rem)) changed = true;
          if (mergeRemoteTextInto(loc, rem)) changed = true;
          // their copy is newer and ours has taken it in: ours is stamped after it, or the account would drop what she changed here
          if (newer && !board && !loc.deletedAt && !rem.deletedAt && rem.updatedAt > loc.updatedAt && getBoardBase(loc.id)?.strokes && canon({ ...loc, updatedAt: '' }) !== canon({ ...rem, updatedAt: '' })) {
            loc.updatedAt = new Date(Math.max(Date.now(), Date.parse(rem.updatedAt) + 1)).toISOString();
            changed = true;
          }
          if (board && stampAhead(loc, rem, board.base)) changed = true;
          // the goals unite; the words and who wins them stay as above. The time moves only when this copy already beats the pulled one, so a push already on its way cannot leave the goals behind.
          const sky = carryPageSettings(loc, rem, met);
          if (sky) { loc.pageSettings = sky; if (loc.updatedAt > rem.updatedAt) loc.updatedAt = new Date(Date.parse(loc.updatedAt) + 1).toISOString(); changed = true; }
          noteStamp(rec.id, { from: rec.updatedAt });   // this copy is taken in: what goes next starts from it
        }
      } else if (name === 'projects') {
        // HER SWATCHES (INK I2b): the unsynced copy here stays the winner, and takes the colours the other device made. The time moves only when this copy already beats the pulled one (as the goals' carry above): an OLDER copy keeps its older time, so the account does not take it over a newer title, font or Trash on the other device
        const loc = collection.find(r => r.id === rec.id) as unknown as Project | undefined;
        const swatched = !!loc && carryProjectSwatches(loc, rec as unknown as Project);
        const kept = !!loc && carryProjectKept(loc, rec as unknown as Project);   // "Both Right" (store/carryKept.ts)
        const indexed = !!loc && carryProjectIndex(loc, rec as unknown as Project);   // her Index too (store/carryIndex.ts): each is asked, whatever the first says
        if (loc && (swatched || kept || indexed)) {
          if (loc.updatedAt > rec.updatedAt) loc.updatedAt = new Date(Date.parse(loc.updatedAt) + 1).toISOString();
          changed = true;
        }
      }
      continue;
    }
    const index = collection.findIndex(r => r.id === rec.id);
    if (index < 0) {
      collection.push(clone(rec));
      changed = true;
    } else if (!collection[index].updatedAt || rec.updatedAt > collection[index].updatedAt) {
      const incoming = clone(rec);
      if (name === 'journalEntries') {
        // the newer remote wins the entry; the boxes merge per box, so a local tombstone (or Restore) the server has not seen yet is not lost - and when it survives, the entry is marked unsynced so it travels back
        const loc = collection[index] as unknown as JournalEntry, inc = incoming as unknown as JournalEntry;
        if (loc.pageType === 'board' && (loc.boxes || inc.boxes)) {
          const merged = mergeBoxLists(inc.boxes, loc.boxes);
          if (JSON.stringify(merged) !== JSON.stringify(inc.boxes ?? [])) {
            inc.boxes = merged;
            inc.updatedAt = new Date(Date.parse(rec.updatedAt) + 1).toISOString();   // the account takes only a newer stamp
            noteSyncBase(rec.id, inc.text, rec.updatedAt);
            setBoardBase(rec as unknown as JournalEntry);
            dirty[name].add(rec.id); persistDirty();
          }
        }
        const sky = carryPageSettings(inc, loc);
        if (sky) { inc.pageSettings = sky; sendSkyBack(name, inc, rec as unknown as JournalEntry); }
      }
      if (name === 'projects') {
        // HER SWATCHES (INK I2b): the newer copy wins the Project, and the colours only this device has are not lost: they join it, and it goes back with a newer stamp
        const inc = incoming as unknown as Project;
        const swatched = carryProjectSwatches(inc, collection[index] as unknown as Project);
        const kept = carryProjectKept(inc, collection[index] as unknown as Project);
        const indexed = carryProjectIndex(inc, collection[index] as unknown as Project);
        if (swatched || kept || indexed) {
          inc.updatedAt = new Date(Date.parse(rec.updatedAt) + 1).toISOString();   // the account takes only a newer stamp
          dirty[name].add(rec.id); persistDirty(); scheduleFlush(name);   // written now, as sendSkyBack does: for another window's write flushAfter is false
        }
      }
      collection[index] = incoming;
      changed = true;
    } else if (name === 'journalEntries' && rec.updatedAt === collection[index].updatedAt) {
      // two devices answered the same copy: equal times, the same words, different goals
      const loc = collection[index] as unknown as JournalEntry, rem = rec as unknown as JournalEntry;
      const sky = loc.text === rem.text ? carryPageSettings(loc, rem) : null;
      if (sky) { loc.pageSettings = sky; sendSkyBack(name, loc, rem); changed = true; }
    }
  }
  if (changed && flushAfter) scheduleFlush(name);
  return changed;
}

// #79 - TWO DEVICES, ONE PAGE. A page with an unsynced edit HERE used to ignore the text another device pushed, and the push that followed replaced the server's whole text: the other device's words were lost on both. Now the
// three texts are merged (store/textMerge.ts, the #76 whole-line merge): the BASE is the text this device last synced (persistence/syncBase.ts), MINE the page here, THEIRS the pulled one. The merged page stays dirty and is stamped
// newer than the pulled copy, so the next push carries it and wins at the server; the pulled text becomes the new base, so the same pull merges once. No base kept (evicted, or a page this device never synced): the old rule, this
// device's text wins. A deleted page is never merged. Returns true when the page here changed.
function mergeRemoteTextInto(loc: JournalEntry, rem: JournalEntry, inTrashToo = false): boolean {
  if (typeof loc.text !== 'string' || typeof rem.text !== 'string' || (!inTrashToo && (loc.deletedAt || rem.deletedAt)) || (rem as { purgedAt?: string }).purgedAt) return false;
  if (rem.text === loc.text) return false;
  const base = getSyncBase(loc.id);
  if (base === null || rem.text === base) return false;   // no base: the old rule; the server's text is the one this device started from: every word of it is already here
  // SCRIPT #115: a screenplay's truth is its lines and its text only their rendering, so the lines are what merge
  if (loc.pageType === 'script' && loc.script && rem.script) {
    const s = mergeScriptDocs(base, loc.script, rem.script);
    noteMerge({ at: 'sync-merge-script', base, mine: loc.text, theirs: rem.text, out: s.text });
    setSyncBase(loc.id, rem.text, rem.updatedAt);
    if (s.text === loc.text) return false;
    loc.script = s.doc;
    loc.text = s.text;
    const at = new Date().toISOString();
    loc.updatedAt = at > rem.updatedAt ? at : new Date(Date.parse(rem.updatedAt) + 1).toISOString();
    if (s.kept) announceKeptBoth(loc.id);
    return true;
  }
  const r = mergeText(base, loc.text, rem.text);
  noteMerge({ at: 'sync-merge', base, mine: loc.text, theirs: rem.text, out: r.text });
  setSyncBase(loc.id, rem.text, rem.updatedAt);
  if (r.text === loc.text) return false;
  loc.text = r.text;
  const now = new Date().toISOString();
  loc.updatedAt = now > rem.updatedAt ? now : new Date(Date.parse(rem.updatedAt) + 1).toISOString();
  if (r.kept) announceKeptBoth(loc.id);
  return true;
}

/** Whether a Comment's words are other than at the last meeting, from the Page's kept base; undefined where nothing was kept. */
function sinceMet(id: string): ((mark: string, note: string) => boolean | undefined) | undefined {
  const notes = getBoardBase(id)?.notes;
  return notes ? (mark, note) => (mark in notes ? markOf(note) !== notes[mark] : undefined) : undefined;
}

// WHAT SHE HASN'T TOUCHED HERE IS TAKEN FROM THE ACCOUNT (Fable, Dec 24). A Page with words waiting here kept its whole older self: a drawing, a tag, a link, a setting or a move made on another device was written over.
// The base keeps a mark of each as it stood (syncBase.ts): a thing that still has its mark takes theirs; one she changed stays hers; changed on both sides stays hers. With no marks kept, or either copy in the Trash, nothing here is touched.
function mergePageRest(loc: JournalEntry, rem: JournalEntry): boolean {
  if (loc.pageType === 'board' || rem.pageType === 'board' || loc.deletedAt || rem.deletedAt || (rem as { purgedAt?: string }).purgedAt) return false;
  const base = getBoardBase(loc.id);
  if (!base?.strokes) return false;
  const L = loc as unknown as Record<string, unknown>, R = rem as unknown as Record<string, unknown>;
  let changed = false;
  const take = (into: Record<string, unknown>, from: Record<string, unknown>, k: string, was: string) => {
    if (markOf(into[k]) === markOf(from[k]) || markOf(into[k]) !== was) return;
    if (from[k] === undefined || from[k] === null) delete into[k]; else into[k] = clone(from[k]);
    changed = true;
  };
  for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) if (!PAGE_OWN.has(k)) take(L, R, k, base.fields[k] ?? '');
  // Page settings one setting at a time (the goals and her marks are then united by carryPageSettings, as ever)
  const settings = { ...(loc.pageSettings ?? {}) } as Record<string, unknown>, theirs = (rem.pageSettings ?? {}) as Record<string, unknown>;
  const had = changed;
  changed = false;
  for (const k of new Set([...Object.keys(settings), ...Object.keys(theirs)])) take(settings, theirs, k, base.settings?.[k] ?? '');
  if (changed) loc.pageSettings = settings as unknown as JournalEntry['pageSettings'];
  changed = changed || had;
  // links by id, strokes by what they are: a new one from either side stays, one taken away on either side stays away
  const links = joinBy(loc.pageLinks ?? [], rem.pageLinks ?? [], (l) => l.id, base.links ?? {});
  if (canon(links) !== canon(loc.pageLinks ?? [])) { loc.pageLinks = links; changed = true; }
  const strokes = joinStrokes(loc.strokes ?? [], rem.strokes ?? [], new Set(base.strokes));
  if (canon(strokes) !== canon(loc.strokes ?? [])) { loc.strokes = strokes; changed = true; }
  setBoardBase(rem);   // the pulled copy is the new base: the same pull merges once
  return changed;
}

function joinBy<T>(mine: readonly T[], theirs: readonly T[], id: (x: T) => string, was: Record<string, string>): T[] {
  const byId = new Map(theirs.map((x) => [id(x), x])), held = new Set(mine.map(id));
  const out: T[] = [];
  for (const x of mine) {
    const t = byId.get(id(x)), mark = was[id(x)];
    if (!t) { if (mark !== markOf(x)) out.push(x); continue; }   // taken away there, and untouched here
    out.push(mark === markOf(x) ? clone(t) : x);
  }
  for (const t of theirs) if (!held.has(id(t)) && was[id(t)] !== markOf(t)) out.push(clone(t));
  return out;
}

// a stroke has no id: it is what it is. A rubbing-out is a stroke too and rubs what lies under it, so where both sides drew, the side that rubbed out goes first (Fable): it never takes a line the other has just drawn
function joinStrokes(mine: readonly Stroke[], theirs: readonly Stroke[], was: ReadonlySet<string>): Stroke[] {
  const m = new Set(mine.map(markOf)), t = new Set(theirs.map(markOf));
  // hers keep her own order: a line she re-colored here must not come up over the rubbing that crossed it (Fable, Dec 24)
  const held = mine.filter((s) => !was.has(markOf(s)) || t.has(markOf(s))), there = theirs.filter((s) => !was.has(markOf(s)) && !m.has(markOf(s)));
  const theirsFirst = there.some((s) => s.eraser) && !held.some((s) => s.eraser && !was.has(markOf(s)));
  const cut = theirsFirst ? held.reduce((at, s, i) => (was.has(markOf(s)) ? i + 1 : at), 0) : held.length;   // theirs go in before the lines she drew since
  return [...held.slice(0, cut), ...there, ...held.slice(cut)].map((s) => clone(s));
}

// one Card's words changed on both sides: where one holds the other whole, the longer stays; else both, hers first, theirs under a blank line (Fable, Dec 24)
function bothWords(mine: Box, theirs: Box): Pick<Box, 'text' | 'textMarks'> {
  const a = mine.text ?? '', b = theirs.text ?? '';
  if (a.includes(b)) return { text: a, textMarks: mine.textMarks };
  if (b.includes(a)) return { text: b, textMarks: theirs.textMarks };
  const at = a.length + 2, marks = [...(mine.textMarks ?? []), ...(theirs.textMarks ?? []).map((k) => ({ ...k, start: k.start + at, end: k.end + at }))];
  return { text: `${a}\n\n${b}`, textMarks: marks.length ? marks : undefined };
}

// ONE BOARD, TWO DEVICES. A Board with an unsynced edit HERE used to keep only its own live Cards and its older time: a Card the other device had just made was not taken in, and the push that followed was either refused (hers never
// reached the account) or stored over it (the other device's was lost). Now the two copies merge against the Board's base (boardBase.ts): a Card new over there is taken in, a Card taken off here stays off, a Card or a field only the
// other side changed is theirs, and what both changed is this device's (a newer per-Card time still wins). No base kept: every live Card of both is kept. The Trash, the Journal and the Shelf are filled by the app and keep the old rule, and so
// does a Board either copy has in the Trash (a phone note whose Board was deleted must become a Journal Page, not a Card in the Trash: mobile-board-unit MJ-STALE-GONE). Null: not a Board this applies to.
function mergeBoardInto(loc: JournalEntry, rem: JournalEntry): { changed: boolean; base: BoardBase | null } | null {
  if (loc.pageType !== 'board' || rem.pageType !== 'board' || loc.deletedAt || rem.deletedAt) return null;
  const mine = loc.boxes ?? [], theirs = rem.boxes ?? [];
  if (mine.concat(theirs).some(b => b.kind === 'board-meta' && ['journal', 'trash', 'shelf'].includes(String(b.systemKind)))) return null;
  const base = getBoardBase(loc.id);
  const theirsById = new Map(theirs.map(b => [b.id, b]));
  const primary = mine.map(p => {
    const s = theirsById.get(p.id);
    return s && base && !isPurged(p) && changedAt(s) === changedAt(p) && markOf(p) === base.cards[p.id] ? s : p;
  });
  const merged = mergeBoxLists(primary, theirs);
  // each Card's words go by who changed THEM, whichever copy of the Card won: a move there never drops what she wrote here, and both sides' words are kept
  if (base?.words) {
    const mineById = new Map(mine.map(b => [b.id, b]));
    merged.forEach((card, i) => {
      const p = mineById.get(card.id), s = theirsById.get(card.id), was = base.words![card.id];
      if (!p || !s || was === undefined || isPurged(card) || (p.text ?? '') === (s.text ?? '')) return;
      const hers = markOf(p.text) !== was, other = markOf(s.text) !== was;
      const words = hers && other ? bothWords(p, s) : hers ? { text: p.text, textMarks: p.textMarks } : other ? { text: s.text, textMarks: s.textMarks } : null;
      if (!words || (card.text ?? '') === (words.text ?? '')) return;
      const next = { ...card, ...words, updatedAt: new Date(Math.max(Date.now(), Date.parse(changedAt(card) || '0') + 1)).toISOString() };
      if (next.textMarks === undefined) delete next.textMarks;
      merged[i] = next;
    });
  }
  const held = new Set(merged.map(b => b.id));
  const hasMeta = merged.some(b => b.kind === 'board-meta');
  const pinned = new Set(merged.filter(b => b.kind === 'page-pin' && !isHiddenSelf(b)).map(b => b.entryId));
  for (const s of theirs) {
    if (held.has(s.id) || isHiddenSelf(s)) continue;
    if (base && base.cards[s.id] === markOf(s)) continue;                        // taken off here, outright, and untouched over there
    if ((s.kind === 'board-meta' && hasMeta) || (s.kind === 'page-pin' && s.entryId && pinned.has(s.entryId))) continue;
    merged.push(s);
  }
  let changed = canon(merged) !== canon(mine);
  if (changed) loc.boxes = merged;
  if (rem.updatedAt >= loc.updatedAt) {
    const L = loc as unknown as Record<string, unknown>, R = rem as unknown as Record<string, unknown>;
    for (const k of base ? new Set([...Object.keys(L), ...Object.keys(R)]) : []) {
      if (BOARD_OWN.has(k) || markOf(L[k]) === markOf(R[k]) || markOf(L[k]) !== (base!.fields[k] ?? '')) continue;
      if (R[k] === undefined) delete L[k]; else L[k] = clone(R[k]);
      changed = true;
    }
  }
  setBoardBase(rem);   // the pulled copy is the new base: the same pull merges once
  return { changed, base };
}

// The merged Board is stamped newer than the pulled copy when it holds anything that copy does not, or the account refuses it. Only her words, her Cards and fields SHE changed here count, so an echo of this device's own push is left alone.
function stampAhead(loc: JournalEntry, rem: JournalEntry, base: BoardBase | null): boolean {
  if (loc.updatedAt > rem.updatedAt) return false;
  const L = loc as unknown as Record<string, unknown>, R = rem as unknown as Record<string, unknown>;
  const cards = (e: JournalEntry) => canon((e.boxes ?? []).slice().sort((a, b) => (a.id < b.id ? -1 : 1)));
  const fieldHers = !!base && Object.keys({ ...L, ...R }).some(k => !BOARD_OWN.has(k) && markOf(L[k]) !== markOf(R[k]) && markOf(L[k]) !== (base.fields[k] ?? ''));
  if (loc.text === rem.text && cards(loc) === cards(rem) && !fieldHers) return false;
  const now = new Date().toISOString();
  loc.updatedAt = now > rem.updatedAt ? now : new Date(Date.parse(rem.updatedAt) + 1).toISOString();
  return true;
}

// A board's boxes merge per box (store/boxTombstones.ts mergeBoxLists): `primary` is the side that is winning the entry, `target` takes the merged list. True when the target's list changed. The ONE place syncApply reads two boards' raw boxes
// for a local edit against another copy (a pull, or another window's write): the readers guard (box-tombstones T11) counts these reads.
function mergeBoxesInto(target: JournalEntry, primary: JournalEntry, secondary: JournalEntry): boolean {
  if (primary.pageType !== 'board' || !(primary.boxes || secondary.boxes)) return false;
  const merged = mergeBoxLists(primary.boxes, secondary.boxes);
  if (JSON.stringify(merged) === JSON.stringify(target.boxes ?? [])) return false;
  target.boxes = merged;
  return true;
}

// THE ACCOUNT REFUSED THESE (another write got there first): each stored row is merged in as a pulled one is, and her copy, now grown from it, is stamped newer so the next send is taken.
function grownFrom(rows: JournalEntry[]): void {
  for (const rem of rows) {
    const loc = cache.journalEntries.find((e) => e.id === rem.id);
    if (!loc || !dirty.journalEntries.has(rem.id)) continue;
    // put in the Trash (or taken out) elsewhere after her edit: that stands, and her words go with it
    if (rem.updatedAt > loc.updatedAt && !rem.deletedAt !== !loc.deletedAt) loc.deletedAt = rem.deletedAt;
    if (loc.deletedAt || rem.deletedAt) mergeRemoteTextInto(loc, rem, true);
    if (loc.updatedAt <= rem.updatedAt) loc.updatedAt = new Date(Math.max(Date.now(), Date.parse(rem.updatedAt) + 1)).toISOString();
    noteStamp(rem.id, { from: rem.updatedAt });
  }
  scheduleFlush('journalEntries');
  notify();
}

/** `refused`: these came back because the account would not take ours over them (sync.ts). */
export function applyRemoteRecords(remote: RemoteRecords, refused = false): void {
  let changed = false;
  changed = applyCollection('projects', cache.projects, remote.projects) || changed;
  changed = applyCollection('storyPlans', cache.storyPlans, remote.storyPlans) || changed;
  changed = applyCollection('sessions', cache.sessions, remote.sessions) || changed;
  changed = applyCollection('drafts', cache.drafts, remote.drafts) || changed;
  adoptLegacyScratch();     // the old server row 'scratch' (its owner's) arrives by pull: it belongs under the account's own key
  // Save a Copy: a Page deleted for good elsewhere still knows its home HERE until it is applied, and its copies go by it
  for (const rem of remote.journalEntries ?? []) { const loc = rem.purgedAt ? cache.journalEntries.find((e) => e.id === rem.id) : undefined; if (loc && !loc.purgedAt) rehomeCopies(loc); }
  changed = applyCollection('journalEntries', cache.journalEntries, remote.journalEntries) || changed;
  changed = applyCollection('drawers', cache.drawers, remote.drawers) || changed;
  sweepCopies();
  if (changed) notify();
  announcePurged();
  if (refused) grownFrom(remote.journalEntries ?? []);
}


// #76 PART 1 - REFRESH. Every window of the app on this computer shares one localStorage, and each keeps its own in-memory cache; nothing used to tell a window that another had written. Now the browser's `storage` event does:
// when another window writes a collection, this window takes the records that are NEWER there (the same rules as a pull from the server: a record with an unsaved edit HERE is kept, and its board boxes merge; a clean one is replaced), and
// tells its screens (notify), so an open page with nothing unsaved shows the other window's words at once. It writes nothing back (flushAfter false): the other window already wrote them, and a write here would only echo.
export function applyOtherWindowWrite(name: CollectionName, raw: string | null): void {
  if (!raw || isSignedOutHere()) return;
  let rows: unknown;
  try { rows = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(rows)) return;
  const collection = cache[name] as unknown as { id: string; updatedAt: string }[];
  const mineById = new Map(collection.map((r) => [r.id, r]));
  const mergedHere = name === 'journalEntries' ? mergeUnflushedPages(rows as JournalEntry[], mineById as unknown as Map<string, JournalEntry>) : false;
  // a record with a change of this window's own that is not yet written is a conflict (part 3 keeps both); every other record takes the newer copy, whether or not it has been pushed to the account
  const safe = (rows as { id: string; updatedAt: string }[]).filter((r) => { if (!r || !r.id) return false; const mine = mineById.get(r.id); return !mine || !isUnflushed(name, mine); });
  const changed = applyCollection(name, collection, safe, false, true);
  if (mergedHere) scheduleFlush(name);   // the merged page is this window's change now: it is written, and the other window takes it from the store
  if (changed || mergedHere) { for (const r of safe) { const mine = collection.find((x) => x.id === r.id); if (mine && mine.updatedAt === r.updatedAt) onDisk[name].set(r.id, r.updatedAt); } notify(); }
  announcePurged();
}

// #76 PART 3 - KEEP BOTH, in the store. A PAGE this window has changed and not yet written, which another window has written differently since the two last agreed, is merged: the text from a three-way merge (store/textMerge.ts) of what
// the store held when this window last agreed with it (the base), this window's text and the other window's text. The record is this window's, newer than both, still to be written (and pushed); a board's cards merge by their own times.
function mergeUnflushedPages(rows: JournalEntry[], mineById: Map<string, JournalEntry>): boolean {
  let any = false;
  for (const theirs of rows) {
    if (!theirs || !theirs.id) continue;
    const mine = mineById.get(theirs.id);
    if (!mine || !isUnflushed('journalEntries', mine)) continue;                 // nothing of this window's own to protect
    if (theirs.updatedAt === onDisk.journalEntries.get(theirs.id)) continue;      // the store still holds what this window last agreed with: nobody else has written it
    if (theirs.purgedAt || mine.purgedAt) continue;                              // a page deleted for good elsewhere is applyCollection's rule
    const t = theirs.text ?? '', m = mine.text ?? '';
    const base = onDiskText.get(theirs.id) ?? '';
    const r = mergeText(base, m, t);
    noteMerge({ at: 'store-merge', base, mine: m, theirs: t, out: r.text });
    const stamp = [theirs.updatedAt ?? '', mine.updatedAt ?? '', new Date().toISOString()].sort().pop() as string;
    const winner = (theirs.updatedAt ?? '') > (mine.updatedAt ?? '') ? theirs : mine;
    const out = clone(winner) as JournalEntry;
    // SCRIPT #115: a screenplay's lines merge too; its text is their rendering
    const script = mine.pageType === 'script' && mine.script && theirs.script ? mergeScriptDocs(base, mine.script, theirs.script) : null;
    if (script) out.script = script.doc;
    out.text = script ? script.text : r.text;
    out.updatedAt = stamp;
    mergeBoxesInto(out, mine, theirs);
    const sky = carryPageSettings(out, winner === theirs ? mine : theirs);
    if (sky) out.pageSettings = sky;
    const i = cache.journalEntries.findIndex((x) => x.id === theirs.id);
    if (i < 0) continue;
    cache.journalEntries[i] = out;
    dirty.journalEntries.add(theirs.id);
    persistDirty();
    onDiskText.set(theirs.id, t);                        // the store holds the other window's text: that is the starting point of the next merge
    onDisk.journalEntries.set(theirs.id, theirs.updatedAt);
    if (script ? script.kept : r.kept) announceKeptBoth(theirs.id);
    any = true;
  }
  return any;
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {   // a harness that bundles this module with a bare `window` stand-in has no listeners to add
  setPreFlush(applyOtherWindowWrite);
  window.addEventListener('storage', (e: StorageEvent) => {
    try {
      if (e.storageArea !== window.localStorage) return;
      const name = COLLECTIONS.find((n) => KEYS[n] === e.key);
      if (name) { lastRaw[KEYS[name]] = e.newValue; applyOtherWindowWrite(name, e.newValue); }
    } catch { /* a listener never breaks a write path */ }
  });
}

// Wipe all local data (cache + dirty + localStorage). Used on logout so the
// next account starts from a clean slate and never sees another user's cache.
// `leaving` is the account signing out: the phone's waiting notes of OTHER accounts stay for them (TRUST, piece D). Not known (null): every one goes, as before.
export function resetLocalData(leaving?: string | null): void {
  clearWorkingStore();
  // MOBILE (the companion's waiting notes, src/mobile/noteQueue.ts): a note she wrote and has not sent is hers alone and never survives sign-out
  try { if (leaving) wipeWaitingOf(localStorage, leaving); else wipeAllWaiting(localStorage); } catch { /* storage unavailable: nothing was kept */ }
  void dropShared();   // and anything another app shared into the phone that she has not taken up (store/shareHold.ts)
  notify();
}

// everything of one account that this device works with (not the phone's waiting notes, which are kept per account, and not what is set aside: store/deviceWords.ts)
export function clearWorkingStore(): void {
  forgetDeviceStore();
  (Object.keys(KEYS) as CollectionName[]).forEach(name => {
    (cache[name] as unknown[]).length = 0;
    dirty[name].clear();
    if (flushTimers[name] !== null) {
      clearTimeout(flushTimers[name]!);
      flushTimers[name] = null;
    }
    try {
      localStorage.removeItem(KEYS[name]);
    } catch {
      // ignore
    }
  });
  // The id journal is per-account data too — a logout that left it behind
  // would boot the next account holding the previous one's pending ids.
  try {
    localStorage.removeItem(DIRTY_KEY);
  } catch {
    // ignore
  }

  // #79: the merge bases go with everything else at sign-out
  clearSyncBases();

  // the proofing mirror goes out with everything else at sign-out, through its own store's function; unpushed words on this device go with it [persistence §30]
  clearProofingLocal();
  // her yes to the Tutor's first-ask line is hers alone: the next writer on this computer is asked (TRUST, Dec 4; components/TutorAgree.tsx)
  setTutorDisclosureSeen(false);
  // the reorg's rail (pins, boxes, the list-or-boxes switch) and any picture not yet uploaded go too: they are this account's
  clearRailLocal();
}
