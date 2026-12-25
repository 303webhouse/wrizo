// WHETHER WHAT SHE IS BRINGING IN FITS (EXPORT; Fable, Dec 24, 5:32 pm). Since her work moved into the browser's large store, the small one holds little and says nothing about the room. So the browser is asked
// what room there is; where her work is still in the small store, or the browser does not answer, it is measured as before, against the figure the app warns by.
import { onIndexedDb } from './persistence/core';
import { STORAGE_ASSUMED_QUOTA_BYTES } from './storageHealth';

export async function roomForBytes(bytes: number): Promise<boolean> {
  if (onIndexedDb()) {
    try {
      const r = await navigator.storage?.estimate?.();
      if (r?.quota) return (r.usage ?? 0) + bytes < r.quota * 0.9;
    } catch { /* it does not answer: measured as before */ }
  }
  let chars = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i) ?? ''; chars += k.length + (localStorage.getItem(k)?.length ?? 0); }
  } catch { return true; }
  return chars * 2 + bytes < STORAGE_ASSUMED_QUOTA_BYTES * 0.9;
}
