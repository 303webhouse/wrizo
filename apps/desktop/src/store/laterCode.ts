// CODE THAT WAITS IN ITS OWN FILE UNTIL IT IS USED (Fable, Dec 26: the first file everyone loads had passed its 1000 KB). components/later.tsx does this for a part of the screen; this is the same for code that
// draws nothing: the writers of her Word and PDF files. The rules are the same: it comes by itself once the page is up and quiet, in its place in the line; the first use of it waits for it; a use that could not
// have it says so in that act's own words and may be pressed again; and a release that has moved on tells her so.

/** Every part that waits, with its place in the line: the most used is fetched first (components/later.tsx, comeByThemselves). */
export const waiting: { rank: number; come: () => Promise<unknown> }[] = [];

/** What is done when a part could not come (components/later.tsx sets it: is this an old release?). */
export const missed: { tell: () => Promise<void> } = { tell: () => Promise.resolve() };

/** Read with the first use of it, or ahead of time. A read that failed is tried again at the next use. */
export function laterCode<T>(rank: number, load: () => Promise<T>): () => Promise<T> {
  let coming: Promise<T> | null = null;
  const come = (): Promise<T> => (coming ??= load().catch(async (e: unknown) => { coming = null; await missed.tell(); throw e; }));
  waiting.push({ rank, come });
  return come;
}
