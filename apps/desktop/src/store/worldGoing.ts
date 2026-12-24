import { getJournalEntry } from './persistence';
import { buildsWorld, worldCast } from './worldSections';

// WHAT COMES FROM HER WORLD INTO WHAT GOES OUT (SCRIPT, tip 7; Fable, Dec 24: world-sections-build-brief-dec23.md, section 3, picture 12). Before You Export says it in one line and a press opens What Shows.
// It reads; it writes nothing. Only the Sections going out count, and only they say who is here. A Section she took over (Edit It Yourself) holds words of her own, so nothing of it comes from her world.
export interface WorldGoing {
  people: number;
  /** of those, the ones whose Card has changed under words she let in */
  changed: number;
  /** the Section a press goes to: the first with a changed Card, else the first */
  section: string;
}

/** `parts` as Before You Export reads them, `off` the ones ticked out. A Doc of one Part has no ticks: it always goes out. */
export function worldGoing(parts: readonly { id: string }[], off: ReadonlySet<string>): WorldGoing | null {
  const ids = (parts.length > 1 ? parts.filter((p) => !off.has(p.id)) : parts).map((p) => p.id);
  const people = new Set<string>(), changed = new Set<string>();
  let first: string | null = null, toChanged: string | null = null;
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!e || !buildsWorld(e)) continue;
    const listed = worldCast(e, ids).filter((r) => r.on);
    if (!listed.length) continue;   // nothing to show: the Section does not go out
    first ??= id;
    for (const r of listed) {
      people.add(r.card);
      if (r.changed.length) { changed.add(r.card); toChanged ??= id; }
    }
  }
  return first ? { people: people.size, changed: changed.size, section: toChanged ?? first } : null;
}
