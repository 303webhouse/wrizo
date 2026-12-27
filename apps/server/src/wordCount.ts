// The server's word count (users.words_written, the theme thresholds). POLISH #10 item 4 (Fable, Oct 28): a style span's marks are not words. A span that
// carries both a face and a size writes `]{.font-lora .size-14}` - its inner space would count as one - so every closing mark is taken out before counting.
// This holds the same count as the desktop's store/wordCount.ts (withoutFontMarks, then whitespace-run tokens); scripts/harness/polish10-wordcount.mjs runs
// the two over one corpus and fails if they differ. (The apps share no module, so the grammar is stated here once more: store/markRuns.ts FONT_CLASS / SIZE_CLASS.)
const CLASS = String.raw`\.font-[a-z0-9]+(?:-[a-z0-9]+)*|\.size-\d{1,3}(?:\.5)?`;
const CLOSE_MARK = new RegExp(String.raw`(?<![\x5c])\]\{(?:${CLASS})(?: (?:${CLASS}))?\}`, 'g');

// A footnote is not her words (Nick, Nov 21): the note lines at the END of the text ("[^1]: the note", blank lines between) and the [^1] markers are left out, as the desktop's
// reorg/footnotes.ts wordsOnly does (polish10-wordcount.mjs holds the two equal; the shape is stated here once more, the apps share no module).
const NOTE_LINE = /^\[\^[\w-]+\]: ?.*$/;
const MARKER = /(?<![\x5c])\[\^[\w-]+\]/g;
// nor is a cite (the desktop's reorg/footnotes.ts CITE_FORM, stated here once more as the marks are; polish10-wordcount.mjs holds the counts equal)
const CITE = /[ \t]?(?<![\x5c])\[@[\w-]+(?:\|pp?\. ?[^\]|"\n]+(?:\|sentence)?|\|\|sentence)?\]/g;
function withoutNotes(text: string): string {
  const lines = text.split('\n');
  let j = lines.length - 1;
  while (j >= 0 && (/^\s*$/.test(lines[j]) || NOTE_LINE.test(lines[j]))) j -= 1;
  let start = j + 1;
  while (start < lines.length && !NOTE_LINE.test(lines[start])) start += 1;
  if (start >= lines.length) return text;
  let end = start;
  while (end > 0 && /^\s*$/.test(lines[end - 1])) end -= 1;
  return lines.slice(0, end).join('\n');
}

// A list's marker is not one of her words (Fable, Dec 23, 3:16 am), nor is a heading's, a quote's, an alignment's or a block's (Fable, Dec 26): the desktop's store/markRuns.ts withoutListMarkers reads the same lead, and marker-words-unit-dec23.mjs holds the two equal.
// the tokens at the head of a line, in the order the desktop reads them - a tab, a numbered marker (`#.` `#)` `#a.` `#A.` `#i.` `#I.` `#..`, then `=5` or `+`), a bullet (`- ` `-+ ` `-= ` `-_ ` `-} ` `-% `), a quote's, an alignment's or a block's.
const LEAD_TOKEN = /\t|>< |>> |>\| |> |-\+ |-= |- |-_ |-\} |-% |#(?:\.\.|a\.|A\.|i\.|I\.|\.|\))(?:=\d{1,6}|\+)? /y;
const HEADING_TOKEN = /#{1,6} /y;   // the last thing a line may lead with
function withoutListMarkers(text: string): string {
  return text.split('\n').map((line) => {
    if (!/^[\t>#-]/.test(line)) return line;
    let out = '', at = 0, i = 0;
    for (;;) {
      LEAD_TOKEN.lastIndex = i;
      const m = LEAD_TOKEN.exec(line);
      if (!m) {
        HEADING_TOKEN.lastIndex = i;
        const h = HEADING_TOKEN.exec(line);
        if (h) { out += line.slice(at, i); at = i + h[0].length; }
        break;
      }
      if (m[0][0] === '-' || m[0][0] === '#' || m[0] === '> ' || m[0] === '>< ' || m[0] === '>> ' || m[0] === '>| ') { out += line.slice(at, i); at = i + m[0].length; }
      i += m[0].length;
    }
    return at === 0 ? line : out + line.slice(at);
  }).join('\n');
}

// A FIGURE'S MARKS ARE NOT HER WORDS (Fable, Dec 24: one count everywhere - her words in cells and captions count, the marks that draw a figure never). The desktop's store/figures.ts says what a figure is; the forms are stated here once more, as the
// marks above are (the apps share no module), and scripts/harness/figures-count-dec24.mjs holds the two counts equal. A form that is half there (no close, no size, rows that do not fit) is words.
const PICTURE = /^!\[((?:[^\]\\]|\\.)*)\]\(file:[A-Za-z0-9_-]{6,64}\)\{w=(\d{1,5}) h=(\d{1,5})((?: [a-z]{1,12}=[^\s{}]*)*)\}$/;
const ATTR_LINE = /^\{([a-z]{1,12}=[^\s{}]*(?: [a-z]{1,12}=[^\s{}]*)*)\}$/;
const NUMBER = /^-?\d+(\.\d+)?$/;
const CHARTS = ['bars', 'line', 'pie', 'dots'];
const decode = (s: string): string => { try { return decodeURIComponent(s); } catch { return s; } };
/** One line split on its unescaped pipes, each cell unescaped and trimmed. */
function cellsOf(line: string): string[] {
  const cells: string[] = [];
  let cell = '';
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '\\' && (line[i + 1] === '|' || line[i + 1] === '\\')) { cell += line[i + 1]; i += 1; continue; }
    if (ch === '|') { cells.push(cell.trim()); cell = ''; continue; }
    cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}
const rowOf = (line: string): string[] | null => {
  const t = line.trimEnd();
  return !t.startsWith('|') || t.length < 2 || !t.endsWith('|') || t.endsWith('\\|') ? null : cellsOf(t.slice(1, -1));
};
/** What she wrote on a figure's saved-facts line: the note printed under it, and a chart's two column names. */
function factWords(line: string | undefined): string[] {
  const facts = line === undefined ? null : ATTR_LINE.exec(line);
  return factsIn(facts ? facts[1]! : '');
}
function factsIn(src: string): string[] {
  const all = (src.match(/[a-z]{1,12}=[^\s{}]*/g) ?? []).map((kv) => [kv.slice(0, kv.indexOf('=')), kv.slice(kv.indexOf('=') + 1)] as const);
  const out: string[] = [];
  const cols = all.find(([k]) => k === 'cols')?.[1];   // kept as written: each name encoded by itself, the one comma between them
  if (cols !== undefined && cols.includes(',')) out.push(decode(cols.slice(0, cols.indexOf(','))), decode(cols.slice(cols.indexOf(',') + 1)));
  const note = all.find(([k]) => k === 'note')?.[1];
  if (note !== undefined) out.push(decode(note));
  return out;
}
/** A table's or chart's block (its lines without the closing fence) as the words she wrote in it, or null when it is not a figure. */
function blockWords(lines: string[]): string[] | null {
  const open = lines[0]!;
  const facts = lines.length > 1 && ATTR_LINE.test(lines[1]!) ? lines[1]! : undefined;
  const body = lines.slice(facts === undefined ? 1 : 2);
  if (open.startsWith('```figure:table')) {
    const info = open.slice('```figure:table'.length);
    if ((info !== '' && !info.startsWith(' ')) || body.length < 2) return null;
    const head = rowOf(body[0]!), rule = rowOf(body[1]!);
    if (!head || !rule || head.length === 0 || rule.length !== head.length || !rule.every((c) => /^:?-{3,}:?$/.test(c))) return null;
    const rows = body.slice(2).map(rowOf);
    if (rows.some((r) => !r || r.length !== head.length)) return null;
    return [info.trim(), ...head, ...rows.flatMap((r) => r!), ...factWords(facts)];
  }
  if (open.startsWith('```figure:chart ')) {
    const rest = open.slice('```figure:chart '.length);
    const sp = rest.indexOf(' ');
    if (!CHARTS.includes(sp < 0 ? rest : rest.slice(0, sp)) || body.length === 0) return null;
    const rows = body.map(cellsOf);
    if (rows.some((r) => r.length !== 2 || !NUMBER.test(r[1]!) || r[0] === '')) return null;
    return [sp < 0 ? '' : rest.slice(sp + 1).trim(), ...rows.flat(), ...factWords(facts)];
  }
  return null;
}

const tokens = (s: string): number => s.match(/\S+/g)?.length ?? 0;
const asProse = (s: string): number => tokens(withoutListMarkers(s.replace(MARKER, '').replace(CITE, '')));
const inHers = (s: string): number => tokens(s.replace(MARKER, '').replace(CITE, ''));
/** What the figures change in a count that took their lines as prose. */
function figureShift(text: string): number {
  if (!text.includes('![') && !text.includes('```figure:')) return 0;
  const lines = text.split('\n');
  let shift = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const picture = PICTURE.exec(lines[i]!);
    if (picture) {
      if (Number(picture[2]) > 0 && Number(picture[3]) > 0) shift += [picture[1]!.replace(/\\(.)/g, '$1'), ...factsIn(picture[4] ?? '')].reduce((n, w) => n + inHers(w), 0) - asProse(lines[i]!);
      continue;
    }
    if (!lines[i]!.startsWith('```figure:')) continue;
    const end = lines.indexOf('```', i + 1);
    const hers = end < 0 ? null : blockWords(lines.slice(i, end));
    if (!hers) continue;
    shift += hers.reduce((n, w) => n + inHers(w), 0) - asProse(lines.slice(i, end + 1).join('\n'));
    i = end;
  }
  return shift;
}

export function wordCount(text: unknown): number {
  const marked = (typeof text === 'string' ? text : '').replace(CLOSE_MARK, '');
  return tokens(withoutListMarkers(withoutNotes(marked).replace(MARKER, '').replace(CITE, ''))) + figureShift(marked);
}
