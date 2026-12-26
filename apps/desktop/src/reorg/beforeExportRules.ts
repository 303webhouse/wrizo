// BEFORE YOU EXPORT, THE RULES (reorg-plan-v2, INK queue item 4; the stage menus, F4, Nick's ruling Nov 20: "the Wrizors' list"). PURE: no store, no DOM; the Back menu's tab (BeforeExport.tsx) feeds it what the
// publishing sheet shows and draws the answer. It reads, it never writes.
//   BLOCKS the export (only what makes it impossible): no Part ticked to go out. (The second block in the list, "for Send to Read: not signed in, or no connection", waits for Read: there is no Send to Read.)
//   ANNOUNCES, and never blocks (each line a count she can press to jump to it): the Parts with no words, ticked or not (Fable, Dec 26, 10:28 am: those with nothing in them stay home until she ticks them, and the line stays).
// NOT BUILT, because the data they need does not exist yet (each waits on a ruling, none is faked here):
//   - possible grammar or spelling issues left: the page's check is the browser's own and no count of it can be read back;
// BUILT since (Nov 21, train E live): Plan rows never attached to a Part, a count the caller reads off FIX's partOfRow (the open page's own Plan rows with no Part), announced BEFORE the empty Parts (the stage menus' order), never a block.
//   - quotations with no source filled in: a quotation ("> ") has no place to hold a source (citations are a later bet);
// BUILT since: the assets she chose to attach (item 5b, A4) are a reminder of what is going out, a count beside the notes; they never block and never announce a problem.
// A line is added here when its data lands: `notes` is a list, in the stage menus' order, for that.

/** One Part as the publishing sheet draws it: the facts this reads. */
export interface BxPart { id: string; n: number; heading: string; empty: boolean; level?: number; bare?: boolean; builds?: boolean }

// A SECTION WITH NOTHING IN IT STAYS HOME UNLESS SHE TICKS IT (Fable, Dec 26, 10:28 am). `empty`: no words, no drawing, no figure, and nothing that builds itself (reorg/publishing.ts). One with nothing of its own
// that stands over a written one is its heading and goes with it; a bare one prints no name, so it heads nothing. A Title Page of a named Doc builds itself from that name (`builds`): it has no words of hers and
// goes all the same, on its own sheet, as the count has it. A Doc of one Section has no ticks: it always goes.
export interface HomePart { id: string; level?: number; empty: boolean; bare?: boolean; builds?: boolean }

/** The ones with nothing in them, in any Doc, of one Section too (This Project lists such a Page unticked). */
export function nothingIn(parts: readonly HomePart[]): string[] {
  return parts.filter((p, i) => {
    let written = false;
    for (let j = i + 1; j < parts.length && (parts[j]!.level ?? 0) > (p.level ?? 0); j += 1) written = written || !parts[j]!.empty;
    return !(!p.empty || p.builds || (!p.bare && written));
  }).map((p) => p.id);
}

/** The Sections a window leaves unticked as it opens. */
export function stayHome(parts: readonly HomePart[]): string[] {
  if (parts.length < 2) return [];
  return nothingIn(parts);
}

export type BxBlock = { kind: 'noneTicked' };
export type BxNote = { kind: 'planRows'; count: number } | { kind: 'emptyParts'; count: number; partIds: string[] };
export interface BxResult { blocked: boolean; blocks: BxBlock[]; notes: BxNote[]; /** the assets she ticked to attach (a reminder, never a problem) */ attached: number }

/** `off` is the set of Parts ticked OUT. A Doc of one Part has no ticks (it always goes out); a Doc of none has nothing to block. */
export function beforeExport(parts: readonly BxPart[], off: ReadonlySet<string>, attached = 0, unattached = 0): BxResult {
  const many = parts.length > 1;
  const going = many ? parts.filter((p) => !off.has(p.id)) : parts.slice();
  const blocks: BxBlock[] = [];
  if (parts.length > 1 && going.length === 0) blocks.push({ kind: 'noneTicked' });
  const notes: BxNote[] = [];
  // the Plan's rows with no Part (the caller counted them): a whole number, announced when there is one, before the empty Parts
  const rows = Number.isFinite(unattached) ? Math.max(0, Math.trunc(unattached)) : 0;
  if (rows > 0) notes.push({ kind: 'planRows', count: rows });
  // every Part with no words, ticked or not: the very rows that say No Words (a heading over written ones and a Title Page that prints her name are not among them; Fable, Dec 26); none while nothing at all is ticked
  const bare = new Set(nothingIn(parts));
  const empties = blocks.length > 0 ? [] : parts.filter((p) => bare.has(p.id));
  if (empties.length > 0) notes.push({ kind: 'emptyParts', count: empties.length, partIds: empties.map((p) => p.id) });
  const blocked = blocks.length > 0;
  return { blocked, blocks, notes, attached: blocks.length > 0 ? 0 : Math.max(0, Math.trunc(attached)) };
}
