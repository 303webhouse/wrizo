// WHAT A WINNING COPY OF A PAGE KEEPS FROM THE OTHER (POLISH, Dec 19): the kept goals (keptSky.ts) and a Section's own choices (ownKeys.ts) merge at the same five places, so the two carries run as one.
// Returns the settings blob the winner should hold, or null when neither carry has anything to write.
import { carryPageKept } from './carryKept';
import { carrySky } from './keptSky';
import { carryOwn } from './ownKeys';
import { carryMarks } from './carryMarks';
import { carryBuilds } from './carryBuilds';
import { carryTrack } from './track';
import type { Since } from './marks';

// A third carry joins them (INK, Dec 23; Marks tip 0): her marks, by id (store/carryMarks.ts). It runs on what the other two leave, so the one blob that comes back holds all three.
export function carryPageSettings<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null; text?: string | null }, other: { pageSettings?: S | null }, since?: Since): S | null {
  const sky = carrySky(winner, other);
  const own = carryOwn(sky ? { ...winner, pageSettings: sky } : winner, other);
  const left = own ?? sky;
  const marks = carryMarks(left ? { ...winner, pageSettings: left } : winner, other, undefined, since);
  const soFar = marks ?? left;
  const pairs = carryPageKept(soFar ? { ...winner, pageSettings: soFar } : winner, other) ?? soFar;   // "Both Right" on a Page that stands alone
  // A fourth (TRUST, Dec 24): a Section from her world, press by press (store/carryBuilds.ts)
  const builds = carryBuilds(pairs ? { ...winner, pageSettings: pairs } : winner, other) ?? pairs;
  // A fifth (TRUST, Dec 24): Track Changes' kept copy, the newer press (store/track.ts)
  return carryTrack(builds ? { ...winner, pageSettings: builds } : winner, other) ?? builds;
}
