// "Press one and the page goes to it" (TRUST, Dec 22; the Footnotes fold): the Section's editor is told which note to show. One note, held a few seconds, so a Section not yet open takes it when it mounts
// (the same shape as partFocus.ts and the scenes' jump in search/openScript.ts).
const LIFE_MS = 4000;
let want: { id: string; label: string; at: number } | null = null;
const heard = new Set<() => void>();
export function wantNote(id: string, label: string): void { want = { id, label, at: Date.now() }; heard.forEach((h) => h()); }
export function takeNote(id: string): string | null {
  if (!want || want.id !== id) return null;
  const label = Date.now() - want.at < LIFE_MS ? want.label : null;
  want = null;
  return label;
}
export function onWantNote(h: () => void): () => void { heard.add(h); return () => { heard.delete(h); }; }
