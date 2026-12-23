// THE CAPTIONS BY GUIDE (Figures tip 0; figures-build-brief-dec23.md, section 3; the Wrizors' sheet 16). What stands above a figure and below it, as each guide sets it: APA, MLA, Chicago, None (memos, reports,
// anything without a guide) and AP (articles). Her caption and note are kept letter for letter; only the guide's own words and stops are added. Pure; nothing reads it yet. [figureCaptions §1]
export type Guide = 'APA' | 'MLA' | 'Chicago' | 'None' | 'AP';
/** A stretch of a line: bold, italic, or plain. */
export interface CaptionSpan { t: string; b?: boolean; i?: boolean }
export type CaptionLine = CaptionSpan[];
export interface Captions { above: CaptionLine[]; below: CaptionLine[] }
export interface CaptionOf { kind: 'figure' | 'table'; number: number; caption?: string; note?: string }

// a full stop after her words, unless they end their own way (a stop, a question, a colon, with or without a closing quote or bracket)
const stop = (s: string): string => (/[.!?…:]["'”’)\]]*$/.test(s) ? s : s + '.'); /*STOP*/ /* mut: const stop = (s: string): string => s + '.'; */
const after = (s: string): string => (s ? ' ' + s : '');

export function captionLines(guide: Guide, of: CaptionOf): Captions {
  const caption = (of.caption ?? '').trim(), note = (of.note ?? '').trim();
  const table = of.kind === 'table';
  const label = `${table ? 'Table' : 'Figure'} ${of.number}`;
  const above: CaptionLine[] = [], below: CaptionLine[] = [];
  const plain = (into: CaptionLine[], t: string) => { if (t) into.push([{ t }]); };
  if (guide === 'APA') {
    above.push([{ t: label, b: true }]);
    if (caption) above.push([{ t: caption, i: true }]);
    if (note) below.push([{ t: 'Note.', i: true }, { t: ' ' + note }]);
  } else if (guide === 'MLA') {
    if (table) { plain(above, label); plain(above, caption); if (note) plain(below, `Source: ${note}`); }
    else plain(below, `Fig. ${of.number}.${after(caption && stop(caption))}${after(note)}`);
  } else if (guide === 'Chicago') {
    if (table) {
      plain(above, caption ? `${label}. ${caption}` : label);
      if (note) below.push([{ t: 'Source:', i: true }, { t: ' ' + note }]);
    } else {
      const line: CaptionLine = [{ t: `${label}.${after(caption && stop(caption))}` }];
      if (note) line.push({ t: ' ' }, { t: 'Source:', i: true }, { t: ' ' + note });
      below.push(line);
    }
  } else if (guide === 'None') {
    const head: CaptionLine = [{ t: `${label}.`, b: true }];
    if (table) {
      if (caption) head.push({ t: ' ' + caption });
      above.push(head);
      plain(below, note);
    } else {
      const rest = `${after(caption && stop(caption))}${after(note)}`;
      if (rest) head.push({ t: rest });
      below.push(head);
    }
  } else if (table) {
    // AP numbers nothing: a table has a plain heading
    if (caption) above.push([{ t: caption, b: true }]);
    plain(below, note);
  } else plain(below, caption ? caption + after(note) : note);
  return { above, below };
}
