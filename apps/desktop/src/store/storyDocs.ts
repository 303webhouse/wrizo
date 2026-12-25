// IN-WORLD DOCUMENTS (PRESETS-B; Fable, Dec 24, 8:40 pm, in-world-documents-brief-dec24.md): the letter, the newspaper. What is the date, the greeting, the headline or the sign-off is read from her lines in
// their order and from the marks she already has (a heading, a centred line, a blank line). Nothing new is kept: which document it is stands in the Section's own `template`. Pure: no DOM, nothing saved.
export type StoryKind = 'letter' | 'newspaper';
export const STORY_KINDS: readonly StoryKind[] = ['letter', 'newspaper'];
export const isStoryKind = (t: unknown): t is StoryKind => t === 'letter' || t === 'newspaper';
/** Each document's own face, worn where she chose none (the roster loads it, store/fontRoster.ts). */
export const STORY_FACE_NAME: Record<StoryKind, string> = { letter: 'EB Garamond', newspaper: 'Source Serif 4' };
export const STORY_FACE: Record<StoryKind, string> = { letter: "'EB Garamond Variable', Garamond, serif", newspaper: "'Source Serif 4 Variable', Georgia, serif" };

export type StoryRole = 'date' | 'greeting' | 'body' | 'signoff' | 'signed' | 'masthead' | 'dateline' | 'headline' | 'subhead';
export interface StoryRead { roles: (StoryRole | null)[]; /** the places still empty, in the order they stand */ missing: StoryRole[] }

const MONTH = /\b(january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
const MARK = /^\s*(?:>>|><|>\||#{1,3}|[-*+]|\d+[.)])\s*/;
const bare = (line: string): string => line.replace(MARK, '').replace(/\*\*|__|\*|_|~~/g, '').trim();
const short = (line: string, n: number): boolean => bare(line).length <= n;
/** A line that reads as a date: a digit or a month or day by name, and short. */
const dated = (line: string): boolean => short(line, 56) && (/\d/.test(line) || MONTH.test(line));

function letter(lines: readonly string[]): StoryRead {
  const roles: (StoryRole | null)[] = lines.map((l) => (bare(l) ? 'body' : null));
  const full = lines.map((l, i) => (bare(l) ? i : -1)).filter((i) => i >= 0);
  let at = 0;
  if (full.length && (dated(lines[full[0]!]!) || /^\s*>>/.test(lines[full[0]!]!))) { roles[full[0]!] = 'date'; at = 1; }
  const greet = full[at];
  if (greet !== undefined && short(lines[greet]!, 60) && /[,:—–]\s*$/.test(bare(lines[greet]!))) { roles[greet] = 'greeting'; at += 1; }
  // the sign-off: a short line ending in a comma among the last three, after the greeting and with words above it; what follows is her name
  for (let k = full.length - 1; k >= Math.max(at, full.length - 3); k--) {
    const i = full[k]!;
    if (short(lines[i]!, 40) && /,\s*$/.test(bare(lines[i]!)) && k > at) {
      roles[i] = 'signoff';
      for (const j of full.slice(k + 1)) roles[j] = 'signed';
      break;
    }
  }
  const has = new Set(roles);
  return { roles, missing: (['date', 'greeting', 'body', 'signoff'] as const).filter((r) => !has.has(r) && !(r === 'date' && has.has('greeting'))) };
}

function newspaper(lines: readonly string[]): StoryRead {
  const roles: (StoryRole | null)[] = lines.map((l) => (bare(l) ? 'body' : null));
  const full = lines.map((l, i) => (bare(l) ? i : -1)).filter((i) => i >= 0);
  let at = 0;
  if (full.length) { roles[full[0]!] = 'masthead'; at = 1; }
  const line = full[at];
  if (line !== undefined && !/^\s*#/.test(lines[line]!) && short(lines[line]!, 70) && (dated(lines[line]!) || /^\s*></.test(lines[line]!) || /[·•|]/.test(lines[line]!))) { roles[line] = 'dateline'; at += 1; }
  // the headline: her first heading under the masthead, else the next short line
  const marked = full.slice(at).find((i) => /^\s*#/.test(lines[i]!));
  const next = full[at];
  const head = marked ?? (next !== undefined && short(lines[next]!, 90) && !/[.?!]["”’)]*\s*$/.test(bare(lines[next]!)) ? next : undefined);
  if (head !== undefined) {
    roles[head] = 'headline';
    const after = full[full.indexOf(head) + 1];
    if (after !== undefined && /^\s*#/.test(lines[after]!)) roles[after] = 'subhead';
  }
  const has = new Set(roles);
  return { roles, missing: (['masthead', 'dateline', 'headline', 'body'] as const).filter((r) => !has.has(r) && !(r === 'dateline' && has.has('headline'))) };
}

export const storyRead = (kind: StoryKind, text: string): StoryRead => (kind === 'letter' ? letter : newspaper)(text.split('\n'));

const ALIGNED = /^\s*(?:>>|><|>\|)/;
/** For the files that go out (Word, the PDF, the web page, Markdown): the document's dress as the marks they already read, set only where she set none. Her words are unchanged, and nothing is kept. */
export function storyMarks(kind: StoryKind, text: string): string {
  const { roles } = storyRead(kind, text);
  return text.split('\n').map((l, i) => {
    const role = roles[i];
    if (!role || role === 'body' || role === 'greeting') return l;
    if (kind === 'letter') return ALIGNED.test(l) ? l : `>> ${l}`;
    const centre = ALIGNED.test(l) ? '' : '>< ';
    if (role === 'masthead' && !ALIGNED.test(l) && !/^\s*#/.test(l)) return `>< # **${l}**`;
    if (role === 'headline' && !/^\s*#/.test(l)) return `${centre}# ${l}`;
    return centre + l;
  }).join('\n');
}
