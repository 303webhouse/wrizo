// core.js, the kit in pieces (Fable, Dec 27, 4:31 am): the common core and Today are here; each other world is a file that comes when it is asked for. The same names as cast.js (which brings them all at
// once, for a check or a page that is one file: the app does not import it).
export * from './cast';
import type { Who } from './cast';
/** the worlds this person's things lie in */
export function need(who: Who): string[];
/** is this world here (Today always is) */
export function has(world: string): boolean;
/** brings a world, or a list of them; rejected where its file cannot be fetched, and one may ask again. Twice asked is once fetched */
export function load(world: string | readonly string[]): Promise<unknown>;
