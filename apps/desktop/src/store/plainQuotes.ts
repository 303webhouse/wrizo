// A QUOTE IS A QUOTE, CURLED OR NOT (Fable, Dec 26). A draft brought in from Word says “don’t” with a curled mark, her keyboard has a straight one, and every search went by the letter: "don't" found nothing in it. PURE. One character for one,
// so every offset stays true; and only where the word she looks for holds a quote, so an ordinary search costs what it did.
const QUOTE = /['"\u2018\u2019\u201B\u201C\u201D\u201F]/;
/** How a list of the app's own names is searched: case and apostrophes aside, so "heros journey" and "hero's", with either mark, find "The Hero’s Journey" (Fable, Dec 26). */
export const nameRead = (s: string): string => s.toLowerCase().replace(/['’‘]/g, '');
export const plainQuotes = (s: string): string => s.replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D\u201F]/g, '"');
/** How a text is read for the word she looks for: upper and lower case alike, and a quote of hers finds either kind. */
export const readFor = (q: string): ((s: string) => string) => (QUOTE.test(q) ? (s) => plainQuotes(s.toLowerCase()) : (s) => s.toLowerCase());
/** Is what stands there still the word she looked for? */
export const sameWord = (found: string, q: string): boolean => { const read = readFor(q); return read(found) === read(q); };
