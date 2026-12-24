// WHAT COMES IN FROM OUTSIDE (Fable, Dec 24, 1:06 am: "a link dropped or pasted on a Board or into Sources becomes a Card (its address, and its title if the drop carries one; the app fetches nothing); a picture as
// today, and into Sources too; words from outside are refused there as on a Page"). One drag or paste, read once: a web address, picture files, another file, or words. Nothing is fetched, and nothing of it is
// kept or sent here. A drag or a copy of Wrizo's own kinds is not looked at.

export interface OutsideLink { url: string; title: string }
export interface Outside { link: OutsideLink | null; words: boolean; pictures: File[]; other: boolean }
interface Carried { types: ArrayLike<string>; getData(kind: string): string; files: ArrayLike<File> }

const OWN = /^(text\/(x-)?wrizo-|application\/x-(wrizo|wz))/;
const TITLE_MAX = 200;
const CARRIES = ['Files', 'text/uri-list', 'text/x-moz-url', 'text/plain'];

/** Whether a drag over a spot may be one of these: its kinds are all a drag shows before the drop. */
export const outsideDrag = (types: ArrayLike<string>): boolean => {
  const all = Array.from(types);
  return !all.some((k) => OWN.test(k)) && CARRIES.some((k) => all.includes(k));
};

/** A web address standing alone, or null. */
const webAddress = (s: string): string | null => {
  const t = s.trim();
  return /^https?:\/\/[^\s]+$/i.test(t) ? t : null;
};

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: ' ' };
const codePoint = (n: number, else_: string): string => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : else_);
const plain = (html: string): string => html
  .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<[^>]*>/g, '')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e: string) => (e[0] !== '#' ? NAMED[e.toLowerCase()] ?? whole : codePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10), whole)));
const cut = (s: string): string => s.replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX).trim();

function linkOf(data: Carried, types: string[]): OutsideLink | null {
  const read = (kind: string): string => (types.includes(kind) ? data.getData(kind) : '');
  const moz = read('text/x-moz-url').split(/\r?\n/);
  const listed = read('text/uri-list').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  const url = webAddress(moz[0] ?? '') ?? (listed.length ? listed.map(webAddress).find((u) => u !== null) ?? null : webAddress(read('text/plain')));
  if (!url) return null;
  let title = webAddress(moz[0] ?? '') === url ? cut(moz[1] ?? '') : '';
  if (!title) title = cut(plain(/<a\b[^>]*\bhref\s*=[^>]*>([\s\S]*?)<\/a>/i.exec(read('text/html'))?.[1] ?? ''));
  return { url, title: title === url ? '' : title };
}

/** A drop or a paste, read. Null where there is nothing of ours to do: nothing carried, or Wrizo's own. A paste that carries words beside a file is words (a copied table comes so). */
export function readOutside(data: Carried | null | undefined, how: 'drop' | 'paste' = 'drop'): Outside | null {
  if (!data) return null;
  const types = Array.from(data.types);
  if (!types.length || types.some((k) => OWN.test(k))) return null;
  const files = Array.from(data.files);
  if (files.length && !(how === 'paste' && types.includes('text/plain'))) {
    const pictures = files.filter((f) => f.type.startsWith('image/'));
    return { link: null, words: false, pictures, other: pictures.length < files.length };
  }
  const link = linkOf(data, types);
  const words = !link && ['text/plain', 'text/html', 'text/uri-list'].some((k) => types.includes(k) && data.getData(k).trim() !== '');
  return link || words ? { link, words, pictures: [], other: false } : null;
}

// A DRAG THAT BEGAN IN WRIZO IS HER OWN: words she drags from her own page are not words from outside.
let ownDrag = false;
let watching = false;
export function watchOwnDrags(): void {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  document.addEventListener('dragstart', () => { ownDrag = true; });
  for (const kind of ['dragend', 'drop']) document.addEventListener(kind, () => { ownDrag = false; });
}
export const ownDragNow = (): boolean => ownDrag;
