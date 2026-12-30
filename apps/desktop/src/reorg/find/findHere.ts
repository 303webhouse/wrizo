// WHETHER A TOOL OPENS FROM WHERE SHE IS (TRUST; piece J; Fable, Dec 25, 2:23 and 3:47 am: "only what can be opened from where she is", and no press that does nothing). findTools.ts says what each needs.
// A room with no menus of its own (the Notes home, the World, a person's room, Trash, Shelf) offers only the tools the rail or the whole app opens.
import { getSystemKind } from '../../store/persistence';
import { namedKindOf } from '../../store/boardKind';
import { goesOut } from '../../store/boardGoesOut';
import type { JournalEntry } from '../../types';
import type { FindTool } from './findTools';
import { besideFits } from '../split/splitStore';

/** `world`: her Page's Project has a World (reorg/world/worldData.ts; the caller asks, since it reads the lexicon). `type`: her Page's own type (reorg/styleHold.ts typeOfPage; the caller asks). */
export function opensHere(x: Pick<FindTool, 'id' | 'needs'>, e: JournalEntry | null, world = false, type: string | null = null): boolean {
  if (x.id === 'worldbeside' && !besideFits()) return false;   // no room for two: the door is not offered
  if (!x.needs) return true;
  if (!e || getSystemKind(e)) return false;
  const on = e.pageType === 'board' ? (namedKindOf(e) === 'map' ? 'map' : 'board') : e.pageType === 'script' ? 'script' : 'prose';
  if (x.needs === 'styled') return on === 'prose' && (type === 'paper' || type === 'article');   // (as styleHold.ts hasStyleTab)
  if (x.needs === 'paper') return on === 'prose' && type === 'paper';
  if (x.needs === 'world') return world && (on === 'prose' || on === 'script');
  if (x.needs === 'menu') return true;   // a Page or a Board: each has its right menu
  if (x.needs === 'board') return on === 'board' || on === 'map';
  if (x.needs === 'out') return on === 'prose' || on === 'script' || goesOut(e);   // a Board goes out only where it holds a Sheet or keeps a Face
  return x.needs === 'page' || x.needs === 'names' ? on === 'prose' || on === 'script' : x.needs === on;
}
