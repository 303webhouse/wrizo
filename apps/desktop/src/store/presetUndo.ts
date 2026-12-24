import type { Box } from '../types';
import { liveBoxes, tombstone } from './boxTombstones';

// ONE UNDO FOR A PRESET'S PRESS (PRESETS-B; Fable, Dec 24, 6:14 am: "take back what the press brought, the kind and its Card, unless she has written in it since"). Pure. For the presets that add kinds of
// Card: People and Houses, Places, Rules, Canon, Factions. Where the press brought nothing of hers to lose, the Card goes to the Trash's mark (as any removed Card does) and the kinds it added are taken out
// (a connection is never marked: store/persistence/boards.ts). A kind the press only added a line to gets its former self back.

/** what she would have written: words, lines, the Card's kind, a kind's own name and lines. A Card moved or grown is not written in */
const content = (b: Box): string => JSON.stringify([b.text ?? '', b.fields ?? null, b.cardKind ?? null, b.cardKindDef ?? null]);

export function pressBack(before: readonly Box[], after: readonly Box[]): (now: Box[], at: string) => Box[] {
  const was = new Map(before.map((b) => [b.id, b]));
  const brought = after.filter((b) => was.get(b.id) !== b);   // new, or changed, by the press
  const ids = new Set(brought.map((b) => b.id));
  const kinds = new Set(brought.flatMap((b) => (b.cardKindDef && !was.has(b.id) ? [b.cardKindDef.id] : [])));
  return (now, at) => {
    const here = new Map(now.map((b) => [b.id, b]));
    const written = brought.some((b) => { const c = here.get(b.id); return !!c && content(c) !== content(b); })
      || liveBoxes(now).some((b) => !ids.has(b.id) && !!b.cardKind && kinds.has(b.cardKind));   // another Card of hers has taken a kind it added
    if (written) return now;
    return now.flatMap((b) => {
      if (!ids.has(b.id)) return [b];
      const old = was.get(b.id);
      if (old) return [{ ...old, updatedAt: at }];
      return b.kind === 'connection' ? [] : [tombstone(b, at)];
    });
  };
}
