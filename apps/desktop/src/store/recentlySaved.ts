// "RECENTLY SAVED" (TUTOR-B, B3 part 2; Fable, Dec 2, 11:14 pm): when she asks the Tutor where something of hers went, the app itself draws her last five saved Pages under the answer. Nothing about them is
// sent to anyone and nothing new is saved: these are two pure reads, of her typed words and of what is already stored. Browserless law: scripts/harness/recently-saved-unit.mjs.

// what of hers can go missing. Features of the app are not in the list: "where is the tunnel?" is the guide's to answer, not this list's.
const THING = '(?:page|pages|chapter|chapters|draft|drafts|note|notes|board|boards|story|stories|essay|essays|poem|poems|scene|scenes|script|scripts|file|files|doc|docs|document|documents|work|writing|project|projects|entry|entries|section|sections|card|cards|piece|pieces|paper|papers|letter|letters)';
const GAP = "(?:(?!(?:in|on|of|to|for|with|at|from|about|into)\\s)[a-z0-9'-]+\\s+){0,3}?";   // "my old draft", never "my argument in this essay"
const END = '(?=\\s*$|\\s*[?.!,;:]|\\s+(?:about|from|on|of|called|named|that|i|now|yesterday|today|please)\\b)';   // "my story?", never "my story going?"
const WHAT = '\\s+(?:my|that|the)\\s+' + GAP + THING;

const HEARD: RegExp[] = [
  new RegExp("\\bwhere(?:'s| is| are| was| were| can i find| do i find)\\s+my\\s+" + GAP + THING + END),
  new RegExp('\\bwhere\\s+(?:did|has|have)\\s+(?:my|that|the|this)\\s+' + GAP + THING + '\\b(?:(?!wrong)[^?.!]){0,40}?\\b(?:go|gone)\\s*(?:$|[?.!,])'),
  /\bwhere\s+did\s+it\s+go\s*(?:$|[?.!,])/,
  new RegExp('\\bwhere\\s+did\\s+i\\s+(?:put|save|leave)' + WHAT + END),
  /\bwhere\s+did\s+i\s+write\s+(?:about|that)\b/,
  new RegExp("\\b(?:can't|cannot|couldn't|can not)\\s+find" + WHAT + END),
  new RegExp("\\bi(?:'ve| have)?\\s+lost\\s+(?:my|a|the|that)\\s+" + GAP + THING + END),
];

/** True when her typed words ask where something of hers went. English only, and narrow on purpose: a miss costs her nothing she had. */
export function asksWhereItWent(typed: string): boolean {
  const said = typed.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  return HEARD.some((re) => re.test(said));
}

/** Her last saved Pages, newest first (a tie by id): never the open one, a Board, a trashed or purged Page, or what `hidden` keeps to the app. */
export function pickRecent<E extends { id: string; updatedAt: string; deletedAt?: string | null; purgedAt?: string | null; pageType?: string | null }>(
  entries: readonly E[], hereId: string, hidden: (e: E) => boolean, n = 5,
): E[] {
  return entries
    .filter((e) => e.id !== hereId && !e.deletedAt && !e.purgedAt && e.pageType !== 'board' && !hidden(e))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
    .slice(0, n);
}
