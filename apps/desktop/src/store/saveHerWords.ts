// Save whatever is waiting, at once, and say whether it all reached storage. For a part of the screen that could not be drawn (components/Boundary.tsx),
// so "Your words are saved." is said only when it is so. It never waits: every step is synchronous, and anything that fails makes the answer false.
import { flushOpenScripts } from '../reorg/search/openScript';
import { flushAllSaying } from './flushRegistry';
import { flushNow } from './persistence';
import { keptNowhereYet } from './persistence/core';
import { isStaleClient } from './staleClient';
import { getStorageFailedCollections } from './storageHealth';

export function saveHerWords(): boolean {
  let done = true;
  try {
    if (!flushAllSaying()) done = false;   // the Pages and Boards with an editor open
    flushOpenScripts();              // a screenplay keeps its own
    flushNow();
  } catch { done = false; }
  return done && !isStaleClient() && !keptNowhereYet() && getStorageFailedCollections().length === 0;
}
