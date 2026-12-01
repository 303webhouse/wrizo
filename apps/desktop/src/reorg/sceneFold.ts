// SCRIPT batch 3, item 14: which Sections' scenes she has opened, remembered on this device (the Wrizors' rule for lists, as the Sources groups keep theirs:
// closed unless she opened it before). View state only, nothing of hers: a blocked or cleared store just leaves the lists as they first come.
const KEY = 'wrizo-scenes-open';

export function openedScenes(): Set<string> {
  try {
    const kept: unknown = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return new Set(Array.isArray(kept) ? kept.filter((x): x is string => typeof x === 'string') : []);
  } catch { return new Set(); }
}

export function rememberScenes(sectionId: string, open: boolean): void {
  try {
    const kept = openedScenes();
    if (open) kept.add(sectionId); else kept.delete(sectionId);
    window.localStorage.setItem(KEY, JSON.stringify([...kept]));
  } catch { /* blocked: the next visit shows the lists as they first come */ }
}
