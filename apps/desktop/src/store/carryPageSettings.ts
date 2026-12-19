// WHAT A WINNING COPY OF A PAGE KEEPS FROM THE OTHER (POLISH, Dec 19): the kept goals (keptSky.ts) and a Section's own choices (ownKeys.ts) merge at the same five places, so the two carries run as one.
// Returns the settings blob the winner should hold, or null when neither carry has anything to write.
import { carrySky } from './keptSky';
import { carryOwn } from './ownKeys';

export function carryPageSettings<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  const sky = carrySky(winner, other);
  const own = carryOwn(sky ? { ...winner, pageSettings: sky } : winner, other);
  return own ?? sky;
}
