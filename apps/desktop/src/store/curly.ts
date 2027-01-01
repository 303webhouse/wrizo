// CURLY QUOTES AS SHE TYPES (Fable, Dec 26; Nick's yes, 11:56 am, with no switch: one Ctrl+Z gives the straight mark back). Pure: what the character just typed turns curly, and nothing else of hers.
//   A double or single quote opens at the start of a line, after a space, an opening bracket, a dash or another opening quote; else it closes. Marks of format are looked past.
//   An apostrophe is ’: in don't (it closes anyway), before a digit ('90s) and in 'em, 'tis, 'twas, 'til, 'cause, 'n' (mended when the next character tells).
//   In code, in a web or mail address and in a tag the mark stays as typed.

// TEST-ONLY PIN: window.__wrizoStraightPin (scripts/runtime-verify.mjs, unless WS_CURLY=1) keeps her marks as typed for every check written before quotes curled.
export const curls = (): boolean => !(typeof window !== 'undefined' && (window as unknown as { __wrizoStraightPin?: boolean }).__wrizoStraightPin === true);

const OPENERS = /[\s([{<\-–—“‘«]/;
const WORDLIKE = /[\p{L}\p{N}’‘']/u;
// the clipped words of speech that begin with an apostrophe (Fable, Dec 26, 12:09). Whole words only; none that begins an ordinary sentence ('er, 'ow, 'and, 'is, 'round)
const SHORT = /‘(em|tis|twas|til|cause|n|twere|twould|twixt|tisn’t|twasn’t|cos|coz|cuz|bout|neath|nuff|fraid|gainst|pon|spose|scuse|im|ave|ello|ead|ouse|ome|alf|e)$/i;
const DASH = /[-–—]/;
const FONT_CLOSE = /\]\{\.font-[a-z0-9]+(?:-[a-z0-9]+)*\}$/;

/** The character she sees before `at`: the marks of format (bold, italic, underline, a struck run, superscript, a font's own brackets) are looked past; a mark she escaped is hers. */
function seenBefore(text: string, at: number): string {
  let head = text.slice(Math.max(0, at - 120), at);
  for (;;) {
    const close = FONT_CLOSE.exec(head);
    if (close) { head = head.slice(0, -close[0].length); continue; }
    const c = head[head.length - 1];
    if (c && '*_~^['.includes(c) && head[head.length - 2] !== '\\') { head = head.slice(0, -1); continue; }
    return c ?? '';
  }
}

/** Whether a mark at `at` stands where nothing is curled: a fenced or inline code, a web or mail address, a tag. */
export function leftAsTyped(text: string, at: number): boolean {
  const lineStart = text.lastIndexOf('\n', at - 1) + 1, line = text.slice(lineStart, at);
  if ((line.match(/`/g)?.length ?? 0) % 2 === 1 || line.startsWith('```')) return true;
  // a fenced block: an odd count of fence lines above this one
  let fences = 0;
  for (let i = text.indexOf('```'); i >= 0 && i < lineStart; i = text.indexOf('```', i + 3)) if (i === 0 || text[i - 1] === '\n') fences += 1;
  if (fences % 2 === 1) return true;
  const token = /\S*$/.exec(line)![0];
  return token.includes('://') || /^www\./i.test(token) || token.includes('@') || /^\\?#[^#\s]/.test(token);   // (at a line's start the # has the unseen \ before it)
}

/** Two or three hyphens right before a closing mark she just typed are the em dash ("But I--" closed): the text and how many characters it lost; null where there are none. */
export function dashBefore(text: string, at: number): { text: string; cut: number } | null {
  if (text[at] !== '”' && text[at] !== '’') return null;
  const m = /(?<=\p{L}|[,.!?])-{2,3}$/u.exec(text.slice(0, at));
  return m ? { text: `${text.slice(0, at - m[0].length)}—${text.slice(at)}`, cut: m[0].length - 1 } : null;
}

/** Every straight mark of a text written before (or brought in), curled by the same rules: line by line, so a long Page costs what its length does. Only straight marks change, one character each. */
export function curlAll(text: string): Array<{ start: number; removed: 1; added: string }> {
  const out: Array<{ start: number; removed: 1; added: string }> = [];
  let fenced = false, at = 0;
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    else if (!fenced && /["']/.test(line)) {
      let t = '';
      for (const c of line) { t += c; t = curlTyped(t, t.length - 1) ?? t; }
      t = curlTyped(`${t}\n`, t.length)?.slice(0, -1) ?? t;   // a short word that ends the line ('em) still has its end
      for (let i = 0; i < line.length; i += 1) if ((line[i] === '"' || line[i] === "'") && t[i] !== line[i]) out.push({ start: at + i, removed: 1, added: t[i] });
    }
    at += line.length + 1;
  }
  return out;
}

/** A text with every curled mark read as the straight one: what compares her words must not see a change where only a mark curled. The same length, so every place stays. */
export const unCurl = (s: string): string => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

const put = (text: string, at: number, mark: string): string => text.slice(0, at) + mark + text.slice(at + 1);

/**
 * The text after the character she just typed at `at` has had its say: a straight quote there turns curly; a digit or the end of a short word turns the opening mark before it into an
 * apostrophe. Null where nothing changes. The result is as long as `text`: no caret moves.
 */
export function curlTyped(text: string, at: number): string | null {
  if (at < 0 || at >= text.length) return null;
  const c = text[at];
  if (c === '"' || c === "'") {
    if (leftAsTyped(text, at)) return null;
    const before = seenBefore(text, at);
    let opens = before === '' || OPENERS.test(before);
    // after a dash, look back: it closes where this paragraph has a mark of its kind still open ("But I—" ends her speech); an apostrophe inside a word closes nothing
    if (opens && DASH.test(before)) {
      const line = text.slice(text.lastIndexOf('\n', at - 1) + 1, at), count = (re: RegExp) => line.match(re)?.length ?? 0;
      opens = c === '"' ? count(/“/g) <= count(/”/g) : count(/‘/g) <= count(/(?<=\S)’(?!\p{L})/gu);
    }
    let out = put(text, at, c === '"' ? (opens ? '“' : '”') : (opens ? '‘' : '’'));
    // 'n' — the second mark tells what the first was
    if (c === "'" && text.slice(Math.max(0, at - 2), at).toLowerCase() === '‘n' && !WORDLIKE.test(seenBefore(text, at - 2))) out = put(out, at - 2, '’');
    return out;
  }
  // an address is known only at its @: what curled in the word she is typing goes straight again
  if (c === '@') {
    const from = at - /\S*$/.exec(text.slice(0, at))![0].length, was = text.slice(from, at), now = unCurl(was);
    return now === was ? null : text.slice(0, from) + now + text.slice(at);
  }
  // a digit straight after an opening single mark: the years ('90s)
  if (/\p{N}/u.test(c)) return text[at - 1] === '‘' ? put(text, at - 1, '’') : null;
  // the end of a word: 'em, 'tis, 'twas, 'til, 'cause, 'n
  if (!WORDLIKE.test(c)) {
    const m = SHORT.exec(text.slice(Math.max(0, at - 10), at));
    if (m && !WORDLIKE.test(seenBefore(text, at - m[0].length))) return put(text, at - m[0].length, '’');
  }
  return null;
}
