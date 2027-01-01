import { isNamed, tagsLine, type NoteHead } from './noteParts';

// A CARD HAS A HEAD (Fable, Dec 26, 12:39). Where a Card has a first line and more under it, that line is its head in every look, at 600. A person's and a place's name is a head even alone.
// A Card of one paragraph has none. The line is HERS, ended by her own break, never where the screen turns it over (so no ::first-line can say it).

/** Whether these words have a head (store/noteParts.ts isNamed: one rule for the Board and for the note's own window). `named`: a person's or a place's Card, whose first line is a name. */
export const hasHead = (text: string | undefined, named = false, head?: NoteHead): boolean => isNamed(text, named, head);

const shut = (open: readonly string[]): string => [...open].reverse().map((t) => `</${t.slice(1).split(/[\s/>]/)[0]}>`).join('');

/** The drawn words with their first line wrapped. Marks that run on past her line break (bold, an underline) are shut before it and opened again after, and not one character is added or lost. `hid`: the Board does not show her name; its line break goes with it. */
export function withHead(html: string, hid = false): string {
  const open: string[] = [];
  let out = `<span class="wz-head"${hid ? ' data-hid=""' : ''}>`, done = false;
  for (const part of html.split(/(<[^>]*>)/)) {
    if (done) { out += part; continue; }
    if (part.startsWith('<')) {
      out += part;
      if (part.startsWith('</')) open.pop(); else if (!part.endsWith('/>') && !/^<(br|img|hr|input)\b/i.test(part)) open.push(part);
      continue;
    }
    const at = part.indexOf('\n');
    if (at < 0) { out += part; continue; }
    out += part.slice(0, at) + (hid ? '\n' : '') + shut(open) + (hid ? '</span>' : '</span>\n') + open.join('') + part.slice(at + 1);
    done = true;
  }
  return done ? out : `${out}</span>`;
}

/** The drawn words with her line of tags (and the break before it) in a wrapper that is not shown: her "Tags and Ties" is off for this note. The words themselves are all still there. */
export function withoutTags(html: string, text: string, named = false, head?: NoteHead): string {
  const at = tagsLine(text, named, head);
  if (at < 0) return html;
  if (at === 0) return `<span class="wz-tagsline" data-hid="">${html}</span>`;
  const open: string[] = [];
  let out = '', seen = 0, done = false;
  for (const part of html.split(/(<[^>]*>)/)) {
    if (done) { out += part; continue; }
    if (part.startsWith('<')) { out += part; if (part.startsWith('</')) open.pop(); else if (!part.endsWith('/>') && !/^<(br|img|hr|input)\b/i.test(part)) open.push(part); continue; }
    let from = 0;
    while (!done) {
      const n = part.indexOf('\n', from);
      if (n < 0) { out += part.slice(from); break; }
      seen += 1;
      if (seen === at) { out += `${part.slice(from, n)}${shut(open)}<span class="wz-tagsline" data-hid="">${open.join('')}${part.slice(n)}`; done = true; } else { out += part.slice(from, n + 1); from = n + 1; }
    }
  }
  return done ? `${out}</span>` : html;
}
