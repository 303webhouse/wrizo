// FADE IN (.fadein: a zip with one XML, the Open Screenplay Format) and HIGHLAND (.highland: a zip with a text bundle, its text Fountain) (EXPORT; Fable's next-wave-5-brief-dec24.md).
import type { ScriptElType } from '../../../types';
import type { ParseXml } from '../docx';
import { decodeText } from '../text';
import { Refusal } from '../types';
import { openZip } from '../zipRead';
import { sectionsOf, titleFrom } from './common';
import { readFountain } from './fountain';
import { nothingLeft, type ScriptItem, type ScriptRead } from './types';
import { browserParse, everyone, kids, named, xmlRoot } from './xml';

const KIND: Record<string, ScriptElType> = {
  'scene heading': 'scene', action: 'action', character: 'character', parenthetical: 'paren', dialogue: 'dialogue', transition: 'transition', shot: 'shot', 'normal text': 'general',
};
const zipped = (bytes: Uint8Array): boolean => bytes[0] === 0x50 && bytes[1] === 0x4b;
const on = (v: string | null): boolean => v === '1' || v === 'true';

export async function readFadeIn(bytes: Uint8Array, parse: ParseXml = browserParse): Promise<ScriptRead> {
  if (!zipped(bytes)) throw new Refusal('importNotScript');
  const zip = openZip(bytes);
  const names = [...zip.parts.keys()].filter((n) => /\.xml$/i.test(n) && !n.startsWith('__MACOSX'));
  const part = names.find((n) => /(^|\/)document\.xml$/i.test(n)) ?? names[0];
  if (!part) throw new Refusal('importNotScript');
  const root = xmlRoot((await zip.read(part, 64 * 1024 * 1024))!, parse, 'document');
  const behind = nothingLeft();
  // a style of her own stands on one of Fade In's: the list of styles says which
  const based = new Map(everyone(root, 'style').filter((s) => s.getAttribute('name')).map((s) => [s.getAttribute('name')!, s.getAttribute('basestylename') ?? s.getAttribute('basestyle') ?? '']));
  const styleOf = (para: Element): string => {
    const s = named(para, 'style')[0];
    const named_ = s?.getAttribute('style') ?? s?.getAttribute('stylename') ?? s?.getAttribute('name') ?? '';
    return (s?.getAttribute('basestyle') || s?.getAttribute('basestylename') || based.get(named_) || named_).trim().toLowerCase();
  };
  const textOfPara = (para: Element): string => named(para, 'text').map((t) => t.textContent ?? '').join('').replace(/\r\n?|[\u2028\u2029]/g, '\n');
  const items: ScriptItem[] = [];
  let dual = 0, lastDual = -2, spoken = 0;
  for (const para of named(named(root, 'paragraphs')[0], 'para')) {
    const s = named(para, 'style')[0], type = styleOf(para), text = textOfPara(para);
    if ((para.getAttribute('note') ?? '').trim()) behind.notes += 1;
    if ((para.getAttribute('synopsis') ?? '').trim()) behind.synopses += 1;
    if (on(s?.getAttribute('pagebreakbefore') ?? null) || on(para.getAttribute('pagebreakbefore'))) behind.pageBreaks += 1;
    let revised = false;
    for (const t of named(para, 'text')) {
      const rev = t.getAttribute('revision');
      if (rev && rev !== '0') revised = true;
      if ((on(t.getAttribute('bold')) || on(t.getAttribute('italic')) || on(t.getAttribute('underline'))) && (t.textContent ?? '').trim()) behind.emphasis += 1;
    }
    if (revised) behind.revisions += 1;
    if (!text.trim()) continue;
    if (type === 'new act' || type === 'act break' || type === 'act') { items.push({ depth: 1, name: text }); continue; }
    const kind = KIND[type] ?? 'general';
    if (kind === 'character') {
      spoken += 1;
      // both columns may carry the mark, or only the first: two marked speeches in a row are one place where two speak
      if (on(s?.getAttribute('dualdialogue') ?? null)) { if (spoken - lastDual > 1) dual += 1; lastDual = spoken; }
    }
    if (kind === 'scene' && (para.getAttribute('number') ?? para.getAttribute('sceneNumber') ?? '').trim()) behind.sceneNumbers += 1;
    items.push({ t: kind, text });
  }
  behind.lockedPages = everyone(root, 'settings').some((x) => on(x.getAttribute('pages_locked'))) ? 1 : 0;
  behind.pictures = everyone(root, 'image').length;
  const sheet = named(named(root, 'titlepage')[0], 'para');
  const marked = sheet.filter((p) => p.getAttribute('bookmark') ?? named(p, 'style')[0]?.getAttribute('bookmark'));
  const role = (p: Element) => (p.getAttribute('bookmark') ?? named(p, 'style')[0]?.getAttribute('bookmark') ?? '').toLowerCase();
  const title = marked.length
    ? titleFrom([
      ...sheet.filter((p) => role(p) === 'title').map((p) => ({ text: textOfPara(p), centred: true })),
      ...(sheet.some((p) => role(p) === 'author') ? [{ text: 'by', centred: true }] : []),
      ...sheet.filter((p) => role(p) === 'author').map((p) => ({ text: textOfPara(p), centred: true })),
      ...sheet.filter((p) => !['title', 'author'].includes(role(p)) && !/^(?:(?:written|screenplay|teleplay)\s+)?by:?$/i.test(textOfPara(p).trim())).map((p) => ({ text: textOfPara(p), centred: false })),
    ])
    : titleFrom(sheet.map((p) => ({ text: textOfPara(p), centred: (named(p, 'style')[0]?.getAttribute('align') ?? p.getAttribute('align') ?? '').toLowerCase() === 'center' })));
  return { sections: sectionsOf(items, behind), title, behind, dual };
}

export async function readHighland(bytes: Uint8Array): Promise<ScriptRead> {
  if (!zipped(bytes)) return readFountain(decodeText(bytes));   // an older Highland file is the Fountain text itself
  const zip = openZip(bytes);
  const all = [...zip.parts.keys()].filter((n) => !/(^|\/)(__MACOSX|\._)/.test(n));
  const texts = all.filter((n) => /\.(fountain|spmd|md|markdown|txt)$/i.test(n));
  const part = texts.find((n) => /\.textbundle\/text\.\w+$/i.test(n)) ?? texts.find((n) => /(^|\/)text\.\w+$/i.test(n)) ?? texts[0];
  if (!part) throw new Refusal('importNotScript');
  const read = readFountain(decodeText((await zip.read(part, 16 * 1024 * 1024))!));
  read.behind.pictures += all.filter((n) => /(^|\/)assets\/.+\.(png|jpe?g|gif|webp|heic|tiff?|pdf)$/i.test(n)).length;
  return read;
}
