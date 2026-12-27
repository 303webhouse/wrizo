// The name a title page offers (Fable, Dec 27, 3:10 am): a title typed all in capitals would shout in every list of hers, so it is offered as a title has its capitals
// ("The Low Water Wall"). One word stays as typed, and so do the letters of a name (NATO, UFO, VIII). She can change it in the field in any case.

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'nor', 'of', 'on', 'or', 'the', 'to', 'with']);
const NAMES_OF_LETTERS = new Set(['CIA', 'DNA', 'FBI', 'NASA', 'NATO', 'SOS', 'UFO', 'USA']);   // (those with a vowel; without one a word is known to be letters)
const SHORT_FOR = new Set(['BLVD', 'CAPT', 'CPL', 'DR', 'FT', 'JR', 'LT', 'LTD', 'MR', 'MRS', 'MS', 'MT', 'PVT', 'RD', 'SGT', 'SR', 'ST']);   // (short words, not letters)

const asLetters = (w: string): boolean => {
  const bare = w.replace(/[^\p{L}\p{N}]/gu, '');
  if (/(?:\p{L}\.){2}/u.test(w) || NAMES_OF_LETTERS.has(bare)) return true;
  if (/\p{N}/u.test(bare)) return !/^\d+(ST|ND|RD|TH)$/.test(bare);   // (39TH is "39th"; B52 and 3D stay)
  return /^[IVX]{2,}$/.test(bare) || (/^[B-DF-HJ-NP-TV-XZ]+$/.test(bare) && !SHORT_FOR.has(bare));
};

// the first letter, past a quote or a bracket; each part of a hyphened word; O'Brien and D'Artagnan
const capital = (low: string): string => low
  .replace(/^[^\p{L}\p{N}]*\p{L}|[-/([“"]\p{L}/gu, (m) => m.toUpperCase())
  .replace(/^([^\p{L}]*[ODL]['’])(\p{L})/u, (_m, a: string, b: string) => a + b.toUpperCase());

/** The name to offer for a title page's title; `file` is the file's own name without its ending. */
export function titleAsName(head: string, file: string): string {
  if (head !== head.toUpperCase() || head === head.toLowerCase()) return head;   // she typed it with small letters (or it has no letters at all)
  // capitals that only say the file's name keep the file's own, as our own .fdx's title page does
  if (head.toLowerCase() === file.toLowerCase() && file !== file.toUpperCase() && file !== file.toLowerCase()) return file;
  const words = head.split(' ');
  if (words.length < 2) return head;
  return words.map((w, i) => {
    if (asLetters(w)) return w;
    const low = w.toLowerCase();
    const inside = i > 0 && i < words.length - 1 && !/[:!?—–-]$/.test(words[i - 1]);
    return inside && SMALL.has(low.replace(/[,;.]+$/, '')) ? low : capital(low);
  }).join(' ');
}
