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

// A list's marker is not one of her words (Fable, Dec 23, 3:16 am; the desktop's store/markRuns.ts withoutListMarkers reads the same lead, and marker-words-unit-dec23.mjs holds the two equal):
// the tokens at the head of a line, in the order the desktop reads them - a tab, a numbered marker (`#.` `#)` `#a.` `#A.` `#i.` `#I.` `#..`, then `=5` or `+`), a bullet (`- ` `-+ ` `-= ` `-_ ` `-} ` `-% `), a quote's, an alignment's or a block's.
const LEAD_TOKEN = /\t|>< |>> |>\| |> |-\+ |-= |- |-_ |-\} |-% |#(?:\.\.|a\.|A\.|i\.|I\.|\.|\))(?:=\d{1,6}|\+)? /y;
function withoutListMarkers(text: string): string {
  return text.split('\n').map((line) => {
    if (!/^[\t>#-]/.test(line)) return line;
    let out = '', at = 0, i = 0;
    for (;;) {
      LEAD_TOKEN.lastIndex = i;
      const m = LEAD_TOKEN.exec(line);
      if (!m) break;
      if (m[0][0] === '-' || m[0][0] === '#') { out += line.slice(at, i); at = i + m[0].length; }
      i += m[0].length;
    }
    return at === 0 ? line : out + line.slice(at);
  }).join('\n');
}

export function wordCount(text: unknown): number {
  const m = withoutListMarkers(withoutNotes((typeof text === 'string' ? text : '').replace(CLOSE_MARK, '')).replace(MARKER, '').replace(CITE, '')).trim().match(/\S+/g);
  return m ? m.length : 0;
}
